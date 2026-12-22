import { HttpErrorResponse, HttpRequest, HttpResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { BancoDemoService, CHAVE_BANCO_DEMO, montarTarefasDeExemplo } from './banco-demo.service';

type Registro = Record<string, unknown> & { id: string };

describe('BancoDemoService', () => {
  const url = environment.apiUrl;

  function banco(): BancoDemoService {
    return TestBed.inject(BancoDemoService);
  }

  function corpo<T>(resposta: HttpResponse<unknown> | HttpErrorResponse): T {
    expect(resposta).toBeInstanceOf(HttpResponse);
    return (resposta as HttpResponse<T>).body as T;
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('monta os exemplos do seed com datas relativas ao dia local', () => {
    const hoje = new Date(2026, 11, 22, 23, 30);
    const tarefas = montarTarefasDeExemplo(hoje);
    const venceHoje = tarefas.find((tarefa) => tarefa['id'] === 'tarefa-2');

    expect(tarefas.length).toBeGreaterThan(0);
    expect(venceHoje?.['prazo']).toBe('2026-12-22');
    expect(tarefas.every((tarefa) => !('prazoEmDias' in tarefa))).toBe(true);
  });

  it('lista, cria, atualiza e remove como o JSON Server', () => {
    const lista = corpo<Registro[]>(banco().responder(new HttpRequest('GET', url)));
    const total = lista.length;

    const criada = corpo<Registro>(
      banco().responder(new HttpRequest('POST', url, { titulo: 'Nova', status: 'PENDENTE' })),
    );
    expect(criada.id).toMatch(/^demo-/);

    const atualizada = corpo<Registro>(
      banco().responder(new HttpRequest('PUT', `${url}/${criada.id}`, { titulo: 'Editada' })),
    );
    expect(atualizada).toEqual({ titulo: 'Editada', id: criada.id });
    expect(
      corpo<Registro>(banco().responder(new HttpRequest('GET', `${url}/${criada.id}`))),
    ).toEqual(atualizada);

    banco().responder(new HttpRequest('DELETE', `${url}/${criada.id}`));
    expect(corpo<Registro[]>(banco().responder(new HttpRequest('GET', url)))).toHaveLength(total);
  });

  it('responde 404 para tarefa inexistente', () => {
    const resposta = banco().responder(new HttpRequest('DELETE', `${url}/nao-existe`));
    expect(resposta).toBeInstanceOf(HttpErrorResponse);
    expect((resposta as HttpErrorResponse).status).toBe(404);
  });

  it('guarda os dados no localStorage e recupera em uma nova visita', () => {
    banco().responder(new HttpRequest('POST', url, { titulo: 'Persistida' }));
    const salvos = JSON.parse(localStorage.getItem(CHAVE_BANCO_DEMO)!) as Registro[];
    expect(salvos.some((tarefa) => tarefa['titulo'] === 'Persistida')).toBe(true);

    TestBed.resetTestingModule();
    const lista = corpo<Registro[]>(banco().responder(new HttpRequest('GET', url)));
    expect(lista.some((tarefa) => tarefa['titulo'] === 'Persistida')).toBe(true);
  });

  it('volta aos exemplos quando o armazenamento está corrompido', () => {
    localStorage.setItem(CHAVE_BANCO_DEMO, '{quebrado');
    const lista = corpo<Registro[]>(banco().responder(new HttpRequest('GET', url)));
    expect(lista).toHaveLength(montarTarefasDeExemplo().length);
  });
});