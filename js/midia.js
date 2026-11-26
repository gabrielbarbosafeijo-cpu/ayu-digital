// midia.js — lê fotos.json do repositório ayu-midia (GitHub Pages) e monta logo, Hero, galeria e professores.
// Se o repositório estiver fora do ar ou o JSON vier inválido, o site continua com o conteúdo que já está no HTML.
// Se o repositório for renomeado, é só atualizar MIDIA_BASE.
const MIDIA_BASE = 'https://gabrielbarbosafeijo-cpu.github.io/ayu-midia/';
const MIDIA_TIMEOUT_MS = 4000;

window.AYU = window.AYU || {};
window.AYU.midiaPronta = (async function () {
  // Aceita 'arquivo.jpg' ou 'subpasta/arquivo.jpg' (até 2 níveis); bloqueia '..' e caracteres estranhos.
  const nomeSeguro = (n) => typeof n === 'string' && /\.(jpe?g|png|webp)$/i.test(n) && n.split('/').length <= 2 && n.split('/').every((s) => /^[\w][\w.-]*$/.test(s));
  const texto = (v) => (typeof v === 'string' ? v.slice(0, 200) : '');
  const url = (pasta, arquivo) => MIDIA_BASE + pasta + '/' + arquivo.split('/').map(encodeURIComponent).join('/');

  let dados;
  try {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), MIDIA_TIMEOUT_MS);
    const r = await fetch(MIDIA_BASE + 'fotos.json', { signal: ctrl.signal });
    clearTimeout(t);
    if (!r.ok) throw new Error('HTTP ' + r.status);
    dados = await r.json();
  } catch (e) {
    return; // fallback: mantém o HTML original
  }
  if (!dados || typeof dados !== 'object') return;

  const el = (tag, cls, attrs) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    Object.entries(attrs || {}).forEach(([k, v]) => n.setAttribute(k, v));
    return n;
  };

  // Logo e Hero
  const g = dados.geral || {};
  if (g.logo && nomeSeguro(g.logo.arquivo)) {
    const img = document.querySelector('img[data-opcional]');
    if (img) { img.hidden = false; img.src = url('geral', g.logo.arquivo); }
  }
  if (g.hero && nomeSeguro(g.hero.arquivo)) {
    const img = document.querySelector('#inicio > img');
    if (img) {
      img.src = url('geral', g.hero.arquivo); img.alt = texto(g.hero.alt) || img.alt;
      const ph = img.closest('.ph'); if (ph) ph.classList.remove('sem-imagem'); // o placeholder do arquivo local ausente não pode esconder a foto remota
    }
  }

  // Álbuns da galeria (um por área). Aceita "albuns" e, por compatibilidade, a lista antiga "estrutura".
  const albuns = [];
  const grupos = Array.isArray(dados.albuns) ? dados.albuns
    : (Array.isArray(dados.estrutura) && dados.estrutura.length ? [{ id: 'ambientes', titulo: 'Ambientes', fotos: dados.estrutura }] : []);
  grupos.forEach((a) => {
    if (!a || !/^[\w-]{1,40}$/.test(a.id || '') || !texto(a.titulo)) return;
    const fotos = (Array.isArray(a.fotos) ? a.fotos : []).filter((f) => f && nomeSeguro(f.arquivo))
      .map((f) => ({ src: url('estrutura', f.arquivo), alt: texto(f.alt) || texto(a.titulo) + ' da Academia AYU' }));
    if (fotos.length) albuns.push({ id: a.id, titulo: texto(a.titulo), fotos });
  });
  window.AYU.albuns = albuns; // quem desenha a galeria é o js/galeria.js

  // Professores
  const box = document.querySelector('.professores');
  const equipe = (Array.isArray(dados.professores) ? dados.professores : []).filter((p) => p && nomeSeguro(p.arquivo) && texto(p.nome));
  if (box && equipe.length) {
    box.replaceChildren();
    equipe.forEach((p) => {
      const art = el('article', 'professor visivel');
      const ph = el('span', 'ph', { 'data-label': 'FOTO — ' + texto(p.nome) });
      ph.appendChild(el('img', '', { src: url('professores', p.arquivo), alt: texto(p.alt) || texto(p.nome), loading: 'lazy' }));
      const h = el('h3'); h.textContent = texto(p.nome);
      const f = el('p'); f.textContent = texto(p.funcao);
      art.append(ph, h, f); box.appendChild(art);
    });
  }
})();
