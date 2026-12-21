import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Notificacoes } from './core/notificacoes/notificacoes/notificacoes';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Notificacoes],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}