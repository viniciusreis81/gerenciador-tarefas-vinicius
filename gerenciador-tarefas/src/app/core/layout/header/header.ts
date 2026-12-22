import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeToggle } from '../../tema/theme-toggle/theme-toggle';

@Component({
  selector: 'app-header',
  imports: [RouterLink, ThemeToggle],
  templateUrl: './header.html',
  styleUrl: './header.css',
  host: { class: 'block md:sticky md:top-0 md:z-10' },
})
export class Header {}