import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { EstadoSaudeApi } from '../../../core/saude-api/saude-api.service';

@Component({
  selector: 'app-status-api',
  imports: [DatePipe],
  templateUrl: './status-api.html',
  styleUrl: './status-api.css',
  host: { class: 'flex flex-col gap-3' },
})
export class StatusApi {
  readonly estado = input.required<EstadoSaudeApi>();
  readonly mensagem = input<string | null>(null);
  readonly ultimaSincronizacao = input<Date | null>(null);
  readonly possuiDados = input(false);
  readonly salvando = input(0);
  readonly comFalha = input(0);
  readonly demonstracao = input(false);
  readonly tentarNovamente = output();
  readonly repetirFalhas = output();

  protected alteracoes(quantidade: number): string {
    return quantidade === 1 ? '1 alteração' : `${quantidade} alterações`;
  }
}