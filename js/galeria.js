// galeria.js — seção "Estrutura": abas por área, carrossel com legenda da área, contador e lightbox navegável.
// As fotos vêm de window.AYU.albuns, montado pelo js/midia.js a partir do fotos.json do repositório ayu-midia.
(window.AYU && window.AYU.midiaPronta ? window.AYU.midiaPronta : Promise.resolve()).then(function () {
  const raiz = document.getElementById('album');
  if (!raiz) return;
  const abas = raiz.querySelector('.album__abas');
  const info = raiz.querySelector('.album__info');
  const carrossel = raiz.querySelector('.carrossel');
  const pista = raiz.querySelector('.carrossel__pista');
  const progresso = raiz.querySelector('.album__progresso');
  const barra = progresso.firstElementChild;
  const aviso = raiz.querySelector('.album__aviso');
  const btnAnt = raiz.querySelector('[data-car=prev]');
  const btnProx = raiz.querySelector('[data-car=next]');
  const albuns = (window.AYU && window.AYU.albuns) || [];

  // Sem dados (repositório fora do ar, JSON inválido): avisa em vez de deixar blocos vazios.
  if (!albuns.length) {
    [carrossel, progresso, abas, info].forEach((el) => { el.hidden = true; });
    aviso.hidden = false;
    return;
  }

  // Grupos: "Todas" (todas as fotos em sequência) + um por área.
  const comArea = (a) => a.fotos.map((f) => ({ src: f.src, alt: f.alt, area: a.titulo }));
  const grupos = [{ id: 'todas', titulo: 'Todas', fotos: albuns.flatMap(comArea) }]
    .concat(albuns.map((a) => ({ id: a.id, titulo: a.titulo, fotos: comArea(a) })));

  let lista = [];

  function criarCartao(f, i) {
    const fig = document.createElement('figure');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'abrir';
    btn.setAttribute('aria-label', 'Ampliar foto de ' + f.area + ' (' + (i + 1) + ' de ' + lista.length + ')');
    const ph = document.createElement('span');
    ph.className = 'ph';
    ph.dataset.label = 'FOTO INDISPONÍVEL';
    const img = document.createElement('img');
    img.alt = f.alt;
    img.decoding = 'async';
    img.loading = i < 4 ? 'eager' : 'lazy';
    img.addEventListener('error', () => ph.classList.add('sem-imagem'));
    img.src = f.src;
    const selo = document.createElement('span');
    selo.className = 'area-selo';
    selo.textContent = f.area;
    ph.append(img, selo);
    btn.appendChild(ph);
    const cap = document.createElement('figcaption');
    cap.textContent = (i + 1) + ' / ' + lista.length;
    btn.addEventListener('click', () => abrirLightbox(i));
    fig.append(btn, cap);
    return fig;
  }

  function atualizarIndicadores() {
    const max = pista.scrollWidth - pista.clientWidth;
    const folga = 10; // o encaixe (scroll-snap) deixa a rolagem alguns pixels fora de 0 e do fim
    const semRolagem = max <= folga; // poucas fotos: tudo cabe na tela, então setas e barra são desnecessárias
    carrossel.classList.toggle('sem-rolagem', semRolagem);
    progresso.style.visibility = semRolagem ? 'hidden' : 'visible';
    btnAnt.disabled = pista.scrollLeft <= folga;
    btnProx.disabled = semRolagem || pista.scrollLeft >= max - folga;
    const visivel = pista.scrollWidth > 0 ? Math.min(1, pista.clientWidth / pista.scrollWidth) : 1;
    const pos = max > 0 ? pista.scrollLeft / max : 0;
    barra.style.width = visivel * 100 + '%';
    barra.style.transform = 'translateX(' + (visivel > 0 ? (pos * (1 - visivel) / visivel) * 100 : 0) + '%)';
  }

  function mostrar(id) {
    const g = grupos.find((x) => x.id === id) || grupos[0];
    lista = g.fotos;
    abas.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === g.id)));
    info.textContent = (g.id === 'todas' ? 'Todas as áreas' : g.titulo) + ' · ' + lista.length + (lista.length === 1 ? ' foto' : ' fotos');
    pista.replaceChildren(...lista.map(criarCartao));
    pista.scrollLeft = 0;
    atualizarIndicadores();
  }

  grupos.forEach((g) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'aba';
    b.dataset.id = g.id;
    b.setAttribute('aria-pressed', 'false');
    b.append(g.titulo);
    const n = document.createElement('small');
    n.textContent = g.fotos.length;
    b.appendChild(n);
    b.addEventListener('click', () => mostrar(g.id));
    abas.appendChild(b);
  });

  const rolar = (direcao) => pista.scrollBy({ left: direcao * pista.clientWidth * 0.8, behavior: 'smooth' });
  btnAnt.addEventListener('click', () => rolar(-1));
  btnProx.addEventListener('click', () => rolar(1));
  let quadro = 0;
  pista.addEventListener('scroll', () => { cancelAnimationFrame(quadro); quadro = requestAnimationFrame(atualizarIndicadores); }, { passive: true });
  window.addEventListener('resize', atualizarIndicadores);

  // ----- Lightbox (navega só dentro da lista atual) -----
  const lb = document.getElementById('lightbox');
  const imgLb = lb.querySelector('.lb-corpo img');
  const legenda = lb.querySelector('.lb-legenda');
  let atual = 0;

  function abrirLightbox(i) {
    atual = (i + lista.length) % lista.length;
    const f = lista[atual];
    lb.classList.remove('sem-imagem');
    imgLb.src = f.src;
    imgLb.alt = f.alt;
    legenda.textContent = f.area + ' · ' + (atual + 1) + '/' + lista.length;
    if (!lb.open) lb.showModal();
  }
  imgLb.addEventListener('error', () => lb.classList.add('sem-imagem'));
  lb.querySelector('.lb-fechar').addEventListener('click', () => lb.close());
  lb.querySelector('.lb-nav--ant').addEventListener('click', () => abrirLightbox(atual - 1));
  lb.querySelector('.lb-nav--prox').addEventListener('click', () => abrirLightbox(atual + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); }); // clique fora fecha
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') abrirLightbox(atual - 1);
    if (e.key === 'ArrowRight') abrirLightbox(atual + 1);
  });
  let toqueX = null; // deslizar o dedo troca de foto
  lb.addEventListener('touchstart', (e) => { toqueX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', (e) => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    toqueX = null;
    if (Math.abs(dx) > 50) abrirLightbox(atual + (dx < 0 ? 1 : -1));
  });
  // Ao fechar, o carrossel volta para a foto que estava sendo vista.
  lb.addEventListener('close', () => {
    const cartao = pista.children[atual];
    if (cartao) pista.scrollTo({ left: cartao.offsetLeft - (pista.clientWidth - cartao.clientWidth) / 2, behavior: 'smooth' });
  });

  mostrar('todas');
});
