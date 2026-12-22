import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  NovaTarefa,
  PrioridadeTarefa,
  StatusTarefa,
  Tarefa,
} from '../../../../shared/models/tarefa.model';
import { TaskForm } from './task-form';

const tarefa: Tarefa = {
  id: 'tarefa-1',
  titulo: 'Simular lógica do robô no Quartus',
  descricao: 'Validar a máquina de estados.',
  status: StatusTarefa.EmAndamento,
  prioridade: PrioridadeTarefa.Alta,
  etiquetas: ['FPGA', 'UNIFEI'],
  prazo: new Date(2026, 11, 24),
  criadaEm: new Date(2026, 11, 17),
};

describe('TaskForm', () => {
  let fixture: ComponentFixture<TaskForm>;
  let elemento: HTMLElement;
  let enviadas: NovaTarefa[];

  const campo = <T extends HTMLElement>(nome: string) =>
    elemento.querySelector<T>(`[formcontrolname="${nome}"]`)!;

  function digitar(nome: string, valor: string): void {
    const entrada = campo<HTMLInputElement>(nome);
    entrada.value = valor;
    entrada.dispatchEvent(new Event('input'));
    entrada.dispatchEvent(new Event('blur'));
    fixture.detectChanges();
  }

  function enviar(): void {
    elemento.querySelector<HTMLButtonElement>('button[type="submit"]')!.click();
    fixture.detectChanges();
  }

  beforeEach(() => {
    fixture = TestBed.createComponent(TaskForm);
    elemento = fixture.nativeElement as HTMLElement;
    enviadas = [];
    fixture.componentInstance.enviada.subscribe((dados) => enviadas.push(dados));
    fixture.detectChanges();
  });

  it('mostra o mínimo de caracteres e liga a ajuda ao campo', () => {
    const titulo = campo<HTMLInputElement>('titulo');
    const ajuda = elemento.querySelector(`#${titulo.getAttribute('aria-describedby')}`);
    expect(ajuda?.textContent).toContain('Entre 3 e 60 caracteres.');
    expect(titulo.getAttribute('aria-invalid')).toBeNull();
  });

  it('não envia com título curto e explica o erro no próprio campo', () => {
    digitar('titulo', '  ab ');
    enviar();

    const titulo = campo<HTMLInputElement>('titulo');
    expect(enviadas).toEqual([]);
    expect(titulo.getAttribute('aria-invalid')).toBe('true');
    const ids = titulo.getAttribute('aria-describedby')!.split(' ');
    expect(ids).toHaveLength(2);
    expect(elemento.querySelector(`#${ids[1]}`)?.textContent).toContain('falta 1');
    expect(document.activeElement).toBe(titulo);
  });

  it('pede o título quando o formulário é enviado vazio', () => {
    enviar();
    expect(elemento.textContent).toContain('Informe um título para a tarefa.');
    expect(enviadas).toEqual([]);
  });

  it('emite só os dados digitados, sem id', () => {
    digitar('titulo', 'Gravar vídeo da Semana 6');
    digitar('prazo', '2026-12-23');
    digitar('etiquetas', 'Asimov, Angular');
    enviar();

    expect(enviadas).toEqual([
      {
        titulo: 'Gravar vídeo da Semana 6',
        descricao: '',
        prioridade: PrioridadeTarefa.Media,
        prazo: '2026-12-23',
        etiquetas: ['Asimov', ' Angular'],
      },
    ]);
  });

  it('preenche os campos em modo de edição e troca o texto do botão', () => {
    fixture.componentRef.setInput('tarefa', tarefa);
    fixture.detectChanges();

    expect(campo<HTMLInputElement>('titulo').value).toBe(tarefa.titulo);
    expect(campo<HTMLInputElement>('prazo').value).toBe('2026-12-24');
    expect(campo<HTMLInputElement>('etiquetas').value).toBe('FPGA, UNIFEI');
    expect(campo<HTMLSelectElement>('prioridade').value).toBe(PrioridadeTarefa.Alta);
    expect(elemento.querySelector('button[type="submit"]')?.textContent).toContain(
      'Salvar alterações',
    );
    expect(fixture.componentInstance.possuiAlteracoesNaoSalvas()).toBe(false);
  });

  it('acompanha alterações não salvas para o guard', () => {
    fixture.componentRef.setInput('tarefa', tarefa);
    fixture.detectChanges();

    digitar('titulo', 'Simular no ModelSim');
    expect(fixture.componentInstance.possuiAlteracoesNaoSalvas()).toBe(true);

    fixture.componentInstance.marcarComoSalvo();
    expect(fixture.componentInstance.possuiAlteracoesNaoSalvas()).toBe(false);
  });

  it('não apaga o que a pessoa digitou quando a mesma tarefa chega de novo', () => {
    fixture.componentRef.setInput('tarefa', tarefa);
    fixture.detectChanges();
    digitar('titulo', 'Título em edição');

    fixture.componentRef.setInput('tarefa', { ...tarefa });
    fixture.detectChanges();
    expect(campo<HTMLInputElement>('titulo').value).toBe('Título em edição');
  });

  it('limpa os campos depois de criar', () => {
    digitar('titulo', 'Gravar vídeo');
    fixture.componentInstance.limpar();
    fixture.detectChanges();
    expect(campo<HTMLInputElement>('titulo').value).toBe('');
    expect(fixture.componentInstance.possuiAlteracoesNaoSalvas()).toBe(false);
  });
});