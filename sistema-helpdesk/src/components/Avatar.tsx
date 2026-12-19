import type { User } from '../types';

const COLORS = ['#0E7C66', '#2F5DB5', '#B7740F', '#6B4BB0', '#B93A2B', '#2B7A8C'];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.[0] ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

export function Avatar({ user, size = 32 }: { user: Pick<User, 'id' | 'name'>; size?: number }) {
  const color = COLORS[user.id % COLORS.length];
  return (
    <span
      className="avatar"
      title={user.name}
      style={{ width: size, height: size, fontSize: size * 0.38, color, background: `${color}1f` }}
    >
      {initials(user.name)}
    </span>
  );
}
