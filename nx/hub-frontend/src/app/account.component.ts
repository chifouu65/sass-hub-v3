import { Component, signal, OnInit } from '@angular/core';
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

  loading = signal(false);
  error = signal<string | null>(null);
  user = signal<Record<string, unknown> | null>(null);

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
        this.user.set(null);
        return;
      }

      const refreshJson = (await refreshRes.json()) as { access_token?: string };
      const accessToken = refreshJson.access_token;
      if (!accessToken) {
        this.user.set(null);
        return;
      }

      const meRes = await fetch(`${this.apiBase}/auth/me`, {
        method: 'GET',
        headers: { authorization: `Bearer ${accessToken}` },
        credentials: 'include',
      });
      if (!meRes.ok) throw new Error(`me_failed_${meRes.status}`);

      this.user.set((await meRes.json()) as Record<string, unknown>);
    } catch (e) {
      this.user.set(null);
      this.error.set(e instanceof Error ? e.message : 'account_restore_error');
    } finally {
      this.loading.set(false);
    }
  }

  async logout() {
    this.loading.set(true);
    this.error.set(null);
    try {
      await fetch(`${this.apiBase}/auth/logout`, {
        method: 'POST',
        credentials: 'include',
      });
      this.user.set(null);
    } catch (e) {
      this.error.set(e instanceof Error ? e.message : 'logout_error');
    } finally {
      this.loading.set(false);
    }
  }
}

