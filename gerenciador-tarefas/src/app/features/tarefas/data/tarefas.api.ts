import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, retry, throwError, timer } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { ErroApi } from '../../../core/interceptors/erro-api';
import { Tarefa, TarefaDto } from '../../../shared/models/tarefa.model';
import { deDto, paraDto } from '../../../shared/models/tarefa.regras';

export const TENTATIVAS_EXTRAS_LEITURA = 2;
export const ESPERA_BASE_MS = 400;

@Injectable({ providedIn: 'root' })
export class TarefasApi {
  private readonly http = inject(HttpClient);
  private readonly url = environment.apiUrl;

  listar(): Observable<Tarefa[]> {
    return this.http.get<TarefaDto[]>(this.url).pipe(
      retry({ count: TENTATIVAS_EXTRAS_LEITURA, delay: esperarSeTransitorio }),
      map((dtos) => dtos.map(lerDto)),
    );
  }

  buscarPorId(id: string): Observable<Tarefa> {
    return this.http
      .get<TarefaDto>(this.urlDe(id))
      .pipe(retry({ count: TENTATIVAS_EXTRAS_LEITURA, delay: esperarSeTransitorio }), map(lerDto));
  }

  criar(tarefa: Tarefa): Observable<Tarefa> {
    const { id: _idProvisorio, ...dados } = paraDto(tarefa);
    return this.http.post<TarefaDto>(this.url, dados).pipe(map(lerDto));
  }

  atualizar(tarefa: Tarefa): Observable<Tarefa> {
    return this.http.put<TarefaDto>(this.urlDe(tarefa.id), paraDto(tarefa)).pipe(map(lerDto));
  }

  remover(id: string): Observable<void> {
    return this.http.delete<unknown>(this.urlDe(id)).pipe(map(() => undefined));
  }

  private urlDe(id: string): string {
    return `${this.url}/${encodeURIComponent(id)}`;
  }
}

function esperarSeTransitorio(erro: unknown, tentativa: number): Observable<number> {
  return erro instanceof ErroApi && erro.transitorio
    ? timer(ESPERA_BASE_MS * tentativa)
    : throwError(() => erro);
}

function lerDto(dto: TarefaDto): Tarefa {
  const resultado = deDto(dto);
  if (!resultado.ok) {
    throw new ErroApi(`A API devolveu uma tarefa inválida: ${resultado.erro}`);
  }
  return resultado.dados;
}