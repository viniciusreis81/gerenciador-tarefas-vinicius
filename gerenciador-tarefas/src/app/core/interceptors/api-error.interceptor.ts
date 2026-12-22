import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { TimeoutError, catchError, defer, finalize, tap, throwError, timeout } from 'rxjs';
import { environment } from '../../../environments/environment';
import { SaudeApiService } from '../saude-api/saude-api.service';
import { ErroApi } from './erro-api';

export const TEMPO_LIMITE_API_MS = 5000;

export const apiErrorInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  if (!requisicao.url.startsWith(environment.apiUrl)) {
    return proximo(requisicao);
  }

  const saude = inject(SaudeApiService);

  return defer(() => {
    saude.iniciarRequisicao();
    return proximo(requisicao);
  }).pipe(
    timeout(TEMPO_LIMITE_API_MS),
    tap((evento) => {
      if (evento instanceof HttpResponse) {
        saude.registrarSucesso();
      }
    }),
    catchError((erro: unknown) => {
      const erroApi = traduzirErro(erro);
      saude.registrarFalha(erroApi);
      return throwError(() => erroApi);
    }),
    finalize(() => saude.finalizarRequisicao()),
  );
};

function traduzirErro(erro: unknown): ErroApi {
  if (erro instanceof TimeoutError) {
    return new ErroApi('A API demorou demais para responder.');
  }
  if (!(erro instanceof HttpErrorResponse)) {
    return new ErroApi('Erro inesperado ao falar com a API.');
  }
  if (erro.status === 0) {
    return new ErroApi(
      environment.production
        ? 'Não foi possível conectar ao servidor.'
        : 'Não foi possível conectar à API. Ela está rodando? (npm run api)',
    );
  }
  if (erro.status === 404) {
    return new ErroApi('A tarefa não foi encontrada na API.', 404);
  }
  if (erro.status >= 500) {
    return new ErroApi('A API encontrou um erro interno. Tente novamente.', erro.status);
  }
  return new ErroApi(`A API recusou a operação (HTTP ${erro.status}).`, erro.status);
}