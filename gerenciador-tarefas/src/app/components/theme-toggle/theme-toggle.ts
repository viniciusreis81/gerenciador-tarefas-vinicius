import { Component, inject } from '@angular/core';
import { TemaService } from '../../services/tema.service';

@Component({
  selector: 'app-theme-toggle',
  templateUrl: './theme-toggle.html',
  styleUrl: './theme-toggle.css',
  host: { class: 'inline-flex' },
})
export class ThemeToggle {
  protected readonly tema = inject(TemaService);
}
