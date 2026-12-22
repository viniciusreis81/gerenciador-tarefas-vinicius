export enum PrioridadeTarefa {
  Baixa = 'BAIXA',
  Media = 'MEDIA',
  Alta = 'ALTA',
}

export enum StatusTarefa {
  Pendente = 'PENDENTE',
  EmAndamento = 'EM_ANDAMENTO',
  Concluida = 'CONCLUIDA',
}

export enum StatusPrazo {
  SemPrazo = 'SEM_PRAZO',
  NoPrazo = 'NO_PRAZO',
  VenceHoje = 'VENCE_HOJE',
  Atrasada = 'ATRASADA',
}

export type Etiqueta = string;
export type PrazoEntrada = Date | string;

export interface NovaTarefa {
  titulo: string;
  descricao?: string;
  prioridade: PrioridadeTarefa;
  etiquetas?: readonly Etiqueta[];
  prazo?: PrazoEntrada;
}

export interface Tarefa {
  readonly id: string;
  readonly titulo: string;
  readonly descricao?: string;
  readonly status: StatusTarefa;
  readonly prioridade: PrioridadeTarefa;
  readonly etiquetas: readonly Etiqueta[];
  readonly prazo?: Date;
  readonly criadaEm: Date;
  readonly concluidaEm?: Date;
}

export type ResultadoOperacao<T> =
  { readonly ok: true; readonly dados: T } | { readonly ok: false; readonly erro: string };

export interface TarefaDto {
  readonly id: string;
  readonly titulo: string;
  readonly descricao: string | null;
  readonly status: StatusTarefa;
  readonly prioridade: PrioridadeTarefa;
  readonly etiquetas: readonly Etiqueta[];
  readonly prazo: string | null;
  readonly criadaEm: string;
  readonly concluidaEm: string | null;
}

export interface VisaoTarefa {
  readonly tarefa: Tarefa;
  readonly statusPrazo: StatusPrazo;
  readonly concluida: boolean;
  readonly pendente: boolean;
}

export const TITULO_MIN = 3;
export const TITULO_MAX = 60;

export interface FiltroTarefas {
  readonly status: StatusTarefa | null;
  readonly statusPrazo: StatusPrazo | null;
  readonly etiqueta: Etiqueta | null;
  readonly busca: string;
}

export const FILTRO_VAZIO: FiltroTarefas = {
  status: null,
  statusPrazo: null,
  etiqueta: null,
  busca: '',
};

export interface ContagemEtiqueta {
  readonly etiqueta: Etiqueta;
  readonly quantidade: number;
}
