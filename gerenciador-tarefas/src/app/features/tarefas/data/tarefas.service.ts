import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { ErroApi, mensagemDeErro } from '../../../core/interceptors/erro-api';
import { NotificacaoService } from '../../../core/notificacoes/notificacao.service';
import {
  FiltroTarefas,
  NovaTarefa,
  ResultadoOperacao,
  Tarefa,
  VisaoTarefa,
} from '../../../shared/models/tarefa.model';
import {
  alternarConclusao,
  contarPorStatus,
  contarPorStatusPrazo,
  contarUrgenciaAbertas,
  criarTarefa,
  editarTarefa,
  filtrarTarefas,
  iniciarTarefa,
  listarEtiquetas,
  montarVisao,
  ordenarPorUrgencia,
} from '../../../shared/models/tarefa.regras';
import { TarefasApi } from './tarefas.api';

type EstadoCarga = 'ocioso' | 'carregando' | 'pronto' | 'erro';

export type OperacaoPendente =
  | { readonly tipo: 'atualizar'; readonly tarefa: Tarefa }
  | { readonly tipo: 'remover' };

export interface FalhaSincronia {
  readonly mensagem: string;
  readonly operacao: OperacaoPendente;
}

export interface ResumoSincronia {
  readonly salvando: number;
  readonly comFalha: number;
}

const ID_PROVISORIO = 'nova-tarefa';

@Injectable({ providedIn: 'root' })
export class TarefasService {
  private readonly api = inject(TarefasApi);
  private readonly notificacoes = inject(NotificacaoService);

  private readonly lista = signal<readonly Tarefa[]>([]);
  private readonly estadoCarga = signal<EstadoCarga>('ocioso');
  private readonly jaCarregou = signal(false);
  private readonly erroCarga = signal<string | null>(null);
  private readonly idsSalvando = signal<ReadonlySet<string>>(new Set());
  private readonly falhasPorId = signal<ReadonlyMap<string, FalhaSincronia>>(new Map());
  private readonly criandoTarefa = signal(false);

  readonly tarefas = this.lista.asReadonly();
  readonly carregando = computed(() => this.estadoCarga() === 'carregando');
  readonly carregada = this.jaCarregou.asReadonly();
  readonly erro = this.erroCarga.asReadonly();
  readonly criando = this.criandoTarefa.asReadonly();

  readonly visoes = computed(() => {
    const hoje = new Date();
    return this.lista().map((tarefa) => montarVisao(tarefa, hoje));
  });
  readonly contagemStatus = computed(() => contarPorStatus(this.lista()));
  readonly contagemPrazo = computed(() => contarPorStatusPrazo(this.lista()));
  readonly resumoUrgencia = computed(() => contarUrgenciaAbertas(this.lista()));
  readonly etiquetas = computed(() => listarEtiquetas(this.lista()));
  readonly resumoSincronia = computed<ResumoSincronia>(() => ({
    salvando: this.idsSalvando().size,
    comFalha: this.falhasPorId().size,
  }));

  carregar(): void {
    if (this.estadoCarga() === 'ocioso') {
      this.buscar();
    }
  }

  tentarNovamente(): void {
    if (!this.carregando()) {
      this.buscar();
    }
  }

  obterVisao(id: string): VisaoTarefa | undefined {
    return this.visoes().find(({ tarefa }) => tarefa.id === id);
  }

  filtrar(filtro: FiltroTarefas): VisaoTarefa[] {
    const hoje = new Date();
    return ordenarPorUrgencia(filtrarTarefas(this.lista(), filtro, hoje), hoje).map((tarefa) =>
      montarVisao(tarefa, hoje),
    );
  }

  salvando(id: string): boolean {
    return this.idsSalvando().has(id);
  }

  falhaDe(id: string): string | null {
    return this.falhasPorId().get(id)?.mensagem ?? null;
  }

  async criar(dados: NovaTarefa): Promise<ResultadoOperacao<Tarefa>> {
    const resultado = criarTarefa(ID_PROVISORIO, dados);
    if (!resultado.ok) {
      return resultado;
    }

    this.criandoTarefa.set(true);
    try {
      const criada = await firstValueFrom(this.api.criar(resultado.dados));
      this.lista.update((lista) => [criada, ...lista]);
      return { ok: true, dados: criada };
    } catch (erro) {
      return { ok: false, erro: mensagemDeErro(erro) };
    } finally {
      this.criandoTarefa.set(false);
    }
  }

  editar(id: string, dados: NovaTarefa): Promise<ResultadoOperacao<Tarefa>> {
    return this.aplicar(id, (tarefa) => editarTarefa(tarefa, dados), false);
  }

  async iniciar(id: string): Promise<boolean> {
    return (await this.aplicar(id, iniciarTarefa, true)).ok;
  }

  async alternarConclusao(id: string): Promise<boolean> {
    const resultado = await this.aplicar(
      id,
      (tarefa) => ({ ok: true, dados: alternarConclusao(tarefa) }),
      true,
    );
    return resultado.ok;
  }

  async remover(id: string): Promise<boolean> {
    if (this.salvando(id)) {
      return false;
    }
    return (await this.enviar(id, { tipo: 'remover' })).ok;
  }

  async repetir(id: string): Promise<boolean> {
    const falha = this.falhasPorId().get(id);
    if (!falha || this.salvando(id)) {
      return false;
    }
    return (await this.enviar(id, falha.operacao)).ok;
  }

  async repetirFalhas(): Promise<void> {
    await Promise.all([...this.falhasPorId().keys()].map((id) => this.repetir(id)));
  }

  private buscar(): void {
    this.estadoCarga.set('carregando');
    this.erroCarga.set(null);
    this.api.listar().subscribe({
      next: (tarefas) => {
        this.lista.set(tarefas);
        this.descartarFalhasSemTarefa(tarefas);
        this.jaCarregou.set(true);
        this.estadoCarga.set('pronto');
      },
      error: (erro: unknown) => {
        this.erroCarga.set(mensagemDeErro(erro));
        this.estadoCarga.set('erro');
      },
    });
  }

  private async aplicar(
    id: string,
    regra: (tarefa: Tarefa) => ResultadoOperacao<Tarefa>,
    avisarRegra: boolean,
  ): Promise<ResultadoOperacao<Tarefa>> {
    const atual = this.lista().find((tarefa) => tarefa.id === id);
    if (!atual) {
      return { ok: false, erro: 'A tarefa não foi encontrada.' };
    }
    if (this.salvando(id)) {
      return { ok: false, erro: 'Aguarde: esta tarefa ainda está sendo salva.' };
    }

    const resultado = regra(atual);
    if (!resultado.ok) {
      if (avisarRegra) {
        this.notificacoes.erro(resultado.erro);
      }
      return resultado;
    }

    const envio = await this.enviar(id, { tipo: 'atualizar', tarefa: resultado.dados });
    return envio.ok ? { ok: true, dados: envio.dados ?? resultado.dados } : envio;
  }

  private async enviar(
    id: string,
    operacao: OperacaoPendente,
  ): Promise<ResultadoOperacao<Tarefa | null>> {
    this.marcarSalvando(id, true);
    try {
      const salva = await this.executar(id, operacao);
      this.definirFalha(id, null);
      return { ok: true, dados: salva };
    } catch (erro) {
      const mensagem = mensagemDeErro(erro);
      if (erro instanceof ErroApi && erro.status === 404) {
        this.lista.update((lista) => lista.filter((tarefa) => tarefa.id !== id));
        this.definirFalha(id, null);
        this.notificacoes.erro('Esta tarefa não existe mais na API e foi retirada da lista.');
      } else {
        this.definirFalha(id, { mensagem, operacao });
        this.notificacoes.erro(mensagem);
      }
      return { ok: false, erro: mensagem };
    } finally {
      this.marcarSalvando(id, false);
    }
  }

  private async executar(id: string, operacao: OperacaoPendente): Promise<Tarefa | null> {
    if (operacao.tipo === 'remover') {
      try {
        await firstValueFrom(this.api.remover(id));
      } catch (erro) {
        if (!(erro instanceof ErroApi && erro.status === 404)) {
          throw erro;
        }
      }
      this.lista.update((lista) => lista.filter((tarefa) => tarefa.id !== id));
      return null;
    }

    const salva = await firstValueFrom(this.api.atualizar(operacao.tarefa));
    this.lista.update((lista) => lista.map((tarefa) => (tarefa.id === id ? salva : tarefa)));
    return salva;
  }

  private marcarSalvando(id: string, salvando: boolean): void {
    this.idsSalvando.update((ids) => {
      const proximos = new Set(ids);
      if (salvando) {
        proximos.add(id);
      } else {
        proximos.delete(id);
      }
      return proximos;
    });
  }

  private definirFalha(id: string, falha: FalhaSincronia | null): void {
    if (!falha && !this.falhasPorId().has(id)) {
      return;
    }
    this.falhasPorId.update((falhas) => {
      const proximas = new Map(falhas);
      if (falha) {
        proximas.set(id, falha);
      } else {
        proximas.delete(id);
      }
      return proximas;
    });
  }

  private descartarFalhasSemTarefa(tarefas: readonly Tarefa[]): void {
    const ids = new Set(tarefas.map((tarefa) => tarefa.id));
    for (const id of this.falhasPorId().keys()) {
      if (!ids.has(id)) {
        this.definirFalha(id, null);
      }
    }
  }
}