import { PrioridadeTarefa, StatusPrazo, StatusTarefa, Tarefa, TarefaDto } from './tarefa.model';
import {
  alternarConclusao,
  calcularStatusPrazo,
  contarUrgenciaAbertas,
  deDto,
  editarTarefa,
  formatarDataLocal,
  montarVisao,
  paraDto,
} from './tarefa.regras';

const instante = (ano: number, mes: number, dia: number, hora = 0, minuto = 0) =>
  new Date(ano, mes, dia, hora, minuto).toISOString();

const dtoBase: TarefaDto = {
  id: 't1',
  titulo: 'Revisar Controle Clássico',
  descricao: null,
  status: StatusTarefa.Pendente,
  prioridade: PrioridadeTarefa.Alta,
  etiquetas: ['UNIFEI'],
  prazo: '2026-12-22',
  criadaEm: instante(2026, 11, 20, 0, 0),
  concluidaEm: null,
};

function lerDto(dto: TarefaDto): Tarefa {
  const resultado = deDto(dto);
  if (!resultado.ok) {
    throw new Error(resultado.erro);
  }
  return resultado.dados;
}

describe('deDto', () => {
  it('lê o prazo AAAA-MM-DD como meia-noite local, sem voltar um dia', () => {
    const prazo = lerDto(dtoBase).prazo!;
    expect([prazo.getFullYear(), prazo.getMonth(), prazo.getDate(), prazo.getHours()]).toEqual([
      2026, 11, 22, 0,
    ]);
  });

  it('converte null em campo ausente e copia as etiquetas', () => {
    const tarefa = lerDto(dtoBase);
    expect(tarefa.descricao).toBeUndefined();
    expect(tarefa.concluidaEm).toBeUndefined();
    expect(tarefa.etiquetas).toEqual(['UNIFEI']);
    expect(tarefa.etiquetas).not.toBe(dtoBase.etiquetas);
  });

  it('aceita prazo nulo e lê os instantes de criação e conclusão', () => {
    const tarefa = lerDto({
      ...dtoBase,
      prazo: null,
      status: StatusTarefa.Concluida,
      concluidaEm: instante(2026, 11, 21, 15, 0),
    });
    expect(tarefa.prazo).toBeUndefined();
    expect(tarefa.criadaEm.getDate()).toBe(20);
    expect(tarefa.concluidaEm?.getHours()).toBe(15);
  });

  it('recusa prazo que não existe no calendário', () => {
    expect(deDto({ ...dtoBase, prazo: '2026-02-30' }).ok).toBe(false);
  });

  it('recusa data de criação inválida', () => {
    expect(deDto({ ...dtoBase, criadaEm: 'ontem' }).ok).toBe(false);
  });

  it('recusa status ou prioridade desconhecidos', () => {
    expect(deDto({ ...dtoBase, status: 'ARQUIVADA' as StatusTarefa }).ok).toBe(false);
    expect(deDto({ ...dtoBase, prioridade: 'URGENTE' as PrioridadeTarefa }).ok).toBe(false);
  });
});

describe('paraDto', () => {
  it('formata a data local mesmo perto da meia-noite', () => {
    expect(formatarDataLocal(new Date(2026, 11, 22, 23, 59))).toBe('2026-12-22');
    expect(formatarDataLocal(new Date(2026, 0, 5, 0, 1))).toBe('2026-01-05');
  });

  it('mantém o dia do prazo mesmo que a data tenha horário à noite', () => {
    const tarefa = { ...lerDto(dtoBase), prazo: new Date(2026, 11, 22, 22, 30) };
    expect(paraDto(tarefa).prazo).toBe('2026-12-22');
  });

  it('faz ida e volta sem perder nem alterar campos', () => {
    expect(paraDto(lerDto(dtoBase))).toEqual(dtoBase);
  });

  it('envia concluidaEm como null ao reabrir uma tarefa concluída', () => {
    const concluida = lerDto({
      ...dtoBase,
      status: StatusTarefa.Concluida,
      concluidaEm: instante(2026, 11, 21, 15, 0),
    });
    const dto = paraDto(alternarConclusao(concluida));
    expect(dto.status).toBe(StatusTarefa.Pendente);
    expect(dto.concluidaEm).toBeNull();
    expect(JSON.parse(JSON.stringify(dto))).toHaveProperty('concluidaEm', null);
  });
});

describe('prazo e urgência com datas locais', () => {
  const hojeTarde = new Date(2026, 11, 22, 23, 30);

  it('tarefa com prazo hoje vence hoje até o fim do dia local', () => {
    expect(calcularStatusPrazo(lerDto(dtoBase), hojeTarde)).toBe(StatusPrazo.VenceHoje);
  });

  it('tarefa concluída à noite no dia do prazo conta como no prazo', () => {
    const concluida = lerDto({
      ...dtoBase,
      status: StatusTarefa.Concluida,
      concluidaEm: instante(2026, 11, 22, 23, 0),
    });
    expect(calcularStatusPrazo(concluida, new Date(2026, 11, 25))).toBe(StatusPrazo.NoPrazo);
  });

  it('monta a visão com status do prazo e flags', () => {
    const atrasada = lerDto({ ...dtoBase, prazo: '2026-12-19' });
    expect(montarVisao(atrasada, hojeTarde)).toEqual({
      tarefa: atrasada,
      statusPrazo: StatusPrazo.Atrasada,
      concluida: false,
      pendente: true,
    });
  });

  it('conta a urgência só das tarefas em aberto', () => {
    const atrasada = lerDto({ ...dtoBase, id: 'a', prazo: '2026-12-19' });
    const concluidaAtrasada = lerDto({
      ...dtoBase,
      id: 'b',
      prazo: '2026-12-19',
      status: StatusTarefa.Concluida,
      concluidaEm: instante(2026, 11, 20, 15, 0),
    });
    const contagem = contarUrgenciaAbertas([atrasada, concluidaAtrasada], hojeTarde);
    expect(contagem[StatusPrazo.Atrasada]).toBe(1);
    expect(contagem[StatusPrazo.NoPrazo]).toBe(0);
  });
});

describe('editarTarefa', () => {
  it('altera os dados preservando status e datas de criação e conclusão', () => {
    const original = lerDto({
      ...dtoBase,
      status: StatusTarefa.Concluida,
      concluidaEm: instante(2026, 11, 21, 15, 0),
    });
    const resultado = editarTarefa(original, {
      titulo: '  Revisar Controle Moderno  ',
      prioridade: PrioridadeTarefa.Baixa,
      etiquetas: ['UNIFEI', 'unifei', ' Provas '],
      prazo: '2026-12-30',
    });
    expect(resultado.ok && resultado.dados).toMatchObject({
      id: 't1',
      titulo: 'Revisar Controle Moderno',
      status: StatusTarefa.Concluida,
      etiquetas: ['UNIFEI', 'Provas'],
      criadaEm: original.criadaEm,
      concluidaEm: original.concluidaEm,
    });
    expect(resultado.ok && resultado.dados.prazo?.getDate()).toBe(30);
  });

  it('recusa título curto e prazo inexistente', () => {
    const original = lerDto(dtoBase);
    expect(editarTarefa(original, { titulo: 'ab', prioridade: PrioridadeTarefa.Alta }).ok).toBe(
      false,
    );
    expect(
      editarTarefa(original, {
        titulo: 'Válido',
        prioridade: PrioridadeTarefa.Alta,
        prazo: '2026-02-30',
      }).ok,
    ).toBe(false);
  });
});