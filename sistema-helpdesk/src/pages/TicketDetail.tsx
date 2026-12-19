import { useState, type KeyboardEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, LoaderCircle, Lock, RotateCcw, Send, UserCheck } from 'lucide-react';
import { api } from '../api';
import { Avatar } from '../components/Avatar';
import { PriorityMark, SlaMeter, SlaPill, StatusBadge } from '../components/Badges';
import { ErrorState, PageLoading } from '../components/States';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { CATEGORY_LABEL, PRIORITY_LABEL, PRIORITY_ORDER, ROLE_LABEL, STATUS_LABEL, STATUS_ORDER } from '../lib/constants';
import { formatDateTime, ticketCode, timeAgo } from '../lib/format';
import type { Comment, Ticket, UpdateTicketInput } from '../types';

function Message({ comment }: { comment: Comment }) {
  const staff = comment.author.role !== 'requester';
  return (
    <article className={`message ${comment.internal ? 'message--internal' : ''}`}>
      <Avatar user={comment.author} size={36} />
      <div className="message__body">
        <header>
          <strong>{comment.author.name}</strong>
          {staff && <span className="tag">{ROLE_LABEL[comment.author.role]}</span>}
          {comment.internal && (
            <span className="tag tag--internal">
              <Lock size={12} /> Nota interna
            </span>
          )}
          <time dateTime={comment.createdAt} title={formatDateTime(comment.createdAt)}>
            {timeAgo(comment.createdAt)}
          </time>
        </header>
        <p>{comment.body}</p>
      </div>
    </article>
  );
}

export default function TicketDetail() {
  const { id } = useParams();
  const ticketId = Number(id);
  const { user, isStaff } = useAuth();
  const toast = useToast();

  const ticketQuery = useAsync(() => api.getTicket(ticketId), [ticketId]);
  const agentsQuery = useAsync(
    async () => (isStaff ? (await api.listUsers()).filter((u) => u.role !== 'requester') : []),
    [isStaff],
  );

  const [reply, setReply] = useState('');
  const [internal, setInternal] = useState(false);
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);

  const ticket = ticketQuery.data;
  useDocumentTitle(ticket ? `${ticketCode(ticket.id)} ${ticket.title}` : 'Chamado');

  if (ticketQuery.error && !ticket) return <ErrorState message={ticketQuery.error} onRetry={ticketQuery.reload} />;
  if (!ticket || !user) return <PageLoading />;

  const current: Ticket = ticket;
  const closed = current.status === 'closed';
  const done = current.status === 'resolved' || closed;

  async function update(patch: UpdateTicketInput, message: string) {
    setSaving(true);
    try {
      const updated = await api.updateTicket(current.id, patch);
      ticketQuery.setData({ ...current, ...updated, comments: updated.comments ?? current.comments });
      toast.success(message);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível salvar a alteração.');
    } finally {
      setSaving(false);
    }
  }

  async function sendReply() {
    const body = reply.trim();
    if (!body || sending) return;
    setSending(true);
    try {
      const comment = await api.addComment(current.id, body, isStaff && internal);
      ticketQuery.setData({ ...current, comments: [...(current.comments ?? []), comment], updatedAt: comment.createdAt });
      setReply('');
      toast.success(comment.internal ? 'Nota interna adicionada' : 'Resposta enviada');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Não foi possível enviar a mensagem.');
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault();
      void sendReply();
    }
  }

  const agents = agentsQuery.data ?? [];

  return (
    <>
      <Link to="/chamados" className="back">
        <ArrowLeft size={16} /> Chamados
      </Link>

      <header className="ticket-head">
        <div>
          <span className="code">{ticketCode(current.id)}</span>
          <h1>{current.title}</h1>
          <div className="ticket-head__meta">
            <StatusBadge status={current.status} />
            <PriorityMark priority={current.priority} />
            <span className="muted">Aberto {timeAgo(current.createdAt)} por {current.requester.name}</span>
          </div>
        </div>

        <div className="ticket-head__actions">
          {isStaff && !done && current.assignee?.id !== user.id && (
            <button
              className="btn btn--ghost"
              disabled={saving}
              onClick={() => update({ assigneeId: user.id, status: 'in_progress' }, 'Você assumiu o chamado')}
            >
              <UserCheck size={18} /> Assumir
            </button>
          )}
          {isStaff && !done && (
            <button className="btn btn--primary" disabled={saving} onClick={() => update({ status: 'resolved' }, 'Chamado marcado como resolvido')}>
              <CheckCircle2 size={18} /> Marcar como resolvido
            </button>
          )}
          {current.status === 'resolved' && (
            <button className="btn btn--ghost" disabled={saving} onClick={() => update({ status: 'open' }, 'Chamado reaberto')}>
              <RotateCcw size={18} /> Reabrir
            </button>
          )}
        </div>
      </header>

      <div className="ticket-grid">
        <div className="ticket-main">
          <section className="panel">
            <article className="message message--original">
              <Avatar user={current.requester} size={36} />
              <div className="message__body">
                <header>
                  <strong>{current.requester.name}</strong>
                  <time dateTime={current.createdAt}>{formatDateTime(current.createdAt)}</time>
                </header>
                <p>{current.description}</p>
              </div>
            </article>
          </section>

          {(current.comments ?? []).length > 0 && (
            <section className="thread" aria-label="Conversa">
              {current.comments!.map((comment) => (
                <Message key={comment.id} comment={comment} />
              ))}
            </section>
          )}

          <section className={`panel reply ${internal ? 'reply--internal' : ''}`}>
            {closed ? (
              <p className="muted">Este chamado está fechado e não aceita novas mensagens.</p>
            ) : (
              <>
                {isStaff && (
                  <div className="reply__tabs" role="tablist" aria-label="Tipo de mensagem">
                    <button role="tab" aria-selected={!internal} className={!internal ? 'is-on' : ''} onClick={() => setInternal(false)}>
                      Responder ao solicitante
                    </button>
                    <button role="tab" aria-selected={internal} className={internal ? 'is-on' : ''} onClick={() => setInternal(true)}>
                      <Lock size={14} /> Nota interna
                    </button>
                  </div>
                )}
                <label htmlFor="reply" className="sr-only">Mensagem</label>
                <textarea
                  id="reply"
                  className="textarea"
                  rows={4}
                  placeholder={internal ? 'Escreva uma nota visível apenas para a equipe' : 'Escreva sua resposta'}
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <div className="reply__foot">
                  <small className="muted">Ctrl + Enter para enviar</small>
                  <button className="btn btn--primary" disabled={!reply.trim() || sending} onClick={() => void sendReply()}>
                    {sending ? <LoaderCircle size={18} className="spin" /> : <Send size={18} />}
                    {internal ? 'Salvar nota' : 'Enviar resposta'}
                  </button>
                </div>
              </>
            )}
          </section>
        </div>

        <aside className="ticket-side">
          <section className="panel">
            <h2 className="panel__title">Detalhes</h2>
            <dl className="props">
              <div>
                <dt>Status</dt>
                <dd>
                  {isStaff ? (
                    <select
                      className="select select--sm"
                      value={current.status}
                      disabled={saving}
                      onChange={(e) => update({ status: e.target.value as Ticket['status'] }, 'Status atualizado')}
                    >
                      {STATUS_ORDER.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
                    </select>
                  ) : (
                    <StatusBadge status={current.status} />
                  )}
                </dd>
              </div>
              <div>
                <dt>Prioridade</dt>
                <dd>
                  {isStaff ? (
                    <select
                      className="select select--sm"
                      value={current.priority}
                      disabled={saving}
                      onChange={(e) => update({ priority: e.target.value as Ticket['priority'] }, 'Prioridade atualizada')}
                    >
                      {PRIORITY_ORDER.map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
                    </select>
                  ) : (
                    <PriorityMark priority={current.priority} />
                  )}
                </dd>
              </div>
              <div>
                <dt>Responsável</dt>
                <dd>
                  {isStaff ? (
                    <select
                      className="select select--sm"
                      value={current.assignee?.id ?? ''}
                      disabled={saving}
                      onChange={(e) =>
                        update({ assigneeId: e.target.value ? Number(e.target.value) : null }, 'Responsável atualizado')
                      }
                    >
                      <option value="">Sem responsável</option>
                      {agents.map((agent) => <option key={agent.id} value={agent.id}>{agent.name}</option>)}
                    </select>
                  ) : current.assignee ? (
                    <span className="person"><Avatar user={current.assignee} size={24} />{current.assignee.name}</span>
                  ) : (
                    <span className="muted">Aguardando atribuição</span>
                  )}
                </dd>
              </div>
              <div>
                <dt>Categoria</dt>
                <dd>{CATEGORY_LABEL[current.category]}</dd>
              </div>
              <div>
                <dt>Solicitante</dt>
                <dd>
                  <span className="person"><Avatar user={current.requester} size={24} />{current.requester.name}</span>
                </dd>
              </div>
              <div>
                <dt>Atualizado</dt>
                <dd>{formatDateTime(current.updatedAt)}</dd>
              </div>
            </dl>
          </section>

          <section className="panel">
            <h2 className="panel__title">Prazo de atendimento</h2>
            <p className="sla-line"><SlaPill ticket={current} /></p>
            <SlaMeter ticket={current} />
            <p className="muted sla-note">
              {done && current.resolvedAt ? `Resolvido em ${formatDateTime(current.resolvedAt)}` : `Vence em ${formatDateTime(current.dueAt)}`}
            </p>
          </section>
        </aside>
      </div>
    </>
  );
}
