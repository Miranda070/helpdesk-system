import { Link } from 'react-router-dom';
import { CheckCheck } from 'lucide-react';
import { api } from '../api';
import { PriorityMark, SlaMeter, SlaPill } from '../components/Badges';
import { ActivityChart } from '../components/charts/ActivityChart';
import { HorizontalBars } from '../components/charts/HorizontalBars';
import { StatusDonut } from '../components/charts/StatusDonut';
import { PageHeader } from '../components/PageHeader';
import { EmptyState, ErrorState, PageLoading } from '../components/States';
import { useAuth } from '../context/AuthContext';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { PRIORITY_COLOR } from '../lib/chartColors';
import { CATEGORY_LABEL, CATEGORY_ORDER, PRIORITY_LABEL, PRIORITY_ORDER } from '../lib/constants';
import { ticketCode } from '../lib/format';
import type { DashboardStats } from '../types';

const greeting = () => {
  const hour = new Date().getHours();
  return hour < 12 ? 'Bom dia' : hour < 18 ? 'Boa tarde' : 'Boa noite';
};

const today = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

function Figures({ stats }: { stats: DashboardStats }) {
  const items = [
    { label: 'Abertos', value: stats.open },
    { label: 'Em andamento', value: stats.inProgress },
    { label: 'Atrasados', value: stats.overdue, alert: stats.overdue > 0 },
    { label: 'Resolvidos hoje', value: stats.resolvedToday },
  ];
  return (
    <dl className="figures">
      {items.map((item) => (
        <div key={item.label} className={item.alert ? 'is-alert' : ''}>
          <dt>{item.label}</dt>
          <dd>{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function Dashboard() {
  useDocumentTitle('Painel');
  const { user } = useAuth();
  const stats = useAsync(() => api.getStats(), []);
  const queue = useAsync(() => api.listTickets({ status: 'active', sort: 'due', pageSize: 6 }), []);

  const data = stats.data;
  const firstName = user?.name.split(' ')[0];

  const priorityRows = [...PRIORITY_ORDER].reverse().map((p) => ({
    name: PRIORITY_LABEL[p],
    value: data?.byPriority[p] ?? 0,
    color: PRIORITY_COLOR[p],
  }));
  const categoryRows = CATEGORY_ORDER.map((c) => ({
    name: CATEGORY_LABEL[c],
    value: data?.byCategory[c] ?? 0,
    color: 'var(--accent)',
  }));

  return (
    <>
      <PageHeader title={`${greeting()}, ${firstName}`} subtitle={today} />

      {stats.error && !data ? (
        <ErrorState message={stats.error} onRetry={stats.reload} />
      ) : !data ? (
        <PageLoading />
      ) : (
        <>
          <Figures stats={data} />

          <div className="dash-grid">
            <section className="panel">
              <div className="panel__row">
                <h2 className="panel__title">Chamados nos últimos 7 dias</h2>
                <div className="key">
                  <span><i className="key__swatch key__swatch--opened" /> Abertos</span>
                  <span><i className="key__swatch key__swatch--resolved" /> Resolvidos</span>
                </div>
              </div>
              <ActivityChart data={data.last7Days} />
            </section>

            <section className="panel">
              <h2 className="panel__title">Por status</h2>
              <StatusDonut byStatus={data.byStatus} />
            </section>
          </div>
        </>
      )}

      <div className="dash-grid">
        <section className="panel panel--queue">
          <div className="panel__row">
            <h2 className="panel__title">Fila por prazo</h2>
            <Link to="/chamados" className="link">Ver todos</Link>
          </div>

          {queue.error ? (
            <ErrorState message={queue.error} onRetry={queue.reload} />
          ) : !queue.data ? (
            <PageLoading />
          ) : queue.data.data.length === 0 ? (
            <EmptyState icon={<CheckCheck size={22} />} title="Fila zerada" text="Nenhum chamado ativo no momento." />
          ) : (
            <ul className="queue">
              {queue.data.data.map((ticket) => (
                <li key={ticket.id}>
                  <Link to={`/chamados/${ticket.id}`} className="queue__item">
                    <div className="queue__main">
                      <span className="code">{ticketCode(ticket.id)}</span>
                      <strong>{ticket.title}</strong>
                      <small>
                        {ticket.requester.name} · {CATEGORY_LABEL[ticket.category]}
                      </small>
                    </div>
                    <div className="queue__side">
                      <PriorityMark priority={ticket.priority} />
                      <SlaPill ticket={ticket} />
                      <SlaMeter ticket={ticket} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {data && (
          <div className="dash-side">
            <section className="panel">
              <h2 className="panel__title">Ativos por prioridade</h2>
              <HorizontalBars data={priorityRows} label="Gráfico de chamados ativos por prioridade" />
            </section>
            <section className="panel">
              <h2 className="panel__title">Ativos por categoria</h2>
              <HorizontalBars data={categoryRows} label="Gráfico de chamados ativos por categoria" />
            </section>
          </div>
        )}
      </div>
    </>
  );
}
