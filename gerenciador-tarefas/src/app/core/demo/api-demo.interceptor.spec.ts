import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { apiErrorInterceptor } from '../interceptors/api-error.interceptor';
import { ErroApi } from '../interceptors/erro-api';
import { SaudeApiService } from '../saude-api/saude-api.service';
import { apiDemoInterceptor } from './api-demo.interceptor';

describe('apiDemoInterceptor', () => {
  let http: HttpClient;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([apiErrorInterceptor, apiDemoInterceptor]))],
    });
    http = TestBed.inject(HttpClient);
  });

  afterEach(() => localStorage.clear());

  it('responde a API sem rede e mantém a saúde da API atualizada', async () => {
    const saude = TestBed.inject(SaudeApiService);
    const pedido = firstValueFrom(http.get<unknown[]>(environment.apiUrl));
    expect(saude.estado()).toBe('sincronizando');

    const tarefas = await pedido;
    expect(tarefas.length).toBeGreaterThan(0);
    expect(saude.estado()).toBe('online');
  });

  it('entrega o 404 traduzido pelo interceptor de erros', async () => {
    const erro = await firstValueFrom(http.get(`${environment.apiUrl}/nao-existe`)).catch(
      (falha: unknown) => falha,
    );
    expect(erro).toBeInstanceOf(ErroApi);
    expect((erro as ErroApi).status).toBe(404);
  });
});