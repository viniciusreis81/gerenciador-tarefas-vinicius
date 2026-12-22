import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { apiErrorInterceptor } from '../interceptors/api-error.interceptor';
import { SaudeApiService } from './saude-api.service';

describe('SaudeApiService com o interceptor', () => {
  let http: HttpClient;
  let controle: HttpTestingController;
  let saude: SaudeApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controle = TestBed.inject(HttpTestingController);
    saude = TestBed.inject(SaudeApiService);
  });

  afterEach(() => controle.verify());

  it('começa sem saber o estado da API', () => {
    expect(saude.estado()).toBe('desconhecido');
    expect(saude.ultimaSincronizacao()).toBeNull();
  });

  it('fica sincronizando durante a requisição e online depois da resposta', async () => {
    const resposta = firstValueFrom(http.get(environment.apiUrl));
    expect(saude.estado()).toBe('sincronizando');

    controle.expectOne(environment.apiUrl).flush([]);
    await resposta;
    expect(saude.estado()).toBe('online');
    expect(saude.ultimaSincronizacao()).toBeInstanceOf(Date);
  });

  it('fica offline com a mensagem do erro quando a API não responde', async () => {
    const resposta = firstValueFrom(http.get(environment.apiUrl)).catch(() => undefined);
    controle.expectOne(environment.apiUrl).error(new ProgressEvent('error'));
    await resposta;
    expect(saude.estado()).toBe('offline');
    expect(saude.offline()).toBe(true);
    expect(saude.mensagem()).toContain('npm run api');
  });

  it('volta para online quando uma nova requisição funciona', async () => {
    const falha = firstValueFrom(http.get(environment.apiUrl)).catch(() => undefined);
    controle.expectOne(environment.apiUrl).flush(null, { status: 503, statusText: 'Erro' });
    await falha;

    const sucesso = firstValueFrom(http.get(environment.apiUrl));
    controle.expectOne(environment.apiUrl).flush([]);
    await sucesso;
    expect(saude.estado()).toBe('online');
    expect(saude.mensagem()).toBeNull();
  });

  it('considera a API online quando ela responde com erro de cliente, como 404', async () => {
    const resposta = firstValueFrom(http.get(`${environment.apiUrl}/x`)).catch(() => undefined);
    controle.expectOne(`${environment.apiUrl}/x`).flush(null, { status: 404, statusText: 'Erro' });
    await resposta;
    expect(saude.estado()).toBe('online');
  });

  it('ignora requisições que não são da API', async () => {
    const resposta = firstValueFrom(http.get('/assets/config.json'));
    expect(saude.estado()).toBe('desconhecido');
    controle.expectOne('/assets/config.json').flush({});
    await resposta;
    expect(saude.estado()).toBe('desconhecido');
  });
});