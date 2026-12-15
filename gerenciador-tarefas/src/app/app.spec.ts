import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    }).compileComponents();
  });

  it('deve criar a aplicação', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('deve renderizar um único h1 com o nome do Gerenciador', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const titulos = (fixture.nativeElement as HTMLElement).querySelectorAll('h1');
    expect(titulos.length).toBe(1);
    expect(titulos[0].textContent).toContain('Gerenciador de Tarefas');
  });

  it('deve listar as tarefas iniciais', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll('app-task-card');
    expect(cards.length).toBe(5);
  });
});
