import { DOCUMENT, Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ConfirmacaoService {
  private readonly janela = inject(DOCUMENT).defaultView;

  confirmar(mensagem: string): boolean {
    return this.janela?.confirm(mensagem) ?? true;
  }
}