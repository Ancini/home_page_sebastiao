// Model: usuários administradores no Supabase
const bcrypt = require('bcryptjs');
const { supabase, ok } = require('../../config/supabase');

const Usuario = {
  async buscarPorUsuario(usuario) {
    return ok(await supabase.from('usuarios').select('id, usuario, senha_hash').eq('usuario', usuario).maybeSingle()).data;
  },

  async criar(usuario, senha) {
    const hash = bcrypt.hashSync(senha, 10);
    ok(await supabase.from('usuarios').insert({ usuario, senha_hash: hash }));
  },

  async autenticar(usuario, senha) {
    const u = await this.buscarPorUsuario(usuario);
    if (!u || !bcrypt.compareSync(senha, u.senha_hash)) return null;
    return { id: u.id, usuario: u.usuario };
  },
};

module.exports = Usuario;
