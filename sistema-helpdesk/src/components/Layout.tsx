import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, LifeBuoy, LogOut, Menu, Plus, Ticket, Users, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ROLE_LABEL } from '../lib/constants';
import { Avatar } from './Avatar';
import { ThemeToggle } from './ThemeToggle';

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="Helpdesk, ir para o painel">
      <span className="brand__mark">
        <LifeBuoy size={18} strokeWidth={2.4} />
      </span>
      Helpdesk
    </Link>
  );
}

export default function Layout() {
  const { user, isStaff, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  if (!user) return null;

  return (
    <div className="shell">
      <header className="mobilebar">
        <button className="icon-btn icon-btn--light" onClick={() => setOpen(true)} aria-label="Abrir menu">
          <Menu size={22} />
        </button>
        <Brand />
        <ThemeToggle className="mobilebar__theme" />
      </header>

      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <aside className={`sidebar ${open ? 'is-open' : ''}`}>
        <div className="sidebar__top">
          <Brand />
          <button className="icon-btn icon-btn--light sidebar__close" onClick={() => setOpen(false)} aria-label="Fechar menu">
            <X size={20} />
          </button>
        </div>

        <Link to="/chamados/novo" className="btn btn--accent sidebar__cta">
          <Plus size={18} /> Novo chamado
        </Link>

        <nav className="nav" aria-label="Principal">
          <NavLink to="/" end>
            <LayoutDashboard size={18} /> Painel
          </NavLink>
          <NavLink to="/chamados">
            <Ticket size={18} /> Chamados
          </NavLink>
          {isStaff && (
            <NavLink to="/equipe">
              <Users size={18} /> Equipe
            </NavLink>
          )}
        </nav>

        <div className="sidebar__user">
          <Avatar user={user} size={36} />
          <div>
            <strong>{user.name}</strong>
            <span>{ROLE_LABEL[user.role]}</span>
          </div>
          <ThemeToggle />
          <button className="icon-btn icon-btn--light" onClick={logout} aria-label="Sair" title="Sair">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
