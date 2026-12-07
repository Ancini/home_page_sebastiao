// Controller do painel: inserir, editar e excluir notícias
const Noticia = require('../models/Noticia');
const imagens = require('../services/imagens');

function hoje() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }); // AAAA-MM-DD
}

function lerFormulario(req) {
  const b = req.body || {};
  return {
    titulo: String(b.titulo || '').trim(),
    resumo: String(b.resumo || '').trim(),
    conteudo: String(b.conteudo || '').trim(),
    destaque: b.destaque === 'on',
    publicado_em: /^\d{4}-\d{2}-\d{2}$/.test(b.publicado_em || '') ? b.publicado_em : hoje(),
  };
}

function validar(dados, req) {
  const erros = [];
  if (req.erroUpload) erros.push(req.erroUpload);
  if (!dados.titulo) erros.push('Informe o título.');
  if (dados.titulo.length > 150) erros.push('O título deve ter no máximo 150 caracteres.');
  if (!dados.resumo) erros.push('Informe o resumo.');
  if (dados.resumo.length > 300) erros.push('O resumo deve ter no máximo 300 caracteres.');
  if (!dados.conteudo) erros.push('Informe o texto da notícia.');
  return erros;
}

exports.index = async (req, res) => {
  const mensagem = req.session.mensagem;
  delete req.session.mensagem;
  res.render('admin/painel', { titulo: 'Painel', noticias: await Noticia.listar(), mensagem });
};

exports.novo = (req, res) => {
  res.render('admin/form', {
    titulo: 'Nova notícia',
    noticia: { titulo: '', resumo: '', conteudo: '', imagem: null, destaque: false, publicado_em: hoje() },
    erros: [],
    acao: '/admin/noticias',
  });
};

exports.criar = async (req, res) => {
  const dados = lerFormulario(req);
  const erros = validar(dados, req);
  if (erros.length) {
    return res.status(422).render('admin/form', {
      titulo: 'Nova notícia',
      noticia: { ...dados, imagem: null },
      erros,
      acao: '/admin/noticias',
    });
  }
  dados.imagem = req.file ? await imagens.salvar(req.file) : null;
  await Noticia.criar(dados);
  req.session.mensagem = 'Notícia publicada com sucesso.';
  res.redirect('/admin');
};

exports.editar = async (req, res, next) => {
  const noticia = await Noticia.buscarPorId(Number(req.params.id));
  if (!noticia) return next();
  res.render('admin/form', {
    titulo: 'Editar notícia',
    noticia,
    erros: [],
    acao: `/admin/noticias/${noticia.id}`,
  });
};

exports.atualizar = async (req, res, next) => {
  const atual = await Noticia.buscarPorId(Number(req.params.id));
  if (!atual) return next();

  const dados = lerFormulario(req);
  const erros = validar(dados, req);
  if (erros.length) {
    return res.status(422).render('admin/form', {
      titulo: 'Editar notícia',
      noticia: { ...dados, id: atual.id, imagem: atual.imagem },
      erros,
      acao: `/admin/noticias/${atual.id}`,
    });
  }

  dados.imagem = atual.imagem;
  if (req.file) {
    dados.imagem = await imagens.salvar(req.file);
  } else if (req.body.remover_imagem === 'on') {
    dados.imagem = null;
  }

  await Noticia.atualizar(atual.id, dados);
  if (dados.imagem !== atual.imagem) await imagens.apagar(atual.imagem);
  req.session.mensagem = 'Notícia atualizada.';
  res.redirect('/admin');
};

exports.excluir = async (req, res, next) => {
  const noticia = await Noticia.buscarPorId(Number(req.params.id));
  if (!noticia) return next();
  await Noticia.excluir(noticia.id);
  await imagens.apagar(noticia.imagem);
  req.session.mensagem = `Notícia "${noticia.titulo}" excluída.`;
  res.redirect('/admin');
};
