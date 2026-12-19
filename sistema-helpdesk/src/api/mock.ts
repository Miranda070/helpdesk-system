import { SLA_HOURS } from '../lib/constants';
import type {
  Comment,
  DashboardStats,
  HelpdeskApi,
  Role,
  Ticket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
  User,
} from '../types';
import { ApiError, TOKEN_KEY } from './http';

/* Dados de exemplo para rodar o front sem back-end (VITE_USE_MOCK=true). */

const HOUR = 3_600_000;
const delay = (ms = 280) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const iso = (ms: number) => new Date(ms).toISOString();

interface StoredUser extends User {
  password: string;
}
interface StoredComment {
  id: number;
  authorId: number;
  body: string;
  internal: boolean;
  createdAt: string;
}
interface StoredTicket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  requesterId: number;
  assigneeId: number | null;
  createdAt: string;
  updatedAt: string;
  dueAt: string;
  resolvedAt: string | null;
  comments: StoredComment[];
}

const user = (id: number, name: string, email: string, role: Role): StoredUser => ({
  id,
  name,
  email,
  role,
  password: '123456',
});

const users: StoredUser[] = [
  user(1, 'Ana Souza', 'ana@pronto.dev', 'admin'),
  user(2, 'Bruno Lima', 'bruno@pronto.dev', 'agent'),
  user(3, 'Carla Mendes', 'carla@pronto.dev', 'agent'),
  user(4, 'Diego Alves', 'diego@pronto.dev', 'requester'),
  user(5, 'Elisa Rocha', 'elisa@pronto.dev', 'requester'),
  user(6, 'Fábio Nunes', 'fabio@pronto.dev', 'requester'),
];

const toPublicUser = (u: StoredUser): User => ({ id: u.id, name: u.name, email: u.email, role: u.role });
const findUser = (id: number): StoredUser => {
  const found = users.find((u) => u.id === id);
  if (!found) throw new ApiError('Usuário não encontrado.', 404);
  return found;
};

type Seed = [string, string, TicketStatus, TicketPriority, TicketCategory, number, number | null, number];

const seeds: Seed[] = [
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

type CommentSeed = [number, string, boolean, number];
const commentSeeds: Record<number, CommentSeed[]> = {
  1: [
    [2, 'Oi, Diego! Vou verificar a fila de impressão e o cabo de rede. Outras pessoas do setor também estão sem imprimir?', false, 4],
    [4, 'Só o nosso setor. Os outros andares imprimem normalmente.', false, 3.5],
    [2, 'Driver reinstalado no servidor de impressão, sem sucesso. Suspeita: placa de rede da impressora.', true, 2],
  ],
  4: [
    [3, 'Estou testando o ponto de acesso da sala 3. Preciso trocar o equipamento, aguardando a compra do novo.', false, 22],
  ],
  6: [
    [3, 'O limite do servidor de e-mail estava em 5 MB. Já abri a solicitação para aumentar para 25 MB.', true, 14],
    [3, 'Fábio, o ajuste está em validação. Assim que terminar, avisamos por aqui.', false, 13],
  ],
  9: [
    [2, 'Encontrei uma consulta lenta na tabela de pedidos. Vou criar um índice em horário de baixo uso.', true, 4],
    [6, 'Obrigado! Está travando todo o time comercial.', false, 3.5],
  ],
};

let nextTicketId = seeds.length + 1;
let nextCommentId = 1;

function buildTicket(id: number, seed: Seed): StoredTicket {
  const [title, description, status, priority, category, requesterId, assigneeId, hoursAgo] = seed;
  const created = Date.now() - hoursAgo * HOUR;
  const done = status === 'resolved' || status === 'closed';
  const resolvedAt = done ? Math.min(Date.now() - HOUR / 2, created + Math.min(hoursAgo / 2, 6) * HOUR) : null;
  const comments: StoredComment[] = (commentSeeds[id] ?? []).map(([authorId, body, internal, ago]) => ({
    id: nextCommentId++,
    authorId,
    body,
    internal,
    createdAt: iso(Date.now() - ago * HOUR),
  }));
  const lastTouch = Math.max(created, resolvedAt ?? 0, ...comments.map((c) => new Date(c.createdAt).getTime()));
  return {
    id,
    title,
    description,
    status,
    priority,
    category,
    requesterId,
    assigneeId,
    createdAt: iso(created),
    updatedAt: iso(lastTouch),
    dueAt: iso(created + SLA_HOURS[priority] * HOUR),
    resolvedAt: resolvedAt ? iso(resolvedAt) : null,
    comments,
  };
}

const tickets: StoredTicket[] = seeds.map((seed, index) => buildTicket(index + 1, seed));

/* ---------- helpers ---------- */

function currentUser(): StoredUser {
  const token = localStorage.getItem(TOKEN_KEY);
  const id = token?.startsWith('mock-') ? Number(token.slice(5)) : NaN;
  const found = users.find((u) => u.id === id);
  if (!found) {
    window.dispatchEvent(new Event('pronto:unauthorized'));
    throw new ApiError('Sessão expirada. Entre novamente.', 401);
  }
  return found;
}

const isStaff = (u: User) => u.role !== 'requester';

function visibleTickets(me: StoredUser): StoredTicket[] {
  return isStaff(me) ? tickets : tickets.filter((t) => t.requesterId === me.id);
}

function toTicket(t: StoredTicket, me: StoredUser, withComments: boolean): Ticket {
  const ticket: Ticket = {
    id: t.id,
    title: t.title,
    description: t.description,
    status: t.status,
    priority: t.priority,
    category: t.category,
    requester: toPublicUser(findUser(t.requesterId)),
    assignee: t.assigneeId ? toPublicUser(findUser(t.assigneeId)) : null,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
    dueAt: t.dueAt,
    resolvedAt: t.resolvedAt,
  };
  if (withComments) ticket.comments = t.comments.filter((c) => isStaff(me) || !c.internal).map((c) => toComment(c, t.id));
  return ticket;
}

function toComment(c: StoredComment, ticketId: number): Comment {
  return {
    id: c.id,
    ticketId,
    author: toPublicUser(findUser(c.authorId)),
    body: c.body,
    internal: c.internal,
    createdAt: c.createdAt,
  };
}

function getStored(id: number, me: StoredUser): StoredTicket {
  const found = visibleTickets(me).find((t) => t.id === id);
  if (!found) throw new ApiError('Chamado não encontrado.', 404);
  return found;
}

const dayKey = (ms: number) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/* ---------- API ---------- */

export const mockApi: HelpdeskApi = {
  async login(email, password) {
    await delay(500);
    const found = users.find((u) => u.email === email.toLowerCase() && u.password === password);
    if (!found) throw new ApiError('E-mail ou senha incorretos.', 401);
    return { token: `mock-${found.id}`, user: toPublicUser(found) };
  },

  async me() {
    await delay(150);
    return toPublicUser(currentUser());
  },

  async listTickets(filters) {
    await delay();
    const me = currentUser();
    const { search = '', status, priority, category, assigneeId, sort = 'recent', page = 1, pageSize = 10 } = filters;
    const term = search.trim().toLowerCase().replace('#', '');

    let list = visibleTickets(me).filter((t) => {
      if (status === 'active' && !['open', 'in_progress', 'waiting'].includes(t.status)) return false;
      if (status && status !== 'active' && t.status !== status) return false;
      if (priority && t.priority !== priority) return false;
      if (category && t.category !== category) return false;
      if (assigneeId !== undefined && t.assigneeId !== assigneeId) return false;
      if (term) {
        const haystack = `${t.title} ${t.description} ${String(t.id).padStart(4, '0')} ${findUser(t.requesterId).name}`.toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });

    list = [...list].sort((a, b) =>
      sort === 'due'
        ? new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
        : new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );

    const start = (page - 1) * pageSize;
    return {
      data: list.slice(start, start + pageSize).map((t) => toTicket(t, me, false)),
      total: list.length,
      page,
      pageSize,
    };
  },

  async getTicket(id) {
    await delay();
    const me = currentUser();
    return toTicket(getStored(id, me), me, true);
  },

  async createTicket(input) {
    await delay(500);
    const me = currentUser();
    const now = Date.now();
    const created: StoredTicket = {
      id: nextTicketId++,
      title: input.title,
      description: input.description,
      status: 'open',
      priority: input.priority,
      category: input.category,
      requesterId: me.id,
      assigneeId: null,
      createdAt: iso(now),
      updatedAt: iso(now),
      dueAt: iso(now + SLA_HOURS[input.priority] * HOUR),
      resolvedAt: null,
      comments: [],
    };
    tickets.unshift(created);
    return toTicket(created, me, true);
  },

  async updateTicket(id, input) {
    await delay(250);
    const me = currentUser();
    const ticket = getStored(id, me);

    if (!isStaff(me) && (input.priority !== undefined || input.assigneeId !== undefined || input.status !== 'open')) {
      throw new ApiError('Você não tem permissão para alterar este chamado.', 403);
    }

    if (input.priority && input.priority !== ticket.priority) {
      ticket.priority = input.priority;
      ticket.dueAt = iso(new Date(ticket.createdAt).getTime() + SLA_HOURS[input.priority] * HOUR);
    }
    if (input.assigneeId !== undefined) {
      ticket.assigneeId = input.assigneeId;
      if (input.assigneeId && ticket.status === 'open' && input.status === undefined) ticket.status = 'in_progress';
    }
    if (input.status) {
      ticket.status = input.status;
      const done = input.status === 'resolved' || input.status === 'closed';
      ticket.resolvedAt = done ? (ticket.resolvedAt ?? iso(Date.now())) : null;
    }
    ticket.updatedAt = iso(Date.now());
    return toTicket(ticket, me, true);
  },

  async addComment(ticketId, body, internal) {
    await delay(300);
    const me = currentUser();
    const ticket = getStored(ticketId, me);
    const comment: StoredComment = {
      id: nextCommentId++,
      authorId: me.id,
      body,
      internal: isStaff(me) && internal,
      createdAt: iso(Date.now()),
    };
    ticket.comments.push(comment);
    ticket.updatedAt = comment.createdAt;
    return toComment(comment, ticket.id);
  },

  async listUsers() {
    await delay();
    const me = currentUser();
    if (!isStaff(me)) throw new ApiError('Você não tem permissão para ver a equipe.', 403);
    return users.map((u) => ({
      ...toPublicUser(u),
      openTickets: tickets.filter((t) => t.assigneeId === u.id && ['open', 'in_progress', 'waiting'].includes(t.status)).length,
    }));
  },

  async getStats(): Promise<DashboardStats> {
    await delay();
    const me = currentUser();
    const list = visibleTickets(me);
    const now = Date.now();
    const startOfToday = new Date().setHours(0, 0, 0, 0);

    const active = list.filter((t) => ['open', 'in_progress', 'waiting'].includes(t.status));
    const byStatus: Record<TicketStatus, number> = { open: 0, in_progress: 0, waiting: 0, resolved: 0, closed: 0 };
    list.forEach((t) => byStatus[t.status]++);
    const byPriority: Record<TicketPriority, number> = { low: 0, medium: 0, high: 0, urgent: 0 };
    const byCategory: Record<TicketCategory, number> = { hardware: 0, software: 0, network: 0, access: 0, other: 0 };
    active.forEach((t) => {
      byPriority[t.priority]++;
      byCategory[t.category]++;
    });

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const day = now - (6 - i) * 24 * HOUR;
      const key = dayKey(day);
      return {
        date: key,
        opened: list.filter((t) => dayKey(new Date(t.createdAt).getTime()) === key).length,
        resolved: list.filter((t) => t.resolvedAt && dayKey(new Date(t.resolvedAt).getTime()) === key).length,
      };
    });

    return {
      open: byStatus.open,
      inProgress: byStatus.in_progress,
      overdue: active.filter((t) => new Date(t.dueAt).getTime() < now).length,
      resolvedToday: list.filter((t) => t.resolvedAt && new Date(t.resolvedAt).getTime() >= startOfToday).length,
      byStatus,
      byPriority,
      byCategory,
      last7Days,
    };
  },
};
