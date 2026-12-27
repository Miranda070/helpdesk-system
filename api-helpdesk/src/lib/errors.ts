/** Erro "esperado" com um status HTTP. O `tratarErros` transforma em resposta JSON. */
export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export const naoEncontrado = (mensagem = 'Não encontrado.') => new HttpError(404, mensagem);
