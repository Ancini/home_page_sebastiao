// Controller de login/logout do administrador
const Usuario = require('../models/Usuario');

exports.formLogin = (req, res) => {
  if (req.session.usuario) return res.redirect('/admin');
  res.render('admin/login', { titulo: 'Entrar', erro: null, usuario: '' });
};

exports.login = async (req, res) => {
  const usuario = String(req.body.usuario || '').trim();
  const senha = String(req.body.senha || '');
  const autenticado = await Usuario.autenticar(usuario, senha);

  if (!autenticado) {
    return res.status(401).render('admin/login', {
      titulo: 'Entrar',
      erro: 'Usuário ou senha incorretos.',
      usuario,
    });
  }

  const retorno = req.session.retorno || '/admin';
  // Sessão nova após o login (novo token CSRF, sem dados antigos)
  req.session = { usuario: autenticado, csrfToken: require('node:crypto').randomBytes(24).toString('hex') };
  res.redirect(retorno.startsWith('/admin') ? retorno : '/admin');
};

exports.logout = (req, res) => {
  req.session = null;
  res.redirect('/');
};
