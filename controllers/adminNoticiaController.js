// Controller do painel: inserir, editar e excluir notícias
const path = require('node:path');
const fs = require('node:fs');
const Noticia = require('../models/Noticia');

const UPLOADS = path.join(__dirname, '..', 'public', 'uploads');

function hoje() {
  return new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }); // AAAA-MM-DD
}

// Apaga do disco apenas imagens enviadas pelo painel (nunca as de /img)
function apagarUpload(caminho) {
  if (!caminho || !caminho.startsWith('/uploads/')) return;
  const arquivo = path.join(UPLOADS, path.basename(caminho));
  fs.rm(arquivo, { force: true }, () => {});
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

exports.index = (req, res) => {
  const mensagem = req.session.mensagem;
  delete req.session.mensagem;
  res.render('admin/painel', { titulo: 'Painel', noticias: Noticia.listar(), mensagem });
};

exports.novo = (req, res) => {
  res.render('admin/form', {
    titulo: 'Nova notícia',
    noticia: { titulo: '', resumo: '', conteudo: '', imagem: null, destaque: 0, publicado_em: hoje() },
    erros: [],
    acao: '/admin/noticias',
  });
};

exports.criar = (req, res) => {
  const dados = lerFormulario(req);
  const erros = validar(dados, req);
  if (erros.length) {
    if (req.file) apagarUpload(`/uploads/${req.file.filename}`);
    return res.status(422).render('admin/form', {
      titulo: 'Nova notícia',
      noticia: { ...dados, imagem: null },
      erros,
      acao: '/admin/noticias',
    });
  }
  dados.imagem = req.file ? `/uploads/${req.file.filename}` : null;
  Noticia.criar(dados);
  req.session.mensagem = 'Notícia publicada com sucesso.';
  res.redirect('/admin');
};

exports.editar = (req, res, next) => {
  const noticia = Noticia.buscarPorId(Number(req.params.id));
  if (!noticia) return next();
  res.render('admin/form', {
    titulo: 'Editar notícia',
    noticia,
    erros: [],
    acao: `/admin/noticias/${noticia.id}`,
  });
};

exports.atualizar = (req, res, next) => {
  const atual = Noticia.buscarPorId(Number(req.params.id));
  if (!atual) return next();

  const dados = lerFormulario(req);
  const erros = validar(dados, req);
  if (erros.length) {
    if (req.file) apagarUpload(`/uploads/${req.file.filename}`);
    return res.status(422).render('admin/form', {
      titulo: 'Editar notícia',
      noticia: { ...dados, id: atual.id, imagem: atual.imagem },
      erros,
      acao: `/admin/noticias/${atual.id}`,
    });
  }

  dados.imagem = atual.imagem;
  if (req.file) {
    dados.imagem = `/uploads/${req.file.filename}`;
    apagarUpload(atual.imagem);
  } else if (req.body.remover_imagem === 'on') {
    dados.imagem = null;
    apagarUpload(atual.imagem);
  }

  Noticia.atualizar(atual.id, dados);
  req.session.mensagem = 'Notícia atualizada.';
  res.redirect('/admin');
};

exports.excluir = (req, res, next) => {
  const noticia = Noticia.buscarPorId(Number(req.params.id));
  if (!noticia) return next();
  Noticia.excluir(noticia.id);
  apagarUpload(noticia.imagem);
  req.session.mensagem = `Notícia "${noticia.titulo}" excluída.`;
  res.redirect('/admin');
};
