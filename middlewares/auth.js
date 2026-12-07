// Garante que só o administrador logado acesse as rotas /admin
function exigirAdmin(req, res, next) {
  if (req.session.usuario) return next();
  req.session.retorno = req.originalUrl;
  return res.redirect('/admin/login');
}

module.exports = { exigirAdmin };
