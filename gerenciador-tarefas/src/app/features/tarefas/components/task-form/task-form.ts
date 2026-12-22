import {
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule } from '@angular/forms';
import { map } from 'rxjs';
import {
  NovaTarefa,
  PrioridadeTarefa,
  Tarefa,
  TITULO_MAX,
  TITULO_MIN,
} from '../../../../shared/models/tarefa.model';
import { ROTULO_PRIORIDADE } from '../../../../shared/models/tarefa.apresentacao';
import { formatarDataLocal } from '../../../../shared/models/tarefa.regras';
import { dataDoCalendario, textoAparado } from '../../../../shared/forms/validadores';

type CampoValidado = 'titulo' | 'prazo';

const ORDEM_FOCO: readonly CampoValidado[] = ['titulo', 'prazo'];

let instancias = 0;

@Component({
  selector: 'app-task-form',
  imports: [ReactiveFormsModule],
  templateUrl: './task-form.html',
  styleUrl: './task-form.css',
  host: { class: 'block' },
})
export class TaskForm {
  readonly tarefa = input<Tarefa | null>(null);
  readonly titulo = input('Nova tarefa');
  readonly erro = input<string | null>(null);
  readonly salvando = input(false);
  readonly enviada = output<NovaTarefa>();
  readonly cancelada = output();

  protected readonly prefixo = `formulario-tarefa-${++instancias}`;
  protected readonly tituloMin = TITULO_MIN;
  protected readonly tituloMax = TITULO_MAX;
  protected readonly prioridades = Object.values(PrioridadeTarefa);
  protected readonly rotuloPrioridade = ROTULO_PRIORIDADE;

  protected readonly formulario = inject(NonNullableFormBuilder).group({
    titulo: ['', textoAparado(TITULO_MIN, TITULO_MAX)],
    descricao: [''],
    prioridade: [PrioridadeTarefa.Media],
    prazo: ['', dataDoCalendario()],
    etiquetas: [''],
  });

  protected readonly modoEdicao = computed(() => this.tarefa() !== null);
  protected readonly tamanhoTitulo = toSignal(
    this.formulario.controls.titulo.valueChanges.pipe(map((valor) => valor.trim().length)),
    { initialValue: 0 },
  );
  private readonly eventos = toSignal(this.formulario.events, { initialValue: null });
  private readonly enviado = signal(false);
  private idCarregado: string | null = null;

  constructor() {
    effect(() => {
      const tarefa = this.tarefa();
      untracked(() => this.preencher(tarefa));
    });
  }

  possuiAlteracoesNaoSalvas(): boolean {
    return this.formulario.dirty;
  }

  limpar(): void {
    this.formulario.reset();
    this.enviado.set(false);
  }

  marcarComoSalvo(): void {
    this.formulario.markAsPristine();
  }

  protected mensagemDeErro(campo: CampoValidado): string | null {
    this.eventos();
    const controle = this.formulario.controls[campo];
    if (controle.valid || !(controle.touched || this.enviado())) {
      return null;
    }

    const erros = controle.errors ?? {};
    if (erros['obrigatorio']) {
      return 'Informe um título para a tarefa.';
    }
    if (erros['curto']) {
      const faltam = TITULO_MIN - erros['curto'].atual;
      return `O título precisa de pelo menos ${TITULO_MIN} caracteres (falta${faltam > 1 ? 'm' : ''} ${faltam}).`;
    }
    if (erros['longo']) {
      return `O título pode ter no máximo ${TITULO_MAX} caracteres.`;
    }
    if (erros['dataInvalida']) {
      return 'Informe uma data que exista no calendário.';
    }
    return null;
  }

  protected descricaoDe(campo: CampoValidado, ajuda: boolean): string | null {
    const ids = [
      ajuda ? `${this.prefixo}-${campo}-ajuda` : null,
      this.mensagemDeErro(campo) ? `${this.prefixo}-${campo}-erro` : null,
    ].filter(Boolean);
    return ids.length ? ids.join(' ') : null;
  }

  protected enviar(): void {
    this.enviado.set(true);
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.focarPrimeiroInvalido();
      return;
    }

    const { titulo, descricao, prioridade, prazo, etiquetas } = this.formulario.getRawValue();
    this.enviada.emit({
      titulo,
      descricao,
      prioridade,
      prazo: prazo || undefined,
      etiquetas: etiquetas.split(','),
    });
  }

  private preencher(tarefa: Tarefa | null): void {
    if (!tarefa || (tarefa.id === this.idCarregado && this.formulario.dirty)) {
      return;
    }
    this.idCarregado = tarefa.id;
    this.formulario.reset({
      titulo: tarefa.titulo,
      descricao: tarefa.descricao ?? '',
      prioridade: tarefa.prioridade,
      prazo: tarefa.prazo ? formatarDataLocal(tarefa.prazo) : '',
      etiquetas: tarefa.etiquetas.join(', '),
    });
    this.enviado.set(false);
  }

  private focarPrimeiroInvalido(): void {
    const campo = ORDEM_FOCO.find((nome) => this.formulario.controls[nome].invalid);
    if (campo) {
      document.getElementById(`${this.prefixo}-${campo}`)?.focus();
    }
  }
}