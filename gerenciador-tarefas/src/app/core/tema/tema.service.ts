import { DOCUMENT, DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';

export type ModoTema = 'claro' | 'escuro' | 'sistema';

export const MODOS_TEMA: readonly ModoTema[] = ['claro', 'escuro', 'sistema'];

export const CHAVE_TEMA = 'tema';

const CONSULTA_ESCURO = '(prefers-color-scheme: dark)';

@Injectable({ providedIn: 'root' })
export class TemaService {
  private readonly documento = inject(DOCUMENT);
  private readonly janela = this.documento.defaultView;
  private readonly consulta = this.janela?.matchMedia?.(CONSULTA_ESCURO) ?? null;

  private readonly modoAtual = signal<ModoTema>(this.lerModoSalvo());
  private readonly sistemaEscuro = signal(this.consulta?.matches ?? false);

  readonly modo = this.modoAtual.asReadonly();
  readonly escuro = computed(() =>
    this.modoAtual() === 'sistema' ? this.sistemaEscuro() : this.modoAtual() === 'escuro',
  );

  constructor() {
    const aoMudarSistema = (evento: MediaQueryListEvent) => this.sistemaEscuro.set(evento.matches);
    this.consulta?.addEventListener('change', aoMudarSistema);
    inject(DestroyRef).onDestroy(() =>
      this.consulta?.removeEventListener('change', aoMudarSistema),
    );

    effect(() => {
      this.documento.documentElement.classList.toggle('dark', this.escuro());
    });

    effect(() => {
      const modo = this.modoAtual();
      try {
        this.janela?.localStorage.setItem(CHAVE_TEMA, modo);
      } catch {
        return;
      }
    });
  }

  definir(modo: ModoTema): void {
    this.modoAtual.set(modo);
  }

  private lerModoSalvo(): ModoTema {
    try {
      const salvo = this.janela?.localStorage.getItem(CHAVE_TEMA);
      return MODOS_TEMA.find((modo) => modo === salvo) ?? 'sistema';
    } catch {
      return 'sistema';
    }
  }
}