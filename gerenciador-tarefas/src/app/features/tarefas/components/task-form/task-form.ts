import { Component, EventEmitter, Output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PrioridadeTarefa, Tarefa, TITULO_MAX } from '../../../../shared/models/tarefa.model';
import { ROTULO_PRIORIDADE } from '../../../../shared/models/tarefa.apresentacao';
import { criarTarefa } from '../../../../shared/models/tarefa.regras';
interface Rascunho {
  titulo: string;
  descricao: string;
  prioridade: PrioridadeTarefa;
  prazo: string;
  etiquetas: string;
}

const rascunhoVazio = (): Rascunho => ({
  titulo: '',
  descricao: '',
  prioridade: PrioridadeTarefa.Media,
  prazo: '',
  etiquetas: '',
});

@Component({
  selector: 'app-task-form',
  imports: [FormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
  host: { class: 'block' },
})
export class TaskForm {
  @Output() readonly criada = new EventEmitter<Tarefa>();

  protected readonly tituloMax = TITULO_MAX;
  protected readonly prioridades = Object.values(PrioridadeTarefa);
  protected readonly rotuloPrioridade = ROTULO_PRIORIDADE;
  protected readonly erro = signal<string | null>(null);
  protected rascunho = rascunhoVazio();

  protected enviar(): void {
    const { titulo, descricao, prioridade, prazo, etiquetas } = this.rascunho;
    const resultado = criarTarefa(crypto.randomUUID(), {
      titulo,
      descricao,
      prioridade,
      prazo: prazo || undefined,
      etiquetas: etiquetas.split(','),
    });

    if (!resultado.ok) {
      this.erro.set(resultado.erro);
      return;
    }

    this.criada.emit(resultado.dados);
    this.rascunho = rascunhoVazio();
    this.erro.set(null);
  }
}
