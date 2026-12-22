import { Pipe, PipeTransform } from '@angular/core';
import { StatusPrazo, StatusTarefa, Tarefa } from '../models/tarefa.model';
import { calcularStatusPrazo, diferencaEmDias } from '../models/tarefa.regras';

const emDias = (dias: number): string => `${dias} ${dias === 1 ? 'dia' : 'dias'}`;

@Pipe({ name: 'statusPrazo' })
export class StatusPrazoPipe implements PipeTransform {
  transform(tarefa: Tarefa, hoje = new Date()): string {
    const status = calcularStatusPrazo(tarefa, hoje);
    const concluida = tarefa.status === StatusTarefa.Concluida;
    const dias = tarefa.prazo ? diferencaEmDias(hoje, tarefa.prazo) : 0;

    switch (status) {
      case StatusPrazo.SemPrazo:
        return 'Sem prazo';
      case StatusPrazo.VenceHoje:
        return 'Vence hoje';
      case StatusPrazo.Atrasada:
        return concluida ? 'Concluída com atraso' : `Atrasada há ${emDias(-dias)}`;
      case StatusPrazo.NoPrazo:
        if (concluida) {
          return 'Concluída no prazo';
        }
        return dias === 1 ? 'Vence amanhã' : `Vence em ${emDias(dias)}`;
    }
  }
}
