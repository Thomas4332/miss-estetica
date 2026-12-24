import { clinica, linkWhatsApp, previa } from './config.js';
import { inicio, responder } from './agente.js';

const $ = (s) => document.querySelector(s);
const cria = (tag, classe, texto) => Object.assign(document.createElement(tag), { className: classe, textContent: texto });
const linkNovo = (texto, rotulo) =>
  Object.assign(cria('a', 'botao', rotulo), { href: linkWhatsApp(texto), target: '_blank', rel: 'noopener' });

// Dados que só aparecem depois de confirmados em config.js
if (clinica.endereco) {
  $('#onde').textContent = `${clinica.endereco}, ${clinica.cidade}. `;
  if (clinica.mapa) $('#onde').append(Object.assign(cria('a', '', 'Ver no mapa'), { href: clinica.mapa, target: '_blank', rel: 'noopener' }));
}
if (clinica.horario) Object.assign($('#horario'), { textContent: `. ${clinica.horario}`, hidden: false });

if (previa) document.querySelectorAll('[data-previa]').forEach((x) => (x.hidden = false));

// Vale-presente
for (const [campo, padrao] of [['para', 'quem você ama'], ['de', 'você']])
  $('#' + campo).addEventListener('input', (e) => ($('#vale-' + campo).textContent = e.target.value.trim() || padrao));
$('#vale').addEventListener('submit', (e) => {
  e.preventDefault();
  const para = $('#para').value.trim(), de = $('#de').value.trim();
  window.open(linkWhatsApp(`Olá! Quero um vale-presente da Miss.${para ? ` Para: ${para}.` : ''}${de ? ` De: ${de}.` : ''}`), '_blank', 'noopener');
});

// Vários tratamentos em uma mensagem só
$('#escolha').addEventListener('change', () => {
  const nomes = [...document.querySelectorAll('[name=tratamento]:checked')].map((x) => x.value);
  $('#contagem').textContent = !nomes.length ? 'Nenhum tratamento marcado'
    : nomes.length === 1 ? '1 tratamento marcado' : `${nomes.length} tratamentos marcados`;
  $('#perguntar').href = linkWhatsApp(nomes.length
    ? `Olá! Quero saber mais sobre: ${nomes.join(', ')}.` : 'Olá! Quero saber mais sobre os tratamentos.');
});
$('#escolha').addEventListener('submit', (e) => e.preventDefault());

// Planejador por data
const data = $('#data'), prazo = $('#prazo');
const hoje = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
const iso = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
data.min = iso(hoje());
function lerPrazo() {
  if (!data.value) return { erro: 'Escolha a data do evento.' };
  const [a, m, d] = data.value.split('-').map(Number);
  const dias = Math.round((new Date(a, m - 1, d) - hoje()) / 864e5);
  if (dias < 0) return { erro: 'Essa data já passou. Escolha uma data futura.' };
  const semanas = Math.floor(dias / 7);
  const falta = dias === 0 ? 'É hoje' : dias === 1 ? 'Falta 1 dia' : dias < 14 ? `Faltam ${dias} dias` : `Faltam ${semanas} semanas`;
  return { falta, quando: `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${a}` };
}
function mostrarPrazo() {
  const p = lerPrazo();
  prazo.textContent = p.erro ?? `${p.falta}. A equipe diz o que dá para fazer com segurança nesse tempo.`;
  prazo.classList.toggle('erro', !!p.erro);
  data.setAttribute('aria-invalid', String(!!p.erro));
  return p;
}
data.addEventListener('change', mostrarPrazo);
$('#plano').addEventListener('submit', (e) => {
  e.preventDefault();
  const p = mostrarPrazo();
  if (p.erro) return data.focus();
  window.open(linkWhatsApp(`Olá! Quero planejar meus cuidados. Ocasião: ${$('#ocasiao').value}. Data: ${p.quando}.`), '_blank', 'noopener');
});

// Agente
const painel = $('#agente'), conversa = $('#conversa'), fala = $('#fala'), balao = $('#abrir-agente');
let estado = {}, quemAbriu = balao;

function mostrar(resposta) {
  estado = resposta.estado;
  const balaoFala = cria('div', 'fala', resposta.texto);
  conversa.append(balaoFala);
  const opcoes = cria('div', 'opcoes', '');
  if (resposta.humano) opcoes.append(linkNovo(resposta.resumo, 'Continuar no WhatsApp'));
  for (const o of resposta.opcoes) {
    const b = cria('button', '', o.titulo);
    b.type = 'button';
    b.onclick = () => { dizer(o.id, o.titulo); fala.focus({ preventScroll: true }); };
    opcoes.append(b);
  }
  if (opcoes.children.length) conversa.append(opcoes);
  conversa.scrollTop = balaoFala.offsetTop - conversa.offsetTop - 70;
}
function dizer(entrada, visivel = entrada) {
  conversa.querySelectorAll('.opcoes').forEach((x) => x.remove());
  conversa.append(cria('div', 'fala minha', visivel));
  mostrar(responder(entrada, estado));
}
function abrir(e) {
  quemAbriu = e.currentTarget;
  painel.hidden = false;
  balao.hidden = true;
  balao.setAttribute('aria-expanded', 'true');
  if (!conversa.children.length) mostrar(inicio());
  fala.focus({ preventScroll: true });
}
function fechar() {
  painel.hidden = true;
  balao.hidden = false;
  balao.setAttribute('aria-expanded', 'false');
  quemAbriu.focus();
}
document.querySelectorAll('[data-abrir-agente]').forEach((b) => b.addEventListener('click', abrir));
$('#fechar-agente').addEventListener('click', fechar);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !painel.hidden) fechar(); });
$('#falar').addEventListener('submit', (e) => {
  e.preventDefault();
  const t = fala.value.trim();
  if (!t) return;
  fala.value = '';
  dizer(t);
});
