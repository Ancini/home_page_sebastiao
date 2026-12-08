// Ponto de entrada da aplicação (Express + MVC)
const path = require('node:path');
const fs = require('node:fs');

// Carrega o .env, se existir
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) process.loadEnvFile(envPath);

const express = require('express');
const cookieSession = require('cookie-session');
const routes = require('./routes');
const seed = require('./config/seed');
const { uploadsDir } = require('./config/paths');
const { csrf } = require('./middlewares/csrf');

// Dados iniciais: roda uma vez; se falhar (ex.: banco fora do ar), tenta de novo no próximo acesso
let preparo = null;
function prepararDados() {
  preparo ??= seed().catch((e) => {
    console.error('Falha ao preparar os dados iniciais:', e.message);
    preparo = null;
  });
  return preparo;
}
prepararDados();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const producao = process.env.NODE_ENV === 'production';

// Chave que assina o cookie da sessão. Ordem: SESSION_SECRET; senão, derivada da chave
// secreta do Supabase (fixa e secreta); senão, aleatória (o login cai a cada reinício).
const crypto = require('node:crypto');
function chaveSessao() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const base = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (base) return crypto.createHmac('sha256', base).update('ccm-sebastiao:sessao').digest('hex');
  console.warn('Aviso: SESSION_SECRET não definido; usando um segredo temporário (o login do admin pode cair).');
  return crypto.randomBytes(32).toString('hex');
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);

// Arquivos de public/ (no Vercel eles saem direto da CDN)
app.use(express.static(path.join(__dirname, 'public')));
// Imagens enviadas pelo painel
app.get('/uploads/:arquivo', (req, res, next) => {
  res.sendFile(path.basename(req.params.arquivo), { root: uploadsDir }, (err) => err && next());
});

// Sessão guardada num cookie assinado (funciona sem servidor fixo, como no Vercel)
app.use(
  cookieSession({
    name: 'ccm_sessao',
    keys: [chaveSessao()],
    httpOnly: true,
    sameSite: 'lax',
    secure: producao,
    maxAge: 1000 * 60 * 60 * 8,
  })
);
app.use(csrf);
app.use(async (req, res, next) => {
  await prepararDados();
  next();
});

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

// No Vercel o app é exportado; localmente (npm start) ele sobe o servidor
if (require.main === module) {
  app.listen(PORT, () => console.log(`CCM Sebastião Paraná rodando em http://localhost:${PORT}`));
}

module.exports = app;
