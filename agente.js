// Cérebro do agente: sem rede e sem tela. O balão do site e o servidor do WhatsApp usam o mesmo arquivo.
import { clinica } from './config.js';

const limpar = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
// Compara pelo começo da palavra, para "pelo" não casar dentro de "modelo".
const tem = (t, termos) => termos.some((x) => (' ' + t.replace(/[^a-z0-9-]+/g, ' ') + ' ').includes(' ' + x));
const achar = (t) => clinica.tratamentos.find((x) => tem(t, x.busca));
const op = (id, titulo) => ({ id, titulo });

const MENU = [op('tratamentos', 'Ver tratamentos'), op('agendar', 'Agendar avaliação'), op('humano', 'Falar com a equipe')];
const VOLTAR = op('menu', 'Voltar ao início');
const PERIODOS = [op('p:manhã', 'Manhã'), op('p:tarde', 'Tarde'), op('p:qualquer horário', 'Qualquer horário')];

const SAUDE = ['gravida', 'gestante', 'gestacao', 'amament', 'alergi', 'remedio', 'medicament', 'anticoagul', 'diabet', 'cancer',
  'dor ', 'dores ', 'doendo', 'doi ', 'inchad', 'inchaco', 'infecc', 'infeccion', 'sangr', 'queimad', 'queimou', 'febre', 'pus ', 'reacao', 'complicac', 'contraindic'];
const URGENTE = ['falta de ar', 'nao consigo respirar', 'desmai', 'visao', 'emergencia'];

const r = (texto, opcoes, estado = {}, extra = {}) => ({ texto, opcoes, estado, ...extra });

export const inicio = () =>
  r(`Oi! Sou a assistente virtual da ${clinica.nome}. Posso mostrar os tratamentos, adiantar seu pedido de avaliação ou chamar a equipe.`, MENU);

const listar = (estado, texto = 'Sobre qual destes você quer saber?', prefixo = 't:') =>
  r(texto, clinica.tratamentos.map((t) => op(prefixo + t.id, t.nome)), estado);

const chamar = (resumo, texto) => r(texto, [VOLTAR], {}, { humano: true, resumo });

function agendar(dados) {
  if (!dados.tratamento) return listar({ etapa: 'tratamento', dados }, 'Vamos lá. Qual tratamento você quer avaliar?', 'a:');
  if (!dados.nome) return r('Como você se chama?', [], { etapa: 'nome', dados });
  if (!dados.periodo) return r(`Prazer, ${dados.nome}! Qual período é melhor para você?`, PERIODOS, { etapa: 'periodo', dados });
  return chamar(
    `Olá! Sou ${dados.nome} e quero agendar uma avaliação: ${dados.tratamento}. Melhor período: ${dados.periodo}.`,
    `Pedido pronto: ${dados.tratamento}, ${dados.periodo}. A equipe confirma o dia e a hora com você. Ainda não é um horário marcado.`,
  );
}

export function responder(entrada, estado = {}) {
  const bruto = String(entrada ?? '').trim().slice(0, 500);
  const t = limpar(bruto);
  const dados = estado.dados ?? {};
  if (!t) return inicio();

  // Saúde vem antes de tudo: o agente nunca orienta, só encaminha.
  if (tem(t, URGENTE))
    return chamar(`Preciso de ajuda com urgência: ${bruto}`,
      'Isso pode precisar de atendimento médico agora. Ligue para o SAMU, 192, ou vá ao pronto-socorro. Avise também a equipe da Miss.');
  if (tem(t.replace(/das dores/g, ''), SAUDE)) // "Maria das Dores" é nome, não queixa
    return chamar(`Olá! Tenho uma dúvida de saúde: ${bruto}`,
      'Essa pergunta precisa de uma profissional, então não vou responder por aqui. Vou passar para a equipe. Se for algo forte ou piorando, procure atendimento médico.');

  if (t === 'menu' || tem(t, ['voltar', 'inicio', 'cancelar'])) return inicio();
  if (t === 'humano' || tem(t, ['atendente', 'humano', 'pessoa', 'falar com']))
    return chamar('Olá! Vim pela assistente virtual e quero falar com a equipe.', 'Claro. A equipe continua a conversa com você.');

  if (t.startsWith('t:') || t.startsWith('a:')) {
    const alvo = clinica.tratamentos.find((x) => x.id === t.slice(2));
    if (!alvo) return listar({});
    return t[0] === 'a' ? agendar({ ...dados, tratamento: alvo.nome }) : contar(alvo);
  }

  if (estado.etapa === 'tratamento') {
    const alvo = achar(t);
    return alvo ? agendar({ ...dados, tratamento: alvo.nome })
      : listar(estado, 'Não reconheci esse tratamento. Escolha um da lista ou peça para falar com a equipe.', 'a:');
  }
  if (estado.etapa === 'nome') {
    const nome = bruto.replace(/^(oi|ol[áa])[,!\s]+/i, '').replace(/^(meu nome [ée]|me chamo|eu sou|sou)\s+(a |o )?/i, '')
      .replace(/[^\p{L}\s'-]/gu, '').trim().slice(0, 40);
    return nome.length > 1 ? agendar({ ...dados, nome }) : r('Pode escrever seu nome?', [], estado);
  }
  if (estado.etapa === 'periodo') {
    const periodo = t.startsWith('p:') ? bruto.slice(2) : tem(t, ['manha', 'cedo']) ? 'manhã' : tem(t, ['tarde']) ? 'tarde'
      : tem(t, ['qualquer', 'tanto faz']) ? 'qualquer horário' : '';
    return periodo ? agendar({ ...dados, periodo }) : r('Prefere manhã, tarde ou qualquer horário?', PERIODOS, estado);
  }

  const alvo = achar(t);
  if (tem(t.replace(/quanto tempo/g, ''), ['preco', 'valor', 'quanto', 'custa', 'parcel', 'pix', 'promoc', 'desconto', 'voucher']))
    return r('Os valores e as condições são passados pela equipe, porque dependem da avaliação. Quer pedir a sua?',
      [op(alvo ? `a:${alvo.id}` : 'agendar', 'Agendar avaliação'), MENU[2], VOLTAR]);
  if (tem(t, ['agend', 'marcar', 'avaliacao', 'consulta', 'horario disponivel', 'vaga']))
    return agendar(alvo ? { tratamento: alvo.nome } : {});
  const quem = clinica.equipe.find((x) => tem(t, x.busca));
  if (quem) return chamar(`Olá! Quero agendar com ${quem.nome}. Assunto: ${bruto}`, `${quem.nome} (${quem.funcao}) atende: ${quem.faz}. A equipe combina o horário com você.`);
  if (alvo) return contar(alvo);
  if (tem(t, ['endereco', 'onde', 'localizacao', 'local', 'chegar', 'mapa']))
    return clinica.endereco
      ? r(`Estamos em ${clinica.endereco}, ${clinica.cidade}.${clinica.mapa ? ` Mapa: ${clinica.mapa}` : ''}`, MENU)
      : chamar('Olá! Pode me mandar o endereço da casa nova?', `Estamos de casa nova em ${clinica.cidade}. A equipe envia a localização certinha para você.`);
  if (tem(t, ['horario', 'aberto', 'abre', 'fecha', 'funciona', 'sabado', 'domingo']))
    return clinica.horario ? r(`Nosso horário: ${clinica.horario}.`, MENU)
      : chamar('Olá! Qual é o horário de atendimento?', 'A equipe confirma o horário de atendimento para você.');
  if (tem(t, ['grupo', 'vip']))
    return chamar('Olá! Quero entrar no grupo VIP da Miss.', 'As condições especiais saem primeiro no grupo VIP. A equipe envia o convite para você.');
  if (t === 'tratamentos' || tem(t, ['tratamento', 'servico', 'procedimento', 'fazem', 'oferece'])) return listar({});
  if (tem(t, ['obrigad', 'valeu', 'tchau'])) return r('Eu que agradeço! Se precisar, é só chamar.', MENU);
  if (tem(t, ['oi ', 'ola ', 'bom dia', 'boa tarde', 'boa noite'])) return inicio();
  return r('Não entendi bem. Você pode escolher uma opção ou falar direto com a equipe.', MENU);
}

const contar = (alvo) =>
  r(`${alvo.nome}: ${alvo.texto}`, [op(`a:${alvo.id}`, 'Agendar avaliação'), op('tratamentos', 'Outros tratamentos'), MENU[2]]);
