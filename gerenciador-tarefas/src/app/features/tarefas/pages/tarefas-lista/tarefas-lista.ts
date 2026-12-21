import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Params, Router } from '@angular/router';
import { map } from 'rxjs';
import { Header } from '../../../../core/layout/header/header';
import { TaskCard } from '../../components/task-card/task-card';
import { TaskFilter } from '../../components/task-filter/task-filter';
import { TaskForm } from '../../components/task-form/task-form';
import {
  Etiqueta,
  FiltroTarefas,
  StatusPrazo,
  StatusTarefa,
  Tarefa,
} from '../../../../shared/models/tarefa.model';
import { filtrarTarefas, ordenarPorUrgencia, possuiFiltro } from '../../../../shared/models/tarefa.regras';
import { TarefasService } from '../../data/tarefas.service';

const DURACAO_AVISO_MS = 4000;

/** Aceita só valores conhecidos do enum; qualquer outro texto na URL vira "Todas". */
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

/** Valores `null` são omitidos pelo Router, mantendo a URL limpa. */
function paraQueryParams({ status, statusPrazo, etiqueta, busca }: FiltroTarefas): Params {
  return { status, prazo: statusPrazo, etiqueta, busca: busca || null };
}

@Component({
  selector: 'app-tarefas-lista',
  imports: [Header, TaskForm, TaskFilter, TaskCard],
  templateUrl: './tarefas-lista.html',
  styleUrl: './tarefas-lista.css',
})
export class TarefasLista {
  private readonly router = inject(Router);
  private readonly rota = inject(ActivatedRoute);
  private temporizadorAviso?: ReturnType<typeof setTimeout>;

  protected readonly tarefas = inject(TarefasService);
  protected readonly filtro = toSignal(this.rota.queryParamMap.pipe(map(lerFiltro)), {
    requireSync: true,
  });
  protected readonly filtrando = computed(() => possuiFiltro(this.filtro()));
  protected readonly visiveis = computed(() =>
    ordenarPorUrgencia(filtrarTarefas(this.tarefas.tarefas(), this.filtro())),
  );
  protected readonly aviso = signal<string | null>(null);

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.temporizadorAviso));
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

  protected adicionar(tarefa: Tarefa): void {
    this.tarefas.adicionar(tarefa);
    const visivel = this.visiveis().some(({ id }) => id === tarefa.id);
    this.mostrarAviso(
      visivel ? 'Tarefa criada.' : 'Tarefa criada, mas oculta pelos filtros atuais.',
    );
  }

  protected abrirDetalhes(id: string): void {
    this.router.navigate(['/tarefas', id], { queryParamsHandling: 'preserve' });
  }

  private mostrarAviso(mensagem: string): void {
    clearTimeout(this.temporizadorAviso);
    this.aviso.set(mensagem);
    this.temporizadorAviso = setTimeout(() => this.aviso.set(null), DURACAO_AVISO_MS);
  }
}
