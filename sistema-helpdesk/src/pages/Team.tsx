import { useState } from 'react';
import { Users } from 'lucide-react';
import { api } from '../api';
import { Avatar } from '../components/Avatar';
import { PageHeader } from '../components/PageHeader';
import { Segmented } from '../components/Segmented';
import { EmptyState, ErrorState, PageLoading } from '../components/States';
import { useAsync } from '../hooks/useAsync';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { ROLE_LABEL } from '../lib/constants';

type Scope = 'staff' | 'requester' | 'all';

export default function Team() {
  useDocumentTitle('Equipe');
  const [scope, setScope] = useState<Scope>('staff');
  const users = useAsync(() => api.listUsers(), []);

  const list = (users.data ?? []).filter((u) =>
    scope === 'all' ? true : scope === 'staff' ? u.role !== 'requester' : u.role === 'requester',
  );

  return (
    <>
      <PageHeader title="Equipe" subtitle="Pessoas que atendem e abrem chamados." />

      <div className="toolbar">
        <Segmented
          name="scope"
          legend="Filtrar pessoas"
          hideLegend
          value={scope}
          onChange={setScope}
          options={[
            { value: 'staff', label: 'Atendimento' },
            { value: 'requester', label: 'Solicitantes' },
            { value: 'all', label: 'Todos' },
          ]}
        />
      </div>

      {users.error && !users.data ? (
        <ErrorState message={users.error} onRetry={users.reload} />
      ) : !users.data ? (
        <PageLoading />
      ) : list.length === 0 ? (
        <EmptyState icon={<Users size={22} />} title="Ninguém por aqui" text="Nenhuma pessoa neste grupo." />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Pessoa</th>
                <th>Perfil</th>
                <th className="num">Chamados ativos</th>
              </tr>
            </thead>
            <tbody>
              {list.map((person) => (
                <tr key={person.id}>
                  <td>
                    <span className="person person--lg">
                      <Avatar user={person} size={36} />
                      <span>
                        <strong>{person.name}</strong>
                        <small className="muted">{person.email}</small>
                      </span>
                    </span>
                  </td>
                  <td>{ROLE_LABEL[person.role]}</td>
                  <td className="num">{person.role === 'requester' ? '—' : (person.openTickets ?? 0)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
