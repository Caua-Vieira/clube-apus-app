# App do Clube APUS

Aplicativo do Clube de Desbravadores APUS (São Roque/SP): agenda, avisos com notificação, ficha de cadastro digital, contato e informações do clube.

## Estrutura

```
apps/
  mobile/   App (Expo + React Native + Expo Router)
  api/      API (Express + TypeORM + PostgreSQL)
packages/
  shared/   Tipos e schemas Zod usados pelo app e pela API
```

`apps/mobile` e `apps/api` não importam nada um do outro, só do `@apus/shared`.

## Pré-requisitos

- Node 22 (veja `.nvmrc`)
- PostgreSQL local para desenvolvimento (ou um banco de teste no Neon)
- App **Expo Go** no celular

## Primeira vez

```bash
npm install                      # instala tudo e compila o @apus/shared

cp apps/api/.env.example apps/api/.env       # e ajuste DATABASE_URL e JWT_SECRET
cp apps/mobile/.env.example apps/mobile/.env # e coloque o IP do seu PC

npm run migration:run -w @apus/api           # cria as tabelas
npm run club:set-code -w @apus/api -- APUS2027
npm run seed:leadership -w @apus/api -- --name "Cauã" --email voce@exemplo.com --position "Diretor" --password "uma-senha-forte"
```

## Dia a dia

Em dois terminais:

```bash
npm run dev:api      # API em http://localhost:3333
npm run dev:mobile   # abre o Expo; escaneie o QR code com o Expo Go
```

Celular e PC precisam estar na mesma rede Wi-Fi. Se mexer no `packages/shared`, rode `npm run build:shared` (ou `npm run dev -w @apus/shared` para compilar automaticamente).

## Migrations

O schema muda só por migration (`synchronize` está desligado).

```bash
# depois de alterar uma entidade:
npm run migration:generate -w @apus/api -- src/database/migrations/NomeDaMudanca
npm run migration:run -w @apus/api
```

As colunas das entidades têm sempre o `type` explícito: o `tsx` não emite os metadados de decorator que o TypeORM usaria para adivinhar o tipo.

## Contatos, Sobre e fotos

A direção edita pelo painel os contatos da aba Contato (nome, cargo, WhatsApp e foto), o link do grupo dos pais e a aba Sobre (ano de fundação, história, último ano e até 6 fotos).

As fotos ficam no próprio Postgres (tabela `media`): são poucas e o app reduz cada uma para no máximo 1080 px antes de enviar. Trocar ou remover uma foto apaga a antiga. PDFs e arquivos maiores vão para o storage na feature de anexos.

## Verificação

```bash
npm run typecheck    # shared, API e app
```

## Deploy (API no Render)

- Root directory: `apps/api`
- Build: `cd ../.. && npm install && npm run build -w @apus/api`
- Start: `npm run migration:run:prod && npm start`
- Variáveis: `DATABASE_URL` (Neon, com `?sslmode=require`), `JWT_SECRET`, `NODE_ENV=production`

## Fluxo de trabalho

- `main` sempre estável.
- Cada funcionalidade numa branch (`feat/...`, `fix/...`, `refactor/...`) com pull request para a `main`.
