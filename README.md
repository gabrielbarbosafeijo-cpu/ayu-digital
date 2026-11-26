# AYU Digital — site da Academia AYU

Front-end institucional e de agendamento (HTML5, CSS3 e JavaScript puro). Abra `index.html` no navegador; não precisa instalar nada.

## Fotos: repositório `ayu-midia`

`js/midia.js` lê `fotos.json` do repositório `ayu-midia` (GitHub Pages) e monta Hero, galeria, professores e logo. Para trocar fotos não é preciso mexer neste código. A URL base fica na constante `MIDIA_BASE`. Se o repositório estiver fora do ar, o site mostra blocos de placeholder.

## Dados já preenchidos

- WhatsApp (45) 99143-1014 · seg–sex 5h–21h, sáb 8h–12h, domingo fechado · Instagram @ayu.foz · endereço Rua Mato Grosso, 1014.
- **Planos "Treino em dupla"** (tabela do panfleto oficial): 2x a 5x por semana × Mensal, Semestral (20% off) e Anual (33% off). Valores por mês.
- **Diária: R$ 120.**
- Equipe: Carlos, Lucas, Juliane e André.
- Cores: verde `#80956e` e grafite `#282828`, amostrados do panfleto da AYU.

## Ainda pendente

| Onde | O que |
|---|---|
| Logo | arquivo oficial em PNG transparente, para `geral/logo-ayu.png` no `ayu-midia` e linha `logo` do `fotos.json` (sem ele aparece o texto "AYU") |
| Planos | se o cliente quiser destacar um plano: classe `plano--destaque` e `<span class="selo">` |
| Professores | fotos melhores (a do Lucas tem 150 px) |

## Agendamento

Valida os campos, exige 2+ dias de antecedência, monta a mensagem e abre `wa.me`. Nada é salvo e nada é confirmado pelo site: a equipe da AYU confirma o horário pelo WhatsApp.
