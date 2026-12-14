import { PrioridadeTarefa, StatusTarefa, Tarefa } from './Tarefa.model';

function emDias(dias: number): Date {
  const hoje = new Date();
  return new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + dias);
}

export const TAREFAS_INICIAIS: readonly Tarefa[] = [
  {
    id: 'tarefa-1',
    titulo: 'Simular lógica do robô no Quartus',
    descricao: 'Validar a máquina de estados do seguidor de linha antes de gravar na FPGA.',
    status: StatusTarefa.EmAndamento,
    prioridade: PrioridadeTarefa.Alta,
    etiquetas: ['FPGA', 'UNIFEI'],
    prazo: emDias(2),
    criadaEm: emDias(-5),
  },
  {
    id: 'tarefa-2',
    titulo: 'Configurar Tailwind no Gerenciador',
    descricao: 'Levar os tokens do design system da Semana 4 para o projeto Angular.',
    status: StatusTarefa.Pendente,
    prioridade: PrioridadeTarefa.Media,
    etiquetas: ['Angular', 'Tailwind'],
    prazo: emDias(0),
    criadaEm: emDias(-1),
  },
  {
    id: 'tarefa-3',
    titulo: 'Revisar lista de Controle Clássico',
    status: StatusTarefa.Pendente,
    prioridade: PrioridadeTarefa.Alta,
    etiquetas: ['UNIFEI'],
    prazo: emDias(-2),
    criadaEm: emDias(-7),
  },
  {
    id: 'tarefa-4',
    titulo: 'Escrever README da Semana 4',
    status: StatusTarefa.Concluida,
    prioridade: PrioridadeTarefa.Baixa,
    etiquetas: ['Docs'],
    prazo: emDias(-6),
    criadaEm: emDias(-9),
    concluidaEm: emDias(-6),
  },
  {
    id: 'tarefa-5',
    titulo: 'Estudar Signals para o desafio bônus',
    status: StatusTarefa.Pendente,
    prioridade: PrioridadeTarefa.Baixa,
    etiquetas: [],
    criadaEm: emDias(-3),
  },
];