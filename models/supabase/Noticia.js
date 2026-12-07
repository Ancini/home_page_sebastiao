// Model: notícias no Supabase (Postgres)
const { supabase, ok } = require('../../config/supabase');

const CAMPOS = 'id, titulo, resumo, conteudo, imagem, destaque, publicado_em, atualizado_em';
const tabela = () => supabase.from('noticias');
const ordenar = (q) => q.order('publicado_em', { ascending: false }).order('id', { ascending: false });

const Noticia = {
  async listar() {
    return ok(await ordenar(tabela().select(CAMPOS))).data;
  },

  async listarPaginado(pagina = 1, porPagina = 6) {
    const total = await this.contar();
    const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
    const atual = Math.min(Math.max(1, pagina), totalPaginas);
    const inicio = (atual - 1) * porPagina;
    const itens = ok(await ordenar(tabela().select(CAMPOS)).range(inicio, inicio + porPagina - 1)).data;
    return { itens, pagina: atual, totalPaginas, total };
  },

  async destaques(limite = 5) {
    const destaques = ok(await ordenar(tabela().select(CAMPOS).eq('destaque', true)).limit(limite)).data;
    // Sem nenhuma marcada como destaque, mostra as mais recentes
    return destaques.length ? destaques : this.recentes(limite);
  },

  async recentes(limite = 3, excetoIds = []) {
    let q = tabela().select(CAMPOS);
    if (excetoIds.length) q = q.not('id', 'in', `(${excetoIds.map(Number).join(',')})`);
    return ok(await ordenar(q).limit(limite)).data;
  },

  async buscarPorId(id) {
    if (!Number.isInteger(id) || id < 1) return null;
    return ok(await tabela().select(CAMPOS).eq('id', id).maybeSingle()).data;
  },

  async criar({ titulo, resumo, conteudo, imagem, destaque, publicado_em }) {
    const { data } = ok(
      await tabela()
        .insert({ titulo, resumo, conteudo, imagem: imagem ?? null, destaque: Boolean(destaque), publicado_em })
        .select('id')
        .single()
    );
    return data.id;
  },

  async atualizar(id, { titulo, resumo, conteudo, imagem, destaque, publicado_em }) {
    ok(
      await tabela()
        .update({
          titulo, resumo, conteudo, imagem: imagem ?? null, destaque: Boolean(destaque), publicado_em,
          atualizado_em: new Date().toISOString(),
        })
        .eq('id', id)
    );
  },

  async excluir(id) {
    ok(await tabela().delete().eq('id', id));
  },

  async contar() {
    return ok(await tabela().select('id', { count: 'exact', head: true })).count ?? 0;
  },
};

module.exports = Noticia;
