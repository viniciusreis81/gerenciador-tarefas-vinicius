import { Routes } from '@angular/router';
import { alteracoesPendentesGuard } from './core/guards/alteracoes-pendentes.guard';
import { TarefaDetalhe } from './features/tarefas/pages/tarefa-detalhe/tarefa-detalhe';
import { TarefaEditar } from './features/tarefas/pages/tarefa-editar/tarefa-editar';
import { TarefasLista } from './features/tarefas/pages/tarefas-lista/tarefas-lista';

export const routes: Routes = [
  { path: '', redirectTo: 'tarefas', pathMatch: 'full' },
  { path: 'tarefas', component: TarefasLista, title: 'Tarefas | Gerenciador de Tarefas' },
  {
    path: 'tarefas/:id',
    component: TarefaDetalhe,
    title: 'Detalhe da tarefa | Gerenciador de Tarefas',
  },
  {
    path: 'tarefas/:id/editar',
    component: TarefaEditar,
    canDeactivate: [alteracoesPendentesGuard],
    title: 'Editar tarefa | Gerenciador de Tarefas',
  },
  { path: '**', redirectTo: 'tarefas' },
];