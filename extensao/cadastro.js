{
/* Cadastro da extensão: conta com e-mail confirmado e dados completos. Cada pessoa inclui e lê só o próprio cadastro. */
const TERMOS = '2026-12-23';
const NOVIDADES = 'Quero receber por e-mail e WhatsApp novidades de importação e ofertas de serviços da Ozean. Posso sair da lista quando quiser.';
const UFS = 'AC AL AM AP BA CE DF ES GO MA MG MS MT PA PB PE PI PR RJ RN RO RR RS SC SE SP TO'.split(' ');
const ERROS = { 'auth/invalid-credential': 'E-mail ou senha não conferem.', 'auth/wrong-password': 'E-mail ou senha não conferem.', 'auth/user-not-found': 'E-mail ou senha não conferem.', 'auth/invalid-email': 'Confira o e-mail digitado.', 'auth/email-already-in-use': 'Este e-mail já tem conta. Use Entrar ou Esqueci a senha.', 'auth/weak-password': 'Use uma senha com pelo menos 8 caracteres.', 'auth/password-does-not-meet-requirements': 'Use uma senha com pelo menos 8 caracteres.', 'auth/too-many-requests': 'Muitas tentativas. Espere alguns minutos.', 'auth/popup-blocked': 'O navegador bloqueou a janela do Google. Libere e tente de novo.', 'auth/popup-closed-by-user': '', 'auth/cancelled-popup-request': '' };
const erro = e => e.code in ERROS ? ERROS[e.code] : 'Não deu certo agora. Tente de novo ou escreva para contato@ozeancomex.com.br.';
const tela = document.querySelector('#tela'), $ = s => tela.querySelector(s);
firebase.initializeApp(window.OZ_FIREBASE);
const auth = firebase.auth(), db = firebase.firestore(); auth.languageCode = 'pt-BR'; window.OZ_TESTE?.(auth, db);
const diz = t => { $('#ms').textContent = t; };
const quem = u => { const p = document.createElement('p'), b = document.createElement('button'); p.className = 'quem'; b.className = 'lnk'; b.type = 'button'; b.textContent = 'Usar outra conta'; b.onclick = () => auth.signOut(); p.append(`Você entrou como ${u.email}. `, b); tela.append(p); };

function entrada() {
  tela.innerHTML = `<h1>Crie a sua conta</h1><p>Com ela você usa a extensão da Ozean no Alibaba e recebe 5 tokens para experimentar o agente de compra.</p>
  <form novalidate><button type="button" class="btn larg" id="gg">Continuar com o Google</button><p class="ou">ou</p>
  <div class="campo"><label for="em">E-mail</label><input id="em" type="email" autocomplete="email"></div>
  <div class="campo"><label for="se">Senha</label><input id="se" type="password" autocomplete="new-password" minlength="8"></div>
  <button class="btn larg sec" id="cr">Criar conta</button><button type="button" class="lnk" id="en">Já tenho conta: entrar</button><button type="button" class="lnk" id="es">Esqueci a senha</button><p id="ms" role="status"></p></form>`;
  const em = () => $('#em').value.trim(), ok = () => { if (!/^\S+@\S+\.\S+$/.test(em())) { diz('Confira o e-mail digitado.'); return false; } if ($('#se').value.length < 8) { diz('Use uma senha com pelo menos 8 caracteres.'); return false; } return true; };
  $('#gg').onclick = () => { const g = new firebase.auth.GoogleAuthProvider(); g.setCustomParameters({ prompt: 'select_account' }); auth.signInWithPopup(g).catch(e => diz(erro(e))); };
  $('form').onsubmit = async e => { e.preventDefault(); if (!ok()) return; diz('Criando…'); try { const c = await auth.createUserWithEmailAndPassword(em(), $('#se').value); await c.user.sendEmailVerification(); } catch (x) { if ($('#ms')) diz(erro(x)); } };
  $('#en').onclick = () => { if (!ok()) return; diz('Entrando…'); auth.signInWithEmailAndPassword(em(), $('#se').value).catch(x => diz(erro(x))); };
  $('#es').onclick = async () => { if (!/^\S+@\S+\.\S+$/.test(em())) return diz('Escreva o seu e-mail acima.'); try { await auth.sendPasswordResetEmail(em()); diz('Se este e-mail tiver conta, o link para trocar a senha chega em instantes.'); } catch (x) { diz(erro(x)); } };
}
function confirmar(u) {
  tela.innerHTML = '<h1>Confirme o seu e-mail</h1><p id="cm"></p><form><button class="btn">Já confirmei</button><button type="button" class="lnk" id="re">Enviar de novo</button><p id="ms" role="status"></p></form>';
  $('#cm').textContent = `Enviamos um link para ${u.email}. Abra o link e volte aqui. Se não achar, olhe o spam.`;
  $('form').onsubmit = async e => { e.preventDefault(); try { await u.reload(); if (!auth.currentUser.emailVerified) return diz('Ainda não aparece como confirmado.'); await auth.currentUser.getIdToken(true); abre(auth.currentUser); } catch (x) { diz(erro(x)); } };
  $('#re').onclick = () => u.sendEmailVerification().then(() => diz('Enviado.')).catch(x => diz(erro(x))); quem(u);
}
/* vale para o CNPJ antigo, só com números, e para o novo, com letras */
function cnpjOk(c) {
  if (!/^[0-9A-Z]{12}\d{2}$/.test(c) || /^(.)\1+$/.test(c)) return false;
  const dv = n => { let t = 0, w = n - 7; for (let i = 0; i < n; i++) { t += (c.charCodeAt(i) - 48) * w--; if (w < 2) w = 9; } const r = t % 11; return r < 2 ? 0 : 11 - r; };
  return dv(12) === +c[12] && dv(13) === +c[13];
}
function dados(u) {
  const campo = (n, r, a = '', op) => `<div class="campo" data-n="${n}"><label for="f-${n}">${r}${op ? ' <small>(opcional)</small>' : ''}</label><input id="f-${n}" name="${n}" aria-describedby="e-${n}" ${a}><p class="erro" id="e-${n}"></p></div>`;
  tela.innerHTML = `<h1>Complete o cadastro</h1><p>Falta pouco. Depois disso, a extensão já pode ser conectada.</p><form novalidate>
  ${campo('nome', 'Seu nome completo', 'autocomplete="name" maxlength="120"')}${campo('whatsapp', 'WhatsApp com DDD', 'type="tel" autocomplete="tel-national" maxlength="20"')}
  <fieldset><legend>Você compra como</legend><div class="opcoes"><label><input type="radio" name="tipo" value="pj" checked><span>Empresa</span></label><label><input type="radio" name="tipo" value="pf"><span>Pessoa física</span></label></div></fieldset>
  ${campo('empresa', 'Razão social ou nome fantasia', 'autocomplete="organization" maxlength="160"')}${campo('cnpj', 'CNPJ', 'maxlength="18"')}
  <div class="campo" data-n="uf"><label for="f-uf">Estado</label><select id="f-uf" name="uf" aria-describedby="e-uf"><option value="">Escolha</option>${UFS.map(x => `<option>${x}</option>`).join('')}</select><p class="erro" id="e-uf"></p></div>
  ${campo('interesse', 'O que você quer importar?', 'maxlength="300" placeholder="Ex.: utensílios de cozinha"', 1)}
  <div data-n="aceite"><label class="marcar"><input type="checkbox" name="aceite" aria-describedby="e-aceite"><span>Tenho 18 anos ou mais e aceito os <a href="../termos/" target="_blank" rel="noopener">termos de uso</a>. Li a <a href="../privacidade/" target="_blank" rel="noopener">política de privacidade</a>.</span></label><p class="erro" id="e-aceite"></p></div>
  <label class="marcar"><input type="checkbox" name="aceita"><span>${NOVIDADES} <small>(opcional)</small></span></label>
  <button class="btn larg" id="ok">Concluir cadastro</button><p id="ms" role="status"></p></form>`;
  const f = $('form'), pj = () => f.tipo.value === 'pj'; f.nome.value = u.displayName || '';
  f.addEventListener('change', e => { if (e.target.name === 'tipo') ['empresa', 'cnpj'].forEach(n => $(`[data-n=${n}]`).hidden = !pj()); });
  f.addEventListener('input', e => { const m = $('#e-' + e.target.name); if (m) { m.textContent = ''; e.target.removeAttribute('aria-invalid'); } });
  f.onsubmit = async e => {
    e.preventDefault();
    const v = n => f[n].value.trim(), fone = v('whatsapp').replace(/\D/g, '').replace(/^0+/, ''), cnpj = v('cnpj').toUpperCase().replace(/[^0-9A-Z]/g, '');
    const F = [['nome', v('nome').length < 3 && 'Escreva o seu nome.'], ['whatsapp', !/^\d{10,13}$/.test(fone) && 'Informe o número com DDD.'], ['empresa', pj() && v('empresa').length < 2 && 'Escreva o nome da empresa.'], ['cnpj', pj() && !cnpjOk(cnpj) && 'Confira o CNPJ.'], ['uf', !v('uf') && 'Escolha o estado.'], ['aceite', !f.aceite.checked && 'Marque para continuar.']];
    F.forEach(([n, t]) => { $('#e-' + n).textContent = t || ''; t ? f[n].setAttribute('aria-invalid', 'true') : f[n].removeAttribute('aria-invalid'); });
    const ruim = F.find(x => x[1]); if (ruim) return f[ruim[0]].focus();
    $('#ok').disabled = true; diz('Salvando…');
    try {
      await db.collection('cadastros').doc(u.uid).set({ nome: v('nome'), email: u.email, whatsapp: fone, tipo: f.tipo.value, empresa: pj() ? v('empresa') : '', cnpj: pj() ? cnpj : '', uf: v('uf'), interesse: v('interesse'), aceita: f.aceita.checked, aceiteTexto: f.aceita.checked ? NOVIDADES : '', termos: TERMOS, criado: firebase.firestore.FieldValue.serverTimestamp() });
      pronto(u);
    } catch (x) { $('#ok').disabled = false; diz(erro(x)); }
  };
  quem(u);
}
function pronto(u) {
  tela.innerHTML = '<h1 tabindex="-1">Cadastro concluído</h1><p>Agora conecte a extensão:</p><ol><li>Deixe esta página aberta.</li><li>Abra a extensão da Ozean no seu navegador.</li><li>Clique em Conectar conta.</li></ol><p>Ainda não tem a extensão? Escreva para <a href="mailto:contato@ozeancomex.com.br">contato@ozeancomex.com.br</a>.</p>';
  $('h1').focus(); quem(u);
}
async function abre(u) {
  if (!u) return entrada();
  if (!u.emailVerified) return confirmar(u);
  tela.innerHTML = '<p role="status">Abrindo…</p>';
  try { const d = await db.collection('cadastros').doc(u.uid).get(); d.exists ? pronto(u) : dados(u); }
  catch (x) { tela.innerHTML = '<h1>Não abriu agora</h1><p id="ms"></p>'; diz(erro(x)); quem(u); }
}
auth.onAuthStateChanged(abre);
}
