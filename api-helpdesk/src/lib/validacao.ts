import { z } from 'zod';

/** Mensagem de erro em português para z.enum. */
export const msg = (mensagem: string) => ({ errorMap: () => ({ message: mensagem }) });

/** Trata "" (parâmetro vazio na URL) como se não tivesse sido enviado. */
export const vazioComoUndefined = (valor: unknown) => (valor === '' ? undefined : valor);

export const idParam = z.object({
  id: z.coerce.number({ invalid_type_error: 'ID inválido.' }).int('ID inválido.').positive('ID inválido.'),
});
