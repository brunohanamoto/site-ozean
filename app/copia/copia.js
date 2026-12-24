// Cópia de segurança da plataforma: lê a base com o login da Ozean e gera um arquivo no computador.
// Nenhum dado passa por outro servidor, e quem não é da Ozean é barrado pelas regras do banco.
{
const $ = s => document.querySelector(s), tela = $("#tela");
const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const num = n => n.toLocaleString("pt-BR"), mb = b => (b / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + " MB";
const quando = d => new Date(d).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });

// Coleção nova no painel: incluir aqui. A cópia também procura no próprio painel nomes que faltem nesta lista.
const NOMES = {
  processos: "Importações", clientes: "Clientes", pendencias: "Minha mesa", comunicados: "Central de comunicações", respostas: "Respostas dos clientes",
  pedidos: "Pedidos dos clientes", simulacoes: "Simulações dos clientes", simvalores: "Exceções de valores nas simulações", comprovantes: "Comprovantes", invenvios: "Invoices enviadas pelos clientes", documentos: "Documentos", aprovacoes: "Aprovações de documentos",
  mercado: "Notícias de importação", viabilidades: "Formulários de viabilidade", contatos: "Contatos", cadastros: "Cadastros da extensão", saidas: "Saídas da lista de e-mails",
  auditorias: "Conferências de fechamento", config: "Configuração e painel interno", painel: "Painel do cliente", acessos: "Acessos dos clientes", solicitacoes: "Cadastros por CPF e CNPJ", bloqueios: "E-mails bloqueados",
  arquivos: "Arquivos dos documentos", anexos: "PDFs dos fechamentos", proformas: "Proformas", comparqs: "Arquivos enviados pelos clientes"
};
// arquivos guardados em partes, com id terminado em _00, _01…, e as coleções dos registros a que cada um pode pertencer
const DONO = { arquivos: ["documentos"], anexos: ["pendencias"], proformas: ["pedidos"], comparqs: ["comprovantes", "invenvios"] }, PARTES = Object.keys(DONO);
const REFEITAS = ["painel", "acessos"]; // o painel interno refaz estas ao abrir; restaurá-las poderia devolver um acesso já retirado. Se a base se perder, o responsável inclui de novo os e-mails da equipe
const nomeCol = c => NOMES[c] || c;

/* valores do banco <-> texto, sem perder datas e outros tipos */
const F = firebase.firestore;
function enc(v) {
  if (v === null || typeof v === "string" || typeof v === "boolean") return v;
  if (typeof v === "number") return Number.isFinite(v) && !Object.is(v, -0) ? v : { $n: Object.is(v, -0) ? "-0" : String(v) };
  if (Array.isArray(v)) return v.map(enc);
  if (v instanceof F.Timestamp) return { $t: [v.seconds, v.nanoseconds] };
  if (v instanceof F.Blob) return { $b: v.toBase64() };
  if (v instanceof F.GeoPoint) return { $g: [v.latitude, v.longitude] };
  if (v instanceof F.DocumentReference) return { $r: v.path };
  if (Object.getPrototypeOf(v) !== Object.prototype) throw { aviso: "A base tem um tipo de dado que esta cópia ainda não conhece." };
  const o = Object.fromEntries(Object.keys(v).sort().map(k => [k, enc(v[k])]));
  return Object.keys(o).some(k => k[0] === "$") ? { $m: o } : o;
}
function dec(v, db) {
  if (v === null || typeof v !== "object") return v;
  if (Array.isArray(v)) return v.map(x => dec(x, db));
  const mapa = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, dec(x, db)]));
  if ("$n" in v) return Number(v.$n);
  if ("$t" in v) return new F.Timestamp(...v.$t);
  if ("$b" in v) return F.Blob.fromBase64String(v.$b);
  if ("$g" in v) return new F.GeoPoint(...v.$g);
  if ("$r" in v) return db.doc(v.$r);
  return mapa(v.$m || v);
}

/* leitura: sempre do servidor, porque a memória do navegador poderia devolver uma base incompleta */
const SERV = { source: "server" };
async function lerBase(db, diz) {
  const app = await db.doc("config/app").get(SERV), html = (app.exists && app.data().html) || "";
  const cols = new Set(Object.keys(NOMES));
  for (const m of html.matchAll(/collection\("(\w+)"\)|\bgrava\("(\w+)"|\bouve\("(\w+)"|\bcol:"(\w+)"|\["(\w+)",d=>/g)) cols.add(m.slice(1).find(Boolean));
  // os arquivos por último: cada registro só é gravado depois das partes dele, então a cópia sai completa
  const ordem = [...cols].sort((a, b) => PARTES.includes(a) - PARTES.includes(b)), base = new Map();
  for (const c of ordem) {
    diz(`Lendo ${nomeCol(c)}…`);
    const q = db.collection(c).orderBy(F.FieldPath.documentId()).limit(PARTES.includes(c) ? 8 : 300);
    for (let ult = null; ;) {
      const s = await (ult ? q.startAfter(ult) : q).get(SERV);
      for (const d of s.docs) if (c + "/" + d.id !== "config/copia") base.set(c + "/" + d.id, JSON.stringify(enc(d.data())));
      if (s.empty) break;
      ult = s.docs[s.docs.length - 1];
    }
  }
  return base;
}

/* arquivo: a primeira linha é o resumo e cada linha seguinte é um registro ["coleção/id", dados] */
const passa = (blob, t) => new Response(blob.stream().pipeThrough(t));
const sha = async b => [...new Uint8Array(await crypto.subtle.digest("SHA-256", b))].map(x => x.toString(16).padStart(2, "0")).join("");
async function empacota(base, projeto) {
  const corpo = new Blob([...base].map(([k, j]) => `[${JSON.stringify(k)},${j}]\n`)), em = new Date().toISOString(), cols = {};
  for (const k of base.keys()) cols[k.split("/")[0]] = (cols[k.split("/")[0]] || 0) + 1;
  const topo = JSON.stringify({ formato: "ozean-copia", v: 1, projeto, em, total: base.size, cols, sha: await sha(await corpo.arrayBuffer()) }) + "\n";
  const blob = await passa(new Blob([topo, corpo]), new CompressionStream("gzip")).blob();
  return { blob, em, total: base.size, nome: `copia-ozean-${new Date(Date.parse(em) - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16).replace("T", "-").replace(":", "h")}.json.gz` };
}
async function desempacota(blob, projeto) {
  let b;
  try { b = new Uint8Array(await passa(blob, new DecompressionStream("gzip")).arrayBuffer()); } catch (e) { throw { aviso: "Este arquivo está incompleto ou não é uma cópia da plataforma." }; }
  const n = b.indexOf(10), ler = (i, f) => new TextDecoder().decode(b.subarray(i, f));
  let t; try { t = JSON.parse(ler(0, n)); } catch (e) { }
  if (t?.formato !== "ozean-copia" || t.v !== 1) throw { aviso: "Este arquivo não é uma cópia da plataforma." };
  if (t.projeto !== projeto) throw { aviso: "Esta cópia é de outra base." };
  if (await sha(b.subarray(n + 1)) !== t.sha) throw { aviso: "O conteúdo desta cópia foi alterado ou está danificado. Use outra." };
  const base = new Map();
  for (let i = n + 1; i < b.length;) { const f = b.indexOf(10, i), [k, d] = JSON.parse(ler(i, f)); base.set(k, JSON.stringify(d)); i = f + 1; }
  if (base.size !== t.total) throw { aviso: "Faltam registros nesta cópia. Use outra." };
  return { ...t, base };
}
function baixa({ blob, nome }) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nome; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 6e4);
}
async function gera(db, base) {
  const p = await empacota(base, db.app.options.projectId), v = await desempacota(p.blob, db.app.options.projectId);
  for (const [k, j] of base) if (v.base.get(k) !== j) throw { aviso: "A conferência do arquivo falhou. Tente de novo." };
  return p;
}

/* comparação: cada registro vai junto com as partes do arquivo dele */
const parte = k => PARTES.includes(k.split("/")[0]) && /_\d\d$/.test(k);
function compara(copia, atual) {
  const grupos = new Map(), U = [];
  for (const k of copia.keys()) if (parte(k)) { const g = k.slice(0, -3); grupos.set(g, [...(grupos.get(g) || []), k]); }
  const difere = k => atual.get(k) !== copia.get(k), regs = [...copia].filter(([k]) => !parte(k) && !REFEITAS.includes(k.split("/")[0])), partesDe = new Map();
  for (const [g, ks] of grupos) {
    const [c, gid] = g.split("/"), usam = regs.filter(([k, j]) => DONO[c].some(d => k === d + "/" + gid) || j.includes(`"${gid}"`)).map(([k]) => k), donos = usam.filter(k => DONO[c].includes(k.split("/")[0]));
    for (const k of donos.length ? donos : usam) partesDe.set(k, [...(partesDe.get(k) || []), ...ks]);
    if (!usam.length) { const P = ks.filter(difere); if (P.length) U.push({ k: "", c, id: gid, P, tipo: "arquivo" }); }
  }
  for (const [k] of regs) {
    const P = (partesDe.get(k) || []).filter(difere), i = k.indexOf("/");
    if (difere(k) || P.length) U.push({ k, c: k.slice(0, i), id: k.slice(i + 1), P, tipo: !atual.has(k) ? "sumiu" : difere(k) ? "mudou" : "arquivo" });
  }
  const novos = [...atual.keys()].filter(k => !copia.has(k) && !parte(k) && !REFEITAS.includes(k.split("/")[0])).length;
  return { U, novos };
}
function rotulo(u, copia) {
  if (u.k === "config/app") return "Painel interno, versão " + (JSON.parse(copia.get(u.k)).versao || "sem nome");
  const d = u.k ? JSON.parse(copia.get(u.k)) : {}, t = v => typeof v === "string" || typeof v === "number" ? String(v) : "";
  return [t(d.cliente), t(d.numero), t(d.titulo) || t(d.produto) || t(d.arq?.nome) || t(d.nome) || t(d.assunto) || t(d.texto)].filter(Boolean).join(" · ").slice(0, 160) || u.id;
}

/* restauração: grava só o que foi marcado, não apaga nada e confere cada registro depois de gravar */
async function restaura(db, copia, atual, U, diz) {
  const agora = async k => { const s = await db.doc(k).get(SERV); return s.exists ? JSON.stringify(enc(s.data())) : undefined; };
  const r = { ok: 0, pulou: [], falhou: [] };
  for (const u of U) {
    diz(`Restaurando ${r.ok + r.pulou.length + r.falhou.length + 1} de ${U.length}…`);
    try {
      if (u.k && await agora(u.k) !== atual.get(u.k)) { r.pulou.push(u); continue; }
      for (const k of u.P) await db.doc(k).set(dec(JSON.parse(copia.get(k)), db));
      if (u.k && u.tipo !== "arquivo") {
        const passou = await db.runTransaction(async t => {
          const s = await t.get(db.doc(u.k));
          const j = s.exists ? JSON.stringify(enc(s.data())) : undefined;
          if (j === copia.get(u.k)) return true; // a tentativa anterior já gravou e só a resposta se perdeu
          if (j !== atual.get(u.k)) return false;
          t.set(db.doc(u.k), dec(JSON.parse(copia.get(u.k)), db)); return true;
        });
        if (!passou) { r.pulou.push(u); continue; }
      }
      let igual = true;
      for (const k of [...u.P, ...(u.k ? [u.k] : [])]) if (await agora(k) !== copia.get(k)) igual = false;
      if (igual) r.ok++; else r.falhou.push(u);
    } catch (e) { r.falhou.push(u); if (e.code === "resource-exhausted" || e.code === "unavailable") throw e; }
  }
  return r;
}

const erro = e => e?.aviso || (e?.code === "unavailable" ? "Sem conexão com a base. Confira a internet e tente de novo." : e?.code === "resource-exhausted" ? "A base atingiu o limite grátis de hoje. Tente de novo amanhã." : `Não deu certo agora (${e?.code || e?.message || "erro"}). Tente de novo.`);

function pagina(db) {
  tela.innerHTML = `<h1>Cópia de segurança</h1><p>Guarde fora do site tudo o que está na plataforma e traga de volta o que se perder.</p>
  <section><h2>Baixar uma cópia</h2><p id="ult" class="note"></p><p>O arquivo leva as importações, os clientes, as comunicações, os documentos e o próprio painel. As senhas dos clientes não entram.</p>
  <button class="pri" id="faz">Baixar cópia agora</button><p id="m1" role="status"></p>
  <p class="note" style="margin-top:12px">O arquivo tem dados de clientes. Guarde em uma pasta privada, como o seu Google Drive, e não envie a ninguém.</p></section>
  <section><h2>Restaurar de uma cópia</h2><p>Escolha o arquivo para ver o que mudou desde aquela data. Nada é alterado nesta etapa.</p>
  <label for="fc">Arquivo da cópia</label><input type="file" id="fc" accept=".gz,application/gzip"><p id="m2" role="status"></p><div id="dif"></div></section>`;
  const ult = () => db.doc("config/copia").get(SERV).then(s => { $("#ult").textContent = s.exists ? `Última cópia: ${quando(s.data().em)}, com ${num(s.data().total)} registros.` : "Nenhuma cópia feita ainda."; }).catch(() => { });
  ult();
  let ocupado = false;
  const trava = v => { ocupado = v; tela.querySelectorAll("button,input").forEach(x => x.disabled = v); if (!v && $("#vai")) $("#vai").disabled = !tela.querySelector("[data-u]:checked"); };
  addEventListener("beforeunload", e => { if (ocupado) e.preventDefault(); });
  $("#faz").onclick = async () => {
    const diz = t => $("#m1").textContent = t; trava(true);
    try {
      const base = await lerBase(db, diz);
      if (![...base.keys()].some(k => k.startsWith("processos/"))) throw { aviso: "A base respondeu sem nenhuma importação. A cópia não foi feita, para não gerar um arquivo vazio." };
      diz("Conferindo o arquivo…");
      const p = await gera(db, base); baixa(p);
      diz(`Cópia pronta e conferida: ${num(p.total)} registros, ${mb(p.blob.size)}. O arquivo é ${p.nome}, na pasta de downloads.`);
      await db.doc("config/copia").set({ em: p.em, total: p.total, tam: p.blob.size }).then(ult, () => { });
    } catch (e) { diz(erro(e)); } finally { trava(false); }
  };
  $("#fc").onchange = async ev => {
    const f = ev.target.files[0], diz = t => $("#m2").textContent = t, dif = $("#dif"); dif.innerHTML = ""; if (!f) return; trava(true);
    try {
      diz("Conferindo a cópia…"); const c = await desempacota(f, db.app.options.projectId), atual = await lerBase(db, diz);
      diz(`Cópia de ${quando(c.em)}, com ${num(c.total)} registros, completa.`); mostra(c, atual, compara(c.base, atual));
    } catch (e) { diz(erro(e)); } finally { trava(false); ev.target.value = ""; }
  };
  function mostra(c, atual, { U, novos }) {
    const dif = $("#dif"), extra = novos ? `<p class="note">${novos === 1 ? "Há 1 registro criado" : `Há ${num(novos)} registros criados`} depois da cópia. Eles ficam como estão.</p>` : "";
    if (!U.length) { dif.innerHTML = `<p><b>Nada a restaurar.</b> Tudo o que está na cópia continua igual na plataforma.</p>${extra}`; return; }
    const lista = (T, titulo, nota) => {
      const L = U.map((u, i) => [u, i]).filter(([u]) => T.includes(u.tipo)); if (!L.length) return "";
      const cols = [...new Set(L.map(([u]) => u.c))];
      return `<div data-g><h2 style="margin-top:24px">${titulo} (${num(L.length)})</h2><p class="note">${nota}</p>${cols.map(k => { const I = L.filter(([u]) => u.c === k); return `<details><summary>${esc(nomeCol(k))} (${num(I.length)})</summary>${I.map(([u, i]) => `<label class="it"><input type="checkbox" data-u="${i}"><span>${esc(rotulo(u, c.base))}<small>${u.tipo === "arquivo" ? "Falta o arquivo" : u.P.length ? "Com o arquivo" : ""}</small></span></label>`).join("")}</details>`; }).join("")}<button data-todos>Marcar todos</button></div>`;
    };
    dif.innerHTML = lista(["sumiu", "arquivo"], "Estava na cópia e não está mais", "Pode incluir itens que você apagou de propósito. Marque só o que quer de volta.") +
      lista(["mudou"], "Mudou depois da cópia", "Se você marcar, a versão da cópia substitui a atual. Antes disso, uma cópia do estado de agora é baixada.") + extra +
      `<div class="row"><button class="pri" id="vai" disabled>Restaurar</button></div><p id="m3" role="status"></p>`;
    const marcados = () => [...dif.querySelectorAll("[data-u]:checked")].map(x => U[+x.dataset.u]);
    let certeza = false;
    const conta = () => { const M = marcados(), n = M.length, s = M.filter(u => u.tipo === "mudou").length; certeza = false; $("#vai").disabled = !n; $("#vai").textContent = n ? `Restaurar ${num(n)} ${n === 1 ? "item" : "itens"}` : "Restaurar"; $("#m3").textContent = s ? `${num(s)} ${s === 1 ? "item atual será substituído" : "itens atuais serão substituídos"} pela versão de ${quando(c.em)}.` : ""; };
    dif.onchange = conta;
    dif.onclick = e => { const b = e.target.closest("[data-todos]"); if (!b) return; const X = [...b.closest("[data-g]").querySelectorAll("[data-u]")], v = !X.every(x => x.checked); X.forEach(x => x.checked = v); b.textContent = v ? "Desmarcar todos" : "Marcar todos"; conta(); };
    $("#vai").onclick = async () => {
      const M = marcados(), diz = t => $("#m3").textContent = t;
      if (!certeza) { certeza = true; $("#vai").textContent = `Confirmar: restaurar ${num(M.length)} ${M.length === 1 ? "item" : "itens"}`; return; }
      trava(true);
      try {
        if (M.some(u => u.tipo === "mudou")) { diz("Guardando o estado de agora…"); baixa(await gera(db, atual)); }
        const r = await restaura(db, c.base, atual, M, diz);
        dif.innerHTML = `<p><b>${num(r.ok)} de ${num(M.length)} ${M.length === 1 ? "item restaurado e conferido" : "itens restaurados e conferidos"}.</b></p>` +
          [[r.pulou, "Mudaram enquanto você escolhia e ficaram como estão. Escolha o arquivo de novo para comparar:"], [r.falhou, "Não foi possível restaurar. Escolha o arquivo de novo para tentar outra vez:"]].map(([L, t]) => L.length ? `<p class="warn">${t}</p><ul>${L.map(u => `<li>${esc(nomeCol(u.c))}: ${esc(rotulo(u, c.base))}</li>`).join("")}</ul>` : "").join("") +
          `<p>Abra o <a href="/app/">painel</a> para ver o resultado. Os acessos dos clientes são refeitos quando ele abre.</p>`;
      } catch (e) { diz(erro(e) + " O que já foi restaurado está salvo. Escolha o arquivo de novo para continuar."); } finally { trava(false); certeza = false; }
    };
  }
}

firebase.initializeApp(window.OZ_FIREBASE);
const auth = firebase.auth(), db = firebase.firestore(); auth.languageCode = "pt-BR"; window.OZ_TESTE?.(auth, db);
function porta(t, sair) {
  tela.innerHTML = `<h1>Cópia de segurança</h1><p></p><button class="pri" id="gg">${sair ? "Entrar com outra conta" : "Entrar com Google"}</button><p id="ms" role="status"></p>`; tela.querySelector("p").textContent = t;
  $("#gg").onclick = () => { const g = new firebase.auth.GoogleAuthProvider(); g.setCustomParameters({ prompt: "select_account" }); auth.signInWithPopup(g).catch(e => { if (!/popup-closed|cancelled/.test(e.code)) $("#ms").textContent = e.code === "auth/popup-blocked" ? "O navegador bloqueou a janela do Google. Libere e tente de novo." : erro(e); }); };
}
auth.onAuthStateChanged(async u => {
  if (!u) return porta("Entre com a conta da Ozean.");
  try { await db.doc("config/app").get(SERV); } catch (e) { if (auth.currentUser !== u) return; if (e.code === "permission-denied") return porta("Esta página é só da Ozean. Para acompanhar a sua importação, volte ao painel.", true); tela.innerHTML = `<p></p>`; tela.firstChild.textContent = erro(e); return; }
  if (auth.currentUser === u) pagina(db);
});
}
