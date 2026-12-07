// Ponto de entrada da aplicação (Express + MVC)
const path = require('node:path');
const fs = require('node:fs');

// Carrega o .env, se existir
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) process.loadEnvFile(envPath);

const express = require('express');
const session = require('express-session');
const routes = require('./routes');
const seed = require('./config/seed');
const { csrf } = require('./middlewares/csrf');

seed();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const producao = process.env.NODE_ENV === 'production';

if (!process.env.SESSION_SECRET) {
  if (producao) throw new Error('Defina SESSION_SECRET no ambiente.');
  console.warn('Aviso: SESSION_SECRET não definido; usando um segredo temporário.');
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
if (producao) app.set('trust proxy', 1);

app.use(express.static(path.join(__dirname, 'public')));
app.use(
  session({
    secret: process.env.SESSION_SECRET || require('node:crypto').randomBytes(32).toString('hex'),
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, sameSite: 'lax', secure: producao, maxAge: 1000 * 60 * 60 * 8 },
  })
);
app.use(csrf);

// Variáveis disponíveis em todas as views
app.use((req, res, next) => {
  res.locals.admin = req.session.usuario || null;
  res.locals.caminho = req.path;
  res.locals.formatarData = (iso) => {
    const [a, m, d] = String(iso).slice(0, 10).split('-');
    const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    return `${Number(d)} ${meses[Number(m) - 1]} ${a}`;
  };
  next();
});

app.use(routes);

app.use((req, res) => {
  res.status(404).render('erro', {
    titulo: 'Página não encontrada',
    mensagem: 'O endereço que você procurou não existe ou foi removido.',
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('erro', {
    titulo: 'Algo deu errado',
    mensagem: 'Ocorreu um erro inesperado. Tente novamente em instantes.',
  });
});

app.listen(PORT, () => console.log(`CCM Sebastião Paraná rodando em http://localhost:${PORT}`));
