import { Injectable, computed, signal } from '@angular/core';
import { StatusTarefa, Tarefa } from '../../../shared/models/tarefa.model';
import {
  alternarConclusao,
  contarPorStatus,
  contarPorStatusPrazo,
  iniciarTarefa,
  listarEtiquetas,
} from '../../../shared/models/tarefa.regras';
import { TAREFAS_INICIAIS } from './tarefas-iniciais';

/** Fonte única das tarefas em memória, compartilhada entre a lista e o detalhe. */
@Injectable({ providedIn: 'root' })
export class TarefasService {
  private readonly lista = signal<readonly Tarefa[]>(TAREFAS_INICIAIS);

  readonly tarefas = this.lista.asReadonly();
  readonly contagemStatus = computed(() => contarPorStatus(this.lista()));
  readonly contagemPrazo = computed(() => contarPorStatusPrazo(this.lista()));
  readonly resumoUrgencia = computed(() =>
    contarPorStatusPrazo(this.lista().filter((tarefa) => tarefa.status !== StatusTarefa.Concluida)),
  );
  readonly etiquetas = computed(() => listarEtiquetas(this.lista()));

  obterPorId(id: string): Tarefa | undefined {
    return this.lista().find((tarefa) => tarefa.id === id);
  }

  adicionar(tarefa: Tarefa): void {
    this.lista.update((lista) => [tarefa, ...lista]);
  }

  iniciar(id: string): void {
    this.atualizar(id, (tarefa) => {
      const resultado = iniciarTarefa(tarefa);
      return resultado.ok ? resultado.dados : tarefa;
    });
  }

  alternarConclusao(id: string): void {
    this.atualizar(id, alternarConclusao);
  }

  remover(id: string): void {
    this.lista.update((lista) => lista.filter((tarefa) => tarefa.id !== id));
  }

  private atualizar(id: string, regra: (tarefa: Tarefa) => Tarefa): void {
    this.lista.update((lista) =>
      lista.map((tarefa) => (tarefa.id === id ? regra(tarefa) : tarefa)),
    );
  }
}
