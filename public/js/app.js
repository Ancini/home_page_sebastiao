// Comportamentos da interface (sem dependências)

// Menu no celular
const menuBotao = document.querySelector('.menu-botao');
const menu = document.getElementById('menu');
if (menuBotao && menu) {
  menuBotao.addEventListener('click', () => {
    const aberto = menu.classList.toggle('aberto');
    menuBotao.setAttribute('aria-expanded', String(aberto));
  });
  menu.addEventListener('click', (e) => {
    if (e.target.tagName === 'A') {
      menu.classList.remove('aberto');
      menuBotao.setAttribute('aria-expanded', 'false');
    }
  });
}

// Carrossel de destaques
const carrossel = document.querySelector('.destaques');
if (carrossel) {
  const slides = [...carrossel.querySelectorAll('.slide')];
  const pontos = [...carrossel.querySelectorAll('.ponto')];
  const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let atual = 0;
  let timer = null;

  const ir = (i) => {
    atual = (i + slides.length) % slides.length;
    slides.forEach((s, k) => {
      const ativo = k === atual;
      s.classList.toggle('ativo', ativo);
      s.setAttribute('aria-hidden', String(!ativo));
      s.querySelectorAll('a').forEach((a) => (ativo ? a.removeAttribute('tabindex') : a.setAttribute('tabindex', '-1')));
    });
    pontos.forEach((p, k) => p.classList.toggle('ativo', k === atual));
  };

  const iniciar = () => {
    if (reduzirMovimento || slides.length < 2) return;
    parar();
    timer = setInterval(() => ir(atual + 1), 6000);
  };
  const parar = () => clearInterval(timer);

  carrossel.querySelector('.destaques__seta--ant')?.addEventListener('click', () => { ir(atual - 1); iniciar(); });
  carrossel.querySelector('.destaques__seta--prox')?.addEventListener('click', () => { ir(atual + 1); iniciar(); });
  pontos.forEach((p, k) => p.addEventListener('click', () => { ir(k); iniciar(); }));
  carrossel.addEventListener('mouseenter', parar);
  carrossel.addEventListener('mouseleave', iniciar);
  carrossel.addEventListener('focusin', parar);
  carrossel.addEventListener('focusout', iniciar);
  iniciar();
}

// Confirmação antes de excluir
document.querySelectorAll('form[data-confirmar]').forEach((form) => {
  form.addEventListener('submit', (e) => {
    if (!window.confirm(form.dataset.confirmar)) e.preventDefault();
  });
});

// Prévia da imagem escolhida no formulário
const arquivo = document.querySelector('[data-arquivo]');
const previa = document.querySelector('[data-previa]');
if (arquivo && previa) {
  arquivo.addEventListener('change', () => {
    const f = arquivo.files[0];
    if (!f) return;
    const img = document.createElement('img');
    img.alt = 'Prévia da nova imagem';
    img.src = URL.createObjectURL(f);
    previa.replaceChildren(img);
  });
}
