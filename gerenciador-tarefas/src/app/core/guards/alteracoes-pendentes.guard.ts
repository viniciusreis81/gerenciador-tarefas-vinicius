import { inject } from '@angular/core';
import { CanDeactivateFn } from '@angular/router';
import { ConfirmacaoService } from '../confirmacao/confirmacao.service';

export interface ComAlteracoesPendentes {
  possuiAlteracoesNaoSalvas(): boolean;
}

export const MENSAGEM_ALTERACOES_PENDENTES =
  'Você tem alterações não salvas nesta tarefa. Sair agora e descartá-las?';

export const alteracoesPendentesGuard: CanDeactivateFn<ComAlteracoesPendentes> = (componente) =>
  !componente.possuiAlteracoesNaoSalvas() ||
  inject(ConfirmacaoService).confirmar(MENSAGEM_ALTERACOES_PENDENTES);