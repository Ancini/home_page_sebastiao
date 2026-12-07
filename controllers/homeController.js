// Controller da página inicial
const Noticia = require('../models/Noticia');
const Equipe = require('../models/Equipe');

exports.index = (req, res) => {
  const destaques = Noticia.destaques(5);
  const ultimas = Noticia.recentes(6);
  res.render('home', {
    titulo: 'Início',
    destaques,
    ultimas,
    equipe: Equipe.listar(),
  });
};
