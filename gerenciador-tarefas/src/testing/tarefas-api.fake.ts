import { Observable, of, throwError } from 'rxjs';
import { ErroApi } from '../app/core/interceptors/erro-api';
import { TarefasApi } from '../app/features/tarefas/data/tarefas.api';
import {
  PrioridadeTarefa,
  StatusTarefa,
  Tarefa,
  TarefaDto,
} from '../app/shared/models/tarefa.model';
import { deDto, formatarDataLocal, inicioDoDia } from '../app/shared/models/tarefa.regras';

const hoje = new Date();
const dia = (deslocamento: number) => formatarDataLocal(inicioDoDia(hoje, deslocamento));
const instante = (deslocamento: number) => inicioDoDia(hoje, deslocamento).toISOString();

export const DTOS_TESTE: readonly TarefaDto[] = [
  {
    id: 'tarefa-1',
    titulo: 'Simular lógica do robô no Quartus',
    descricao: 'Validar a máquina de estados do seguidor de linha antes de gravar na FPGA.',
    status: StatusTarefa.EmAndamento,
    prioridade: PrioridadeTarefa.Alta,
    etiquetas: ['FPGA', 'UNIFEI'],
    prazo: dia(2),
    criadaEm: instante(-5),
    concluidaEm: null,
  },
  {
    id: 'tarefa-2',
    titulo: 'Configurar Tailwind no Gerenciador',
    descricao: null,
    status: StatusTarefa.Pendente,
    prioridade: PrioridadeTarefa.Media,
    etiquetas: ['Angular', 'Tailwind'],
    prazo: dia(0),
    criadaEm: instante(-1),
    concluidaEm: null,
  },
  {
    id: 'tarefa-3',
    titulo: 'Revisar lista de Controle Clássico',
    descricao: null,
    status: StatusTarefa.Pendente,
    prioridade: PrioridadeTarefa.Alta,
    etiquetas: ['UNIFEI'],
    prazo: dia(-2),
    criadaEm: instante(-7),
    concluidaEm: null,
  },
  {
    id: 'tarefa-4',
    titulo: 'Escrever README da Semana 4',
    descricao: null,
    status: StatusTarefa.Concluida,
    prioridade: PrioridadeTarefa.Baixa,
    etiquetas: ['Docs'],
    prazo: dia(-6),
    criadaEm: instante(-9),
    concluidaEm: instante(-6),
  },
  {
    id: 'tarefa-5',
    titulo: 'Estudar Signals para o desafio bônus',
    descricao: null,
    status: StatusTarefa.Pendente,
    prioridade: PrioridadeTarefa.Baixa,
    etiquetas: [],
    prazo: null,
    criadaEm: instante(-3),
    concluidaEm: null,
  },
];

export function tarefasDeTeste(): Tarefa[] {
  return DTOS_TESTE.map((dto) => {
    const resultado = deDto(dto);
    if (!resultado.ok) {
      throw new Error(resultado.erro);
    }
    return resultado.dados;
  });
}

export class TarefasApiFake implements Pick<TarefasApi, keyof TarefasApi> {
  tarefas = tarefasDeTeste();
  erroListagem: ErroApi | null = null;
  erroEscrita: ErroApi | null = null;
  chamadasListar = 0;
  ultimaAtualizacao: Tarefa | null = null;
  private proximoId = 100;

  listar(): Observable<Tarefa[]> {
    this.chamadasListar++;
    return this.erroListagem ? throwError(() => this.erroListagem) : of([...this.tarefas]);
  }

  buscarPorId(id: string): Observable<Tarefa> {
    const tarefa = this.tarefas.find((atual) => atual.id === id);
    return tarefa ? of(tarefa) : throwError(() => new ErroApi('Não encontrada.', 404));
  }

  criar(tarefa: Tarefa): Observable<Tarefa> {
    if (this.erroEscrita) {
      return throwError(() => this.erroEscrita);
    }
    const criada = { ...tarefa, id: `gerada-${this.proximoId++}` };
    this.tarefas = [criada, ...this.tarefas];
    return of(criada);
  }

  atualizar(tarefa: Tarefa): Observable<Tarefa> {
    if (this.erroEscrita) {
      return throwError(() => this.erroEscrita);
    }
    this.ultimaAtualizacao = tarefa;
    this.tarefas = this.tarefas.map((atual) => (atual.id === tarefa.id ? tarefa : atual));
    return of(tarefa);
  }

  remover(id: string): Observable<void> {
    if (this.erroEscrita) {
      return throwError(() => this.erroEscrita);
    }
    this.tarefas = this.tarefas.filter((tarefa) => tarefa.id !== id);
    return of(undefined);
  }
}