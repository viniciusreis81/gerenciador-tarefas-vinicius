import {
  ContagemEtiqueta,
  Etiqueta,
  FiltroTarefas,
  NovaTarefa,
  PrazoEntrada,
  PrioridadeTarefa,
  ResultadoOperacao,
  StatusPrazo,
  StatusTarefa,
  Tarefa,
  TarefaDto,
  TITULO_MAX,
  TITULO_MIN,
  VisaoTarefa,
} from './tarefa.model';

const DATA_SIMPLES = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_POR_DIA = 86_400_000;

export const ORDEM_URGENCIA: readonly StatusPrazo[] = [
  StatusPrazo.Atrasada,
  StatusPrazo.VenceHoje,
  StatusPrazo.NoPrazo,
  StatusPrazo.SemPrazo,
];

const PESO_PRIORIDADE: Record<PrioridadeTarefa, number> = {
  [PrioridadeTarefa.Alta]: 0,
  [PrioridadeTarefa.Media]: 1,
  [PrioridadeTarefa.Baixa]: 2,
};

const sucesso = <T>(dados: T): ResultadoOperacao<T> => ({ ok: true, dados });
const falha = <T>(erro: string): ResultadoOperacao<T> => ({ ok: false, erro });

export function inicioDoDia(data: Date, deslocamentoDias = 0): Date {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate() + deslocamentoDias);
}

export function diferencaEmDias(de: Date, ate: Date): number {
  return Math.round((inicioDoDia(ate).getTime() - inicioDoDia(de).getTime()) / MS_POR_DIA);
}

export function formatarDataLocal(data: Date): string {
  const doisDigitos = (valor: number) => String(valor).padStart(2, '0');
  return `${data.getFullYear()}-${doisDigitos(data.getMonth() + 1)}-${doisDigitos(data.getDate())}`;
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function mesmoTexto(a: string, b: string): boolean {
  return normalizarTexto(a) === normalizarTexto(b);
}

function validarTitulo(titulo: string): ResultadoOperacao<string> {
  const limpo = titulo.trim();
  if (limpo.length < TITULO_MIN) {
    return falha(`O título deve ter pelo menos ${TITULO_MIN} caracteres.`);
  }
  if (limpo.length > TITULO_MAX) {
    return falha(`O título deve ter no máximo ${TITULO_MAX} caracteres.`);
  }
  return sucesso(limpo);
}

function normalizarEtiquetas(etiquetas: readonly Etiqueta[]): Etiqueta[] {
  return etiquetas.reduce<Etiqueta[]>((unicas, etiqueta) => {
    const normalizada = etiqueta.trim().replace(/\s+/g, ' ');
    const repetida = unicas.some((existente) => mesmoTexto(existente, normalizada));
    return normalizada && !repetida ? [...unicas, normalizada] : unicas;
  }, []);
}

function converterPrazo(prazo: PrazoEntrada): ResultadoOperacao<Date> {
  if (prazo instanceof Date) {
    return Number.isNaN(prazo.getTime())
      ? falha('A data informada para o prazo é inválida.')
      : sucesso(new Date(prazo.getTime()));
  }

  const partes = DATA_SIMPLES.exec(prazo);
  if (partes) {
    const [ano, mes, dia] = partes.slice(1).map(Number);
    const data = new Date(ano, mes - 1, dia);
    const existe =
      data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
    return existe ? sucesso(data) : falha(`Prazo inválido: "${prazo}" não existe no calendário.`);
  }

  const data = new Date(prazo);
  return Number.isNaN(data.getTime())
    ? falha(`Prazo inválido: "${prazo}". Use o formato AAAA-MM-DD.`)
    : sucesso(data);
}

export function prazoValido(texto: string): boolean {
  return converterPrazo(texto).ok;
}

function converterInstante(texto: string, campo: string): ResultadoOperacao<Date> {
  const data = new Date(texto);
  return Number.isNaN(data.getTime())
    ? falha(`Data inválida em "${campo}": "${texto}".`)
    : sucesso(data);
}

function valorConhecido<T extends string>(opcoes: Record<string, T>, valor: string): boolean {
  return (Object.values(opcoes) as string[]).includes(valor);
}

export function deDto(dto: TarefaDto): ResultadoOperacao<Tarefa> {
  if (
    !valorConhecido(StatusTarefa, dto.status) ||
    !valorConhecido(PrioridadeTarefa, dto.prioridade)
  ) {
    return falha(`A tarefa "${dto.id}" tem status ou prioridade desconhecidos.`);
  }

  const prazo = dto.prazo === null ? undefined : converterPrazo(dto.prazo);
  if (prazo && !prazo.ok) {
    return prazo;
  }
  const criadaEm = converterInstante(dto.criadaEm, 'criadaEm');
  if (!criadaEm.ok) {
    return criadaEm;
  }
  const concluidaEm =
    dto.concluidaEm === null ? undefined : converterInstante(dto.concluidaEm, 'concluidaEm');
  if (concluidaEm && !concluidaEm.ok) {
    return concluidaEm;
  }

  return sucesso({
    id: dto.id,
    titulo: dto.titulo,
    descricao: dto.descricao ?? undefined,
    status: dto.status,
    prioridade: dto.prioridade,
    etiquetas: [...dto.etiquetas],
    prazo: prazo?.dados,
    criadaEm: criadaEm.dados,
    concluidaEm: concluidaEm?.dados,
  });
}

export function paraDto(tarefa: Tarefa): TarefaDto {
  return {
    id: tarefa.id,
    titulo: tarefa.titulo,
    descricao: tarefa.descricao ?? null,
    status: tarefa.status,
    prioridade: tarefa.prioridade,
    etiquetas: [...tarefa.etiquetas],
    prazo: tarefa.prazo ? formatarDataLocal(tarefa.prazo) : null,
    criadaEm: tarefa.criadaEm.toISOString(),
    concluidaEm: tarefa.concluidaEm?.toISOString() ?? null,
  };
}

export function criarTarefa(
  id: string,
  dados: NovaTarefa,
  agora = new Date(),
): ResultadoOperacao<Tarefa> {
  const titulo = validarTitulo(dados.titulo);
  if (!titulo.ok) {
    return titulo;
  }

  const prazo = dados.prazo === undefined ? undefined : converterPrazo(dados.prazo);
  if (prazo && !prazo.ok) {
    return prazo;
  }

  return sucesso({
    id,
    titulo: titulo.dados,
    descricao: dados.descricao?.trim() || undefined,
    status: StatusTarefa.Pendente,
    prioridade: dados.prioridade,
    etiquetas: normalizarEtiquetas(dados.etiquetas ?? []),
    prazo: prazo?.dados,
    criadaEm: agora,
  });
}

export function editarTarefa(tarefa: Tarefa, dados: NovaTarefa): ResultadoOperacao<Tarefa> {
  const titulo = validarTitulo(dados.titulo);
  if (!titulo.ok) {
    return titulo;
  }

  const prazo = dados.prazo === undefined ? undefined : converterPrazo(dados.prazo);
  if (prazo && !prazo.ok) {
    return prazo;
  }

  return sucesso({
    ...tarefa,
    titulo: titulo.dados,
    descricao: dados.descricao?.trim() || undefined,
    prioridade: dados.prioridade,
    etiquetas: normalizarEtiquetas(dados.etiquetas ?? []),
    prazo: prazo?.dados,
  });
}

export function iniciarTarefa(tarefa: Tarefa): ResultadoOperacao<Tarefa> {
  if (tarefa.status === StatusTarefa.Concluida) {
    return falha('Não é possível iniciar uma tarefa que já foi concluída.');
  }
  return sucesso({ ...tarefa, status: StatusTarefa.EmAndamento });
}

export function alternarConclusao(tarefa: Tarefa, agora = new Date()): Tarefa {
  return tarefa.status === StatusTarefa.Concluida
    ? { ...tarefa, status: StatusTarefa.Pendente, concluidaEm: undefined }
    : { ...tarefa, status: StatusTarefa.Concluida, concluidaEm: agora };
}

export function calcularStatusPrazo(tarefa: Tarefa, hoje = new Date()): StatusPrazo {
  if (!tarefa.prazo) {
    return StatusPrazo.SemPrazo;
  }

  const dias = diferencaEmDias(tarefa.concluidaEm ?? hoje, tarefa.prazo);
  if (dias < 0) {
    return StatusPrazo.Atrasada;
  }
  if (dias === 0 && tarefa.status !== StatusTarefa.Concluida) {
    return StatusPrazo.VenceHoje;
  }
  return StatusPrazo.NoPrazo;
}

export function montarVisao(tarefa: Tarefa, hoje = new Date()): VisaoTarefa {
  return {
    tarefa,
    statusPrazo: calcularStatusPrazo(tarefa, hoje),
    concluida: tarefa.status === StatusTarefa.Concluida,
    pendente: tarefa.status === StatusTarefa.Pendente,
  };
}

function contar<K extends string>(chaves: readonly K[], valores: readonly K[]): Record<K, number> {
  const contagem = Object.fromEntries(chaves.map((chave) => [chave, 0])) as Record<K, number>;
  for (const valor of valores) {
    contagem[valor]++;
  }
  return contagem;
}

export function contarPorStatus(tarefas: readonly Tarefa[]): Record<StatusTarefa, number> {
  return contar(
    Object.values(StatusTarefa),
    tarefas.map((tarefa) => tarefa.status),
  );
}

export function contarPorStatusPrazo(
  tarefas: readonly Tarefa[],
  hoje = new Date(),
): Record<StatusPrazo, number> {
  return contar(
    ORDEM_URGENCIA,
    tarefas.map((tarefa) => calcularStatusPrazo(tarefa, hoje)),
  );
}

export function contarUrgenciaAbertas(
  tarefas: readonly Tarefa[],
  hoje = new Date(),
): Record<StatusPrazo, number> {
  return contarPorStatusPrazo(
    tarefas.filter((tarefa) => tarefa.status !== StatusTarefa.Concluida),
    hoje,
  );
}

export function listarEtiquetas(tarefas: readonly Tarefa[]): ContagemEtiqueta[] {
  const contagem = new Map<string, ContagemEtiqueta>();
  for (const etiqueta of tarefas.flatMap((tarefa) => tarefa.etiquetas)) {
    const chave = normalizarTexto(etiqueta);
    const atual = contagem.get(chave);
    contagem.set(chave, {
      etiqueta: atual?.etiqueta ?? etiqueta,
      quantidade: (atual?.quantidade ?? 0) + 1,
    });
  }
  return [...contagem.values()].sort((a, b) => a.etiqueta.localeCompare(b.etiqueta, 'pt-BR'));
}

export function possuiFiltro({ status, statusPrazo, etiqueta, busca }: FiltroTarefas): boolean {
  return Boolean(status || statusPrazo || etiqueta || busca.trim());
}

export function filtrarTarefas(
  tarefas: readonly Tarefa[],
  { status, statusPrazo, etiqueta, busca }: FiltroTarefas,
  hoje = new Date(),
): Tarefa[] {
  const termo = normalizarTexto(busca);
  return tarefas.filter(
    (tarefa) =>
      (!status || tarefa.status === status) &&
      (!statusPrazo || calcularStatusPrazo(tarefa, hoje) === statusPrazo) &&
      (!etiqueta || tarefa.etiquetas.some((existente) => mesmoTexto(existente, etiqueta))) &&
      (!termo ||
        normalizarTexto(
          [tarefa.titulo, tarefa.descricao ?? '', ...tarefa.etiquetas].join(' '),
        ).includes(termo)),
  );
}

export function ordenarPorUrgencia(tarefas: readonly Tarefa[], hoje = new Date()): Tarefa[] {
  return tarefas
    .map((tarefa) => ({
      tarefa,
      chave: [
        tarefa.status === StatusTarefa.Concluida ? 1 : 0,
        ORDEM_URGENCIA.indexOf(calcularStatusPrazo(tarefa, hoje)),
        tarefa.prazo?.getTime() ?? Number.POSITIVE_INFINITY,
        PESO_PRIORIDADE[tarefa.prioridade],
      ],
    }))
    .sort((a, b) => {
      const indice = a.chave.findIndex((valor, i) => valor !== b.chave[i]);
      return indice === -1 ? 0 : a.chave[indice] - b.chave[indice];
    })
    .map(({ tarefa }) => tarefa);
}
