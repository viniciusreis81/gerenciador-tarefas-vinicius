import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { Etiqueta, StatusPrazo, StatusTarefa, Tarefa } from '../../../../shared/models/tarefa.model';
import {
  BORDA_PRAZO,
  ROTULO_PRIORIDADE,
  ROTULO_STATUS,
  TOM_PRAZO,
  TOM_PRIORIDADE,
  TOM_STATUS,
} from '../../../../shared/models/tarefa.apresentacao';
import { calcularStatusPrazo } from '../../../../shared/models/tarefa.regras';
import { StatusPrazoPipe } from '../../../../shared/pipes/status-prazo.pipe';
import { DeleteButton } from '../../../../shared/components/delete-button/delete-button';

@Component({
  selector: 'app-task-card',
  imports: [DatePipe, DeleteButton, StatusPrazoPipe],
  templateUrl: './task-card.html',
  styleUrl: './task-card.css',
  host: { class: 'block' },
})
export class TaskCard {
  @Input({ required: true }) tarefa!: Tarefa;
  @Output() readonly iniciada = new EventEmitter<string>();
  @Output() readonly conclusaoAlternada = new EventEmitter<string>();
  @Output() readonly removida = new EventEmitter<string>();
  @Output() readonly detalhesAbertos = new EventEmitter<string>();
  @Output() readonly etiquetaSelecionada = new EventEmitter<Etiqueta>();

  protected readonly rotuloStatus = ROTULO_STATUS;
  protected readonly rotuloPrioridade = ROTULO_PRIORIDADE;
  protected readonly tomStatus = TOM_STATUS;
  protected readonly tomPrioridade = TOM_PRIORIDADE;
  protected readonly tomPrazo = TOM_PRAZO;
  protected readonly bordaPrazo = BORDA_PRAZO;

  protected get statusPrazo(): StatusPrazo {
    return calcularStatusPrazo(this.tarefa);
  }

  protected get concluida(): boolean {
    return this.tarefa.status === StatusTarefa.Concluida;
  }

  protected get pendente(): boolean {
    return this.tarefa.status === StatusTarefa.Pendente;
  }
}
