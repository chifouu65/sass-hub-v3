import { Route } from '@angular/router';
import { AccountComponent } from './components/account/account.component';
import { LandingComponent } from './components/landing/landing.component';

export const appRoutes: Route[] = [
  {
    path: '',
    component: LandingComponent,
  },
  {
    path: 'account',
    component: AccountComponent,
  },
];
