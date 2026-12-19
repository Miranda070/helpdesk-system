import { Link, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { RequireAuth, RequireStaff } from './components/Guards';
import { EmptyState } from './components/States';
import { Compass } from 'lucide-react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Tickets from './pages/Tickets';
import TicketDetail from './pages/TicketDetail';
import NewTicket from './pages/NewTicket';
import Team from './pages/Team';

function NotFound() {
  return (
    <div className="fullscreen">
      <EmptyState
        icon={<Compass size={22} />}
        title="Página não encontrada"
        text="O endereço pode ter mudado ou não existe."
        action={
          <Link to="/" className="btn btn--primary">
            Ir para o painel
          </Link>
        }
      />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<RequireAuth />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="chamados" element={<Tickets />} />
          <Route path="chamados/novo" element={<NewTicket />} />
          <Route path="chamados/:id" element={<TicketDetail />} />
          <Route element={<RequireStaff />}>
            <Route path="equipe" element={<Team />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
