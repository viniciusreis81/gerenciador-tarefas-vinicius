import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TEMPO_LIMITE_API_MS, apiErrorInterceptor } from './api-error.interceptor';
import { ErroApi, mensagemDeErro } from './erro-api';

describe('apiErrorInterceptor', () => {
  let http: HttpClient;
  let controle: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    controle = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    controle.verify();
    vi.useRealTimers();
  });

  async function falharCom(status: number): Promise<ErroApi> {
    const resposta = firstValueFrom(http.get(environment.apiUrl));
    controle.expectOne(environment.apiUrl).flush(null, { status, statusText: 'Erro' });
    return resposta.then(
      () => {
        throw new Error('A requisição deveria falhar.');
      },
      (erro: ErroApi) => erro,
    );
  }

  it('deixa passar respostas de sucesso sem alteração', async () => {
    const resposta = firstValueFrom(http.get<string[]>(environment.apiUrl));
    controle.expectOne(environment.apiUrl).flush(['ok']);
    expect(await resposta).toEqual(['ok']);
  });

  it('traduz API fora do ar em ErroApi com status 0', async () => {
    const resposta = firstValueFrom(http.get(environment.apiUrl));
    controle.expectOne(environment.apiUrl).error(new ProgressEvent('error'));
    const erro = await resposta.catch((e: unknown) => e);
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro).toMatchObject({ status: 0, transitorio: true });
    expect(mensagemDeErro(erro)).toContain('npm run api');
  });

  it('mantém o status 404 para o service decidir o que fazer', async () => {
    const erro = await falharCom(404);
    expect(erro).toBeInstanceOf(ErroApi);
    expect(erro.status).toBe(404);
    expect(erro.transitorio).toBe(false);
  });

  it('marca erros 5xx como transitórios', async () => {
    const erro = await falharCom(503);
    expect(erro.status).toBe(503);
    expect(erro.transitorio).toBe(true);
  });

  it('não repete a requisição: uma falha gera uma única chamada', async () => {
    await falharCom(500);
    controle.expectNone(environment.apiUrl);
  });

  it('encerra a requisição quando a API não responde no tempo limite', async () => {
    vi.useFakeTimers();
    const resposta = firstValueFrom(http.get(environment.apiUrl)).catch((e: unknown) => e);
    const requisicao = controle.expectOne(environment.apiUrl);
    vi.advanceTimersByTime(TEMPO_LIMITE_API_MS);
    const erro = await resposta;
    expect(erro).toBeInstanceOf(ErroApi);
    expect(mensagemDeErro(erro)).toBe('A API demorou demais para responder.');
    expect(requisicao.cancelled).toBe(true);
  });

  it('não interfere em requisições para outros endereços', async () => {
    const resposta = firstValueFrom(http.get('/assets/config.json')).catch((e: unknown) => e);
    controle.expectOne('/assets/config.json').flush(null, { status: 404, statusText: 'Erro' });
    expect(await resposta).not.toBeInstanceOf(ErroApi);
  });
});

describe('mensagemDeErro', () => {
  it('usa uma mensagem genérica para erros desconhecidos', () => {
    expect(mensagemDeErro(new Error('detalhe interno'))).toBe('Algo deu errado. Tente novamente.');
  });
});