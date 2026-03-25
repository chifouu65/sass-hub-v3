import { Component, computed, OnInit, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';

@Component({
  standalone: true,
  imports: [JsonPipe],
  selector: 'app-account',
  templateUrl: './account.component.html',
  styleUrl: './account.component.css',
})
export class AccountComponent implements OnInit {
  private readonly apiBase = '/api';
  private readonly clientId = 'hub-frontend';
  private readonly redirectUri = 'http://localhost:4200/callback';

  loading = signal(false);
  error = signal<string | null>(null);
  email = signal('demo@example.com');
  password = signal('password123');

  accessToken = signal<string | null>(null);
  user = signal<Record<string, unknown> | null>(null);

  isAuthenticated = computed(() => !!this.accessToken());

  async ngOnInit() {
    await this.restoreAccount();
  }

  async restoreAccount() {
    this.loading.set(true);
    this.error.set(null);
    try {
      // Uses the httpOnly refresh_token cookie set by the hub.
      const refreshRes = await fetch(`${this.apiBase}/oauth/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ grant_type: 'refresh_token', client_id: this.clientId }),
      });

      if (!refreshRes.ok) {
        this.accessToken.set(null);
        this.user.set(null);
        return;
      }

      const refreshJson = (await refreshRes.json()) as { access_token?: string };
      const accessToken = refreshJson.access_token;
      if (!accessToken) {
        this.accessToken.set(null);
        this.user.set(null);
        return;
      }

      this.accessToken.set(accessToken);

      await this.loadMe(accessToken);
    } catch (e) {
      this.accessToken.set(null);
      this.user.set(null);
      this.error.set(e instanceof Error ? e.message : 'account_restore_error');
    } finally {
      this.loading.set(false);
    }
  }

  async loginWithPkce() {
    this.loading.set(true);
    this.error.set(null);
    try {
      const { verifier, challenge } = await this.createPkcePair();

      const authRes = await fetch(`${this.apiBase}/oauth/authorize`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          email: this.email(),
          password: this.password(),
          redirect_uri: this.redirectUri,
          client_id: this.clientId,
          code_challenge: challenge,
        }),
      });
      if (!authRes.ok) throw new Error(`authorize_failed_${authRes.status}`);
      const authJson = (await authRes.json()) as { code?: string };
      if (!authJson.code) throw new Error('missing_code');

      const tokenRes = await fetch(`${this.apiBase}/oauth/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          grant_type: 'authorization_code',
          code: authJson.code,
          code_verifier: verifier,
          redirect_uri: this.redirectUri,
          client_id: this.clientId,
        }),
      });
      if (!tokenRes.ok) throw new Error(`token_failed_${tokenRes.status}`);

      const tokenJson = (await tokenRes.json()) as { access_token?: string };
      const accessToken = tokenJson.access_token;
      if (!accessToken) throw new Error('missing_access_token');
      this.accessToken.set(accessToken);
      await this.loadMe(accessToken);
    } catch (e) {
      this.accessToken.set(null);
      this.user.set(null);
      this.error.set(e instanceof Error ? e.message : 'login_error');
    } finally {
      this.loading.set(false);
    }
  }

  async refreshAccessToken() {
    await this.restoreAccount();
  }

  private async loadMe(accessToken: string) {
    const meRes = await fetch(`${this.apiBase}/auth/me`, {
      method: 'GET',
      headers: { authorization: `Bearer ${accessToken}` },
      credentials: 'include',
    });
    if (!meRes.ok) throw new Error(`me_failed_${meRes.status}`);
    this.user.set((await meRes.json()) as Record<string, unknown>);
  }

  async logout() {
    this.loading.set(true);
    this.error.set(null);
    try {
      await fetch(`${this.apiBase}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'logout_error');
    } finally {
      this.accessToken.set(null);
      this.user.set(null);
      this.loading.set(false);
    }
  }

  private async createPkcePair() {
    const verifier = this.randomString(64);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    const challenge = this.base64UrlEncode(new Uint8Array(digest));
    return { verifier, challenge };
  }

  private randomString(size: number) {
    const bytes = new Uint8Array(size);
    crypto.getRandomValues(bytes);
    return this.base64UrlEncode(bytes);
  }

  private base64UrlEncode(bytes: Uint8Array) {
    let binary = '';
    for (const b of bytes) {
      binary += String.fromCharCode(b);
    }
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
}

