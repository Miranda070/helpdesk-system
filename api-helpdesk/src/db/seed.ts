import bcrypt from 'bcryptjs';
import { calcularPrazo } from '../lib/sla';
import { pool } from './pool';
import type { Category, Priority, Role, Status } from '../types';

/* Dados de exemplo (as mesmas contas do modo demonstração do front). Senha de todos: 123456 */

const HORA = 3_600_000;

const usuarios: [string, string, Role][] = [
  ['Ana Souza', 'ana@pronto.dev', 'admin'],
  ['Bruno Lima', 'bruno@pronto.dev', 'agent'],
  ['Carla Mendes', 'carla@pronto.dev', 'agent'],
  ['Diego Alves', 'diego@pronto.dev', 'requester'],
  ['Elisa Rocha', 'elisa@pronto.dev', 'requester'],
  ['Fábio Nunes', 'fabio@pronto.dev', 'requester'],
];

// [título, descrição, status, prioridade, categoria, solicitanteId, responsávelId, horas atrás]
type SeedChamado = [string, string, Status, Priority, Category, number, number | null, number];

const chamados: SeedChamado[] = [
  ['Impressora do 2º andar não imprime', 'A impressora do financeiro aparece como offline desde cedo. Já reiniciamos o equipamento e o problema continua.', 'in_progress', 'high', 'hardware', 4, 2, 5],
  ['Solicitação de acesso ao ERP', 'Preciso de acesso ao módulo de compras do ERP para a minha nova função. A aprovação do gestor está anexada.', 'open', 'medium', 'access', 5, null, 3],
  ['Computador reinicia sozinho', 'Meu notebook reinicia várias vezes ao dia, quase sempre quando abro o Excel com planilhas grandes.', 'open', 'urgent', 'hardware', 6, null, 1.5],
  ['Wi-Fi instável na sala de reuniões', 'A conexão cai a cada 10 minutos durante as videochamadas na sala 3.', 'waiting', 'high', 'network', 4, 3, 30],
  ['Instalar Office no notebook novo', 'Recebi o notebook novo e preciso do pacote Office instalado com a licença da empresa.', 'resolved', 'low', 'software', 5, 2, 70],
  ['Erro ao enviar e-mails com anexo', 'Anexos acima de 5 MB retornam erro 552 e o e-mail não é enviado.', 'in_progress', 'medium', 'software', 6, 3, 20],
  ['Redefinir senha da VPN', 'Esqueci a senha da VPN e o autoatendimento não está enviando o código de verificação.', 'resolved', 'medium', 'access', 4, 2, 50],
  ['Monitor sem sinal', 'O segundo monitor da estação 14 perdeu o sinal depois que trocaram o cabo.', 'open', 'low', 'hardware', 5, null, 26],
  ['Lentidão no sistema de vendas', 'O sistema leva mais de 30 segundos para abrir cada pedido desde ontem à tarde.', 'in_progress', 'urgent', 'software', 6, 2, 6],
  ['Novo ponto de rede para estação', 'Preciso de um ponto de rede na nova mesa da equipe de suporte, no 2º andar.', 'waiting', 'low', 'network', 4, 3, 90],
  ['Licença do Photoshop expirada', 'A licença expirou e o aplicativo abre em modo de avaliação.', 'closed', 'medium', 'software', 5, 2, 160],
  ['Teclado com teclas falhando', 'Algumas teclas não respondem, principalmente as da lateral direita.', 'resolved', 'low', 'hardware', 6, 3, 40],
  ['Acesso à pasta compartilhada do RH', 'Não consigo abrir a pasta do RH depois da minha troca de setor.', 'open', 'high', 'access', 4, null, 9],
  ['Câmera não funciona no Teams', 'O Teams não reconhece a webcam, mas ela funciona normalmente em outros aplicativos.', 'open', 'medium', 'software', 5, null, 12],
  ['Troca de toner da impressora do RH', 'A impressora avisa toner baixo e as páginas estão saindo claras.', 'closed', 'low', 'hardware', 6, 3, 200],
  ['Queda de internet no prédio B', 'Todos os andares do prédio B ficaram sem internet por volta das 8h.', 'resolved', 'urgent', 'network', 5, 2, 28],
];

// Mensagens por número do chamado: [autorId, texto, nota interna?, horas atrás]
const mensagens: Record<number, [number, string, boolean, number][]> = {
  1: [
    [2, 'Oi, Diego! Vou verificar a fila de impressão e o cabo de rede. Outras pessoas do setor também estão sem imprimir?', false, 4],
    [4, 'Só o nosso setor. Os outros andares imprimem normalmente.', false, 3.5],
    [2, 'Driver reinstalado no servidor de impressão, sem sucesso. Suspeita: placa de rede da impressora.', true, 2],
  ],
  4: [[3, 'Estou testando o ponto de acesso da sala 3. Preciso trocar o equipamento, aguardando a compra do novo.', false, 22]],
  6: [
    [3, 'O limite do servidor de e-mail estava em 5 MB. Já abri a solicitação para aumentar para 25 MB.', true, 14],
    [3, 'Fábio, o ajuste está em validação. Assim que terminar, avisamos por aqui.', false, 13],
  ],
  9: [
    [2, 'Encontrei uma consulta lenta na tabela de pedidos. Vou criar um índice em horário de baixo uso.', true, 4],
    [6, 'Obrigado! Está travando todo o time comercial.', false, 3.5],
  ],
};

async function popular() {
  if (process.env.NODE_ENV === 'production') {
    console.error('✖ O seed apaga todos os dados e não roda com NODE_ENV=production.');
    process.exit(1);
  }

  const conexao = await pool.getConnection();
  try {
    await conexao.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const tabela of ['comments', 'tickets', 'users']) await conexao.query(`TRUNCATE TABLE ${tabela}`);
    await conexao.query('SET FOREIGN_KEY_CHECKS = 1');

    const agora = Date.now();
    const hash = await bcrypt.hash('123456', 10);

    for (const [nome, email, perfil] of usuarios) {
      await conexao.query(
        'INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)',
        [nome, email, hash, perfil, new Date(agora - 300 * 24 * HORA)],
      );
    }

    for (const [indice, c] of chamados.entries()) {
      const [titulo, descricao, status, prioridade, categoria, solicitanteId, responsavelId, horasAtras] = c;
      const criado = agora - horasAtras * HORA;
      const concluido = status === 'resolved' || status === 'closed';
      const resolvidoEm = concluido
        ? Math.min(agora - HORA / 2, criado + Math.min(horasAtras / 2, 6) * HORA)
        : null;
      const msgs = mensagens[indice + 1] ?? [];
      const ultimaAtividade = Math.max(criado, resolvidoEm ?? 0, ...msgs.map((m) => agora - m[3] * HORA));

      const [resultado] = await conexao.query<import('mysql2').ResultSetHeader>(
        `INSERT INTO tickets
           (title, description, status, priority, category, requester_id, assignee_id, created_at, updated_at, due_at, resolved_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          titulo, descricao, status, prioridade, categoria, solicitanteId, responsavelId,
          new Date(criado), new Date(ultimaAtividade), calcularPrazo(new Date(criado), prioridade),
          resolvidoEm ? new Date(resolvidoEm) : null,
        ],
      );

      for (const [autorId, texto, interna, horas] of msgs) {
        await conexao.query(
          'INSERT INTO comments (ticket_id, author_id, body, internal, created_at) VALUES (?, ?, ?, ?, ?)',
          [resultado.insertId, autorId, texto, interna, new Date(agora - horas * HORA)],
        );
      }
    }

    console.log(`✔ ${usuarios.length} usuários e ${chamados.length} chamados de exemplo criados (senha: 123456).`);
  } finally {
    conexao.release();
    await pool.end();
  }
}

popular().catch((erro) => {
  console.error('✖ Falha ao popular o banco:', erro.message);
  process.exit(1);
});
