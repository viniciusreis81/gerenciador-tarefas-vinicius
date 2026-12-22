import { Component, EventEmitter, Input, Output, booleanAttribute } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NovaTarefa, PrioridadeTarefa, TITULO_MAX } from '../../../../shared/models/tarefa.model';
import { ROTULO_PRIORIDADE } from '../../../../shared/models/tarefa.apresentacao';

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
  @Input() erro: string | null = null;
  @Input({ transform: booleanAttribute }) salvando = false;
  @Output() readonly enviada = new EventEmitter<NovaTarefa>();

  protected readonly tituloMax = TITULO_MAX;
  protected readonly prioridades = Object.values(PrioridadeTarefa);
  protected readonly rotuloPrioridade = ROTULO_PRIORIDADE;
  protected rascunho = rascunhoVazio();

  limpar(): void {
    this.rascunho = rascunhoVazio();
  }

  protected enviar(): void {
    const { titulo, descricao, prioridade, prazo, etiquetas } = this.rascunho;
    this.enviada.emit({
      titulo,
      descricao,
      prioridade,
      prazo: prazo || undefined,
      etiquetas: etiquetas.split(','),
    });
  }
}