// Dados iniciais: cria o admin (a partir do .env) e a primeira notícia
const Usuario = require('../models/Usuario');
const Noticia = require('../models/Noticia');

function seed() {
  const { ADMIN_USER, ADMIN_PASSWORD } = process.env;
  if (ADMIN_USER && ADMIN_PASSWORD && !Usuario.buscarPorUsuario(ADMIN_USER)) {
    Usuario.criar(ADMIN_USER, ADMIN_PASSWORD);
    console.log(`Usuário administrador "${ADMIN_USER}" criado.`);
  }

  if (Noticia.contar() === 0) {
    Noticia.criar({
      titulo: 'Férias escolares',
      resumo:
        'Mais de 1,1 milhão de estudantes da rede estadual entram em recesso escolar a partir de 13 de julho.',
      conteudo:
        'Mais de 1,1 milhão de estudantes da rede estadual de ensino do Paraná entram em recesso escolar a partir do dia 13 de julho. O retorno às aulas está previsto para 27 de julho, conforme o calendário letivo de 2026 da Secretaria de Estado da Educação do Paraná (Seed-PR), dividido em dois semestres.',
      imagem: '/img/ferias.png',
      destaque: true,
      publicado_em: '2026-07-09',
    });
  }
}

module.exports = seed;
