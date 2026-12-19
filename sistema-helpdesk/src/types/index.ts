export type Role = 'admin' | 'agent' | 'requester';
export type TicketStatus = 'open' | 'in_progress' | 'waiting' | 'resolved' | 'closed';
export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TicketCategory = 'hardware' | 'software' | 'network' | 'access' | 'other';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  /** Quantidade de chamados ativos atribuídos ao usuário (opcional). */
  openTickets?: number;
}

export interface Comment {
  id: number;
  ticketId: number;
  author: User;
  body: string;
  /** Nota interna: visível apenas para a equipe. */
  internal: boolean;
  createdAt: string;
}

export interface Ticket {
  id: number;
  title: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: TicketCategory;
  requester: User;
  assignee: User | null;
  createdAt: string;
  updatedAt: string;
  /** Prazo de atendimento (SLA), calculado pelo back-end a partir da prioridade. */
  dueAt: string;
  resolvedAt: string | null;
  /** Presente apenas em GET /tickets/:id */
  comments?: Comment[];
}

export interface Paginated<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface TicketFilters {
  search?: string;
  /** 'active' = open + in_progress + waiting */
  status?: TicketStatus | 'active' | '';
  priority?: TicketPriority | '';
  category?: TicketCategory | '';
  assigneeId?: number;
  sort?: 'recent' | 'due';
  page?: number;
  pageSize?: number;
}

export interface CreateTicketInput {
  title: string;
  description: string;
  priority: TicketPriority;
  category: TicketCategory;
}

export interface UpdateTicketInput {
  status?: TicketStatus;
  priority?: TicketPriority;
  assigneeId?: number | null;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface DashboardStats {
  open: number;
  inProgress: number;
  overdue: number;
  resolvedToday: number;
  byStatus: Record<TicketStatus, number>;
  byPriority: Record<TicketPriority, number>;
  byCategory: Record<TicketCategory, number>;
  /** Últimos 7 dias, do mais antigo ao mais recente. date = YYYY-MM-DD */
  last7Days: { date: string; opened: number; resolved: number }[];
}

/** Contrato entre o front-end e o back-end. */
export interface HelpdeskApi {
  login(email: string, password: string): Promise<LoginResponse>;
  me(): Promise<User>;
  listTickets(filters: TicketFilters): Promise<Paginated<Ticket>>;
  getTicket(id: number): Promise<Ticket>;
  createTicket(input: CreateTicketInput): Promise<Ticket>;
  updateTicket(id: number, input: UpdateTicketInput): Promise<Ticket>;
  addComment(ticketId: number, body: string, internal: boolean): Promise<Comment>;
  listUsers(): Promise<User[]>;
  getStats(): Promise<DashboardStats>;
}
