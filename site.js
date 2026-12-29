{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], raiz = document.documentElement;
const lim = v => Math.min(1, Math.max(0, v)), leve = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* leve: o aparelho pede menos movimento. A história segue a rolagem, sem nada que se mexa sozinho, e um botão troca pela versão parada */
const lembra = v => { try { return v === undefined ? localStorage.getItem('ozMov') : localStorage.setItem('ozMov', v); } catch { return null; } };
const pouco = leve && lembra() === 'parado';
if (leve) { raiz.classList.add('leve'); const b = $('#mov'); b.hidden = false; b.textContent = pouco ? 'Ver com animação' : 'Ver sem animação'; b.onclick = () => { lembra(pouco ? 'anima' : 'parado'); scrollTo(0, 0); location.reload(); }; }

/* menu do celular */
const menu = $('#menu'), abre = $('#abre');
const alterna = on => { menu.classList.toggle('on', on); abre.setAttribute('aria-expanded', on); abre.setAttribute('aria-label', on ? 'Fechar o menu' : 'Abrir o menu'); };
abre.onclick = () => alterna(!menu.classList.contains('on'));
menu.onclick = e => e.target.closest('a') && alterna(false);
addEventListener('keydown', e => e.key === 'Escape' && alterna(false));

/* história em cinco capítulos: cada um segura um trecho parado e depois passa para o próximo */
const hist = $('.historia'), caps = $$('.cap'), marcas = $$('#trilha li'), conta = $('#etqConta'), tam = $('#etqTam'), obs = $('#obsConta'), obsTam = $('#obsTam');
let cena = null;
if (!pouco && window.THREE && window.ozCena) try { cena = window.ozCena($('#tela3d'), pinta, leve); raiz.classList.add('tem3d'); } catch (e) { console.warn('Sem 3D neste navegador', e); }
if (!cena) raiz.classList.add('calmo');
const capitulo = x => { const i = Math.min(4, Math.floor(x)), f = x - i; return Math.min(4, i + lim((f - .42) / .58)); };
const avanco = () => { const b = hist.getBoundingClientRect(); return lim(-b.top / (b.height - innerHeight)); };
function pinta({ p, fatias, tamanhos }) {
  caps.forEach((c, i) => { const d = p - i, o = lim(1 - Math.abs(d) * 2.9); c.style.opacity = o; c.style.visibility = o ? 'visible' : 'hidden'; c.style.transform = `translateY(${-d * 90}px)`; });
  $('#mov').style.visibility = p < .4 ? 'visible' : 'hidden';
  const a = lim(1 - Math.abs(p - 1) * 4), b = lim(1 - Math.abs(p - 2) * 4);
  conta.style.opacity = obs.style.opacity = a; tam.style.opacity = obsTam.style.opacity = b;
  const poe = (l, P) => [...l.children].forEach((e, i) => { const m = e.offsetWidth / 2 + 6; e.style.transform = `translate(${Math.min(innerWidth - m, Math.max(m, P[i][0]))}px,${P[i][1]}px) translateY(-100%)`; });
  if (a) poe(conta, fatias); if (b) poe(tam, tamanhos);
}

/* frase que acende palavra por palavra */
const frase = $('#frase'); let palavras = [];
if (!pouco) { const t = frase.textContent.split(' '); frase.textContent = ''; palavras = t.map(w => { const s = document.createElement('span'); s.textContent = w + ' '; frase.append(s); return s; }); }
const ap = $('#aparelho');

let marcado = false;
function rola() {
  marcado = false;
  if (cena) { const v = avanco() * 5; cena.ir(capitulo(Math.min(v, 4.999))); marcas.forEach((m, i) => m.style.setProperty('--v', lim(v - i))); }
  if (pouco) return;
  const h = innerHeight, f = frase.getBoundingClientRect(), n = lim((h * .82 - f.top) / (f.height + h * .3)) * palavras.length;
  palavras.forEach((s, i) => s.style.opacity = i < n ? 1 : .22);
  if (leve) return;
  const e = lim((h - ap.getBoundingClientRect().top) / (h * .8)); ap.style.transform = `perspective(1400px) rotateX(${(1 - e) * 16}deg) scale(${.84 + .16 * e})`;
}
addEventListener('scroll', () => { if (!marcado) { marcado = true; requestAnimationFrame(rola); } }, { passive: true });
addEventListener('resize', () => { cena?.tamanho(); rola(); });
if (cena) { new IntersectionObserver(([e]) => cena.pausa(!e.isIntersecting)).observe(hist); cena.ir(capitulo(Math.min(avanco() * 5, 4.999)), true); }

if (!pouco) {
  raiz.classList.add('anima');
  const olho = new IntersectionObserver(L => L.forEach(e => { if (e.isIntersecting) { e.target.classList.add('on'); olho.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
  $$('.sobe').forEach(e => olho.observe(e));
}
rola();

/* pedido de análise: chega à Ozean já com o contato; o formulário completo é um complemento do mesmo pedido */
const ped = $('#pedido'), zap = $('#f-zap'), nome = $('#f-nome'), prod = $('#f-prod');
let idPed = window.ozId(), semResposta = false;
const confere = () => {
  for (const c of [prod, nome]) c.setCustomValidity(c.value && !c.value.trim() ? 'Preencha este campo.' : '');
  zap.setCustomValidity(!zap.value || /^\d{10,13}$/.test(zap.value.replace(/\D/g, '')) ? '' : 'Informe o número com DDD.');
};
ped.addEventListener('input', confere);
ped.onsubmit = async e => {
  e.preventDefault(); confere(); if (!ped.reportValidity()) return;
  const b = $('#pedido .btn'), falha = $('.falha'), v = { produto: prod.value.trim(), quantidade: $('#f-qtd').value.trim(), nome: nome.value.trim(), whatsapp: zap.value.trim() };
  if (b.disabled) return;
  b.disabled = true; b.textContent = 'Enviando…'; falha.textContent = '';
  if (!$('#f-ref').value) try {
    await window.ozGrava('viabilidades', idPed, { nome: v.nome, empresa: '', email: '', whatsapp: v.whatsapp, produto: v.produto, respostas: JSON.stringify([['Enviado pela', 'página principal'], ...(v.quantidade ? [['Quantas unidades pretende comprar?', v.quantidade]] : [])]), aceita: false, aceiteTexto: '' });
  } catch (err) {
    /* a conexão caiu depois de gravar: o código já existe na base e a segunda tentativa é recusada */
    if (!(semResposta && err.status === 403)) {
      semResposta = !err.status; b.disabled = false; b.textContent = 'Enviar pedido';
      falha.textContent = 'O pedido não foi enviado. Tente de novo ou escreva para contato@ozeancomex.com.br.'; return;
    }
  }
  try { sessionStorage.setItem('oz-pedido', JSON.stringify({ ...v, id: idPed })); } catch {}
  const cx = document.createElement('div'), h = document.createElement('h3'), p = document.createElement('p'), a = document.createElement('a');
  h.textContent = 'Pedido recebido.'; h.tabIndex = -1; a.className = 'btn'; a.href = 'viabilidade/'; a.textContent = 'Completar o pedido';
  const n = document.createElement('span'); n.textContent = v.whatsapp;
  p.append('A Ozean responde em até 24 horas pelo WhatsApp ', n, '. Para adiantar o estudo, complete os dados da empresa e do produto. Leva de 5 a 7 minutos.');
  cx.className = 'recebido'; cx.append(h, p, a); ped.replaceChildren(cx); h.focus({ preventScroll: true }); cx.scrollIntoView({ block: 'center' });
};
}
