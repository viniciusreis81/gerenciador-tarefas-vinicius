import { Component, inject } from '@angular/core';
import { NotificacaoService, TipoNotificacao } from '../notificacao.service';

const BORDA: Record<TipoNotificacao, string> = {
  sucesso: 'border-l-sucesso',
  erro: 'border-l-erro',
  info: 'border-l-acao',
};

@Component({
  selector: 'app-notificacoes',
  templateUrl: './notificacoes.html',
  styleUrl: './notificacoes.css',
  host: { class: 'pointer-events-none fixed inset-x-4 bottom-4 z-20 sm:left-auto sm:w-sm' },
})
export class Notificacoes {
  protected readonly notificacoes = inject(NotificacaoService);
  protected readonly borda = BORDA;
}