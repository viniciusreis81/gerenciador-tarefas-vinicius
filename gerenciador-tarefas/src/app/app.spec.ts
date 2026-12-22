import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { ConfirmacaoService } from './core/confirmacao/confirmacao.service';
import { ErroApi } from './core/interceptors/erro-api';
import { TarefasApi } from './features/tarefas/data/tarefas.api';
import { App } from './app';
import { routes } from './app.routes';
import { TarefasApiFake } from '../testing/tarefas-api.fake';

describe('App', () => {
  let api: TarefasApiFake;
  const confirmar = vi.fn<(mensagem: string) => boolean>();

  beforeEach(async () => {
    api = new TarefasApiFake();
    confirmar.mockReset();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        { provide: TarefasApi, useValue: api },
        { provide: ConfirmacaoService, useValue: { confirmar } },
      ],
    }).compileComponents();
  });

  const titulos = (elemento: HTMLElement) =>
    Array.from(elemento.querySelectorAll('h1'), (h1) => h1.textContent?.trim());

  it('deve criar a aplicação', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve ter um único header e um único h1 em cada página', async () => {
    const fixture = TestBed.createComponent(App);
    const router = TestBed.inject(Router);
    const elemento = fixture.nativeElement as HTMLElement;
    const abrir = async (url: string) => {
      await router.navigateByUrl(url);
      fixture.detectChanges();
      await fixture.whenStable();
    };

    await abrir('/tarefas');
    expect(elemento.querySelectorAll('app-header')).toHaveLength(1);
    expect(elemento.querySelectorAll('h1')).toHaveLength(1);
    expect(elemento.querySelector('app-header h1')?.textContent?.trim()).toBe(
      'Gerenciador de Tarefas',
    );

    await abrir('/tarefas/tarefa-1');
    expect(elemento.querySelectorAll('app-header')).toHaveLength(1);
    expect(elemento.querySelectorAll('h1')).toHaveLength(1);
    expect(elemento.querySelector('app-header h1')).toBeNull();
    expect(elemento.querySelector('app-header a')?.textContent?.trim()).toBe(
      'Gerenciador de Tarefas',
    );
  });

  it('deve mostrar o radar de urgência no cabeçalho da lista', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tarefas');
    const resumo = (harness.routeNativeElement as HTMLElement).querySelector(
      'app-header app-resumo-urgencia',
    );
    expect(resumo?.textContent).toContain('Atrasadas');
    expect(resumo?.textContent).toContain('Vence hoje');
  });

  it('deve redirecionar a raiz para /tarefas', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/');
    expect(TestBed.inject(Router).url).toBe('/tarefas');
  });

  it('deve renderizar a lista com um único h1 e as tarefas iniciais', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tarefas');
    const pagina = harness.routeNativeElement as HTMLElement;
    expect(titulos(pagina)).toEqual(['Gerenciador de Tarefas']);
    expect(pagina.querySelectorAll('app-task-card').length).toBe(5);
  });

  it('deve aplicar o filtro lido dos query params', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tarefas?status=CONCLUIDA');
    const pagina = harness.routeNativeElement as HTMLElement;
    expect(pagina.querySelectorAll('app-task-card').length).toBe(1);
  });

  it('deve ignorar valores desconhecidos nos query params', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tarefas?status=INVALIDO&prazo=QUALQUER');
    const pagina = harness.routeNativeElement as HTMLElement;
    expect(pagina.querySelectorAll('app-task-card').length).toBe(5);
  });

  it('deve abrir o detalhe com o título da tarefa como h1', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tarefas/tarefa-1');
    expect(titulos(harness.routeNativeElement as HTMLElement)).toEqual([
      'Simular lógica do robô no Quartus',
    ]);
  });

  it('deve mostrar o erro de carga e recuperar com "Tentar novamente"', async () => {
    api.erroListagem = new ErroApi('API fora do ar.');
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tarefas');
    const pagina = harness.routeNativeElement as HTMLElement;
    expect(pagina.querySelector('[role="alert"]')?.textContent).toContain('API fora do ar.');
    expect(pagina.querySelectorAll('app-task-card').length).toBe(0);

    api.erroListagem = null;
    pagina.querySelector<HTMLButtonElement>('[role="alert"] button')!.click();
    harness.detectChanges();
    expect(pagina.querySelectorAll('app-task-card').length).toBe(5);
  });

  it('deve carregar a tarefa ao abrir o detalhe direto pela URL', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tarefas/tarefa-3');
    expect(api.chamadasListar).toBe(1);
    expect(titulos(harness.routeNativeElement as HTMLElement)).toEqual([
      'Revisar lista de Controle Clássico',
    ]);
  });

  it('deve editar uma tarefa e voltar para o detalhe', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tarefas/tarefa-1/editar');
    const pagina = harness.routeNativeElement as HTMLElement;
    expect(titulos(pagina)).toEqual(['Editar tarefa']);

    const titulo = pagina.querySelector<HTMLInputElement>('[formcontrolname="titulo"]')!;
    expect(titulo.value).toBe('Simular lógica do robô no Quartus');
    titulo.value = 'Simular no ModelSim';
    titulo.dispatchEvent(new Event('input'));
    pagina.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    await harness.fixture.whenStable();

    expect(api.ultimaAtualizacao?.titulo).toBe('Simular no ModelSim');
    expect(TestBed.inject(Router).url).toBe('/tarefas/tarefa-1');
    expect(confirmar).not.toHaveBeenCalled();
  });

  it('deve pedir confirmação ao sair da edição com alterações não salvas', async () => {
    const harness = await RouterTestingHarness.create();
    const router = TestBed.inject(Router);
    await harness.navigateByUrl('/tarefas/tarefa-1/editar');
    const titulo = (harness.routeNativeElement as HTMLElement).querySelector<HTMLInputElement>(
      '[formcontrolname="titulo"]',
    )!;
    titulo.value = 'Título que ainda não foi salvo';
    titulo.dispatchEvent(new Event('input'));

    confirmar.mockReturnValue(false);
    await router.navigateByUrl('/tarefas');
    expect(router.url).toBe('/tarefas/tarefa-1/editar');
    expect(titulo.value).toBe('Título que ainda não foi salvo');

    confirmar.mockReturnValue(true);
    await router.navigateByUrl('/tarefas');
    expect(router.url).toBe('/tarefas');
    expect(confirmar).toHaveBeenCalledTimes(2);
    expect(api.ultimaAtualizacao).toBeNull();
  });

  it('deve sair da edição sem perguntar quando nada mudou', async () => {
    const harness = await RouterTestingHarness.create();
    const router = TestBed.inject(Router);
    await harness.navigateByUrl('/tarefas/tarefa-1/editar');
    await router.navigateByUrl('/tarefas/tarefa-1');
    expect(router.url).toBe('/tarefas/tarefa-1');
    expect(confirmar).not.toHaveBeenCalled();
  });

  it('deve avisar quando a tarefa não existe', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/tarefas/inexistente');
    expect(titulos(harness.routeNativeElement as HTMLElement)).toEqual(['Tarefa não encontrada']);
  });
});