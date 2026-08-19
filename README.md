# Bico

Plataforma brasileira de contratação de trabalhos rápidos, temporários e pontuais. Conecta pessoas que precisam contratar alguém para um bico com pessoas que querem trabalhar e ganhar dinheiro realizando esses trabalhos.

## Stack

- Next.js 16 (App Router, Turbopack)
- TypeScript
- Prisma ORM 7 + PostgreSQL (via `@prisma/adapter-pg`)
- Auth.js (NextAuth v5) — autenticação por credenciais com sessão JWT
- Tailwind CSS v4 + componentes shadcn/ui (hand-rolled, sem CLI)
- Zod v4 para validação
- Vitest (testes unitários) + Playwright (testes E2E)

## Configuração local

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Copie `.env.example` para `.env` e ajuste `DATABASE_URL` para um PostgreSQL local:

   ```bash
   cp .env.example .env
   ```

3. Aplique as migrations e gere o client do Prisma:

   ```bash
   npm run db:migrate
   ```

4. (Opcional) Popule o banco com dados de demonstração:

   ```bash
   npm run db:seed
   ```

   Cria um administrador (`admin@bico.app`), duas empresas e quatro trabalhadores, todos com senha `senha1234`.

5. Rode o servidor de desenvolvimento:

   ```bash
   npm run dev
   ```

## Scripts

| Comando              | Descrição                                   |
| --------------------- | -------------------------------------------- |
| `npm run dev`          | Inicia o servidor de desenvolvimento         |
| `npm run build`        | Build de produção                            |
| `npm run lint`         | ESLint                                       |
| `npm run typecheck`    | Checagem de tipos (`tsc --noEmit`)           |
| `npm run test`         | Testes unitários (Vitest)                    |
| `npm run test:e2e`     | Testes end-to-end (Playwright)               |
| `npm run db:migrate`   | Aplica migrations do Prisma                  |
| `npm run db:seed`      | Popula o banco com dados de demonstração     |
| `npm run db:studio`    | Abre o Prisma Studio                         |

## Estrutura

- `src/app` — rotas do App Router, organizadas por área: pública, `trabalhador/`, `empresa/`, `admin/`.
- `src/components` — componentes de UI, incluindo `components/ui` (primitivas shadcn) e componentes de domínio.
- `src/lib/actions` — Server Actions (mutações), organizadas por domínio.
- `src/lib/queries` — leituras do banco usadas pelas páginas (Server Components).
- `src/lib/validations` — schemas Zod compartilhados entre formulários e Server Actions.
- `src/lib/domain/transitions.ts` — regras puras de transição de status (bico, candidatura, trabalho).
- `prisma/schema.prisma` — modelo de dados.
- `e2e/` — testes end-to-end dos dois fluxos principais (trabalhador e empresa).
