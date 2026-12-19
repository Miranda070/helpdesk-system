import type { ReactNode } from 'react';
import { CircleAlert, RotateCw } from 'lucide-react';

export function Spinner({ label = 'Carregando' }: { label?: string }) {
  return (
    <span className="spinner" role="status" aria-label={label}>
      <i />
    </span>
  );
}

export function PageLoading() {
  return (
    <div className="state">
      <Spinner />
    </div>
  );
}

interface EmptyProps {
  icon: ReactNode;
  title: string;
  text?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, text, action }: EmptyProps) {
  return (
    <div className="state">
      <div className="state__icon">{icon}</div>
      <h3>{title}</h3>
      {text && <p>{text}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <EmptyState
      icon={<CircleAlert size={22} />}
      title="Não foi possível carregar"
      text={message}
      action={
        onRetry && (
          <button className="btn btn--ghost" onClick={onRetry}>
            <RotateCw size={16} /> Tentar novamente
          </button>
        )
      }
    />
  );
}
