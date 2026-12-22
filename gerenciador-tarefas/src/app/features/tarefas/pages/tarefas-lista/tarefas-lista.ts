import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Params, Router } from '@angular/router';
import { map } from 'rxjs';
import { Header } from '../../../../core/layout/header/header';
import { ResumoUrgencia } from '../../components/resumo-urgencia/resumo-urgencia';
import { NotificacaoService } from '../../../../core/notificacoes/notificacao.service';
import { SaudeApiService } from '../../../../core/saude-api/saude-api.service';
import { StatusApi } from '../../../../shared/components/status-api/status-api';
import { TaskCard } from '../../components/task-card/task-card';
import { TaskFilter } from '../../components/task-filter/task-filter';
import { TaskForm } from '../../components/task-form/task-form';
import {
  Etiqueta,
  FiltroTarefas,
  NovaTarefa,
  StatusPrazo,
  StatusTarefa,
} from '../../../../shared/models/tarefa.model';
import { possuiFiltro } from '../../../../shared/models/tarefa.regras';
import { TarefasService } from '../../data/tarefas.service';

function valorDoEnum<T extends string>(opcoes: Record<string, T>, valor: string | null): T | null {
  return Object.values(opcoes).find((opcao) => opcao === valor) ?? null;
}

function lerFiltro(parametros: ParamMap): FiltroTarefas {
  return {
    status: valorDoEnum(StatusTarefa, parametros.get('status')),
    statusPrazo: valorDoEnum(StatusPrazo, parametros.get('prazo')),
    etiqueta: parametros.get('etiqueta') || null,
    busca: parametros.get('busca') ?? '',
  };
}

function paraQueryParams({ status, statusPrazo, etiqueta, busca }: FiltroTarefas): Params {
  return { status, prazo: statusPrazo, etiqueta, busca: busca || null };
}

@Component({
  selector: 'app-tarefas-lista',
  imports: [Header, ResumoUrgencia, StatusApi, TaskForm, TaskFilter, TaskCard],
  templateUrl: './tarefas-lista.html',
  styleUrl: './tarefas-lista.css',
})
export class TarefasLista {
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);
  private readonly notificacoes = inject(NotificacaoService);
  private readonly formulario = viewChild(TaskForm);

  protected readonly tarefas = inject(TarefasService);
  protected readonly saude = inject(SaudeApiService);
  protected readonly filtro = toSignal(this.rota.queryParamMap.pipe(map(lerFiltro)), {
    requireSync: true,
  });
  protected readonly filtrando = computed(() => possuiFiltro(this.filtro()));
  protected readonly visiveis = computed(() => this.tarefas.filtrar(this.filtro()));
  protected readonly erroCriacao = signal<string | null>(null);

  constructor() {
    this.tarefas.carregar();
  }

  protected alterarFiltro(filtro: FiltroTarefas): void {
    this.router.navigate([], {
      relativeTo: this.rota,
      queryParams: paraQueryParams(filtro),
      replaceUrl: true,
    });
  }

  protected filtrarPorEtiqueta(etiqueta: Etiqueta): void {
    this.alterarFiltro({ ...this.filtro(), etiqueta });
  }

  protected async adicionar(dados: NovaTarefa): Promise<void> {
    this.erroCriacao.set(null);
    const resultado = await this.tarefas.criar(dados);
    if (!resultado.ok) {
      this.erroCriacao.set(resultado.erro);
      return;
    }

    this.formulario()?.limpar();
    const visivel = this.visiveis().some(({ tarefa }) => tarefa.id === resultado.dados.id);
    this.notificacoes.sucesso(
      visivel ? 'Tarefa criada.' : 'Tarefa criada, mas oculta pelos filtros atuais.',
    );
  }

  protected async remover(id: string): Promise<void> {
    if (await this.tarefas.remover(id)) {
      this.notificacoes.sucesso('Tarefa excluída.');
    }
  }

  protected abrirDetalhes(id: string): void {
    this.router.navigate(['/tarefas', id], { queryParamsHandling: 'preserve' });
  }
}