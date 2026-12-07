// Model: equipe gestora do colégio (dados fixos)
const Equipe = {
  listar() {
    return [
      { cargo: 'Diretora', nome: 'Cleci Fragroso', foto: '/img/cleci.jpeg' },
      { cargo: 'Diretor auxiliar', nome: 'Marcelo Oliveira', foto: '/img/marcelo.jpeg' },
      { cargo: 'Coordenadora pedagógica', nome: 'Vanessa', foto: '/img/vanessa.jpeg' },
    ];
  },
};

module.exports = Equipe;
