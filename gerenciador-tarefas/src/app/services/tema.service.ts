import { DOCUMENT, Injectable, inject, signal } from '@angular/core';

/** Mesma chave lida pelo script de `index.html`. */
const CHAVE_TEMA = 'tema';

@Injectable({ providedIn: 'root' })
export class TemaService {
  private readonly raiz = inject(DOCUMENT).documentElement;
  private readonly modoEscuro = signal(this.raiz.classList.contains('dark'));

  readonly escuro = this.modoEscuro.asReadonly();

  alternar(): void {
    const escuro = !this.modoEscuro();
    this.modoEscuro.set(escuro);
    this.raiz.classList.toggle('dark', escuro);
    try {
      localStorage.setItem(CHAVE_TEMA, escuro ? 'escuro' : 'claro');
    } catch {
      // Sem acesso ao localStorage (modo privado): o tema vale só para esta visita.
    }
  }
}
