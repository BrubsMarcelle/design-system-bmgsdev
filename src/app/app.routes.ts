import { type Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./pages/showcase/showcase.page').then((m) => m.ShowcasePageComponent),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
