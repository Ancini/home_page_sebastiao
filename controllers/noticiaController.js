// Controller público das notícias
const Noticia = require('../models/Noticia');

exports.index = async (req, res) => {
  const pagina = parseInt(req.query.pagina, 10) || 1;
  const resultado = await Noticia.listarPaginado(pagina, 9);
  res.render('noticias/index', { titulo: 'Notícias', ...resultado });
};

exports.show = async (req, res, next) => {
  const noticia = await Noticia.buscarPorId(Number(req.params.id));
  if (!noticia) return next();
  res.render('noticias/show', {
    titulo: noticia.titulo,
    noticia,
    outras: await Noticia.recentes(3, [noticia.id]),
  });
};
