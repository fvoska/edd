import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./components/home/home').then((m) => m.Home) },
  { path: 'about', loadComponent: () => import('./components/about/about').then((m) => m.About) },
  { path: 'faq', loadComponent: () => import('./components/faq/faq').then((m) => m.Faq) },
  {
    path: 'support',
    loadComponent: () => import('./components/support/support').then((m) => m.Support),
  },
  { path: '**', redirectTo: '' },
];
