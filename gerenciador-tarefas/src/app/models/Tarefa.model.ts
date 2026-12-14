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
  | { readonly ok: true; readonly dados: T }
  | { readonly ok: false; readonly erro: string };

export const TITULO_MIN = 3;
export const TITULO_MAX = 60;