import { Component, signal } from '@angular/core';

type AppCard = {
  id: string;
  name: string;
  tagline: string;
  plan: string;
};

@Component({
  standalone: true,
  selector: 'app-landing',
  templateUrl: './landing.component.html',
  styleUrl: './landing.component.css',
})
export class LandingComponent {
  apps = signal<AppCard[]>([
    {
      id: 'linkedin-ai',
      name: 'LinkedIn AI Messaging',
      tagline: 'Génère et envoie tes messages LinkedIn avec IA.',
      plan: 'Pro',
    },
  ]);
}

