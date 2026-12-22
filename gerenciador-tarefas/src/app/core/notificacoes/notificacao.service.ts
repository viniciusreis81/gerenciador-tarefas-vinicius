import { DestroyRef, Injectable, inject, signal } from '@angular/core';

export type TipoNotificacao = 'sucesso' | 'erro' | 'info';

export interface Notificacao {
  readonly id: number;
  readonly mensagem: string;
  readonly tipo: TipoNotificacao;
}

export const MAXIMO_NOTIFICACOES = 3;
export const DURACAO_NOTIFICACAO_MS: Record<TipoNotificacao, number> = {
  sucesso: 4000,
  info: 4000,
  erro: 7000,
};

@Injectable({ providedIn: 'root' })
export class NotificacaoService {
  private readonly fila = signal<readonly Notificacao[]>([]);
  private readonly temporizadores = new Map<number, ReturnType<typeof setTimeout>>();
  private proximoId = 0;

  readonly notificacoes = this.fila.asReadonly();

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.temporizadores.forEach(clearTimeout);
      this.temporizadores.clear();
    });
  }

  sucesso(mensagem: string): void {
    this.mostrar(mensagem, 'sucesso');
  }

  erro(mensagem: string): void {
    this.mostrar(mensagem, 'erro');
  }

  info(mensagem: string): void {
    this.mostrar(mensagem, 'info');
  }

  fechar(id: number): void {
    clearTimeout(this.temporizadores.get(id));
    this.temporizadores.delete(id);
    this.fila.update((fila) => fila.filter((notificacao) => notificacao.id !== id));
  }

  private mostrar(mensagem: string, tipo: TipoNotificacao): void {
    const id = ++this.proximoId;
    const fila = [...this.fila(), { id, mensagem, tipo }];
    fila.slice(0, -MAXIMO_NOTIFICACOES).forEach((antiga) => this.fechar(antiga.id));
    this.fila.set(fila.slice(-MAXIMO_NOTIFICACOES));
    this.temporizadores.set(
      id,
      setTimeout(() => this.fechar(id), DURACAO_NOTIFICACAO_MS[tipo]),
    );
  }
}