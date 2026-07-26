# Tiny Meta — MVP (Auth + Feed)

Primeira fatia funcional do projeto [Tiny Meta](../README.md): um backend real, rodável, com **cadastro/login (JWT)** e **feed de posts com curtidas**.

Este MVP é intencionalmente um **monólito simples** (não microsserviços ainda) — o objetivo aqui é ter algo funcionando de ponta a ponta rápido. A arquitetura de microsserviços descrita no `ARCHITECTURE.md` é o destino, não o ponto de partida.

## Stack

- **Node.js + TypeScript + Express**
- **SQLite** (via `better-sqlite3`) — zero configuração, roda sem instalar banco separado
- **JWT** para autenticação
- **Zod** para validação de entrada

## Como rodar localmente

Pré-requisito: Node.js 18+ instalado.

```bash
cd tiny-meta-mvp

# instalar dependências
npm install

# copiar variáveis de ambiente
cp .env.example .env

# rodar em modo desenvolvimento (hot reload)
npm run dev
```

O servidor sobe em `http://localhost:3000`. Teste rapidamente:

```bash
curl http://localhost:3000/health
```

## Endpoints disponíveis

### Auth

| Método | Rota | Descrição | Autenticado? |
|---|---|---|---|
| POST | `/auth/register` | Cria uma conta (`name`, `email`, `password`) | Não |
| POST | `/auth/login` | Retorna um JWT (`email`, `password`) | Não |
| GET | `/auth/me` | Retorna o usuário logado | Sim |

### Feed

| Método | Rota | Descrição | Autenticado? |
|---|---|---|---|
| POST | `/feed/posts` | Cria um post (`content`) | Sim |
| GET | `/feed/timeline` | Lista os posts mais recentes (paginado: `?limit=&offset=`) | Sim |
| GET | `/feed/posts/:id` | Detalhe de um post | Sim |
| POST | `/feed/posts/:id/like` | Curte/descurte um post (toggle) | Sim |

## Exemplo de fluxo completo (curl)

```bash
# 1. Criar conta
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Maria","email":"maria@email.com","password":"123456"}'

# 2. Login (guarde o token retornado)
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"maria@email.com","password":"123456"}' | jq -r .token)

# 3. Criar um post
curl -X POST http://localhost:3000/feed/posts \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"content":"Meu primeiro post no Tiny Meta!"}'

# 4. Ver a timeline
curl http://localhost:3000/feed/timeline \
  -H "Authorization: Bearer $TOKEN"

# 5. Curtir o post (troque :id pelo id retornado no passo 3)
curl -X POST http://localhost:3000/feed/posts/1/like \
  -H "Authorization: Bearer $TOKEN"
```

## Estrutura de pastas

```
tiny-meta-mvp/
├── src/
│   ├── config/
│   │   ├── db.ts          # conexão SQLite + schema (migrations inline)
│   │   └── migrate.ts     # script standalone de migração
│   ├── middleware/
│   │   └── auth.ts        # verificação de JWT
│   ├── modules/
│   │   ├── auth/           # registro, login, /me
│   │   └── feed/           # posts, timeline, likes
│   └── index.ts            # bootstrap do Express
├── .env.example
├── package.json
└── tsconfig.json
```

Cada módulo (`auth`, `feed`) já segue o padrão **controller → service → dados**, o que facilita extrair cada um para um microsserviço próprio depois, seguindo o `ARCHITECTURE.md`.

## Colocando no ar (deploy gratuito)

Este MVP usa SQLite em arquivo, então funciona bem em plataformas com disco persistente. Opções simples:

### Railway / Render
1. Suba este diretório para um repositório no GitHub.
2. Conecte o repositório na [Railway](https://railway.app) ou [Render](https://render.com).
3. Configure as variáveis de ambiente do `.env.example` no painel.
4. Comando de build: `npm install && npm run build`
5. Comando de start: `npm start`

### Fly.io (se preferir mais controle)
1. `fly launch` na pasta do projeto (gera o `fly.toml` automaticamente).
2. `fly volumes create data --size 1` para persistir o SQLite.
3. `fly deploy`.

> Observação: para produção real, o próximo passo natural é trocar SQLite por PostgreSQL (Railway e Render oferecem Postgres gerenciado gratuito), já que múltiplas instâncias não compartilham o arquivo SQLite local.

## Próximos passos sugeridos

- [ ] Testes automatizados (Vitest/Jest) para `auth` e `feed`
- [ ] Paginação por cursor em vez de offset (mais eficiente em escala)
- [ ] Extrair `auth` para serviço próprio + comunicação via JWT compartilhado
- [ ] Adicionar `Social Graph Service` para a timeline filtrar por quem o usuário segue
- [ ] Dockerfile + docker-compose para padronizar o ambiente
