import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { ConfirmacaoService } from '../confirmacao/confirmacao.service';
import {
  ComAlteracoesPendentes,
  MENSAGEM_ALTERACOES_PENDENTES,
  alteracoesPendentesGuard,
} from './alteracoes-pendentes.guard';

describe('alteracoesPendentesGuard', () => {
  const confirmar = vi.fn<(mensagem: string) => boolean>();

  function sair(possuiAlteracoes: boolean): boolean {
    const componente: ComAlteracoesPendentes = {
      possuiAlteracoesNaoSalvas: () => possuiAlteracoes,
    };
    return TestBed.runInInjectionContext(
      () =>
        alteracoesPendentesGuard(
          componente,
          {} as ActivatedRouteSnapshot,
          {} as RouterStateSnapshot,
          {} as RouterStateSnapshot,
        ) as boolean,
    );
  }

  beforeEach(() => {
    confirmar.mockReset();
    TestBed.configureTestingModule({
      providers: [{ provide: ConfirmacaoService, useValue: { confirmar } }],
    });
  });

  it('deixa sair direto quando não há alterações, sem perguntar', () => {
    expect(sair(false)).toBe(true);
    expect(confirmar).not.toHaveBeenCalled();
  });

  it('pergunta antes de sair quando há alterações e respeita a resposta', () => {
    confirmar.mockReturnValueOnce(false).mockReturnValueOnce(true);

    expect(sair(true)).toBe(false);
    expect(sair(true)).toBe(true);
    expect(confirmar).toHaveBeenCalledWith(MENSAGEM_ALTERACOES_PENDENTES);
    expect(confirmar).toHaveBeenCalledTimes(2);
  });
});