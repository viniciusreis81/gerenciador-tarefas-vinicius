import { Component, computed, inject, signal, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { ComAlteracoesPendentes } from '../../../../core/guards/alteracoes-pendentes.guard';
import { Header } from '../../../../core/layout/header/header';
import { NotificacaoService } from '../../../../core/notificacoes/notificacao.service';
import { NovaTarefa } from '../../../../shared/models/tarefa.model';
import { TaskForm } from '../../components/task-form/task-form';
import { TarefasService } from '../../data/tarefas.service';

@Component({
  selector: 'app-tarefa-editar',
  imports: [Header, RouterLink, TaskForm],
  templateUrl: './tarefa-editar.html',
  styleUrl: './tarefa-editar.css',
  host: { '(window:beforeunload)': 'avisarAntesDeFechar($event)' },
})
export class TarefaEditar implements ComAlteracoesPendentes {
  private readonly router = inject(Router);
  private readonly notificacoes = inject(NotificacaoService);
  private readonly formulario = viewChild(TaskForm);
  protected readonly tarefas = inject(TarefasService);
  private readonly id = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((parametros) => parametros.get('id') ?? '')),
    { requireSync: true },
  );

  protected readonly visao = computed(() => this.tarefas.obterVisao(this.id()));
  protected readonly erro = signal<string | null>(null);

  constructor() {
    this.tarefas.carregar();
  }

  possuiAlteracoesNaoSalvas(): boolean {
    return this.formulario()?.possuiAlteracoesNaoSalvas() ?? false;
  }

  protected avisarAntesDeFechar(evento: BeforeUnloadEvent): void {
    if (this.possuiAlteracoesNaoSalvas()) {
      evento.preventDefault();
    }
  }

  protected async salvar(dados: NovaTarefa): Promise<void> {
    this.erro.set(null);
    const resultado = await this.tarefas.editar(this.id(), dados);
    if (!resultado.ok) {
      this.erro.set(resultado.erro);
      return;
    }

    this.formulario()?.marcarComoSalvo();
    this.notificacoes.sucesso('Tarefa atualizada.');
    this.voltarParaDetalhe();
  }

  protected voltarParaDetalhe(): void {
    this.router.navigate(['/tarefas', this.id()], { queryParamsHandling: 'preserve' });
  }
}