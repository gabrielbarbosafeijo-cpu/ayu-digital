// main.js — comportamentos globais: menu mobile, cabeçalho ao rolar, animações de entrada e imagens ausentes.
(function () {
  const cabecalho = document.querySelector('.cabecalho');
  const botao = document.querySelector('.menu-botao');
  const menu = document.getElementById('menu');

  function definirMenu(aberto) {
    menu.classList.toggle('aberto', aberto);
    botao.setAttribute('aria-expanded', String(aberto));
    botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
  }
  botao.addEventListener('click', () => definirMenu(!menu.classList.contains('aberto')));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) definirMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') definirMenu(false); });

  // Cabeçalho ganha fundo de vidro depois que a página rola.
  function aoRolar() { cabecalho.classList.toggle('rolado', window.scrollY > 40); }
  aoRolar();
  window.addEventListener('scroll', aoRolar, { passive: true });

  // Animação de entrada (respeita "reduzir movimento").
  const itens = document.querySelectorAll('.reveal');
  const reduzir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if ('IntersectionObserver' in window && !reduzir) {
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('visivel'); obs.unobserve(e.target); } });
    }, { threshold: 0.15 });
    itens.forEach((el) => obs.observe(el));
  } else {
    itens.forEach((el) => el.classList.add('visivel'));
  }

  // Depois que a mídia remota carregou (ou falhou), marca imagens ausentes com o placeholder.
  (window.AYU && window.AYU.midiaPronta ? window.AYU.midiaPronta : Promise.resolve()).then(() => {
  // Imagens que ainda não foram adicionadas: mostra o placeholder identificado.
    document.querySelectorAll('.ph img').forEach((img) => {
      const marcar = () => img.closest('.ph').classList.add('sem-imagem');
      img.addEventListener('error', marcar);
      if (img.complete && img.naturalWidth === 0) marcar();
    });
    // Logo opcional: se não existir, aparece o texto "AYU".
    document.querySelectorAll('img[data-opcional]').forEach((img) => {
      const esconder = () => { img.hidden = true; };
      img.addEventListener('error', esconder);
      if (img.complete && img.naturalWidth === 0) esconder();
    });
  });
})();
