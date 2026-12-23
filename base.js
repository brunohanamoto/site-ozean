/* grava um registro novo na base da Ozean; as regras do banco só deixam incluir, nunca ler */
window.ozGrava = async (colecao, id, dados) => {
  const c = window.OZ_FIREBASE, raiz = `projects/${c.projectId}/databases/(default)/documents`;
  const valor = v => typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) };
  const r = await fetch(`${window.OZ_BASE || 'https://firestore.googleapis.com'}/v1/${raiz}:commit?key=${c.apiKey}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes: [{
      update: { name: `${raiz}/${colecao}/${id}`, fields: Object.fromEntries(Object.entries(dados).map(([k, v]) => [k, valor(v)])) },
      updateTransforms: [{ fieldPath: 'criado', setToServerValue: 'REQUEST_TIME' }] }] })
  });
  if (!r.ok) throw Object.assign(new Error('recusado'), { status: r.status });
};
window.ozId = () => { const L = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'; let s = ''; while (s.length < 20) for (const b of crypto.getRandomValues(new Uint8Array(32))) if (b < 248 && s.length < 20) s += L[b % 62]; return s; };
