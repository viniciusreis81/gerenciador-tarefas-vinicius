import { Component, computed, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './components/header/header';
import { TaskCard } from './components/task-card/task-card';
import { TaskFilter } from './components/task-filter/task-filter';
import { TaskForm } from './components/task-form/task-form';
import { Etiqueta, FILTRO_VAZIO, FiltroTarefas, StatusTarefa, Tarefa } from './models/tarefa.model';
import {
  alternarConclusao,
  contarPorStatus,
  contarPorStatusPrazo,
  filtrarTarefas,
  iniciarTarefa,
  listarEtiquetas,
  ordenarPorUrgencia,
  possuiFiltro,
} from './models/tarefa.regras';
import { TAREFAS_INICIAIS } from './models/tarefas-iniciais';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, TaskForm, TaskFilter, TaskCard],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly tarefas = signal<readonly Tarefa[]>(TAREFAS_INICIAIS);
  protected readonly filtro = signal<FiltroTarefas>(FILTRO_VAZIO);
  protected readonly idExpandido = signal<string | null>(null);

  protected readonly resumoUrgencia = computed(() =>
    contarPorStatusPrazo(
      this.tarefas().filter((tarefa) => tarefa.status !== StatusTarefa.Concluida),
    ),
  );
  protected readonly contagemStatus = computed(() => contarPorStatus(this.tarefas()));
  protected readonly contagemPrazo = computed(() => contarPorStatusPrazo(this.tarefas()));
  protected readonly etiquetas = computed(() => listarEtiquetas(this.tarefas()));
  protected readonly filtrando = computed(() => possuiFiltro(this.filtro()));
  protected readonly visiveis = computed(() =>
    ordenarPorUrgencia(filtrarTarefas(this.tarefas(), this.filtro())),
  );

  protected adicionar(tarefa: Tarefa): void {
    this.tarefas.update((lista) => [tarefa, ...lista]);
  }

  protected iniciar(id: string): void {
    this.atualizar(id, (tarefa) => {
      const resultado = iniciarTarefa(tarefa);
      return resultado.ok ? resultado.dados : tarefa;
    });
  }

  protected alternarConclusao(id: string): void {
    this.atualizar(id, alternarConclusao);
  }

  protected remover(id: string): void {
    this.tarefas.update((lista) => lista.filter((tarefa) => tarefa.id !== id));
  }

  protected alternarDetalhes(id: string): void {
    this.idExpandido.update((atual) => (atual === id ? null : id));
  }

  protected filtrarPorEtiqueta(etiqueta: Etiqueta): void {
    this.filtro.update((filtro) => ({ ...filtro, etiqueta }));
  }

  private atualizar(id: string, regra: (tarefa: Tarefa) => Tarefa): void {
    this.tarefas.update((lista) =>
      lista.map((tarefa) => (tarefa.id === id ? regra(tarefa) : tarefa)),
    );
  }
}
