# API Helpdesk

API do sistema Helpdesk. Node.js + TypeScript + Express + MySQL.

## Rodar no seu computador

1. Tenha o **Node.js 20+** e o **MySQL 8** instalados e ligados.
2. Instale as dependências:
   ```
   npm install
   ```
3. Copie `.env.example` para `.env` e preencha `DB_PASSWORD` (senha do seu MySQL) e `JWT_SECRET` (uma frase longa).
4. Crie o banco, as tabelas e os dados de exemplo:
   ```
   npm run db:setup
   ```
5. Ligue a API:
   ```
   npm run dev
   ```
6. Teste no navegador: http://localhost:3333/api/health deve mostrar `{"status":"ok"}`.

## Contas de exemplo (senha 123456)

`ana@pronto.dev` (admin), `bruno@pronto.dev` e `carla@pronto.dev` (atendentes), `diego@pronto.dev`, `elisa@pronto.dev` e `fabio@pronto.dev` (solicitantes).

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | liga a API e reinicia ao salvar |
| `npm run db:migrate` | cria o banco e as tabelas (não apaga nada) |
| `npm run db:seed` | **apaga tudo** e recria os dados de exemplo |
| `npm run db:setup` | migrate + seed |
| `npm run build` / `npm start` | compila e roda a versão final |

## Rotas (prefixo `/api`)

| Método | Rota | Quem acessa |
|---|---|---|
| POST | `/auth/login` | todos |
| GET | `/auth/me` | logado |
| GET | `/tickets` | logado (solicitante vê só os seus) |
| POST | `/tickets` | logado |
| GET | `/tickets/:id` | logado |
| PATCH | `/tickets/:id` | equipe; solicitante só reabre |
| POST | `/tickets/:id/comments` | logado (nota interna só equipe) |
| GET | `/users` | equipe |
| GET | `/stats` | logado |
| GET | `/health` | todos |

## Estrutura

```
sql/schema.sql          tabelas
src/server.ts           liga o servidor
src/app.ts              Express, CORS e rotas
src/config/env.ts       lê e valida o .env
src/db/                 conexão, migrate e seed
src/middleware/         autenticar, apenasEquipe, tratarErros
src/routes/             auth, tickets, users, stats
src/services/           consultas e formatação das respostas
src/lib/                prazo (SLA), validação e erros
```

## Banco na nuvem

No `.env`, troque `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD` e `DB_NAME` pelos dados do serviço e use `DB_SSL=true`.
Depois rode `npm run db:migrate` (o `db:seed` é bloqueado com `NODE_ENV=production`).
