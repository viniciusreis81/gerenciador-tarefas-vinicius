import { Component, DOCUMENT, Input, inject, signal } from '@angular/core';
import { StatusPrazo } from '../../models/tarefa.model';
import { ROTULO_PRAZO_PLURAL, TOM_PRAZO } from '../../models/tarefa.apresentacao';
import { ORDEM_URGENCIA } from '../../models/tarefa.regras';

const CHAVE_TEMA = 'tema';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrl: './header.css',
  host: { class: 'block md:sticky md:top-0 md:z-10' },
})
export class Header {
  @Input() resumo?: Record<StatusPrazo, number>;

  private readonly raiz = inject(DOCUMENT).documentElement;

  protected readonly ordemUrgencia = ORDEM_URGENCIA;
  protected readonly rotuloPrazo = ROTULO_PRAZO_PLURAL;
  protected readonly tomPrazo = TOM_PRAZO;
  protected readonly escuro = signal(this.raiz.classList.contains('dark'));

  protected alternarTema(): void {
    const escuro = !this.escuro();
    this.escuro.set(escuro);
    this.raiz.classList.toggle('dark', escuro);
    try {
      localStorage.setItem(CHAVE_TEMA, escuro ? 'escuro' : 'claro');
    } catch {
    }
  }
}