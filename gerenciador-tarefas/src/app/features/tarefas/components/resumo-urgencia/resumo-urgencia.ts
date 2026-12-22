import { Component, input } from '@angular/core';
import { StatusPrazo } from '../../../../shared/models/tarefa.model';
import { ROTULO_PRAZO_PLURAL, TOM_PRAZO } from '../../../../shared/models/tarefa.apresentacao';
import { ORDEM_URGENCIA } from '../../../../shared/models/tarefa.regras';

@Component({
  selector: 'app-resumo-urgencia',
  templateUrl: './resumo-urgencia.html',
  styleUrl: './resumo-urgencia.css',
  host: { class: 'flex flex-wrap items-center gap-2' },
})
export class ResumoUrgencia {
  readonly resumo = input.required<Record<StatusPrazo, number>>();

  protected readonly ordemUrgencia = ORDEM_URGENCIA;
  protected readonly rotuloPrazo = ROTULO_PRAZO_PLURAL;
  protected readonly tomPrazo = TOM_PRAZO;
}