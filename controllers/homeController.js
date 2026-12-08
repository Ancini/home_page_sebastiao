// Controller da página inicial
const Noticia = require('../models/Noticia');
const Equipe = require('../models/Equipe');

exports.index = async (req, res) => {
  const [destaques, ultimas] = await Promise.all([Noticia.destaques(5), Noticia.recentes(6)]);
  res.render('home', {
    titulo: 'Início',
    destaques,
    ultimas,
    equipe: Equipe.listar(),
  });
};
