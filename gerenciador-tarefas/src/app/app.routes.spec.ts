import { Route } from '@angular/router';
import { routes } from './app.routes';
import { TAREFAS_ROUTES } from './features/tarefas/tarefas.routes';
import { alteracoesPendentesGuard } from './core/guards/alteracoes-pendentes.guard';

describe('rotas', () => {
  it('carrega a feature de tarefas sob demanda e mantém o fallback por último', () => {
    const tarefas = routes.find((rota) => rota.path === 'tarefas');
    expect(tarefas?.loadChildren).toBeTypeOf('function');
    expect(tarefas?.component).toBeUndefined();
    expect(routes.at(-1)).toEqual({ path: '**', redirectTo: 'tarefas' });
  });

  it('usa loadComponent em todas as páginas e mantém o guard na edição', async () => {
    expect(TAREFAS_ROUTES.map((rota) => rota.path)).toEqual(['', ':id', ':id/editar']);
    for (const rota of TAREFAS_ROUTES as Route[]) {
      expect(rota.component).toBeUndefined();
      expect(await rota.loadComponent!()).toBeTypeOf('function');
    }
    const editar = TAREFAS_ROUTES.find((rota) => rota.path === ':id/editar');
    expect(editar?.canDeactivate).toEqual([alteracoesPendentesGuard]);
  });
});