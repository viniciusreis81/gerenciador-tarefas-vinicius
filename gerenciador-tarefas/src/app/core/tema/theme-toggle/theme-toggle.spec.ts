import { TestBed } from '@angular/core/testing';
import { TemaService } from '../tema.service';
import { ThemeToggle } from './theme-toggle';

describe('ThemeToggle', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  function botoes(elemento: HTMLElement) {
    return Array.from(elemento.querySelectorAll<HTMLButtonElement>('button'));
  }

  it('mostra os três modos em um grupo rotulado, com o atual marcado', async () => {
    const fixture = TestBed.createComponent(ThemeToggle);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    expect(elemento.querySelector('[role="group"]')?.getAttribute('aria-label')).toBe(
      'Tema de cores',
    );
    expect(botoes(elemento).map((botao) => botao.getAttribute('aria-label'))).toEqual([
      'Tema claro',
      'Tema escuro',
      'Seguir o tema do sistema',
    ]);
    expect(botoes(elemento).map((botao) => botao.getAttribute('aria-pressed'))).toEqual([
      'false',
      'false',
      'true',
    ]);
  });

  it('troca o modo ao clicar e aplica a classe dark', async () => {
    const fixture = TestBed.createComponent(ThemeToggle);
    await fixture.whenStable();
    const elemento = fixture.nativeElement as HTMLElement;

    botoes(elemento)[1].click();
    await fixture.whenStable();

    expect(TestBed.inject(TemaService).modo()).toBe('escuro');
    expect(botoes(elemento)[1].getAttribute('aria-pressed')).toBe('true');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });
});