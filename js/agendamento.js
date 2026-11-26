// agendamento.js — validação do formulário e abertura do WhatsApp (wa.me).
// Não salva dados e não confirma nada: quem confirma o horário é a equipe da AYU, no WhatsApp.

// Número do WhatsApp da AYU: só dígitos, com 55 + DDD.
const WHATSAPP_AYU = '5545991431014';
const ANTECEDENCIA_DIAS = 2;

const dois = (n) => String(n).padStart(2, '0');
const paraISO = (d) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`;

function dataMinima(hoje = new Date()) {
  const d = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + ANTECEDENCIA_DIAS);
  return paraISO(d);
}

// Cada validador devolve '' quando está tudo certo, ou o texto do erro.
function validarNome(valor) {
  const nome = valor.trim().replace(/\s+/g, ' ');
  if (!nome) return 'Informe seu nome completo.';
  if (!/^\p{L}[\p{L}' .-]*$/u.test(nome) || nome.split(' ').length < 2) return 'Digite nome e sobrenome (apenas letras).';
  return '';
}

function normalizarTelefone(valor) {
  let digitos = valor.replace(/\D/g, '');
  if ((digitos.length === 12 || digitos.length === 13) && digitos.startsWith('55')) digitos = digitos.slice(2);
  return digitos;
}
function validarTelefone(valor) {
  if (!valor.trim()) return 'Informe seu telefone/WhatsApp.';
  const d = normalizarTelefone(valor);
  const dddOk = /^[1-9][1-9]/.test(d);
  const tamanhoOk = d.length === 10 || (d.length === 11 && d[2] === '9');
  return dddOk && tamanhoOk ? '' : 'Use DDD + número. Ex.: (45) 99999-9999.';
}
function formatarTelefone(valor) {
  const d = normalizarTelefone(valor);
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
}

function validarEmail(valor) {
  if (!valor.trim()) return ''; // opcional
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor.trim()) ? '' : 'E-mail inválido.';
}

function validarData(valor, hoje = new Date()) {
  if (!valor) return 'Escolha a data desejada.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return 'Data inválida.';
  return valor < dataMinima(hoje) ? `Escolha uma data com pelo menos ${ANTECEDENCIA_DIAS} dias de antecedência.` : '';
}

function validarHora(valor) { return valor ? '' : 'Informe o horário de preferência.'; }

function montarMensagem({ nome, telefone, email, data, hora }) {
  const [a, m, d] = data.split('-');
  const linhas = [
    'Olá! Gostaria de agendar uma aula experimental na Academia AYU.',
    '',
    `Nome: ${nome.trim().replace(/\s+/g, ' ')}`,
    `Telefone: ${formatarTelefone(telefone)}`,
  ];
  if (email.trim()) linhas.push(`E-mail: ${email.trim()}`);
  linhas.push(`Data desejada: ${d}/${m}/${a}`, `Horário de preferência: ${hora}`, '', 'Vocês têm disponibilidade nesse horário?');
  return linhas.join('\n');
}

function linkWhatsApp(numero, mensagem) {
  return `https://wa.me/${numero}?text=${encodeURIComponent(mensagem)}`;
}

if (typeof module !== 'undefined') {
  module.exports = { validarNome, validarTelefone, validarEmail, validarData, validarHora, dataMinima, montarMensagem, linkWhatsApp };
}

// ----- Parte da página (só roda no navegador) -----
if (typeof document !== 'undefined') {
  const form = document.getElementById('formAgendamento');
  if (form) {
    const status = document.getElementById('statusForm');
    const campos = {
      nome: validarNome, telefone: validarTelefone, email: validarEmail,
      data: (v) => validarData(v), hora: validarHora,
    };
    form.elements.data.min = dataMinima();

    function mostrar(nome, erro) {
      const campo = form.elements[nome].closest('.campo');
      campo.classList.toggle('invalido', Boolean(erro));
      campo.querySelector('.erro').textContent = erro;
      form.elements[nome].setAttribute('aria-invalid', erro ? 'true' : 'false');
    }
    Object.keys(campos).forEach((nome) => {
      form.elements[nome].addEventListener('blur', () => mostrar(nome, campos[nome](form.elements[nome].value)));
      form.elements[nome].addEventListener('input', () => { if (form.elements[nome].closest('.campo').classList.contains('invalido')) mostrar(nome, campos[nome](form.elements[nome].value)); });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      status.className = 'status';
      let primeiroInvalido = null;
      Object.keys(campos).forEach((nome) => {
        const erro = campos[nome](form.elements[nome].value);
        mostrar(nome, erro);
        if (erro && !primeiroInvalido) primeiroInvalido = form.elements[nome];
      });
      if (primeiroInvalido) {
        status.className = 'status falha';
        status.textContent = 'Revise os campos destacados antes de continuar.';
        primeiroInvalido.focus();
        return;
      }
      const dados = Object.fromEntries(Object.keys(campos).map((n) => [n, form.elements[n].value]));
      const mensagem = montarMensagem(dados);
      if (!WHATSAPP_AYU) {
        status.className = 'status falha';
        status.innerHTML = 'Dados válidos, mas o número do WhatsApp da AYU ainda não foi configurado em <code>js/agendamento.js</code>. Mensagem que seria enviada:<pre></pre>';
        status.querySelector('pre').textContent = mensagem;
        return;
      }
      window.open(linkWhatsApp(WHATSAPP_AYU, mensagem), '_blank', 'noopener');
      status.className = 'status ok';
      status.textContent = 'Abrimos o WhatsApp com a mensagem pronta. Envie-a para a equipe da AYU: o horário só vale depois que ela confirmar a disponibilidade.';
    });
  }
}
