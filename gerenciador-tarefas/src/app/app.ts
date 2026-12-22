import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './core/layout/header/header';
import { Notificacoes } from './core/notificacoes/notificacoes/notificacoes';

@Component({
  selector: 'app-root',
  imports: [Header, RouterOutlet, Notificacoes],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {}