// Model: acesso aos dados da tabela "noticias"
const db = require('../../config/database');

const CAMPOS = 'id, titulo, resumo, conteudo, imagem, destaque, publicado_em, atualizado_em';

const Noticia = {
  listar() {
    return db.prepare(`SELECT ${CAMPOS} FROM noticias ORDER BY publicado_em DESC, id DESC`).all();
  },

  listarPaginado(pagina = 1, porPagina = 6) {
    const total = db.prepare('SELECT COUNT(*) AS total FROM noticias').get().total;
    const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
    const atual = Math.min(Math.max(1, pagina), totalPaginas);
    const itens = db
      .prepare(`SELECT ${CAMPOS} FROM noticias ORDER BY publicado_em DESC, id DESC LIMIT ? OFFSET ?`)
      .all(porPagina, (atual - 1) * porPagina);
    return { itens, pagina: atual, totalPaginas, total };
  },

  destaques(limite = 5) {
    const destaques = db
      .prepare(`SELECT ${CAMPOS} FROM noticias WHERE destaque = 1 ORDER BY publicado_em DESC, id DESC LIMIT ?`)
      .all(limite);
    // Sem nenhuma marcada como destaque, mostra as mais recentes
    return destaques.length ? destaques : this.recentes(limite);
  },

  recentes(limite = 3, excetoIds = []) {
    const filtro = excetoIds.length ? `WHERE id NOT IN (${excetoIds.map(() => '?').join(',')})` : '';
    return db
      .prepare(`SELECT ${CAMPOS} FROM noticias ${filtro} ORDER BY publicado_em DESC, id DESC LIMIT ?`)
      .all(...excetoIds, limite);
  },

  buscarPorId(id) {
    return db.prepare(`SELECT ${CAMPOS} FROM noticias WHERE id = ?`).get(id);
  },

  criar({ titulo, resumo, conteudo, imagem, destaque, publicado_em }) {
    const r = db
      .prepare(
        `INSERT INTO noticias (titulo, resumo, conteudo, imagem, destaque, publicado_em)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(titulo, resumo, conteudo, imagem ?? null, destaque ? 1 : 0, publicado_em);
    return Number(r.lastInsertRowid);
  },

  atualizar(id, { titulo, resumo, conteudo, imagem, destaque, publicado_em }) {
    db.prepare(
      `UPDATE noticias
         SET titulo = ?, resumo = ?, conteudo = ?, imagem = ?, destaque = ?, publicado_em = ?,
             atualizado_em = datetime('now')
       WHERE id = ?`
    ).run(titulo, resumo, conteudo, imagem ?? null, destaque ? 1 : 0, publicado_em, id);
  },

  excluir(id) {
    db.prepare('DELETE FROM noticias WHERE id = ?').run(id);
  },

  contar() {
    return db.prepare('SELECT COUNT(*) AS total FROM noticias').get().total;
  },
};

module.exports = Noticia;
