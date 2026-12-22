import { Component, inject } from '@angular/core';
import { ModoTema, TemaService } from '../tema.service';

interface OpcaoTema {
  modo: ModoTema;
  rotulo: string;
}

@Component({
  selector: 'app-theme-toggle',
  templateUrl: './theme-toggle.html',
  styleUrl: './theme-toggle.css',
  host: { class: 'inline-flex' },
})
export class ThemeToggle {
  protected readonly tema = inject(TemaService);

  protected readonly opcoes: readonly OpcaoTema[] = [
    { modo: 'claro', rotulo: 'Tema claro' },
    { modo: 'escuro', rotulo: 'Tema escuro' },
    { modo: 'sistema', rotulo: 'Seguir o tema do sistema' },
  ];
}
