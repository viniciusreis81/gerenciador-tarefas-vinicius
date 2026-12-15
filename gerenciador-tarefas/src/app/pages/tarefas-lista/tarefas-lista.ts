import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Header } from '../../components/header/header';
import { TaskCard } from '../../components/task-card/task-card';
import { TaskFilter } from '../../components/task-filter/task-filter';
import { TaskForm } from '../../components/task-form/task-form';
import { Etiqueta, FILTRO_VAZIO, FiltroTarefas } from '../../models/tarefa.model';
import { filtrarTarefas, ordenarPorUrgencia, possuiFiltro } from '../../models/tarefa.regras';
import { TarefasService } from '../../services/tarefas.service';

@Component({
  selector: 'app-tarefas-lista',
  imports: [Header, TaskForm, TaskFilter, TaskCard],
  templateUrl: './tarefas-lista.html',
  styleUrl: './tarefas-lista.css',
})
export class TarefasLista {
  private readonly router = inject(Router);

  protected readonly tarefas = inject(TarefasService);
  protected readonly filtro = signal<FiltroTarefas>(FILTRO_VAZIO);
  protected readonly filtrando = computed(() => possuiFiltro(this.filtro()));
  protected readonly visiveis = computed(() =>
    ordenarPorUrgencia(filtrarTarefas(this.tarefas.tarefas(), this.filtro())),
  );

  protected filtrarPorEtiqueta(etiqueta: Etiqueta): void {
    this.filtro.update((filtro) => ({ ...filtro, etiqueta }));
  }

  protected abrirDetalhes(id: string): void {
    this.router.navigate(['/tarefas', id]);
  }
}
