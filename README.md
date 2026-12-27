# Helpdesk

Sistema de chamados de TI: quem tem um problema abre um chamado, a equipe de suporte atende dentro de um prazo e todo o histórico fica registrado. Projeto full stack com front-end em React e API em Node.js com MySQL.

**Demonstração:** https://helpdesk-system-orpin.vercel.app

> O site no ar roda em **modo demonstração**, com dados de exemplo no navegador e sem banco de dados. Alterações feitas lá não são salvas. A versão completa, com API e MySQL, roda localmente (veja [Como rodar](#como-rodar)).

## Contas de teste

Senha de todas: `123456`

| E-mail | Perfil | O que pode fazer |
|---|---|---|
| `ana@pronto.dev` | Administradora | Tudo, incluindo ver a equipe |
| `bruno@pronto.dev` | Atendente | Atender chamados, responder e criar notas internas |
| `diego@pronto.dev` | Solicitante | Abrir chamados e ver só os próprios |

## Telas

![Login](docs/login.png)
![Painel](docs/painel.png)
![Lista de chamados](docs/chamados.png)
![Quadro de chamados](docs/quadro.png)
![Detalhe do chamado](docs/chamado.png)
![Painel no modo escuro](docs/painel-escuro.png)

## Funcionalidades

- **Três perfis de acesso:** administrador, atendente e solicitante, cada um com permissões diferentes.
- **Chamados completos:** título, descrição, categoria, prioridade, status e responsável.
- **Prazo de atendimento (SLA) por prioridade:** urgente 4 h, alta 8 h, média 24 h e baixa 72 h, com contagem de tempo restante e aviso de atraso.
- **Conversa no chamado:** respostas ao solicitante e **notas internas** visíveis só para a equipe.
- **Lista e quadro:** busca, filtros por status, prioridade e categoria, paginação e a opção "Meus chamados".
- **Painel com gráficos:** chamados abertos e resolvidos nos últimos 7 dias, distribuição por status, prioridade e categoria.
- **Modo escuro** com a escolha salva no navegador.
- **Validação dos dados** na API e mensagens de erro em português.
- **Responsivo:** funciona no celular, com menu lateral recolhível.

## Tecnologias

**Front-end:** React 18, TypeScript, Vite, React Router, Recharts, Lucide Icons e CSS puro com variáveis.

**Back-end:** Node.js, TypeScript, Express 5, MySQL (`mysql2`), Zod para validação, JWT para autenticação, bcryptjs para senhas, Helmet e CORS.

## Como rodar

Você precisa de **Node.js 20+** e **MySQL 8** instalados e ligados.

### 1. Clonar

```bash
git clone https://github.com/Miranda070/helpdesk-system.git
cd helpdesk-system
```

### 2. API

```bash
cd api-helpdesk
npm install
```

Copie o `.env.example` para `.env` e preencha:

- `DB_PASSWORD`: a senha do seu MySQL.
- `JWT_SECRET`: uma sequência longa e secreta. Para gerar:
  ```bash
  node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
  ```

Crie o banco, as tabelas e os dados de exemplo e ligue a API:

```bash
npm run db:setup
npm run dev
```

A API fica em `http://localhost:3333/api`. Teste em `http://localhost:3333/api/health`.

### 3. Front-end

Em outro terminal:

```bash
cd sistema-helpdesk
npm install
```

Crie o arquivo `.env` com:

```
VITE_USE_MOCK=false
VITE_API_URL=http://localhost:3333/api
```

E rode:

```bash
npm run dev
```

Acesse `http://localhost:5173` e entre com uma das contas de teste.

Para rodar só o front, sem API nem banco, use `VITE_USE_MOCK=true`.

## Rotas da API

Todas começam com `/api`.

| Método | Rota | Quem acessa |
|---|---|---|
| POST | `/auth/login` | Todos |
| GET | `/auth/me` | Logado |
| GET | `/tickets` | Logado (solicitante vê só os seus) |
| POST | `/tickets` | Logado |
| GET | `/tickets/:id` | Logado |
| PATCH | `/tickets/:id` | Equipe (solicitante só reabre) |
| POST | `/tickets/:id/comments` | Logado (nota interna só equipe) |
| GET | `/users` | Equipe |
| GET | `/stats` | Logado |
| GET | `/health` | Todos |

## Estrutura

```
helpdesk-system
├── api-helpdesk
│   ├── sql/schema.sql        tabelas do banco
│   └── src
│       ├── config/           leitura e validação do .env
│       ├── db/               conexão, migração e dados de exemplo
│       ├── middleware/       autenticação, permissões e erros
│       ├── routes/           auth, tickets, users, stats
│       ├── services/         consultas e formatação das respostas
│       └── lib/              prazo (SLA), validação e erros
└── sistema-helpdesk
    └── src
        ├── api/              acesso à API e dados de exemplo (modo demonstração)
        ├── components/       layout, badges, gráficos
        ├── context/          login, tema e avisos
        ├── pages/            login, painel, chamados, detalhe, novo chamado, equipe
        └── styles/           estilos globais e modo escuro
```

## Próximos passos

- Publicar a API e o banco na nuvem.
- Testes automatizados.
- Anexos nos chamados e notificações por e-mail.

## Autora

Feito por **Isabela Miranda**. [GitHub](https://github.com/Miranda070)
