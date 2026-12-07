// Controller de login/logout do administrador
const Usuario = require('../models/Usuario');

exports.formLogin = (req, res) => {
  if (req.session.usuario) return res.redirect('/admin');
  res.render('admin/login', { titulo: 'Entrar', erro: null, usuario: '' });
};

exports.login = (req, res) => {
  const usuario = String(req.body.usuario || '').trim();
  const senha = String(req.body.senha || '');
  const autenticado = Usuario.autenticar(usuario, senha);

  if (!autenticado) {
    return res.status(401).render('admin/login', {
      titulo: 'Entrar',
      erro: 'Usuário ou senha incorretos.',
      usuario,
    });
  }

  const retorno = req.session.retorno || '/admin';
  // Nova sessão após o login (evita fixação de sessão)
  req.session.regenerate((err) => {
    if (err) return res.status(500).send('Erro ao iniciar a sessão.');
    req.session.usuario = autenticado;
    res.redirect(retorno.startsWith('/admin') ? retorno : '/admin');
  });
};

exports.logout = (req, res) => {
  req.session.destroy(() => res.redirect('/'));
};
