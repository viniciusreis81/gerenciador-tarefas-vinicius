export class ErroApi extends Error {
  constructor(
    message: string,
    readonly status = 0,
  ) {
    super(message);
    this.name = 'ErroApi';
  }

  get transitorio(): boolean {
    return this.status === 0 || this.status >= 500;
  }
}

export function mensagemDeErro(erro: unknown): string {
  return erro instanceof ErroApi ? erro.message : 'Algo deu errado. Tente novamente.';
}