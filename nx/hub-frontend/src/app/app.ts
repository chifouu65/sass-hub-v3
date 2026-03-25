import { Component, computed, OnInit, signal } from '@angular/core';
import { JsonPipe } from '@angular/common';
import { RouterModule } from '@angular/router';

type AppCard = {
  id: string;
  name: string;
  tagline: string;
  plan: string;
};

@Component({
  imports: [RouterModule, JsonPipe],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit {
  title = 'SaaS Hub';
  private readonly apiBase = '/api';
  private readonly clientId = 'hub-frontend';
  private readonly redirectUri = 'http://localhost:4200/callback';

  email = signal('demo@example.com');
  password = signal('password123');
  accessToken = signal<string | null>(null);
  refreshToken = signal<string | null>(null);
  mePayload = signal<Record<string, unknown> | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  isAuthenticated = computed(() => !!this.accessToken());

  apps = signal<AppCard[]>([
    {
      id: 'linkedin-ai',
      name: 'LinkedIn AI Messaging',
      tagline: 'Génère et envoie tes messages LinkedIn avec IA.',
      plan: 'Pro',
    },
  ]);

  async ngOnInit() {
    await this.restoreSession();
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
      const tokenJson = (await tokenRes.json()) as {
        access_token: string;
        refresh_token?: string;
      };
      this.accessToken.set(tokenJson.access_token ?? null);
      this.refreshToken.set(tokenJson.refresh_token ?? null);
      await this.loadMe();
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'auth_error');
    } finally {
      this.loading.set(false);
    }
  }

  async loadMe() {
    if (!this.accessToken()) return;
    const meRes = await fetch(`${this.apiBase}/auth/me`, {
      headers: { authorization: `Bearer ${this.accessToken()}` },
      credentials: 'include',
    });
    if (!meRes.ok) throw new Error(`me_failed_${meRes.status}`);
    this.mePayload.set((await meRes.json()) as Record<string, unknown>);
  }

  async refreshAccessToken() {
    this.loading.set(true);
    this.error.set(null);
    try {
      const refreshRes = await fetch(`${this.apiBase}/oauth/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          grant_type: 'refresh_token',
          client_id: this.clientId,
        }),
      });
      if (!refreshRes.ok) throw new Error(`refresh_failed_${refreshRes.status}`);
      const refreshJson = (await refreshRes.json()) as {
        access_token: string;
        refresh_token?: string;
      };
      this.accessToken.set(refreshJson.access_token ?? null);
      this.refreshToken.set(refreshJson.refresh_token ?? null);
      await this.loadMe();
    } catch (err) {
      this.error.set(err instanceof Error ? err.message : 'refresh_error');
    } finally {
      this.loading.set(false);
    }
  }

  async logout() {
    await fetch(`${this.apiBase}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    });
    this.accessToken.set(null);
    this.refreshToken.set(null);
    this.mePayload.set(null);
    this.error.set(null);
  }

  async restoreSession() {
    this.loading.set(true);
    this.error.set(null);
    try {
      const refreshRes = await fetch(`${this.apiBase}/oauth/token`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          grant_type: 'refresh_token',
          client_id: this.clientId,
        }),
      });
      if (!refreshRes.ok) {
        this.accessToken.set(null);
        this.refreshToken.set(null);
        this.mePayload.set(null);
        return;
      }
      const refreshJson = (await refreshRes.json()) as {
        access_token: string;
        refresh_token?: string;
      };
      this.accessToken.set(refreshJson.access_token ?? null);
      this.refreshToken.set(refreshJson.refresh_token ?? null);
      await this.loadMe();
    } catch {
      this.accessToken.set(null);
      this.refreshToken.set(null);
      this.mePayload.set(null);
    } finally {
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
