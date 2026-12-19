import { useState, type FormEvent } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, LifeBuoy, LoaderCircle } from 'lucide-react';
import { USE_MOCK } from '../api';
import { StatusBadge } from '../components/Badges';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

export default function Login() {
  useDocumentTitle('Entrar');
  const { user, login } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={from} replace />;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível entrar.');
      setSubmitting(false);
    }
  }

  return (
    <div className="login">
      <ThemeToggle className="theme-toggle--float" />
      <section className="login__form-side">
        <div className="login__box">
          <div className="brand brand--dark">
            <span className="brand__mark">
              <LifeBuoy size={18} strokeWidth={2.4} />
            </span>
            Helpdesk
          </div>

          <h1>Entrar na central de ajuda</h1>
          <p className="login__lead">Abra chamados, acompanhe respostas e resolva pendências de TI em um só lugar.</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="email" className="field__label">E-mail</label>
              <input
                id="email"
                className="input"
                type="email"
                autoComplete="email"
                placeholder="voce@empresa.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="field">
              <label htmlFor="password" className="field__label">Senha</label>
              <div className="input-wrap">
                <input
                  id="password"
                  className="input"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="input-wrap__btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && <p className="form-error" role="alert">{error}</p>}

            <button className="btn btn--primary btn--block" disabled={submitting || !email || !password}>
              {submitting ? <LoaderCircle size={18} className="spin" /> : null}
              {submitting ? 'Entrando' : 'Entrar'}
            </button>
          </form>

          {USE_MOCK && (
            <div className="demo">
              <p>Modo demonstração. Use uma conta de exemplo, senha <code>123456</code>:</p>
              <div className="demo__list">
                <button type="button" onClick={() => { setEmail('ana@pronto.dev'); setPassword('123456'); }}>
                  Administradora
                </button>
                <button type="button" onClick={() => { setEmail('bruno@pronto.dev'); setPassword('123456'); }}>
                  Atendente
                </button>
                <button type="button" onClick={() => { setEmail('diego@pronto.dev'); setPassword('123456'); }}>
                  Solicitante
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      <aside className="login__art" aria-hidden="true">
        <div className="thread-preview">
          <div className="thread-preview__head">
            <span>#0142</span>
            <StatusBadge status="in_progress" />
          </div>
          <h2>Impressora do 2º andar não imprime</h2>
          <div className="bubble">
            <b>Diego</b>
            <p>Só o nosso setor está sem imprimir. Os outros andares funcionam.</p>
          </div>
          <div className="bubble bubble--agent">
            <b>Bruno · Atendente</b>
            <p>Entendi. Já estou verificando a rede da impressora e volto com uma posição em instantes.</p>
          </div>
        </div>
      </aside>
    </div>
  );
}
