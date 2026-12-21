import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { DeleteButton } from '../../../../shared/components/delete-button/delete-button';
import { ThemeToggle } from '../../../../core/tema/theme-toggle/theme-toggle';
import { StatusTarefa } from '../../../../shared/models/tarefa.model';
import {
  BORDA_PRAZO,
  ROTULO_PRIORIDADE,
  ROTULO_STATUS,
  TOM_PRAZO,
  TOM_PRIORIDADE,
  TOM_STATUS,
} from '../../../../shared/models/tarefa.apresentacao';
import { calcularStatusPrazo } from '../../../../shared/models/tarefa.regras';
import { StatusPrazoPipe } from '../../../../shared/pipes/status-prazo.pipe';
import { TarefasService } from '../../data/tarefas.service';

@Component({
  selector: 'app-tarefa-detalhe',
  imports: [DatePipe, DeleteButton, RouterLink, StatusPrazoPipe, ThemeToggle],
  templateUrl: './tarefa-detalhe.html',
  styleUrl: './tarefa-detalhe.css',
})
export class TarefaDetalhe {
  private readonly router = inject(Router);
  protected readonly tarefas = inject(TarefasService);
  private readonly id = toSignal(
    inject(ActivatedRoute).paramMap.pipe(map((parametros) => parametros.get('id') ?? '')),
    { requireSync: true },
  );

  protected readonly rotuloStatus = ROTULO_STATUS;
  protected readonly rotuloPrioridade = ROTULO_PRIORIDADE;
  protected readonly tomStatus = TOM_STATUS;
  protected readonly tomPrioridade = TOM_PRIORIDADE;
  protected readonly tomPrazo = TOM_PRAZO;
  protected readonly bordaPrazo = BORDA_PRAZO;

  /** Recalculado a cada mudança da tarefa ou do `:id`, mantendo lista e detalhe sincronizados. */
  protected readonly detalhe = computed(() => {
    const tarefa = this.tarefas.obterPorId(this.id());
    return (
      tarefa && {
        tarefa,
        statusPrazo: calcularStatusPrazo(tarefa),
        concluida: tarefa.status === StatusTarefa.Concluida,
        pendente: tarefa.status === StatusTarefa.Pendente,
      }
    );
  });

  protected excluir(id: string): void {
    this.tarefas.remover(id);
    this.router.navigate(['/tarefas'], { queryParamsHandling: 'preserve' });
  }
}
