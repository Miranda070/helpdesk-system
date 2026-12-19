import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Columns3, List, Plus, Search, SearchX, UserCheck, X } from 'lucide-react';
import { api } from '../api';
import { Avatar } from '../components/Avatar';
import { PriorityMark, SlaPill, StatusBadge } from '../components/Badges';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, ErrorState, PageLoading } from '../components/States';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import {
  CATEGORY_LABEL,
  CATEGORY_ORDER,
  PRIORITY_LABEL,
  PRIORITY_ORDER,
  STATUS_LABEL,
  STATUS_ORDER,
} from '../lib/constants';
import { pluralize, ticketCode, timeAgo } from '../lib/format';
import type { Ticket, TicketCategory, TicketFilters, TicketPriority, TicketStatus } from '../types';

const PAGE_SIZE = 10;
const BOARD_COLUMNS: TicketStatus[] = ['open', 'in_progress', 'waiting', 'resolved'];

function TicketTable({ tickets }: { tickets: Ticket[] }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Chamado</th>
            <th>Status</th>
            <th>Prioridade</th>
            <th>Solicitante</th>
            <th>Responsável</th>
            <th>Prazo</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id}>
              <td>
                <span className="code">{ticketCode(ticket.id)}</span>
                <Link to={`/chamados/${ticket.id}`} className="row-link">{ticket.title}</Link>
                <small className="muted">{CATEGORY_LABEL[ticket.category]} · {timeAgo(ticket.updatedAt)}</small>
              </td>
              <td><StatusBadge status={ticket.status} /></td>
              <td><PriorityMark priority={ticket.priority} /></td>
              <td>
                <span className="person"><Avatar user={ticket.requester} size={24} />{ticket.requester.name}</span>
              </td>
              <td>
                {ticket.assignee ? (
                  <span className="person"><Avatar user={ticket.assignee} size={24} />{ticket.assignee.name}</span>
                ) : (
                  <span className="muted">Sem responsável</span>
                )}
              </td>
              <td><SlaPill ticket={ticket} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Board({ tickets }: { tickets: Ticket[] }) {
  return (
    <div className="board">
      {BOARD_COLUMNS.map((status) => {
        const column = tickets.filter((t) => t.status === status);
        return (
          <section key={status} className="board__col">
            <h3>
              <span className={`dot dot--${status}`} /> {STATUS_LABEL[status]} <b>{column.length}</b>
            </h3>
            {column.length === 0 && <p className="board__empty">Nenhum chamado</p>}
            {column.map((ticket) => (
              <Link key={ticket.id} to={`/chamados/${ticket.id}`} className="card">
                <span className="code">{ticketCode(ticket.id)}</span>
                <strong>{ticket.title}</strong>
                <div className="card__meta">
                  <PriorityMark priority={ticket.priority} />
                  {ticket.assignee && <Avatar user={ticket.assignee} size={24} />}
                </div>
                <SlaPill ticket={ticket} />
              </Link>
            ))}
          </section>
        );
      })}
    </div>
  );
}

export default function Tickets() {
  useDocumentTitle('Chamados');
  const { user, isStaff } = useAuth();
  const [params, setParams] = useSearchParams();

  const view = params.get('view') === 'board' ? 'board' : 'list';
  const status = (params.get('status') ?? '') as TicketStatus | '';
  const priority = (params.get('priority') ?? '') as TicketPriority | '';
  const category = (params.get('category') ?? '') as TicketCategory | '';
  const mine = params.get('mine') === '1';
  const query = params.get('q') ?? '';
  const page = Math.max(1, Number(params.get('page') ?? 1));

  const [searchText, setSearchText] = useState(query);

  function setParam(key: string, value: string) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        if (key !== 'page') next.delete('page');
        return next;
      },
      { replace: true },
    );
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchText !== query) setParam('q', searchText.trim());
    }, 300);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchText]);

  const filters = useMemo<TicketFilters>(
    () => ({
      search: query,
      status: view === 'board' ? '' : status,
      priority,
      category,
      assigneeId: mine && user ? user.id : undefined,
      page: view === 'board' ? 1 : page,
      pageSize: view === 'board' ? 100 : PAGE_SIZE,
    }),
    [query, status, priority, category, mine, user, page, view],
  );

  const tickets = useAsync(() => api.listTickets(filters), [JSON.stringify(filters)]);
  const total = tickets.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const hasFilters = Boolean(query || status || priority || category || mine);

  function clearFilters() {
    setSearchText('');
    setParams(new URLSearchParams(view === 'board' ? { view: 'board' } : {}), { replace: true });
  }

  return (
    <>
      <PageHeader
        title="Chamados"
        subtitle={tickets.data ? `${total} ${pluralize(total, 'chamado', 'chamados')}` : 'Carregando'}
        actions={
          <Link to="/chamados/novo" className="btn btn--primary">
            <Plus size={18} /> Novo chamado
          </Link>
        }
      />

      <div className="toolbar">
        <div className="search">
          <Search size={18} />
          <input
            className="input"
            type="search"
            placeholder="Buscar por título, número ou solicitante"
            aria-label="Buscar chamados"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        {view === 'list' && (
          <select className="select" aria-label="Status" value={status} onChange={(e) => setParam('status', e.target.value)}>
            <option value="">Todos os status</option>
            {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        )}
        <select className="select" aria-label="Prioridade" value={priority} onChange={(e) => setParam('priority', e.target.value)}>
          <option value="">Todas as prioridades</option>
          {PRIORITY_ORDER.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
        </select>
        <select className="select" aria-label="Categoria" value={category} onChange={(e) => setParam('category', e.target.value)}>
          <option value="">Todas as categorias</option>
          {CATEGORY_ORDER.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
        </select>

        {isStaff && (
          <button
            type="button"
            className={`chip ${mine ? 'is-on' : ''}`}
            aria-pressed={mine}
            onClick={() => setParam('mine', mine ? '' : '1')}
          >
            <UserCheck size={16} /> Meus chamados
          </button>
        )}

        {hasFilters && (
          <button type="button" className="btn btn--text" onClick={clearFilters}>
            <X size={16} /> Limpar
          </button>
        )}

        <div className="view-toggle" role="group" aria-label="Modo de exibição">
          <button className={view === 'list' ? 'is-on' : ''} onClick={() => setParam('view', '')} aria-label="Lista" title="Lista">
            <List size={18} />
          </button>
          <button className={view === 'board' ? 'is-on' : ''} onClick={() => setParam('view', 'board')} aria-label="Quadro" title="Quadro">
            <Columns3 size={18} />
          </button>
        </div>
      </div>

      {tickets.error && !tickets.data ? (
        <ErrorState message={tickets.error} onRetry={tickets.reload} />
      ) : !tickets.data ? (
        <PageLoading />
      ) : tickets.data.data.length === 0 ? (
        <EmptyState
          icon={<SearchX size={22} />}
          title={hasFilters ? 'Nenhum chamado encontrado' : 'Nenhum chamado por aqui'}
          text={hasFilters ? 'Ajuste ou limpe os filtros para ver mais resultados.' : 'Quando um chamado for aberto, ele aparece nesta lista.'}
          action={
            hasFilters ? (
              <button className="btn btn--ghost" onClick={clearFilters}>Limpar filtros</button>
            ) : (
              <Link to="/chamados/novo" className="btn btn--primary">Abrir chamado</Link>
            )
          }
        />
      ) : (
        <div className={tickets.loading ? 'is-refreshing' : ''}>
          {view === 'list' ? <TicketTable tickets={tickets.data.data} /> : <Board tickets={tickets.data.data} />}

          {view === 'list' && totalPages > 1 && (
            <nav className="pagination" aria-label="Paginação">
              <span>
                {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} de {total}
              </span>
              <div>
                <button className="icon-btn" disabled={page <= 1} onClick={() => setParam('page', String(page - 1))} aria-label="Página anterior">
                  <ChevronLeft size={18} />
                </button>
                <button className="icon-btn" disabled={page >= totalPages} onClick={() => setParam('page', String(page + 1))} aria-label="Próxima página">
                  <ChevronRight size={18} />
                </button>
              </div>
            </nav>
          )}
        </div>
      )}
    </>
  );
}
