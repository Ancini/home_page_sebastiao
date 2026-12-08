# CCM Sebastião Paraná — site do colégio

Site do Colégio Cívico-Militar Sebastião Paraná, em **Node.js + Express** seguindo o padrão **MVC**.
Mostra as notícias do colégio, a equipe gestora e os contatos. O administrador entra em
`/admin` para **inserir, editar e excluir notícias** (com imagem).

## Como rodar

Requer Node.js 22.13 ou mais novo (usa o SQLite nativo do Node).

```bash
npm install
cp .env.example .env   # edite a senha do admin e o SESSION_SECRET
npm start              # ou: npm run dev (reinicia ao salvar)
```

Abra http://localhost:3000 (ou a porta definida em `PORT`).
Na primeira execução, o usuário admin é criado com `ADMIN_USER` / `ADMIN_PASSWORD` do `.env`.

## Estrutura (MVC)

```
server.js                 ponto de entrada: configura Express, sessão e views
config/
  database.js             conexão SQLite e criação das tabelas (modo local)
  supabase.js             cliente do Supabase (quando configurado)
  paths.js                pastas graváveis (data/, uploads/; /tmp no Vercel)
  seed.js                 cria o admin e a primeira notícia
models/                   M — acesso aos dados
  Noticia.js, Usuario.js  escolhem Supabase ou SQLite
  supabase/, sqlite/      as duas implementações, com os mesmos métodos
  Equipe.js               equipe gestora
services/imagens.js       salva/apaga imagens (Storage do Supabase ou disco)
supabase/schema.sql       SQL para criar o banco no Supabase
controllers/              C — regras de cada página
  homeController.js       página inicial
  noticiaController.js    lista e página da notícia
  authController.js       login / logout
  adminNoticiaController.js  inserir, editar, excluir
views/                    V — templates EJS
  partials/               cabeçalho, rodapé, cartão de notícia
  home.ejs, erro.ejs
  noticias/               index.ejs, show.ejs
  admin/                  login.ejs, painel.ejs, form.ejs
routes/index.js           liga cada URL ao controller
middlewares/              login obrigatório, CSRF, upload de imagem
public/                   CSS, JS, imagens e uploads
data/                     banco SQLite (gerado, fora do git)
```

## Rotas

| Método | URL | O que faz |
|---|---|---|
| GET | `/` | Página inicial (destaques, últimas notícias, equipe) |
| GET | `/noticias` | Todas as notícias, paginadas |
| GET | `/noticias/:id` | Notícia completa |
| GET/POST | `/admin/login` | Login do administrador |
| GET | `/admin` | Painel com a lista de notícias |
| GET/POST | `/admin/noticias/nova`, `/admin/noticias` | Nova notícia |
| GET/POST | `/admin/noticias/:id/editar`, `/admin/noticias/:id` | Editar |
| POST | `/admin/noticias/:id/excluir` | Excluir |

## Publicação

### Banco de dados

- **Com Supabase** (recomendado para publicar): notícias e usuários ficam no Postgres do Supabase
  e as imagens no bucket `noticias` do Storage. Nada se perde.
- **Sem Supabase**: usa um SQLite local em `data/` e as imagens em `public/uploads/`.

O app escolhe sozinho: se `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` estiverem definidos, usa o Supabase.

**Configurar o Supabase (uma vez):**

1. Crie um projeto em https://supabase.com (qualquer conta).
2. Em **SQL Editor**, cole o conteúdo de [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**.
   Isso cria as tabelas `usuarios` e `noticias` (com RLS ligado) e o bucket público `noticias`.
3. Em **Project Settings → API**, copie a **Project URL** e a chave **service_role** (secreta).
4. Coloque as duas no `.env` (local) e nas variáveis de ambiente do Vercel.
   Na primeira visita ao site, o admin e a notícia inicial são criados no banco.

### Vercel

O Vercel detecta o `server.js` (que exporta o app Express) sem configuração extra, e serve a
pasta `public/` pela CDN. Em **Settings → Environment Variables** do projeto, crie:

- `SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY`: do passo acima
- `ADMIN_USER` e `ADMIN_PASSWORD`: o login do painel
- `SESSION_SECRET` (opcional): se não existir, a chave da sessão é derivada da service_role

O `vercel.json` já define o framework como Express, então não precisa mudar o Framework Preset.

Depois, faça um novo deploy. **Sem as variáveis do Supabase**, o site funciona no Vercel, mas as
notícias do painel ficam na pasta temporária `/tmp` e **somem** quando a função reinicia.

### Servidor próprio

Num host com disco persistente (Render com disco, Railway, VPS), tudo fica salvo em `data/` e
`public/uploads/`. Defina `NODE_ENV=production` e as mesmas variáveis acima.
