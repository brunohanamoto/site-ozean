{
/* As respostas também seguem para o Formulário Google, que alimenta a planilha usada nos estudos.
   Por isso as opções de cada pergunta precisam ser iguais às de lá: [nome, pergunta, tipo, número no Google, opções/dica, opcional] */
const GOOGLE = 'https://docs.google.com/forms/d/e/1FAIpQLSeDvR4_-IBhFwF_kV8iHvyLFCn_8xosXXQkLbqS09pT8uw2Jg/formResponse';
const CIENTE = 'Estou ciente de que valores são estimativos e podem variar por fiscalização, câmbio e tabelas de frete.';
const ESTUDO = 'Autorizo o uso das informações estritamente para este estudo.';
const NOVIDADES = 'Também quero receber por e-mail novidades de importação e ofertas de serviços da Ozean. Posso sair da lista quando quiser.';
const ETAPAS = [
  ['Sua empresa', [
    ['nome', 'Seu nome completo', 'text', 386792306, 'name'],
    ['email', 'E-mail', 'email', 126658397, 'email'],
    ['whatsapp', 'WhatsApp com DDD', 'tel', 1636761791, 'tel-national'],
    ['empresa', 'Razão social ou nome fantasia', 'text', 220665481, 'organization'],
    ['cnpj', 'CNPJ', 'text', 519579674, '', 1],
    ['links', 'Site, Instagram ou loja no Mercado Livre', 'text', 1512809855, '', 1],
    ['segmento', 'Segmento principal', 'um', 356837927, ['Casa & Jardim', 'Têxtil/Enxoval', 'Utilidades', 'Elétricos leves', 'Decoração', 'Outros']],
    ['regime', 'Regime tributário', 'um', 819732024, ['Simples Nacional', 'Lucro Presumido', 'Lucro Real', 'Não sei informar no momento']],
    ['radar', 'Sua empresa tem Radar (habilitação na Receita Federal para importar)?', 'um', 216524341, ['Não tenho', 'Expresso', 'Limitado', 'Ilimitado']]]],
  ['O produto', [
    ['produto', 'O que você quer importar?', 'longo', 674420200, 'Ex.: gazebo 3x3 m de alumínio, lona 420D, com parede lateral'],
    ['quantidade', 'Quantas unidades pretende comprar?', 'text', 0, 'Ex.: 3.000 unidades', 1],
    ['uso', 'Para que serve e quem compra?', 'longo', 193596838, 'Ex.: uso externo em praias, venda para consumidor final'],
    ['material', 'De que é feito?', 'text', 762161708, 'Ex.: alumínio e poliéster'],
    ['medidas', 'Medidas e peso de uma unidade', 'text', 1869526383, 'Ex.: 50 x 30 x 20 cm, 2,8 kg. Se não souber, escreva "não sei"'],
    ['embalagem', 'Como vem embalado?', 'text', 1387174407, 'Ex.: 12 por caixa, caixa de 0,06 m³', 1],
    ['ncm', 'NCM, se souber', 'text', 1581259793, 'Ex.: 8302.42.00', 1],
    ['anuencia', 'Precisa de alguma certificação?', 'varios', 802860265, ['Não sei', 'Nenhuma', 'INMETRO', 'ANVISA', 'ANATEL', 'IBAMA', 'MAPA']],
    ['fornecedor', 'Já tem fornecedor?', 'text', 79157285, 'Cole o link do Alibaba, site ou catálogo, ou escreva "não tenho"'],
    ['importou', 'Você já importou este produto?', 'um', 1749784140, ['Não', 'Sim']],
    ['ncmUsada', 'NCM que usou', 'text', 1252152588, '', 0, 1],
    ['preco', 'Preço por unidade e condição de compra', 'text', 838384716, 'Ex.: USD 12,50 FOB Ningbo', 0, 1],
    ['moq', 'Pedido mínimo e volume estimado', 'text', 1746848000, 'Ex.: 500 unidades, 12 m³', 0, 1],
    ['modal', 'Transporte, origem e destino', 'text', 1920033634, 'Ex.: marítimo, Ningbo para Santos', 0, 1],
    ['prazo', 'Prazo desejado', 'text', 2071802844, '', 1, 1]]],
  ['Entrega e impostos', [
    ['uf', 'Estado de destino principal', 'um', 1030109414, ['SP', 'SC', 'PR', 'RJ', 'ES']],
    ['icms', 'Sua empresa é contribuinte de ICMS?', 'um', 916354087, ['Sim', 'Não', 'Depende do Canal de Venda']],
    ['frete', 'O que pesa mais no frete?', 'um', 1269060438, ['Menor Custo', 'Menor Prazo', 'Equilibrado Custo/Prazo']],
    ['despachante', 'Despachante aduaneiro', 'um', 874020643, ['Quero Indicação', 'Tenho próprio']]]],
  ['Seu objetivo', [
    ['objetivo', 'O que você quer com esta importação?', 'varios', 1604974706, ['Validar preço/margem', 'Reduzir custo total', 'Acelerar lead time', 'Escalonar portfólio', 'Testar Produto']],
    ['alvo', 'Até quanto cada unidade pode custar no Brasil?', 'text', 1990537849, 'Ex.: custo de até R$ 39,00', 1],
    ['restricoes', 'Algum limite de orçamento, prazo ou Radar?', 'longo', 1795273632, 'Ex.: orçamento de até R$ 100 mil', 1],
    ['alternativas', 'Aceita alternativas?', 'varios', 839689750, ['Produto similar', 'Ajuste de especificação', 'Novo Fornecedor', 'Rota ou porto alternativo'], 1]]],
  ['Contato e envio', [
    ['contato', 'Como e quando prefere que a gente fale com você?', 'text', 434895050, 'Ex.: WhatsApp, à tarde'],
    ['ciente', CIENTE, 'marca', 64759328],
    ['estudo', ESTUDO, 'marca', 725362283],
    ['aceita', NOVIDADES, 'marca', 0, '', 1]]]
];
const f = document.querySelector('#viab'), passos = document.querySelector('#passos'), id = window.ozId();
const cria = (t, a = {}, ...filhos) => { const e = document.createElement(t); for (const k in a) k in e && k !== 'list' ? e[k] = a[k] : e.setAttribute(k, a[k]); e.append(...filhos); return e; };
const opc = c => c[5] ? [' ', cria('small', {}, '(opcional)')] : [];
let atual = 0, enviando = false, semResposta = false, parte = '';

function campo(c) {
  const [n, rot, tipo, , extra] = c, erro = cria('p', { className: 'erro', id: 'e-' + n });
  let caixa;
  if (tipo === 'um' || tipo === 'varios') {
    caixa = cria('fieldset', {}, cria('legend', {}, rot, ...opc(c), ...(tipo === 'varios' ? [' ', cria('small', {}, 'Pode marcar mais de uma.')] : [])),
      cria('div', { className: 'opcoes' }, ...extra.map(o => cria('label', {}, cria('input', { type: tipo === 'um' ? 'radio' : 'checkbox', name: n, value: o, 'aria-describedby': 'e-' + n }), cria('span', {}, o)))), erro);
  } else if (tipo === 'marca') {
    caixa = cria('div', {}, cria('label', { className: 'marcar' }, cria('input', { type: 'checkbox', name: n, value: 'sim', 'aria-describedby': 'e-' + n }), cria('span', {}, rot, ...opc(c))), erro);
  } else {
    const auto = ['name', 'email', 'tel-national', 'organization'].includes(extra), i = cria(tipo === 'longo' ? 'textarea' : 'input', { id: 'f-' + n, name: n, maxLength: n === 'produto' ? 1500 : tipo === 'longo' ? 1000 : 300, 'aria-describedby': 'e-' + n });
    if (tipo !== 'longo') i.type = tipo;
    if (auto) i.autocomplete = extra; else i.placeholder = extra || '';
    caixa = cria('div', { className: 'campo' }, cria('label', { htmlFor: 'f-' + n }, rot, ...opc(c)), i, erro);
  }
  caixa.dataset.n = n; if (c[6]) caixa.dataset.importou = '1';
  return caixa;
}
ETAPAS.forEach(([t, L], i) => {
  passos.append(cria('li', {}, t));
  f.append(cria('section', { hidden: true }, cria('h2', { tabIndex: -1 }, t), ...L.map(campo),
    ...(i === ETAPAS.length - 1 ? [cria('p', { className: 'lgpd' }, 'Os seus dados ficam com a Ozean Comex, para montar o estudo e falar com você sobre ele. Para corrigir ou apagar, escreva para contato@ozeancomex.com.br.')] : [])));
});
const mel = cria('input', { name: 'oz_ref', tabIndex: -1, autocomplete: 'off' }), aviso = cria('p', { className: 'erro', role: 'alert' });
const volta = cria('button', { type: 'button', className: 'volta' }, 'Voltar'), segue = cria('button', { className: 'btn' }, 'Continuar');
f.append(cria('div', { className: 'mel', 'aria-hidden': 'true' }, cria('label', {}, 'Não preencha', mel)), cria('div', { className: 'vai' }, segue, volta), aviso);

const secoes = [...f.querySelectorAll('section')];
const le = c => { const E = [...f.querySelectorAll(`[name="${c[0]}"]`)]; return ['um', 'varios', 'marca'].includes(c[2]) ? E.filter(e => e.checked).map(e => e.value) : E[0].value.trim(); };
const usa = c => !c[6] || le(['importou', '', 'um'])[0] === 'Sim';
const condicional = () => f.querySelectorAll('[data-importou]').forEach(e => e.hidden = !usa([0, 0, 0, 0, 0, 0, 1]));
function falta(c) {
  if (!usa(c)) return '';
  const v = le(c);
  if (!v.length) return c[5] ? '' : c[2] === 'marca' ? 'Marque para enviar.' : ['um', 'varios'].includes(c[2]) ? 'Escolha uma opção.' : 'Preencha este campo.';
  if (c[0] === 'email' && !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(v)) return 'Confira o e-mail.';
  if (c[0] === 'whatsapp' && !/^\d{10,13}$/.test(v.replace(/\D/g, ''))) return 'Informe o número com DDD.';
  return '';
}
const mostraErro = (c, t) => { f.querySelector('#e-' + c[0]).textContent = t; f.querySelectorAll(`[name="${c[0]}"]`).forEach(e => t ? e.setAttribute('aria-invalid', 'true') : e.removeAttribute('aria-invalid')); };
function mostra(i, foco) {
  atual = i; secoes.forEach((s, k) => s.hidden = k !== i); aviso.textContent = '';
  [...passos.children].forEach((p, k) => { p.className = k < i ? 'ok' : k === i ? 'now' : ''; k === i ? p.setAttribute('aria-current', 'step') : p.removeAttribute('aria-current'); });
  volta.hidden = !i; segue.textContent = i === secoes.length - 1 ? 'Enviar pedido' : 'Continuar';
  if (foco) { secoes[i].querySelector('h2').focus({ preventScroll: true }); scrollTo({ top: innerWidth <= 820 ? f.offsetTop - 80 : 0 }); }
}
volta.onclick = () => mostra(atual - 1, true);
f.addEventListener('input', e => {
  const c = ETAPAS.flatMap(x => x[1]).find(x => x[0] === e.target.name); if (!c) return;
  if (c[0] === 'importou') condicional();
  if (e.target.getAttribute('aria-invalid')) mostraErro(c, falta(c));
});

/* cópia para a planilha: o Google não devolve resposta para outro site, então o registro que vale é o da base */
function google() {
  const b = new URLSearchParams();
  for (const c of ETAPAS.flatMap(x => x[1])) {
    if (!c[3] || !usa(c)) continue;
    let v = c[2] === 'marca' ? [`“${c[1]}”`] : [le(c)].flat();
    if (c[0] === 'produto' && le(['quantidade'])) v = [`${v[0]}\nQuantidade pretendida: ${le(['quantidade'])}`];
    v.filter(Boolean).forEach(x => b.append('entry.' + c[3], x));
  }
  b.append('fvv', '1'); b.append('pageHistory', usa([0, 0, 0, 0, 0, 0, 1]) ? '0,1,2,3,4,5' : '0,1,3,4,5');
  return fetch(window.OZ_FORMS || GOOGLE, { method: 'POST', mode: 'no-cors', body: b }).catch(() => {});
}
f.onsubmit = async e => {
  e.preventDefault(); if (enviando) return;
  const ruins = ETAPAS[atual][1].filter(c => { const t = falta(c); mostraErro(c, t); return t; });
  if (ruins.length) { f.querySelector(`[name="${ruins[0][0]}"]`).focus(); return; }
  if (atual < secoes.length - 1) { mostra(atual + 1, true); return; }
  if (!mel.value) {
    enviando = true; segue.disabled = volta.disabled = true; segue.textContent = 'Enviando…'; aviso.textContent = '';
    const T = ETAPAS.flatMap(x => x[1]), v = n => le(T.find(c => c[0] === n));
    const r = T.filter(c => usa(c) && !['nome', 'empresa', 'email', 'whatsapp', 'produto', 'aceita', 'ciente', 'estudo'].includes(c[0])).map(c => [c[1], [le(c)].flat().join(', ')]).filter(x => x[1]);
    const aceita = v('aceita').length > 0;
    try {
      await window.ozGrava('viabilidades', id, { nome: v('nome'), empresa: v('empresa'), email: v('email').toLowerCase(), whatsapp: v('whatsapp'), produto: v('produto'), respostas: JSON.stringify(r), aceita, aceiteTexto: aceita ? NOVIDADES : '', ...(parte && { parte }) });
    } catch (err) {
      /* a conexão caiu depois de gravar: o código já existe na base e a segunda tentativa é recusada */
      if (!(semResposta && err.status === 403)) {
      semResposta = !err.status;
      enviando = false; segue.disabled = volta.disabled = false; segue.textContent = 'Enviar pedido';
      aviso.textContent = 'O pedido não foi enviado. Suas respostas continuam aqui: tente de novo ou escreva para contato@ozeancomex.com.br.'; return;
      }
    }
    await google();
  }
  sessionStorage.removeItem('oz-pedido'); document.querySelector('.intro').remove(); document.querySelector('.ficha').style.display = 'block';
  const h = cria('h2', { tabIndex: -1 }, 'Pedido recebido.');
  f.replaceWith(cria('div', { className: 'sozinha fim' }, h, cria('p', {}, 'A Ozean responde em até 24 horas com a confirmação e o prazo do estudo. Se tiver a cotação do fornecedor, deixe à mão: ela deixa a conta mais precisa.'), cria('a', { className: 'btn', href: '../' }, 'Voltar para o início')));
  h.className = 'tit'; h.focus(); scrollTo(0, 0);
};
/* o que a pessoa já enviou pela página inicial: este formulário completa aquele pedido */
try { const p = JSON.parse(sessionStorage.getItem('oz-pedido') || '{}'); for (const k of ['nome', 'whatsapp', 'produto', 'quantidade']) if (p[k]) f.querySelector(`[name=${k}]`).value = p[k]; if (/^[A-Za-z0-9]{20}$/.test(p.id)) parte = p.id; } catch {}
condicional(); mostra(0);
}
