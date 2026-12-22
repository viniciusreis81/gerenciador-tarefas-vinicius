import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'tarefas', pathMatch: 'full' },
  {
    path: 'tarefas',
    loadChildren: () => import('./features/tarefas/tarefas.routes').then((m) => m.TAREFAS_ROUTES),
  },
  { path: '**', redirectTo: 'tarefas' },
];