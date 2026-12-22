import { TestBed } from '@angular/core/testing';
import { CHAVE_TEMA, TemaService } from './tema.service';

class ConsultaFalsa {
  matches: boolean;
  readonly ouvintes = new Set<(evento: MediaQueryListEvent) => void>();

  constructor(escuro: boolean) {
    this.matches = escuro;
  }

  addEventListener(_tipo: string, ouvinte: (evento: MediaQueryListEvent) => void): void {
    this.ouvintes.add(ouvinte);
  }

  removeEventListener(_tipo: string, ouvinte: (evento: MediaQueryListEvent) => void): void {
    this.ouvintes.delete(ouvinte);
  }

  mudarSistema(escuro: boolean): void {
    this.matches = escuro;
    this.ouvintes.forEach((ouvinte) => ouvinte({ matches: escuro } as MediaQueryListEvent));
  }
}

describe('TemaService', () => {
  let consulta: ConsultaFalsa;
  const raiz = document.documentElement;

  function criar(): TemaService {
    const tema = TestBed.inject(TemaService);
    TestBed.tick();
    return tema;
  }

  function usarSistema(escuro: boolean): void {
    consulta = new ConsultaFalsa(escuro);
    vi.stubGlobal('matchMedia', vi.fn(() => consulta));
  }

  beforeEach(() => {
    localStorage.clear();
    raiz.classList.remove('dark');
    usarSistema(false);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
    raiz.classList.remove('dark');
  });

  it('começa no modo sistema e acompanha o sistema operacional ao vivo', () => {
    usarSistema(true);
    const tema = criar();
    expect(tema.modo()).toBe('sistema');
    expect(tema.escuro()).toBe(true);
    expect(raiz.classList.contains('dark')).toBe(true);

    consulta.mudarSistema(false);
    TestBed.tick();
    expect(tema.escuro()).toBe(false);
    expect(raiz.classList.contains('dark')).toBe(false);
  });

  it('modos fixos ignoram o sistema e ficam salvos', () => {
    const tema = criar();

    tema.definir('escuro');
    TestBed.tick();
    expect(raiz.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem(CHAVE_TEMA)).toBe('escuro');

    consulta.mudarSistema(false);
    TestBed.tick();
    expect(raiz.classList.contains('dark')).toBe(true);

    tema.definir('claro');
    consulta.mudarSistema(true);
    TestBed.tick();
    expect(raiz.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem(CHAVE_TEMA)).toBe('claro');
  });

  it('lê o modo salvo e trata valores desconhecidos como sistema', () => {
    localStorage.setItem(CHAVE_TEMA, 'escuro');
    expect(criar().modo()).toBe('escuro');

    TestBed.resetTestingModule();
    localStorage.setItem(CHAVE_TEMA, 'roxo');
    expect(criar().modo()).toBe('sistema');
  });

  it('registra um único listener e remove ao destruir o app', () => {
    criar();
    expect(consulta.ouvintes.size).toBe(1);

    TestBed.resetTestingModule();
    expect(consulta.ouvintes.size).toBe(0);
  });

  it('funciona sem matchMedia, caindo no tema claro', () => {
    vi.stubGlobal('matchMedia', undefined);
    const tema = criar();
    expect(tema.modo()).toBe('sistema');
    expect(tema.escuro()).toBe(false);
  });
});