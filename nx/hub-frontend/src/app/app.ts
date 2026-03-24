import { Component, signal } from '@angular/core';
import { NgFor } from '@angular/common';
import { RouterModule } from '@angular/router';

type AppCard = {
  id: string;
  name: string;
  tagline: string;
  plan: string;
};

@Component({
  imports: [RouterModule, NgFor],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  title = 'SaaS Hub';
  apps = signal<AppCard[]>([
    {
      id: 'linkedin-ai',
      name: 'LinkedIn AI Messaging',
      tagline: 'Génère et envoie tes messages LinkedIn avec IA.',
      plan: 'Pro',
    },
  ]);
}
