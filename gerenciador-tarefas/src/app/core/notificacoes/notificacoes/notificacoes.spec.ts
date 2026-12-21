import { TestBed } from '@angular/core/testing';
import { NotificacaoService } from '../notificacao.service';
import { Notificacoes } from './notificacoes';

describe('Notificacoes', () => {
  it('exibe as mensagens e fecha pelo botão', () => {
    const fixture = TestBed.createComponent(Notificacoes);
    const servico = TestBed.inject(NotificacaoService);
    const elemento = fixture.nativeElement as HTMLElement;

    servico.erro('Não foi possível salvar.');
    fixture.detectChanges();
    expect(elemento.querySelector('li')?.textContent).toContain('Erro: Não foi possível salvar.');
    expect(elemento.querySelector('li')?.className).toContain('border-l-erro');

    elemento.querySelector<HTMLButtonElement>('button[aria-label="Fechar notificação"]')!.click();
    fixture.detectChanges();
    expect(elemento.querySelectorAll('li')).toHaveLength(0);
  });
});