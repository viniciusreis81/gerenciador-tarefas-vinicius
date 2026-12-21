import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { EstadoSaudeApi } from '../../../core/saude-api/saude-api.service';

@Component({
  selector: 'app-status-api',
  imports: [DatePipe],
  templateUrl: './status-api.html',
  styleUrl: './status-api.css',
  host: { class: 'block' },
})
export class StatusApi {
  readonly estado = input.required<EstadoSaudeApi>();
  readonly mensagem = input<string | null>(null);
  readonly ultimaSincronizacao = input<Date | null>(null);
  readonly possuiDados = input(false);
  readonly tentarNovamente = output();
}