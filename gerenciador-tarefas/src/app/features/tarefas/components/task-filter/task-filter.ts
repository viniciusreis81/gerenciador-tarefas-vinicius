import { Component, EventEmitter, Input, OnChanges, Output } from '@angular/core';
import {
  ContagemEtiqueta,
  FILTRO_VAZIO,
  FiltroTarefas,
  StatusPrazo,
  StatusTarefa,
} from '../../../../shared/models/tarefa.model';
import { ROTULO_PRAZO_PLURAL, ROTULO_STATUS_PLURAL } from '../../../../shared/models/tarefa.apresentacao';
import { mesmoTexto, ORDEM_URGENCIA, possuiFiltro } from '../../../../shared/models/tarefa.regras';
interface OpcaoFiltro {
  readonly rotulo: string;
  readonly quantidade: number;
  readonly ativa: boolean;
  readonly aplicar: Partial<FiltroTarefas>;
}

interface GrupoFiltro {
  readonly legenda: string;
  readonly opcoes: readonly OpcaoFiltro[];
}

@Component({
  selector: 'app-task-filter',
  templateUrl: './task-filter.html',
  styleUrl: './task-filter.css',
  host: { class: 'block' },
})
export class TaskFilter implements OnChanges {
  @Input({ required: true }) filtro!: FiltroTarefas;
  @Input({ required: true }) total!: number;
  @Input({ required: true }) contagemStatus!: Record<StatusTarefa, number>;
  @Input({ required: true }) contagemPrazo!: Record<StatusPrazo, number>;
  @Input({ required: true }) etiquetas!: readonly ContagemEtiqueta[];
  @Output() readonly filtroAlterado = new EventEmitter<FiltroTarefas>();

  protected grupos: readonly GrupoFiltro[] = [];
  protected filtrando = false;

  ngOnChanges(): void {
    const { status, statusPrazo, etiqueta } = this.filtro;
    const opcao = (
      rotulo: string,
      quantidade: number,
      ativa: boolean,
      aplicar: Partial<FiltroTarefas>,
    ): OpcaoFiltro => ({ rotulo, quantidade, ativa, aplicar });

    const grupos: GrupoFiltro[] = [
      {
        legenda: 'Status',
        opcoes: [
          opcao('Todas', this.total, status === null, { status: null }),
          ...Object.values(StatusTarefa).map((valor) =>
            opcao(ROTULO_STATUS_PLURAL[valor], this.contagemStatus[valor], status === valor, {
              status: valor,
            }),
          ),
        ],
      },
      {
        legenda: 'Urgência do prazo',
        opcoes: [
          opcao('Todas', this.total, statusPrazo === null, { statusPrazo: null }),
          ...ORDEM_URGENCIA.map((valor) =>
            opcao(ROTULO_PRAZO_PLURAL[valor], this.contagemPrazo[valor], statusPrazo === valor, {
              statusPrazo: valor,
            }),
          ),
        ],
      },
    ];

    if (this.etiquetas.length) {
      grupos.push({
        legenda: 'Etiquetas',
        opcoes: [
          opcao('Todas', this.total, etiqueta === null, { etiqueta: null }),
          ...this.etiquetas.map((item) =>
            opcao(
              `#${item.etiqueta}`,
              item.quantidade,
              etiqueta !== null && mesmoTexto(etiqueta, item.etiqueta),
              { etiqueta: item.etiqueta },
            ),
          ),
        ],
      });
    }

    this.grupos = grupos;
    this.filtrando = possuiFiltro(this.filtro);
  }

  protected atualizar(alteracao: Partial<FiltroTarefas>): void {
    this.filtroAlterado.emit({ ...this.filtro, ...alteracao });
  }

  protected limpar(): void {
    this.filtroAlterado.emit(FILTRO_VAZIO);
  }
}
