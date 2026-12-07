// Controller público das notícias
const Noticia = require('../models/Noticia');

exports.index = (req, res) => {
  const pagina = parseInt(req.query.pagina, 10) || 1;
  const resultado = Noticia.listarPaginado(pagina, 9);
  res.render('noticias/index', { titulo: 'Notícias', ...resultado });
};

exports.show = (req, res, next) => {
  const noticia = Noticia.buscarPorId(Number(req.params.id));
  if (!noticia) return next();
  res.render('noticias/show', {
    titulo: noticia.titulo,
    noticia,
    outras: Noticia.recentes(3, [noticia.id]),
  });
};
