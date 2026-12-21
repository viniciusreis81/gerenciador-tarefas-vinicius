import { Component, Input } from '@angular/core';
import { StatusPrazo } from '../../../shared/models/tarefa.model';
import { ROTULO_PRAZO_PLURAL, TOM_PRAZO } from '../../../shared/models/tarefa.apresentacao';
import { ORDEM_URGENCIA } from '../../../shared/models/tarefa.regras';
import { ThemeToggle } from '../../tema/theme-toggle/theme-toggle';

@Component({
  selector: 'app-header',
  imports: [ThemeToggle],
  templateUrl: './header.html',
  styleUrl: './header.css',
  host: { class: 'block md:sticky md:top-0 md:z-10' },
})
export class Header {
  @Input({ required: true }) resumo!: Record<StatusPrazo, number>;

  protected readonly ordemUrgencia = ORDEM_URGENCIA;
  protected readonly rotuloPrazo = ROTULO_PRAZO_PLURAL;
  protected readonly tomPrazo = TOM_PRAZO;
}
