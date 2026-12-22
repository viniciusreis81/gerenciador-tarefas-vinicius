import { Injectable, computed, signal } from '@angular/core';
import { ErroApi } from '../interceptors/erro-api';
import { environment } from '../../../environments/environment';

export type EstadoSaudeApi = 'desconhecido' | 'sincronizando' | 'online' | 'offline';

type Conexao = 'desconhecido' | 'online' | 'offline';

@Injectable({ providedIn: 'root' })
export class SaudeApiService {
  private readonly pendentes = signal(0);
  private readonly conexao = signal<Conexao>('desconhecido');
  private readonly ultimoErro = signal<string | null>(null);
  private readonly ultimoSucesso = signal<Date | null>(null);

  readonly estado = computed<EstadoSaudeApi>(() =>
    this.pendentes() > 0 ? 'sincronizando' : this.conexao(),
  );
  readonly offline = computed(() => this.conexao() === 'offline');
  readonly mensagem = this.ultimoErro.asReadonly();
  readonly ultimaSincronizacao = this.ultimoSucesso.asReadonly();
  readonly demonstracao = environment.apiDemo;

  iniciarRequisicao(): void {
    this.pendentes.update((quantidade) => quantidade + 1);
  }

  finalizarRequisicao(): void {
    this.pendentes.update((quantidade) => Math.max(0, quantidade - 1));
  }

  registrarSucesso(agora = new Date()): void {
    this.conexao.set('online');
    this.ultimoErro.set(null);
    this.ultimoSucesso.set(agora);
  }

  registrarFalha(erro: ErroApi): void {
    if (erro.transitorio) {
      this.conexao.set('offline');
      this.ultimoErro.set(erro.message);
      return;
    }
    this.conexao.set('online');
    this.ultimoErro.set(null);
  }
}