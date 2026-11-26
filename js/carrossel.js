// carrossel.js — galeria da Estrutura: setas, rolagem por toque e lightbox.
(window.AYU && window.AYU.midiaPronta ? window.AYU.midiaPronta : Promise.resolve()).then(function () {
  const pista = document.querySelector('.carrossel__pista');
  if (!pista) return;

  const rolar = (direcao) => pista.scrollBy({ left: direcao * pista.clientWidth * 0.8, behavior: 'smooth' });
  document.querySelector('[data-car=prev]').addEventListener('click', () => rolar(-1));
  document.querySelector('[data-car=next]').addEventListener('click', () => rolar(1));

  const figuras = Array.from(pista.querySelectorAll('figure'));
  const lb = document.getElementById('lightbox');
  const imgLb = lb.querySelector('.lb-corpo img');
  const legenda = lb.querySelector('.lb-legenda');
  let atual = 0;

  function abrir(indice) {
    atual = (indice + figuras.length) % figuras.length;
    const figura = figuras[atual];
    const img = figura.querySelector('img');
    const ph = figura.querySelector('.ph');
    imgLb.src = img.getAttribute('src');
    imgLb.alt = img.alt;
    legenda.textContent = figura.querySelector('figcaption').textContent;
    lb.classList.toggle('sem-imagem', ph.classList.contains('sem-imagem'));
    if (!lb.open) lb.showModal();
  }

  figuras.forEach((f, i) => f.querySelector('.abrir').addEventListener('click', () => abrir(i)));
  lb.querySelector('.lb-fechar').addEventListener('click', () => lb.close());
  lb.querySelector('.lb-nav--ant').addEventListener('click', () => abrir(atual - 1));
  lb.querySelector('.lb-nav--prox').addEventListener('click', () => abrir(atual + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); }); // clique fora fecha
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') abrir(atual - 1);
    if (e.key === 'ArrowRight') abrir(atual + 1);
  });
});
