import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { prazoValido } from '../models/tarefa.regras';

export function textoAparado(minimo: number, maximo: number): ValidatorFn {
  return (controle: AbstractControl<string | null>): ValidationErrors | null => {
    const tamanho = (controle.value ?? '').trim().length;
    if (tamanho === 0) {
      return { obrigatorio: true };
    }
    if (tamanho < minimo) {
      return { curto: { minimo, atual: tamanho } };
    }
    if (tamanho > maximo) {
      return { longo: { maximo, atual: tamanho } };
    }
    return null;
  };
}

export function dataDoCalendario(): ValidatorFn {
  return (controle: AbstractControl<string | null>): ValidationErrors | null => {
    const valor = controle.value ?? '';
    return valor === '' || prazoValido(valor) ? null : { dataInvalida: true };
  };
}