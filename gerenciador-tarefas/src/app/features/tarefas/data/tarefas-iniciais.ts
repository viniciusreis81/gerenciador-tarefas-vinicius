import { PrioridadeTarefa, StatusTarefa, Tarefa } from '../../../shared/models/tarefa.model';
import { inicioDoDia } from '../../../shared/models/tarefa.regras';

const hoje = new Date();

export const TAREFAS_INICIAIS: readonly Tarefa[] = [
  {
    id: 'tarefa-1',
    titulo: 'Simular lógica do robô no Quartus',
    descricao: 'Validar a máquina de estados do seguidor de linha antes de gravar na FPGA.',
    status: StatusTarefa.EmAndamento,
    prioridade: PrioridadeTarefa.Alta,
    etiquetas: ['FPGA', 'UNIFEI'],
    prazo: inicioDoDia(hoje, 2),
    criadaEm: inicioDoDia(hoje, -5),
  },
  {
    id: 'tarefa-2',
    titulo: 'Configurar Tailwind no Gerenciador',
    descricao: 'Levar os tokens do design system da Semana 4 para o projeto Angular.',
    status: StatusTarefa.Pendente,
    prioridade: PrioridadeTarefa.Media,
    etiquetas: ['Angular', 'Tailwind'],
    prazo: inicioDoDia(hoje),
    criadaEm: inicioDoDia(hoje, -1),
  },
  {
    id: 'tarefa-3',
    titulo: 'Revisar lista de Controle Clássico',
    status: StatusTarefa.Pendente,
    prioridade: PrioridadeTarefa.Alta,
    etiquetas: ['UNIFEI'],
    prazo: inicioDoDia(hoje, -2),
    criadaEm: inicioDoDia(hoje, -7),
  },
  {
    id: 'tarefa-4',
    titulo: 'Escrever README da Semana 4',
    status: StatusTarefa.Concluida,
    prioridade: PrioridadeTarefa.Baixa,
    etiquetas: ['Docs'],
    prazo: inicioDoDia(hoje, -6),
    criadaEm: inicioDoDia(hoje, -9),
    concluidaEm: inicioDoDia(hoje, -6),
  },
  {
    id: 'tarefa-5',
    titulo: 'Estudar Signals para o desafio bônus',
    status: StatusTarefa.Pendente,
    prioridade: PrioridadeTarefa.Baixa,
    etiquetas: [],
    criadaEm: inicioDoDia(hoje, -3),
  },
];