import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { apiErrorInterceptor } from '../../../core/interceptors/api-error.interceptor';
import { ErroApi } from '../../../core/interceptors/erro-api';
import {
  PrioridadeTarefa,
  StatusTarefa,
  Tarefa,
  TarefaDto,
} from '../../../shared/models/tarefa.model';
import { ESPERA_BASE_MS, TarefasApi } from './tarefas.api';

const url = environment.apiUrl;

const dto: TarefaDto = {
  id: 'tarefa-1',
  titulo: 'Simular lógica do robô no Quartus',
  descricao: null,
  status: StatusTarefa.Pendente,
  prioridade: PrioridadeTarefa.Alta,
  etiquetas: ['FPGA'],
  prazo: '2026-12-22',
  criadaEm: new Date(2026, 11, 20).toISOString(),
  concluidaEm: null,
};

const tarefa: Tarefa = {
  id: 'tarefa-1',
  titulo: 'Simular lógica do robô no Quartus',
  status: StatusTarefa.Concluida,
  prioridade: PrioridadeTarefa.Alta,
  etiquetas: ['FPGA'],
  prazo: new Date(2026, 11, 22),
  criadaEm: new Date(2026, 11, 20),
  concluidaEm: new Date(2026, 11, 21, 15),
};

describe('TarefasApi', () => {
  let api: TarefasApi;
  let controle: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([apiErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    api = TestBed.inject(TarefasApi);
    controle = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    controle.verify();
    vi.useRealTimers();
  });

  it('lista as tarefas convertendo o prazo para data local', async () => {
    const resposta = firstValueFrom(api.listar());
    controle.expectOne({ method: 'GET', url }).flush([dto]);
    const [lida] = await resposta;
    expect(lida.prazo?.getDate()).toBe(22);
    expect(lida.descricao).toBeUndefined();
  });

  it('busca uma tarefa pelo id', async () => {
    const resposta = firstValueFrom(api.buscarPorId('tarefa-1'));
    controle.expectOne({ method: 'GET', url: `${url}/tarefa-1` }).flush(dto);
    expect((await resposta).titulo).toBe(dto.titulo);
  });

  it('cria sem enviar o id e usa o id gerado pela API', async () => {
    const resposta = firstValueFrom(api.criar({ ...tarefa, id: 'provisorio' }));
    const requisicao = controle.expectOne({ method: 'POST', url });
    expect(requisicao.request.body).not.toHaveProperty('id');
    expect(requisicao.request.body).toMatchObject({ descricao: null, prazo: '2026-12-22' });
    requisicao.flush({ ...dto, id: 'a1b2' });
    expect((await resposta).id).toBe('a1b2');
  });

  it('atualiza com PUT enviando o objeto completo e null nos campos vazios', async () => {
    const reaberta: Tarefa = { ...tarefa, status: StatusTarefa.Pendente, concluidaEm: undefined };
    const resposta = firstValueFrom(api.atualizar(reaberta));
    const requisicao = controle.expectOne({ method: 'PUT', url: `${url}/tarefa-1` });
    expect(requisicao.request.body).toEqual({ ...dto, concluidaEm: null });
    requisicao.flush(requisicao.request.body);
    expect((await resposta).concluidaEm).toBeUndefined();
  });

  it('remove pelo id', async () => {
    const resposta = firstValueFrom(api.remover('tarefa-1'));
    controle.expectOne({ method: 'DELETE', url: `${url}/tarefa-1` }).flush({});
    await expect(resposta).resolves.toBeUndefined();
  });

  it('protege o id na URL', async () => {
    const resposta = firstValueFrom(api.remover('a/b'));
    controle.expectOne(`${url}/a%2Fb`).flush({});
    await resposta;
  });

  it('repete a leitura em falhas transitórias antes de desistir', async () => {
    vi.useFakeTimers();
    const resposta = firstValueFrom(api.listar());
    controle.expectOne(url).flush(null, { status: 503, statusText: 'Indisponível' });
    vi.advanceTimersByTime(ESPERA_BASE_MS);
    controle.expectOne(url).flush(null, { status: 503, statusText: 'Indisponível' });
    vi.advanceTimersByTime(ESPERA_BASE_MS * 2);
    controle.expectOne(url).flush([dto]);
    expect(await resposta).toHaveLength(1);
  });

  it('não repete a leitura quando o erro não é transitório', async () => {
    const resposta = firstValueFrom(api.buscarPorId('inexistente')).catch((e: unknown) => e);
    controle.expectOne(`${url}/inexistente`).flush(null, { status: 404, statusText: 'Not Found' });
    expect(await resposta).toMatchObject({ status: 404 });
    controle.expectNone(`${url}/inexistente`);
  });

  it('não repete escritas: uma falha no POST gera uma única chamada', async () => {
    const resposta = firstValueFrom(api.criar(tarefa)).catch((e: unknown) => e);
    controle.expectOne({ method: 'POST', url }).flush(null, { status: 503, statusText: 'Erro' });
    expect(await resposta).toBeInstanceOf(ErroApi);
    controle.expectNone(url);
  });

  it('recusa dados inválidos vindos da API', async () => {
    const resposta = firstValueFrom(api.listar()).catch((e: unknown) => e);
    controle.expectOne(url).flush([{ ...dto, prazo: '2026-02-30' }]);
    expect(await resposta).toBeInstanceOf(ErroApi);
  });
});