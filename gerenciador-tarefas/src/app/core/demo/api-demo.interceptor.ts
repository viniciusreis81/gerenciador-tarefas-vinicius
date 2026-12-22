import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { defer, delay, mergeMap, of, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { BancoDemoService } from './banco-demo.service';

export const ATRASO_DEMO_MS = 250;

export const apiDemoInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  if (!requisicao.url.startsWith(environment.apiUrl)) {
    return proximo(requisicao);
  }

  const banco = inject(BancoDemoService);

  return defer(() => of(banco.responder(requisicao))).pipe(
    delay(ATRASO_DEMO_MS),
    mergeMap((resposta) =>
      resposta instanceof HttpErrorResponse ? throwError(() => resposta) : of(resposta),
    ),
  );
};