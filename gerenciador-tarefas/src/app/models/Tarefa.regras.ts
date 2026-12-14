import {
  Etiqueta,
  NovaTarefa,
  PrazoEntrada,
  ResultadoOperacao,
  StatusPrazo,
  StatusTarefa,
  Tarefa,
  TITULO_MAX,
  TITULO_MIN,
} from './Tarefa.model';

const DATA_SIMPLES = /^(\d{4})-(\d{2})-(\d{2})$/;

const sucesso = <T>(dados: T): ResultadoOperacao<T> => ({ ok: true, dados });
const falha = <T>(erro: string): ResultadoOperacao<T> => ({ ok: false, erro });

export function validarTitulo(titulo: string): ResultadoOperacao<string> {
  const limpo = titulo.trim();
  if (limpo.length < TITULO_MIN) {
    return falha(`O título deve ter pelo menos ${TITULO_MIN} caracteres.`);
  }
  if (limpo.length > TITULO_MAX) {
    return falha(`O título deve ter no máximo ${TITULO_MAX} caracteres.`);
  }
  return sucesso(limpo);
}

export function normalizarEtiqueta(etiqueta: Etiqueta): Etiqueta {
  return etiqueta.trim().replace(/\s+/g, ' ');
}

function mesmaEtiqueta(a: Etiqueta, b: Etiqueta): boolean {
  return a.localeCompare(b, 'pt-BR', { sensitivity: 'base' }) === 0;
}

function normalizarEtiquetas(etiquetas: readonly Etiqueta[]): Etiqueta[] {
  return etiquetas.reduce<Etiqueta[]>((unicas, etiqueta) => {
    const normalizada = normalizarEtiqueta(etiqueta);
    const repetida = unicas.some((existente) => mesmaEtiqueta(existente, normalizada));
    return normalizada && !repetida ? [...unicas, normalizada] : unicas;
  }, []);
}

export function converterPrazo(prazo: PrazoEntrada): ResultadoOperacao<Date> {
  if (prazo instanceof Date) {
    return Number.isNaN(prazo.getTime())
      ? falha('A data informada para o prazo é inválida.')
      : sucesso(new Date(prazo.getTime()));
  }

  const partes = DATA_SIMPLES.exec(prazo);
  if (partes) {
    const [ano, mes, dia] = partes.slice(1).map(Number);
    const data = new Date(ano, mes - 1, dia);
    const existe = data.getFullYear() === ano && data.getMonth() === mes - 1 && data.getDate() === dia;
    return existe ? sucesso(data) : falha(`Prazo inválido: "${prazo}" não existe no calendário.`);
  }

  const data = new Date(prazo);
  return Number.isNaN(data.getTime())
    ? falha(`Prazo inválido: "${prazo}". Use o formato AAAA-MM-DD.`)
    : sucesso(data);
}

export function criarTarefa(id: string, dados: NovaTarefa, agora = new Date()): ResultadoOperacao<Tarefa> {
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

export function iniciarTarefa(tarefa: Tarefa): ResultadoOperacao<Tarefa> {
  if (tarefa.status === StatusTarefa.Concluida) {
    return falha('Não é possível iniciar uma tarefa que já foi concluída.');
  }
  return sucesso({ ...tarefa, status: StatusTarefa.EmAndamento });
}

export function concluirTarefa(tarefa: Tarefa, agora = new Date()): Tarefa {
  return tarefa.status === StatusTarefa.Concluida
    ? tarefa
    : { ...tarefa, status: StatusTarefa.Concluida, concluidaEm: agora };
}

export function reabrirTarefa(tarefa: Tarefa): Tarefa {
  return tarefa.status === StatusTarefa.Concluida
    ? { ...tarefa, status: StatusTarefa.Pendente, concluidaEm: undefined }
    : tarefa;
}

export function adicionarEtiqueta(tarefa: Tarefa, etiqueta: Etiqueta): Tarefa {
  const etiquetas = normalizarEtiquetas([...tarefa.etiquetas, etiqueta]);
  return etiquetas.length === tarefa.etiquetas.length ? tarefa : { ...tarefa, etiquetas };
}

export function removerEtiqueta(tarefa: Tarefa, etiqueta: Etiqueta): Tarefa {
  const alvo = normalizarEtiqueta(etiqueta);
  const etiquetas = tarefa.etiquetas.filter((existente) => !mesmaEtiqueta(existente, alvo));
  return etiquetas.length === tarefa.etiquetas.length ? tarefa : { ...tarefa, etiquetas };
}

export function definirPrazo(tarefa: Tarefa, prazo: PrazoEntrada): ResultadoOperacao<Tarefa> {
  const convertido = converterPrazo(prazo);
  return convertido.ok ? sucesso({ ...tarefa, prazo: convertido.dados }) : convertido;
}

function inicioDoDia(data: Date): number {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate()).getTime();
}

export function calcularStatusPrazo(tarefa: Tarefa, hoje = new Date()): StatusPrazo {
  if (!tarefa.prazo) {
    return StatusPrazo.SemPrazo;
  }

  const limite = inicioDoDia(tarefa.prazo);
  const referencia = inicioDoDia(tarefa.concluidaEm ?? hoje);

  if (referencia > limite) {
    return StatusPrazo.Atrasada;
  }
  if (referencia === limite && tarefa.status !== StatusTarefa.Concluida) {
    return StatusPrazo.VenceHoje;
  }
  return StatusPrazo.NoPrazo;
}