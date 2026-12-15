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

## Notificações

O app usa o serviço de push do Expo. Avisos e eventos novos notificam todos os aparelhos (dá para desligar por publicação), e o lembrete da véspera sai uma vez por evento.

**Configuração (uma vez):**

1. Em `apps/mobile`, rode `npx eas-cli@latest init` para ligar o app a um projeto do Expo. Isso grava o `projectId` no `app.json`, e sem ele o app não pede o token de push.
2. Android: configure as credenciais do Firebase (FCM V1) no projeto do Expo, seguindo o guia "Add Android FCM V1 credentials" da documentação do Expo.
3. Lembretes: gere um `CRON_SECRET`, coloque no `.env` da API (e no Render) e crie os secrets `API_URL` e `CRON_SECRET` no GitHub. O workflow `.github/workflows/event-reminders.yml` chama `POST /jobs/event-reminders` todo dia às 18h.

**Testar no celular:** o Expo Go não recebe push. Gere um development build com `npx eas-cli@latest build --profile development --platform android`, instale o APK e rode `npx expo start` normalmente.

Para disparar o lembrete na mão: `curl -X POST http://localhost:3333/jobs/event-reminders -H "x-cron-secret: SEU_SEGREDO"`.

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
