import { consultar } from '../db/pool';
import { naoEncontrado } from '../lib/errors';
import type { UsuarioAutenticado } from '../types';
import {
  SELECT_CHAMADO,
  paraChamado,
  paraComentario,
  type LinhaChamado,
  type LinhaComentario,
} from './mappers';

/** Busca um chamado. Solicitante só enxerga os próprios (para ele, os outros "não existem"). */
export async function buscarLinhaChamado(id: number, usuario: UsuarioAutenticado): Promise<LinhaChamado> {
  const [linha] = await consultar<LinhaChamado>(`${SELECT_CHAMADO} WHERE t.id = ?`, [id]);
  if (!linha || (usuario.role === 'requester' && linha.requester_id !== usuario.id)) {
    throw naoEncontrado('Chamado não encontrado.');
  }
  return linha;
}

/** Mensagens do chamado. Notas internas só aparecem para a equipe. */
export async function carregarComentarios(chamadoId: number, usuario: UsuarioAutenticado) {
  const linhas = await consultar<LinhaComentario>(
    `SELECT c.id, c.ticket_id, c.body, c.internal, c.created_at,
            u.id AS author_id, u.name AS author_name, u.email AS author_email, u.role AS author_role
     FROM comments c
     JOIN users u ON u.id = c.author_id
     WHERE c.ticket_id = ? ${usuario.role === 'requester' ? 'AND c.internal = 0' : ''}
     ORDER BY c.created_at ASC, c.id ASC`,
    [chamadoId],
  );
  return linhas.map(paraComentario);
}

/** Chamado + comentários, no formato de GET /tickets/:id. */
export async function montarChamadoCompleto(id: number, usuario: UsuarioAutenticado) {
  const linha = await buscarLinhaChamado(id, usuario);
  const comments = await carregarComentarios(id, usuario);
  return { ...paraChamado(linha), comments };
}
