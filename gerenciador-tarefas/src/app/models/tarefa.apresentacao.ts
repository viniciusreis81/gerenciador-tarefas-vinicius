import { PrioridadeTarefa, StatusPrazo, StatusTarefa } from './tarefa.model';

type Tom = 'neutro' | 'primaria' | 'info' | 'sucesso' | 'alerta' | 'erro';

export const ROTULO_STATUS: Record<StatusTarefa, string> = {
  [StatusTarefa.Pendente]: 'Pendente',
  [StatusTarefa.EmAndamento]: 'Em andamento',
  [StatusTarefa.Concluida]: 'Concluída',
};

export const ROTULO_STATUS_PLURAL: Record<StatusTarefa, string> = {
  [StatusTarefa.Pendente]: 'Pendentes',
  [StatusTarefa.EmAndamento]: 'Em andamento',
  [StatusTarefa.Concluida]: 'Concluídas',
};

export const ROTULO_PRIORIDADE: Record<PrioridadeTarefa, string> = {
  [PrioridadeTarefa.Baixa]: 'Baixa',
  [PrioridadeTarefa.Media]: 'Média',
  [PrioridadeTarefa.Alta]: 'Alta',
};

export const ROTULO_PRAZO_PLURAL: Record<StatusPrazo, string> = {
  [StatusPrazo.Atrasada]: 'Atrasadas',
  [StatusPrazo.VenceHoje]: 'Vence hoje',
  [StatusPrazo.NoPrazo]: 'No prazo',
  [StatusPrazo.SemPrazo]: 'Sem prazo',
};

export const TOM_STATUS: Record<StatusTarefa, Tom> = {
  [StatusTarefa.Pendente]: 'neutro',
  [StatusTarefa.EmAndamento]: 'alerta',
  [StatusTarefa.Concluida]: 'sucesso',
};

export const TOM_PRIORIDADE: Record<PrioridadeTarefa, Tom> = {
  [PrioridadeTarefa.Baixa]: 'info',
  [PrioridadeTarefa.Media]: 'alerta',
  [PrioridadeTarefa.Alta]: 'erro',
};

export const TOM_PRAZO: Record<StatusPrazo, Tom> = {
  [StatusPrazo.Atrasada]: 'erro',
  [StatusPrazo.VenceHoje]: 'alerta',
  [StatusPrazo.NoPrazo]: 'sucesso',
  [StatusPrazo.SemPrazo]: 'neutro',
};

export const BORDA_PRAZO: Record<StatusPrazo, string> = {
  [StatusPrazo.Atrasada]: 'border-l-erro',
  [StatusPrazo.VenceHoje]: 'border-l-alerta',
  [StatusPrazo.NoPrazo]: 'border-l-sucesso',
  [StatusPrazo.SemPrazo]: 'border-l-borda-forte',
};
