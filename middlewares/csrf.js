// Proteção CSRF simples: um token por sessão, conferido em todo POST
const crypto = require('node:crypto');

function csrf(req, res, next) {
  if (!req.session.csrfToken) {
    req.session.csrfToken = crypto.randomBytes(24).toString('hex');
  }
  res.locals.csrfToken = req.session.csrfToken;
  next();
}

function verificarCsrf(req, res, next) {
  const enviado = (req.body && req.body._csrf) || '';
  const esperado = req.session.csrfToken || '';
  const ok =
    enviado.length === esperado.length &&
    esperado.length > 0 &&
    crypto.timingSafeEqual(Buffer.from(enviado), Buffer.from(esperado));
  if (ok) return next();
  if (req.file) require('node:fs').rm(req.file.path, { force: true }, () => {});
  return res.status(403).render('erro', {
    titulo: 'Sessão expirada',
    mensagem: 'Seu formulário expirou. Volte, recarregue a página e tente novamente.',
  });
}

module.exports = { csrf, verificarCsrf };
