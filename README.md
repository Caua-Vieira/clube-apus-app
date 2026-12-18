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
npm run club:set-code -w @apus/api -- APUS2027             # código dos responsáveis
npm run club:set-code -w @apus/api -- DIRETORIA27 board     # código da diretoria (opcional)
npm run seed:leadership -w @apus/api -- --name "Cauã" --email voce@exemplo.com --position "Diretor" --password "uma-senha-forte"
```

## Públicos

Há três tipos de acesso e cada aviso ou evento escolhe "Para quem":

| Acesso | Como entra | O que vê |
|---|---|---|
| Direção | e-mail e senha (painel) | tudo |
| Diretoria | código da diretoria | o que é "Todos" e "Só diretoria" |
| Responsáveis | código do clube | o que é "Todos" e "Só responsáveis" |

O filtro é feito na API (os anexos seguem o público do evento); item de outro público responde 404.
Os dois códigos são trocados no painel (Códigos) e trocar um derruba só as sessões daquele público.
Itens criados antes disso ficaram como "Todos".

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

## Ficha digital (cadastro e ficha médica)

- O responsável abre **Ficha do desbravador** na tela inicial e preenche em 3 etapas: Ficha de Cadastro, Ficha Médica e assinatura com o dedo.
- Os campos das duas fichas estão descritos em um só lugar, `packages/shared/src/registration.ts`. O app desenha o formulário, a API valida e o PDF é montado a partir dessa lista. Para mudar um campo, edite só lá.
- A assinatura é guardada como traços (pontos), não como imagem: funciona igual no celular e na web e o PDF desenha direto.
- A secretaria (login da direção) vê **Fichas** no painel: baixa o PDF (cadastro + médica), marca como lançada no SGC e apaga.
- O PDF é gerado na hora pela API (`pdfkit`), então nenhum arquivo fica guardado.
- **Uma ficha por desbravador por ano.** A API guarda um comprovante (`registration_receipts`) só com um hash HMAC de nome (sem acento/caixa) + data de nascimento + ano, sem dado pessoal. Ele continua valendo depois que a direção apaga a ficha, e um segundo envio recebe 409 ("já foi recebida em dd/mm"). Trocar o `JWT_SECRET` zera esses bloqueios.
- **Reenvio liberado pela direção:** no painel, **Liberar reenvio** (na ficha, ou por nome e nascimento quando a ficha já foi apagada). O próximo envio substitui a ficha antiga e o bloqueio volta.
- **Sem login, o app lembra neste aparelho** (`lib/receipts.ts`, mesmo SecureStore da sessão) o nome, a data de nascimento e a data de envio, nunca os dados de saúde. Com isso o card some da tela inicial e a aba **Contato** mostra as fichas enviadas, com acesso para preencher a de outro desbravador. Em outro celular, o 409 da API faz o mesmo papel.
- **Cópia para o responsável:** a resposta do envio traz o PDF em base64 (`pdfBase64`); o app oferece "Baixar cópia em PDF" na hora. Não existe rota pública para baixar depois.
- A direção também pode **ver** a ficha dentro do app (`GET /registrations/:id`) antes de lançar no SGC.
- **Privacidade (LGPD):** as fichas têm dados pessoais e de saúde de menores. Só a direção lê (listar, ver, PDF, status e apagar são `leadershipOnly`), e o ideal é apagar a ficha depois de lançar no SGC.
- Rotas: `POST /registrations` (qualquer login), `POST /registrations/allow-resubmit`, `GET /registrations`, `GET /registrations/:id`, `GET /registrations/:id/pdf`, `PUT /registrations/:id/status`, `DELETE /registrations/:id`.
- Depois de atualizar o código: `npm run migration:run -w @apus/api`.

## Anexos dos eventos

- Na tela de **evento** (painel da direção), **Adicionar arquivo** aceita PDF, JPEG ou PNG de até 3 MB, no máximo 5 por evento (ex.: autorização de saída, lista de materiais). Os arquivos sobem depois que o evento é salvo; se algum falhar, o evento fica salvo e o arquivo continua na lista para tentar de novo.
- Os pais veem **Documentos do evento** no detalhe, com tipo e tamanho. Tocar baixa o arquivo e abre a folha de compartilhar do celular (leitor de PDF, Arquivos, WhatsApp).
- Os arquivos ficam no **próprio Postgres** (`event_attachments.data`, bytea), no mesmo modelo das fotos. Para poucos documentos por ano isso é suficiente e não exige conta nem chave de outro serviço. Se o volume crescer (o plano gratuito do Neon tem 0,5 GB), o próximo passo é mover os arquivos para o Cloudflare R2 mantendo a mesma API.
- A API confere os primeiros bytes (PDF, JPEG, PNG), então não basta renomear a extensão. Rotas: `POST /attachments` e `DELETE /attachments/:id` (direção), `GET /attachments/:id` (qualquer login).
- Depois de atualizar o código: `npm run migration:run -w @apus/api`.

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
