import { Routes } from '@angular/router';
import { alteracoesPendentesGuard } from '../../core/guards/alteracoes-pendentes.guard';

export const TAREFAS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/tarefas-lista/tarefas-lista').then((m) => m.TarefasLista),
    title: 'Tarefas | Gerenciador de Tarefas',
  },
  {
    path: ':id',
    loadComponent: () =>
      import('./pages/tarefa-detalhe/tarefa-detalhe').then((m) => m.TarefaDetalhe),
    title: 'Detalhe da tarefa | Gerenciador de Tarefas',
  },
  {
    path: ':id/editar',
    loadComponent: () => import('./pages/tarefa-editar/tarefa-editar').then((m) => m.TarefaEditar),
    canDeactivate: [alteracoesPendentesGuard],
    title: 'Editar tarefa | Gerenciador de Tarefas',
  },
];