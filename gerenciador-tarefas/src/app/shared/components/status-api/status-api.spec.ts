import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EstadoSaudeApi } from '../../../core/saude-api/saude-api.service';
import { StatusApi } from './status-api';

describe('StatusApi', () => {
  let fixture: ComponentFixture<StatusApi>;
  let elemento: HTMLElement;

  function renderizar(estado: EstadoSaudeApi, extras: Record<string, unknown> = {}): void {
    fixture.componentRef.setInput('estado', estado);
    Object.entries(extras).forEach(([nome, valor]) => fixture.componentRef.setInput(nome, valor));
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(StatusApi);
    elemento = fixture.nativeElement as HTMLElement;
  });

  it('não mostra nada enquanto o estado é desconhecido', () => {
    renderizar('desconhecido');
    expect(elemento.textContent?.trim()).toBe('');
  });

  it('mostra o horário da última sincronização quando online', () => {
    renderizar('online', { ultimaSincronizacao: new Date(2026, 11, 21, 19, 30) });
    expect(elemento.textContent).toContain('Sincronizado');
    expect(elemento.textContent).toContain('19:30');
  });

  it('mostra que está sincronizando', () => {
    renderizar('sincronizando');
    expect(elemento.textContent).toContain('Sincronizando com a API');
  });

  it('mostra o erro e emite "tentar novamente" quando offline', () => {
    const tentativas = vi.fn();
    fixture.componentInstance.tentarNovamente.subscribe(tentativas);
    renderizar('offline', { mensagem: 'Não foi possível conectar à API.' });

    expect(elemento.querySelector('[role="alert"]')?.textContent).toContain('API indisponível');
    expect(elemento.textContent).toContain('Não foi possível conectar à API.');
    elemento.querySelector<HTMLButtonElement>('button')!.click();
    expect(tentativas).toHaveBeenCalledTimes(1);
  });

  it('avisa o modo offline quando há dados carregados antes', () => {
    renderizar('offline', {
      possuiDados: true,
      ultimaSincronizacao: new Date(2026, 11, 21, 18, 5),
    });
    expect(elemento.textContent).toContain('Modo offline: exibindo os últimos dados carregados');
    expect(elemento.textContent).toContain('18:05');
  });
});