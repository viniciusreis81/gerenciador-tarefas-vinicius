import { TestBed } from '@angular/core/testing';
import { DURACAO_NOTIFICACAO_MS, MAXIMO_NOTIFICACOES, NotificacaoService } from './notificacao.service';

describe('NotificacaoService', () => {
  let servico: NotificacaoService;

  beforeEach(() => {
    vi.useFakeTimers();
    servico = TestBed.inject(NotificacaoService);
  });

  afterEach(() => vi.useRealTimers());

  it('mostra a notificação e fecha sozinha depois do tempo do tipo', () => {
    servico.sucesso('Tarefa criada.');
    expect(servico.notificacoes()).toMatchObject([{ mensagem: 'Tarefa criada.', tipo: 'sucesso' }]);

    vi.advanceTimersByTime(DURACAO_NOTIFICACAO_MS.sucesso);
    expect(servico.notificacoes()).toEqual([]);
  });

  it('mantém erros na tela por mais tempo que sucessos', () => {
    servico.erro('API fora do ar.');
    vi.advanceTimersByTime(DURACAO_NOTIFICACAO_MS.sucesso);
    expect(servico.notificacoes()).toHaveLength(1);

    vi.advanceTimersByTime(DURACAO_NOTIFICACAO_MS.erro - DURACAO_NOTIFICACAO_MS.sucesso);
    expect(servico.notificacoes()).toEqual([]);
  });

  it('fecha manualmente e cancela o temporizador', () => {
    servico.info('Sincronizando.');
    servico.fechar(servico.notificacoes()[0].id);
    expect(servico.notificacoes()).toEqual([]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it(`mostra no máximo ${MAXIMO_NOTIFICACOES} e descarta a mais antiga`, () => {
    ['1', '2', '3', '4'].forEach((mensagem) => servico.info(mensagem));
    expect(servico.notificacoes().map(({ mensagem }) => mensagem)).toEqual(['2', '3', '4']);
    expect(vi.getTimerCount()).toBe(MAXIMO_NOTIFICACOES);
  });

  it('limpa os temporizadores quando o injetor é destruído', () => {
    servico.sucesso('a');
    servico.erro('b');
    TestBed.resetTestingModule();
    expect(vi.getTimerCount()).toBe(0);
  });
});