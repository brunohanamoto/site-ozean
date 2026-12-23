{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], raiz = document.documentElement;
const lim = v => Math.min(1, Math.max(0, v)), pouco = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* menu do celular */
const menu = $('#menu'), abre = $('#abre');
const alterna = on => { menu.classList.toggle('on', on); abre.setAttribute('aria-expanded', on); abre.setAttribute('aria-label', on ? 'Fechar o menu' : 'Abrir o menu'); };
abre.onclick = () => alterna(!menu.classList.contains('on'));
menu.onclick = e => e.target.closest('a') && alterna(false);
addEventListener('keydown', e => e.key === 'Escape' && alterna(false));

/* história em cinco capítulos: cada um segura um trecho parado e depois passa para o próximo */
const hist = $('.historia'), caps = $$('.cap'), marcas = $$('#trilha li'), conta = $('#etqConta'), tam = $('#etqTam'), obs = $('#obsConta');
let cena = null;
if (!pouco && window.THREE && window.ozCena) try { cena = window.ozCena($('#tela3d'), pinta); raiz.classList.add('tem3d'); } catch (e) { console.warn('Sem 3D neste navegador', e); }
if (!cena) raiz.classList.add('calmo');
const capitulo = x => { const i = Math.min(4, Math.floor(x)), f = x - i; return Math.min(4, i + lim((f - .42) / .58)); };
const avanco = () => { const b = hist.getBoundingClientRect(); return lim(-b.top / (b.height - innerHeight)); };
function pinta({ p, fatias, tamanhos }) {
  caps.forEach((c, i) => { const d = p - i, o = lim(1 - Math.abs(d) * 2.9); c.style.opacity = o; c.style.visibility = o ? 'visible' : 'hidden'; c.style.transform = `translateY(${-d * 90}px)`; });
  const a = lim(1 - Math.abs(p - 1) * 4), b = lim(1 - Math.abs(p - 2) * 4);
  conta.style.opacity = obs.style.opacity = a; tam.style.opacity = b;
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

/* pedido de análise: monta o e-mail, quem envia é a pessoa */
$('#pedido').onsubmit = e => {
  e.preventDefault(); const v = i => $(i).value.trim();
  const txt = `Olá! Quero uma análise de viabilidade.\n\nProduto: ${v('#f-prod')}\nQuantidade ou volume: ${v('#f-qtd') || 'a definir'}\nFornecedor: ${v('#f-forn')}\n\nMeu nome e telefone: `;
  $('#f-msg').textContent = 'Seu e-mail deve abrir com a mensagem pronta. Falta você enviar. Se não abrir, escreva para contato@ozeancomex.com.br.';
  location.href = 'mailto:contato@ozeancomex.com.br?subject=' + encodeURIComponent('Análise de viabilidade: ' + v('#f-prod')) + '&body=' + encodeURIComponent(txt);
};
}
