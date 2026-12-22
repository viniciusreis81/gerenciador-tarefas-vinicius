import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { NotificacaoService } from '../../../../core/notificacoes/notificacao.service';
import { SaudeApiService } from '../../../../core/saude-api/saude-api.service';
import { ThemeToggle } from '../../../../core/tema/theme-toggle/theme-toggle';
import { DeleteButton } from '../../../../shared/components/delete-button/delete-button';
import { StatusApi } from '../../../../shared/components/status-api/status-api';
import {
  BORDA_PRAZO,
  ROTULO_PRIORIDADE,
  ROTULO_STATUS,
  TOM_PRAZO,
  TOM_PRIORIDADE,
  TOM_STATUS,
} from '../../../../shared/models/tarefa.apresentacao';
import { StatusPrazoPipe } from '../../../../shared/pipes/status-prazo.pipe';
import { TarefasService } from '../../data/tarefas.service';

@Component({
  selector: 'app-tarefa-detalhe',
  imports: [DatePipe, DeleteButton, RouterLink, StatusApi, StatusPrazoPipe, ThemeToggle],
  templateUrl: './tarefa-detalhe.html',
  styleUrl: './tarefa-detalhe.css',
})
export class TarefaDetalhe {
  private readonly router = inject(Router);
  private readonly notificacoes = inject(NotificacaoService);
  protected readonly tarefas = inject(TarefasService);
  protected readonly saude = inject(SaudeApiService);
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

  protected readonly detalhe = computed(() => this.tarefas.obterVisao(this.id()));

  constructor() {
    this.tarefas.carregar();
  }

  protected async excluir(id: string): Promise<void> {
    if (await this.tarefas.remover(id)) {
      this.notificacoes.sucesso('Tarefa excluída.');
      this.router.navigate(['/tarefas'], { queryParamsHandling: 'preserve' });
    }
  }
}