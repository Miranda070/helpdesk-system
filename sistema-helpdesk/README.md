# Helpdesk (front-end)

React + TypeScript + Vite. Funciona sozinho com dados de exemplo e troca para a API real com uma variável.

## Rodar

```bash
npm install
npm run dev
```

Demonstração (`VITE_USE_MOCK=true`): `ana@pronto.dev` (admin), `bruno@pronto.dev` (atendente), `diego@pronto.dev` (solicitante). Senha `123456`.

## Conectar ao seu back-end

No `.env`: `VITE_USE_MOCK=false` e `VITE_API_URL=http://localhost:3333/api`.
Todo acesso a dados passa por `src/api/http-api.ts`; os tipos estão em `src/types/index.ts`.
Autenticação: `Authorization: Bearer <token>`. Erros: JSON `{ "message": "..." }` com o status HTTP.

| Método | Rota | Corpo / Query | Resposta |
|---|---|---|---|
| POST | `/auth/login` | `{ email, password }` | `{ token, user }` |
| GET | `/auth/me` | | `User` |
| GET | `/tickets` | `search, status, priority, category, assigneeId, sort, page, pageSize` | `{ data, total, page, pageSize }` |
| GET | `/tickets/:id` | | `Ticket` com `comments` |
| POST | `/tickets` | `{ title, description, priority, category }` | `Ticket` |
| PATCH | `/tickets/:id` | `{ status?, priority?, assigneeId? }` | `Ticket` |
| POST | `/tickets/:id/comments` | `{ body, internal }` | `Comment` |
| GET | `/users` | | `User[]` (com `openTickets`) |
| GET | `/stats` | | `DashboardStats` |

Regras que o front espera do back-end:
- `status=active` = `open`, `in_progress` e `waiting`; `sort=due` ordena por `dueAt` crescente, o padrão é `updatedAt` decrescente.
- `dueAt` = `createdAt` + prazo da prioridade (urgente 4 h, alta 8 h, média 24 h, baixa 72 h); recalcular ao mudar a prioridade.
- `resolvedAt` preenchido ao ir para `resolved` ou `closed`, e `null` ao reabrir.
- Solicitante vê só os próprios chamados e não recebe notas internas (`internal: true`).
- `/stats.byPriority` e `/stats.byCategory`: contagem de chamados **ativos** (open, in_progress, waiting) por prioridade e por categoria.
- Datas em ISO 8601; `/stats.last7Days[].date` em `YYYY-MM-DD`.
