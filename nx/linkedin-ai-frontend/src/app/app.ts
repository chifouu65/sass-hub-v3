import { Component, CUSTOM_ELEMENTS_SCHEMA, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpClientModule } from '@angular/common/http';

interface DraftForm {
  recipient: string;
  goal: string;
  tone: string;
}

@Component({
  imports: [HttpClientModule, FormsModule],
  selector: 'app-root',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  title = 'LinkedIn AI Messaging';
  loading = signal(false);
  draft = signal('');
  http = inject(HttpClient);
  form = signal<DraftForm>({ recipient: '', goal: '', tone: 'professionnel' });

  async generate() {
    this.loading.set(true);
    try {
      const res = await this.http
        .post<{ message: string }>('/api/messages/draft', this.form())
        .toPromise();
      this.draft.set(res?.message ?? '');
    } finally {
      this.loading.set(false);
    }
  }
}
