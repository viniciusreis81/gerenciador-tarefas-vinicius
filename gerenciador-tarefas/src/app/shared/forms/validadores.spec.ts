import { FormControl } from '@angular/forms';
import { dataDoCalendario, textoAparado } from './validadores';

describe('validadores', () => {
  it('textoAparado ignora espaços nas pontas e informa o que falta', () => {
    const validar = textoAparado(3, 10);
    expect(validar(new FormControl('   '))).toEqual({ obrigatorio: true });
    expect(validar(new FormControl('  ab  '))).toEqual({ curto: { minimo: 3, atual: 2 } });
    expect(validar(new FormControl('abc'))).toBeNull();
    expect(validar(new FormControl('a'.repeat(11)))).toEqual({ longo: { maximo: 10, atual: 11 } });
  });

  it('dataDoCalendario aceita vazio e datas reais', () => {
    const validar = dataDoCalendario();
    expect(validar(new FormControl(''))).toBeNull();
    expect(validar(new FormControl('2026-12-23'))).toBeNull();
    expect(validar(new FormControl('2026-02-30'))).toEqual({ dataInvalida: true });
  });
});