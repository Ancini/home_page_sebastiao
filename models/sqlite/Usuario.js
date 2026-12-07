// Model: usuários administradores
const bcrypt = require('bcryptjs');
const db = require('../../config/database');

const Usuario = {
  buscarPorUsuario(usuario) {
    return db.prepare('SELECT id, usuario, senha_hash FROM usuarios WHERE usuario = ?').get(usuario);
  },

  criar(usuario, senha) {
    const hash = bcrypt.hashSync(senha, 10);
    db.prepare('INSERT INTO usuarios (usuario, senha_hash) VALUES (?, ?)').run(usuario, hash);
  },

  autenticar(usuario, senha) {
    const u = this.buscarPorUsuario(usuario);
    if (!u || !bcrypt.compareSync(senha, u.senha_hash)) return null;
    return { id: u.id, usuario: u.usuario };
  },
};

module.exports = Usuario;
