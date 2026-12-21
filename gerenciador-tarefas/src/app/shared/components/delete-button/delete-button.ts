import {
  Component,
  ElementRef,
  EventEmitter,
  Injector,
  Input,
  Output,
  afterNextRender,
  booleanAttribute,
  inject,
  signal,
  viewChild,
} from '@angular/core';

/** Botão "Excluir" com confirmação inline: só emite `confirmado` após o segundo clique. */
@Component({
  selector: 'app-delete-button',
  templateUrl: './delete-button.html',
  styleUrl: './delete-button.css',
  host: { class: 'flex flex-wrap gap-2' },
})
export class DeleteButton {
  @Input({ required: true }) titulo!: string;
  @Input({ transform: booleanAttribute }) compacto = false;
  @Output() readonly confirmado = new EventEmitter<void>();

  private readonly injector = inject(Injector);
  private readonly botaoEmFoco = viewChild<ElementRef<HTMLButtonElement>>('emFoco');

  protected readonly confirmando = signal(false);

  /** Mantém o foco do teclado no botão que substitui o clicado. */
  protected definirConfirmacao(confirmando: boolean): void {
    this.confirmando.set(confirmando);
    afterNextRender(() => this.botaoEmFoco()?.nativeElement.focus(), { injector: this.injector });
  }
}
