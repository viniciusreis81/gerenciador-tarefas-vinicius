import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { DOCUMENT, Injectable, inject } from '@angular/core';
import seed from '../../../../db.seed.json';
import { environment } from '../../../environments/environment';

export const CHAVE_BANCO_DEMO = 'tarefas-demo';

type Registro = Record<string, unknown> & { id: string };

interface TarefaSeed {
  readonly id: string;
  readonly descricao?: string;
  readonly prazoEmDias?: number;
  readonly criadaHaDias: number;
  readonly concluidaHaDias?: number;
  readonly [campo: string]: unknown;
}

export function montarTarefasDeExemplo(hoje = new Date()): Registro[] {
  const dia = (deslocamento: number) =>
    new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + deslocamento);
  const dataLocal = (data: Date) =>
    [data.getFullYear(), data.getMonth() + 1, data.getDate()]
      .map((parte) => String(parte).padStart(2, '0'))
      .join('-');

  return (seed.tarefas as TarefaSeed[]).map(
    ({ prazoEmDias, criadaHaDias, concluidaHaDias, ...tarefa }) => ({
      ...tarefa,
      descricao: tarefa.descricao ?? null,
      prazo: prazoEmDias === undefined ? null : dataLocal(dia(prazoEmDias)),
      criadaEm: dia(-criadaHaDias).toISOString(),
      concluidaEm: concluidaHaDias === undefined ? null : dia(-concluidaHaDias).toISOString(),
    }),
  );
}

@Injectable({ providedIn: 'root' })
export class BancoDemoService {
  private readonly armazenamento = inject(DOCUMENT).defaultView?.localStorage ?? null;
  private registros = this.ler();

  responder(requisicao: HttpRequest<unknown>): HttpResponse<unknown> | HttpErrorResponse {
    const caminho = requisicao.url.slice(environment.apiUrl.length);
    const id = caminho.startsWith('/') ? decodeURIComponent(caminho.slice(1)) : null;
    const indice = id === null ? -1 : this.registros.findIndex((registro) => registro.id === id);
    const naoEncontrado = () => this.erro(requisicao.url, 404, 'Not Found');

    switch (requisicao.method) {
      case 'GET':
        if (id === null) {
          return this.ok(requisicao.url, this.registros);
        }
        return indice < 0 ? naoEncontrado() : this.ok(requisicao.url, this.registros[indice]);
      case 'POST': {
        const criado = { ...(requisicao.body as object), id: this.novoId() };
        this.salvar([...this.registros, criado]);
        return this.ok(requisicao.url, criado, 201);
      }
      case 'PUT': {
        if (indice < 0 || id === null) {
          return naoEncontrado();
        }
        const atualizado = { ...(requisicao.body as object), id };
        this.salvar(this.registros.map((registro, i) => (i === indice ? atualizado : registro)));
        return this.ok(requisicao.url, atualizado);
      }
      case 'DELETE': {
        if (indice < 0) {
          return naoEncontrado();
        }
        const removido = this.registros[indice];
        this.salvar(this.registros.filter((_, i) => i !== indice));
        return this.ok(requisicao.url, removido);
      }
      default:
        return this.erro(requisicao.url, 405, 'Method Not Allowed');
    }
  }

  private ok(url: string, body: unknown, status = 200): HttpResponse<unknown> {
    return new HttpResponse({ url, status, body: structuredClone(body) });
  }

  private erro(url: string, status: number, statusText: string): HttpErrorResponse {
    return new HttpErrorResponse({ url, status, statusText });
  }

  private novoId(): string {
    return `demo-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  private ler(): Registro[] {
    try {
      const salvo = JSON.parse(this.armazenamento?.getItem(CHAVE_BANCO_DEMO) ?? 'null');
      if (Array.isArray(salvo)) {
        return salvo;
      }
    } catch {
      return montarTarefasDeExemplo();
    }
    return montarTarefasDeExemplo();
  }

  private salvar(registros: Registro[]): void {
    this.registros = registros;
    try {
      this.armazenamento?.setItem(CHAVE_BANCO_DEMO, JSON.stringify(registros));
    } catch {
      return;
    }
  }
}