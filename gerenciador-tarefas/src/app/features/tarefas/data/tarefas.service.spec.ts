import { TestBed } from '@angular/core/testing';
import { Observable, Subject } from 'rxjs';
import { ErroApi } from '../../../core/interceptors/erro-api';
import { NotificacaoService } from '../../../core/notificacoes/notificacao.service';
import { PrioridadeTarefa, StatusTarefa, Tarefa } from '../../../shared/models/tarefa.model';
import { TarefasApiFake } from '../../../../testing/tarefas-api.fake';
import { TarefasApi } from './tarefas.api';
import { TarefasService } from './tarefas.service';

describe('TarefasService', () => {
  let api: TarefasApiFake;
  let servico: TarefasService;
  let notificacoes: NotificacaoService;

  beforeEach(() => {
    api = new TarefasApiFake();
    TestBed.configureTestingModule({ providers: [{ provide: TarefasApi, useValue: api }] });
    servico = TestBed.inject(TarefasService);
    notificacoes = TestBed.inject(NotificacaoService);
  });

  describe('carga', () => {
    it('busca uma única vez, mesmo chamado pela lista e pelo detalhe', () => {
      servico.carregar();
      servico.carregar();
      expect(api.chamadasListar).toBe(1);
      expect(servico.carregada()).toBe(true);
      expect(servico.tarefas()).toHaveLength(5);
    });

    it('expõe o erro e permite tentar de novo', () => {
      api.erroListagem = new ErroApi('API fora do ar.');
      servico.carregar();
      expect(servico.erro()).toBe('API fora do ar.');
      expect(servico.carregada()).toBe(false);

      api.erroListagem = null;
      servico.tentarNovamente();
      expect(servico.erro()).toBeNull();
      expect(servico.carregada()).toBe(true);
    });

    it('mantém os dados já carregados quando uma nova busca falha', () => {
      servico.carregar();
      api.erroListagem = new ErroApi('API fora do ar.');
      servico.tentarNovamente();
      expect(servico.tarefas()).toHaveLength(5);
      expect(servico.carregada()).toBe(true);
      expect(servico.erro()).toBe('API fora do ar.');
    });

    it('calcula o radar de urgência só com tarefas em aberto', () => {
      servico.carregar();
      const resumo = servico.resumoUrgencia();
      expect(Object.values(resumo).reduce((total, valor) => total + valor, 0)).toBe(4);
    });
  });

  describe('criação', () => {
    beforeEach(() => servico.carregar());

    it('valida antes de chamar a API', async () => {
      const resultado = await servico.criar({ titulo: 'ab', prioridade: PrioridadeTarefa.Alta });
      expect(resultado.ok).toBe(false);
      expect(api.tarefas).toHaveLength(5);
    });

    it('usa o id devolvido pela API', async () => {
      const resultado = await servico.criar({
        titulo: 'Gravar vídeo',
        prioridade: PrioridadeTarefa.Alta,
      });
      expect(resultado.ok && resultado.dados.id).toBe('gerada-100');
      expect(servico.obterVisao('gerada-100')?.pendente).toBe(true);
    });

    it('devolve a mensagem da API quando a criação falha', async () => {
      api.erroEscrita = new ErroApi('API fora do ar.');
      const resultado = await servico.criar({
        titulo: 'Gravar vídeo',
        prioridade: PrioridadeTarefa.Alta,
      });
      expect(resultado).toEqual({ ok: false, erro: 'API fora do ar.' });
      expect(servico.criando()).toBe(false);
    });
  });

  describe('mutações', () => {
    beforeEach(() => servico.carregar());

    it('marca a tarefa como salvando até a API responder', async () => {
      const resposta = new Subject<Tarefa>();
      api.atualizar = (tarefa): Observable<Tarefa> => {
        queueMicrotask(() => {
          resposta.next(tarefa);
          resposta.complete();
        });
        return resposta;
      };

      const operacao = servico.alternarConclusao('tarefa-3');
      expect(servico.salvando('tarefa-3')).toBe(true);
      expect(servico.resumoSincronia().salvando).toBe(1);
      expect(await servico.iniciar('tarefa-3')).toBe(false);

      expect(await operacao).toBe(true);
      expect(servico.salvando('tarefa-3')).toBe(false);
      expect(servico.obterVisao('tarefa-3')?.concluida).toBe(true);
    });

    it('envia a tarefa reaberta sem data de conclusão', async () => {
      await servico.alternarConclusao('tarefa-4');
      expect(api.ultimaAtualizacao?.status).toBe(StatusTarefa.Pendente);
      expect(api.ultimaAtualizacao?.concluidaEm).toBeUndefined();
    });

    it('edita validando título e prazo', async () => {
      const invalido = await servico.editar('tarefa-1', {
        titulo: 'x',
        prioridade: PrioridadeTarefa.Baixa,
      });
      expect(invalido.ok).toBe(false);

      const editado = await servico.editar('tarefa-1', {
        titulo: '  Simular no ModelSim  ',
        prioridade: PrioridadeTarefa.Baixa,
        prazo: '2026-12-30',
      });
      expect(editado.ok).toBe(true);
      expect(servico.obterVisao('tarefa-1')?.tarefa).toMatchObject({
        titulo: 'Simular no ModelSim',
        prioridade: PrioridadeTarefa.Baixa,
        status: StatusTarefa.EmAndamento,
      });
    });

    it('notifica a regra de domínio que impede a ação', async () => {
      expect(await servico.iniciar('tarefa-4')).toBe(false);
      expect(notificacoes.notificacoes()[0]).toMatchObject({ tipo: 'erro' });
    });

    it('remove e trata 404 como já removida', async () => {
      api.remover = () => new Observable((assinante) => assinante.error(new ErroApi('x', 404)));
      expect(await servico.remover('tarefa-2')).toBe(true);
      expect(servico.obterVisao('tarefa-2')).toBeUndefined();
    });
  });

  describe('falhas de sincronia', () => {
    beforeEach(() => servico.carregar());

    it('registra a falha, avisa e mantém a tarefa como estava', async () => {
      api.erroEscrita = new ErroApi('API fora do ar.');
      expect(await servico.alternarConclusao('tarefa-3')).toBe(false);

      expect(servico.falhaDe('tarefa-3')).toBe('API fora do ar.');
      expect(servico.resumoSincronia().comFalha).toBe(1);
      expect(servico.obterVisao('tarefa-3')?.concluida).toBe(false);
      expect(notificacoes.notificacoes()[0]).toMatchObject({
        tipo: 'erro',
        mensagem: 'API fora do ar.',
      });
    });

    it('reenvia a alteração que falhou e limpa a marcação', async () => {
      api.erroEscrita = new ErroApi('API fora do ar.');
      await servico.alternarConclusao('tarefa-3');
      await servico.remover('tarefa-5');
      expect(servico.resumoSincronia().comFalha).toBe(2);

      api.erroEscrita = null;
      await servico.repetirFalhas();
      expect(servico.resumoSincronia().comFalha).toBe(0);
      expect(servico.obterVisao('tarefa-3')?.concluida).toBe(true);
      expect(servico.obterVisao('tarefa-5')).toBeUndefined();
    });

    it('retira da lista a tarefa que não existe mais na API', async () => {
      api.erroEscrita = new ErroApi('Não encontrada.', 404);
      expect(await servico.iniciar('tarefa-2')).toBe(false);
      expect(servico.obterVisao('tarefa-2')).toBeUndefined();
      expect(servico.falhaDe('tarefa-2')).toBeNull();
    });

    it('descarta falhas de tarefas que sumiram após recarregar', async () => {
      api.erroEscrita = new ErroApi('API fora do ar.');
      await servico.iniciar('tarefa-2');
      api.tarefas = api.tarefas.filter((tarefa) => tarefa.id !== 'tarefa-2');
      servico.tentarNovamente();
      expect(servico.resumoSincronia().comFalha).toBe(0);
    });
  });
});