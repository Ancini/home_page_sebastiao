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
  database.js             conexão SQLite e criação das tabelas
  seed.js                 cria o admin e a primeira notícia
models/                   M — acesso aos dados
  Noticia.js              CRUD das notícias
  Usuario.js              usuários admin (senha com bcrypt)
  Equipe.js               equipe gestora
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

### Vercel

O Vercel detecta o `server.js` (que exporta o app Express) sem configuração extra, e serve a
pasta `public/` pela CDN. Em **Settings → Environment Variables** do projeto, crie:

- `SESSION_SECRET`: um texto longo e aleatório
- `ADMIN_USER` e `ADMIN_PASSWORD`: o login do painel

**Atenção:** no Vercel só a pasta `/tmp` aceita gravação, e ela é apagada sempre que a função
reinicia. Então as notícias criadas ou editadas pelo painel **somem depois de um tempo**, e o site
volta para a notícia inicial. Para guardar de verdade, é preciso ligar um banco externo
(ex.: Supabase ou Turso) e um armazenamento de imagens.

### Servidor próprio

Num host com disco persistente (Render com disco, Railway, VPS), tudo fica salvo em `data/` e
`public/uploads/`. Defina `NODE_ENV=production` e as mesmas variáveis acima.
