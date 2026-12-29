/* Contêiner 3D que acompanha a rolagem da página inicial.
   window.ozCena(canvas, {aoDesenhar}) devolve {ir(p), tamanho(), pausa(bool)}, com p de 0 a 5:
   0 abertura · 1 conta · 2 cenário · 3 mar · 4 estoque (cada número é um capítulo parado). */
window.ozCena = function (canvas, aoDesenhar, quieto) {
  const T = THREE, C = 12.192, L = 2.438, A = 2.896, A20 = 2.591; /* medidas externas em metros: 40' HC e NOR com 2,896 de altura, 20' com 2,591 */
  const COR = { azul: 0x0d6aa8, ciano: 0x29b6d6, noite: 0x0a3550, claro: 0xbfe6f0, chao: 0xf5f5f7, mar: 0x052a42 };
  const cor = h => new T.Color(h), lim = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const suave = t => { t = lim(t); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  const celular = matchMedia('(max-width:700px)').matches;

  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, celular ? 2 : 1.75));
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  const cena = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .5, 900);
  cena.background = cor(COR.chao); cena.fog = new T.Fog(COR.chao, 60, 260);

  /* estúdio: painéis de luz para o metal ter o que refletir */
  {
    const e = new T.Scene(); e.background = cor(0x9aa7b0);
    const painel = (w, h, x, y, z, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
    painel(30, 14, 0, 18, 4, 5); painel(8, 18, -20, 4, 8, 3); painel(16, 8, 14, 5, 18, 2.2); painel(40, 6, 0, 3, -20, 2);
    const g = new T.PMREMGenerator(r); cena.environment = g.fromScene(e, .04).texture; g.dispose();
  }
  const hemi = new T.HemisphereLight(0xffffff, 0xc9d3da, .9), sol = new T.DirectionalLight(0xffffff, 1.8);
  sol.position.set(-9, 20, 13); sol.castShadow = true; sol.shadow.mapSize.setScalar(celular ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -26, right: 26, top: 22, bottom: -22, near: 1, far: 70 }); sol.shadow.radius = 7; sol.shadow.bias = -.0006; sol.shadow.normalBias = .03;
  cena.add(hemi, sol);
  const matSombra = new T.ShadowMaterial({ opacity: .17 }), chao = new T.Mesh(new T.PlaneGeometry(400, 400), matSombra);
  chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);

  const metal = (c, o = {}) => new T.MeshStandardMaterial({ color: c, metalness: .25, roughness: .42, envMapIntensity: .75, ...o });
  const caixa = (w, h, d, m, x, y, z, pai) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; pai.add(o); return o; };

  /* chapa ondulada de verdade: perfil em trapézio ao longo do comprimento */
  function chapa(comp, alt, passo = .278, prof = .05) {
    const n = Math.max(1, Math.round(comp / passo)), s = comp / n, xs = [];
    for (let i = 0; i < n; i++) { const x = -comp / 2 + i * s; xs.push([x, 0], [x + s * .26, 0], [x + s * .5, -prof], [x + s * .76, -prof]); }
    xs.push([comp / 2, 0]);
    const v = [];
    for (let i = 0; i < xs.length - 1; i++) { const [a, p] = xs[i], [b, q] = xs[i + 1]; v.push(a, 0, p, b, 0, q, b, alt, q, a, 0, p, b, alt, q, a, alt, p); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); g.computeVertexNormals(); return g;
  }
  const marca = new T.TextureLoader().load('logo-branco.webp', () => pede()); marca.colorSpace = T.SRGBColorSpace; marca.anisotropy = 8;
  const preto = metal(0x20262b, { roughness: .6 }), piso = new T.MeshStandardMaterial({ color: 0x8a6a48, roughness: .9 }), aco = metal(0xaeb8bf, { metalness: .7, roughness: .3 });

  /* logo: largura em metros e um pedaço por fatia; poeLogo leva o centro para cx, medido a partir do meio do contêiner */
  const LOGO = 5.4, logos = []; let logoEm = null;
  function poeLogo(cx) {
    if (logoEm !== null && Math.abs(cx - logoEm) < .002) return; logoEm = cx;
    for (const { d, x0, comp } of logos) {
      const a = Math.max(x0, cx - LOGO / 2), b = Math.min(x0 + comp, cx + LOGO / 2); d.visible = b > a; if (!d.visible) continue;
      const P = d.geometry.attributes.position, U = d.geometry.attributes.uv, m = x0 + comp / 2, u = x => (x - cx) / LOGO + .5;
      for (const k of [0, 2]) { P.setX(k, a - m); U.setX(k, u(a)); P.setX(k + 1, b - m); U.setX(k + 1, u(b)); } P.needsUpdate = U.needsUpdate = true; d.geometry.computeBoundingSphere();
    }
  }
  /* fatia de contêiner: laterais, teto, piso, vigas e as duas tampas internas */
  function fatia(comp, m, x0, total, logo, A) {
    const g = new T.Group(), m2 = m.clone(); m2.side = 2;
    for (const s of [1, -1]) {
      const c = new T.Mesh(chapa(comp, A - .3), m2); c.position.set(0, .16, s * (L / 2 - .02)); if (s < 0) c.rotation.y = Math.PI; c.castShadow = c.receiveShadow = true; g.add(c);
      caixa(comp, .16, .1, m, 0, .08, s * (L / 2 - .05), g); caixa(comp, .12, .1, m, 0, A - .08, s * (L / 2 - .05), g);
      if (logo && s > 0) {
        const d = new T.Mesh(new T.PlaneGeometry(1, LOGO * 250 / 1024), new T.MeshStandardMaterial({ map: marca, transparent: true, roughness: .5, polygonOffset: true, polygonOffsetFactor: -2 }));
        d.position.set(0, A / 2, L / 2 - .008); g.add(d); logos.push({ d, x0, comp });
      }
    }
    const t = new T.Mesh(chapa(comp, L - .12, .32, .03), m2); t.rotation.x = -Math.PI / 2; t.position.set(0, A - .04, L / 2 - .06); t.castShadow = true; g.add(t);
    caixa(comp, .06, L - .1, piso, 0, .16, 0, g);
    g.tampas = [-1, 1].map(s => { const k = caixa(.04, A - .1, L - .06, m, s * (comp / 2 - .02), A / 2, 0, g); k.visible = false; return k; });
    return g;
  }
  const canto = (g, x, A) => { for (const z of [-1, 1]) { caixa(.16, A, .16, g.m, x, A / 2, z * (L / 2 - .08), g); for (const y of [.07, A - .05]) caixa(.2, .14, .18, preto, x, y, z * (L / 2 - .08), g); } };

  function conteiner(total, partes, c, logo, A) {
    const g = new T.Group(); g.m = metal(c); g.fatias = []; let x = -total / 2;
    partes.forEach((p, i) => {
      const w = total * p, m = metal(c), f = fatia(w, m, x, total, logo, A); f.m = m; f.x0 = x + w / 2; f.position.x = f.x0; f.w = w;
      const k = new T.Group(); k.m = m; if (!i) { canto(k, -w / 2 + .08, A); caixa(.05, A - .2, L - .2, m, -w / 2 + .05, A / 2, 0, k); } if (i === partes.length - 1) canto(k, w / 2 - .08, A); f.add(k);
      g.add(f); g.fatias.push(f); x += w;
    });
    /* portas com barras de travamento, na última fatia */
    const u = g.fatias[g.fatias.length - 1]; g.portas = [-1, 1].map(s => {
      const d = new T.Group(); d.position.set(u.w / 2 - .02, 0, s * (L / 2 - .1)); const l = L / 2 - .12;
      caixa(.06, A - .3, l, u.m, 0, A / 2, -s * l / 2, d);
      for (const q of [.28, .75]) { caixa(.05, A - .25, .05, aco, .07, A / 2, -s * l * q, d); caixa(.05, .05, .34, aco, .11, 1.05, -s * (l * q + .1), d); }
      for (const y of [.55, 1.25, 1.95]) caixa(.03, .05, l - .1, u.m, .045, y, -s * l / 2, d);
      u.add(d); return d;
    });
    return g;
  }
  /* caso real em LCL: mercadoria 41%, frete internacional 4%, impostos 32%, despesas no Brasil 23% */
  const PARTES = [.41, .04, .32, .23], CORES = [COR.azul, COR.claro, COR.ciano, COR.noite].map(cor);
  const p40 = conteiner(C, PARTES, COR.azul, true, A); cena.add(p40);
  const p20 = conteiner(6.058, [1], COR.ciano, false, A20); cena.add(p20);
  /* NOR: contêiner refrigerado que viaja desligado; a máquina fica virada para a câmera */
  const nor = new T.Group(); cena.add(nor); {
    const c = conteiner(C, [1], 0xc6d1d8, false, A); c.rotation.y = Math.PI; nor.add(c);
    const x = C / 2, cinza = metal(0xc3ccd2), escuro = metal(0x2b363d, { roughness: .7 });
    caixa(.1, A - .34, L - .36, cinza, x + .02, A / 2, 0, nor); caixa(.06, .95, L - .7, escuro, x + .08, A - .85, 0, nor);
    for (const z of [-.45, .45]) { const o = new T.Mesh(new T.CylinderGeometry(.36, .36, .05, 28), cinza); o.rotation.z = Math.PI / 2; o.position.set(x + .13, A - .85, z); nor.add(o); }
    for (let k = 0; k < 5; k++) caixa(.05, .04, L - .8, escuro, x + .08, .45 + k * .13, 0, nor);
    caixa(.06, .42, .5, escuro, x + .08, 1.4, -.55, nor); caixa(.06, .42, .8, metal(COR.ciano), x + .08, 1.4, .4, nor);
  }

  /* caixas de papelão: palete do LCL e carga que sai no final */
  const papelao = [0xc99a66, 0xbf8f5b, 0xd2a673].map(c => new T.MeshStandardMaterial({ color: c, roughness: .85 })), fita = new T.MeshStandardMaterial({ color: 0xe9dcc6, roughness: .6 });
  const pacote = (w, h, d, x, y, z, pai, i) => { const o = caixa(w - .02, h - .02, d - .02, papelao[i % 3], x, y, z, pai); const f = new T.Mesh(new T.BoxGeometry(w - .015, h - .015, .07), fita); o.add(f); return o; };
  const palete = (nx, ny, nz, s) => { const g = new T.Group(); caixa(nx * s, .1, nz * s, piso, 0, .1, 0, g); let i = 0; for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) pacote(s, s * .8, s, (x - (nx - 1) / 2) * s, .16 + s * .8 * (y + .5), (z - (nz - 1) / 2) * s, g, i++ * 7 + y); return g; };
  const lcl = new T.Group(); /* dois paletes que somam 10 m³ */ [-1, 1].forEach(x => { const g = palete(3, 3, 3, .614); g.position.x = x * .98; lcl.add(g); }); cena.add(lcl);
  const carga = [0, 1, 2, 3].map(() => { const g = palete(3, 4, 3, .56); cena.add(g); return g; });

  /* navio e mar */
  const navio = new T.Group(); cena.add(navio); {
    const f = new T.Shape(); f.moveTo(-78, -8); f.lineTo(-78, 8); f.lineTo(58, 8); f.quadraticCurveTo(74, 6, 84, 0); f.quadraticCurveTo(74, -6, 58, -8); f.closePath();
    const casco = (h, m, y) => { const o = new T.Mesh(new T.ExtrudeGeometry(f, { depth: h, bevelEnabled: false, curveSegments: 16 }), m); o.rotation.x = -Math.PI / 2; o.position.y = y; o.castShadow = o.receiveShadow = true; navio.add(o); };
    casco(3, metal(0x9c3a2c, { roughness: .7 }), -11.6); casco(7.6, metal(0x0b3f63, { roughness: .5 }), -8.6); casco(.3, metal(0xe8eef1), -1);
    const branco = metal(0xf2f5f6, { metalness: .05 }), vidro = metal(0x12303f, { roughness: .15 });
    caixa(8, 19, 14, branco, -56, 9, 0, navio); caixa(9, 2.2, 18, branco, -56, 19, 0, navio); caixa(9.1, 1, 17, vidro, -56, 19.2, 0, navio); for (let y = 2; y < 17; y += 3) caixa(8.1, .7, 12, vidro, -56, y, 0, navio);
    caixa(5, 12, 5, metal(COR.azul), -68, 6, 0, navio); caixa(5.1, 2, 5.1, metal(COR.ciano), -68, 9, 0, navio); caixa(.5, 13, .5, branco, 66, 5.5, 0, navio);
    /* pilhas: o contêiner da Ozean fica sozinho no topo, na quarta camada */
    const pos = [], pal = [0x0d6aa8, 0x29b6d6, 0xe9eef1, 0x0a4a75, 0x7cc7d8, 0xd9dfe3, 0x1b84c4].map(cor); let k = 7; const ac = () => (k = (k * 16807) % 2147483647) / 2147483647;
    for (let b = -3; b <= 4; b++) for (let z = -3; z <= 3; z++) { const alt = b === 0 ? 3 : 3 - (ac() > .7); for (let y = 0; y < alt; y++) pos.push([b * (C + .9), -.7 + (y + .5) * (A + .03), z * (L + .06)]); }
    const g = new T.BoxGeometry(C, A, L), li = new T.BoxGeometry(.05, A - .4, L + .02), im = new T.InstancedMesh(g, metal(0xffffff, { roughness: .5 }), pos.length), nerv = new T.InstancedMesh(li, metal(0x000000, { transparent: true, opacity: .13 }), pos.length * 20), M = new T.Matrix4();
    pos.forEach((p, i) => { im.setMatrixAt(i, M.makeTranslation(...p)); im.setColorAt(i, pal[Math.floor(ac() * pal.length)]); for (let j = 0; j < 20; j++) nerv.setMatrixAt(i * 20 + j, M.makeTranslation(p[0] - C / 2 + .5 + j * .59, p[1], p[2])); });
    im.castShadow = im.receiveShadow = true; navio.add(im, nerv);
  }
  const mar = new T.Mesh(new T.PlaneGeometry(700, 500, celular ? 90 : 150, celular ? 64 : 110), new T.MeshStandardMaterial({ color: 0x0b5a86, roughness: .28, metalness: .1, envMapIntensity: .7, flatShading: true }));
  mar.rotation.x = -Math.PI / 2; cena.add(mar); const mp = mar.geometry.attributes.position;
  const onda = t => { for (let i = 0; i < mp.count; i++) { const x = mp.getX(i), y = mp.getY(i); mp.setZ(i, Math.sin(x * .11 + t) * .55 + Math.sin(y * .17 - t * .8 + x * .05) * .5 + Math.sin((x + y) * .31 + t * 1.7) * .22); } mp.needsUpdate = true; };
  onda(0);

  /* câmera em cada capítulo: [azimute, elevação, distância, alvo x, y, z, deslocamento vertical na tela] */
  const V = [[.62, .2, 28.5, 0, 1.2, 0, -.255], [.0, .2, 33, 0, 1.2, 0, -.17], [.26, .27, 58, .9, 1.3, 0, -.15], [.72, .2, 150, 6, 2, 0, -.13], [1.12, .24, 32, 3.2, 1.1, 0, -.165]];
  const VC = [[.84, .26, 28.5, 0, 1.2, 0, -.2], [.92, .62, 35, 0, 1.2, 0, -.13], [.36, .76, 49, .8, 1.3, -.4, -.13], [1.02, .27, 88, 6, 2, 0, -.1], [1.2, .34, 26, 5.4, 1.1, 0, -.17]];
  let p = 0, alvo = 0, W = 1, H = 1, pausado = false, quadro = 0, tempo = 0, ult = 0; const v3 = new T.Vector3(), fundo = [cor(COR.chao), cor(0x0a4a75)];

  function monta() {
    const em = c => suave(1 - Math.abs(p - c) * 1.55), i = Math.min(3, Math.floor(p)), t = suave(p - i), base = W / H < .8 ? VC : V, q = base[i].map((a, k) => mix(a, base[i + 1][k], t));
    /* 1: abre em fatias */
    const s = em(1); let total = 0; const vao = 1.15 * s; p40.fatias.forEach((f, k) => { f.position.x = f.x0 + (k - 1.5) * vao; f.m.color.copy(CORES[0]).lerp(CORES[k], s); f.tampas.forEach(o => o.visible = s > .02); f.children.forEach(o => { if (o.material && o.material.side === 2) o.material.color.copy(f.m.color); }); });
    /* 2: quatro opções lado a lado, em profundidade no computador */
    const e = em(2), v = W / H < .8; p20.visible = lcl.visible = nor.visible = e > .01;
    p40.position.set(v ? -2.4 * e : 13.1 * e, 0, v ? -10.2 * e : 0); nor.position.set(v ? 0 : mix(-18, -.5, e), 0, v ? mix(14, 0, e) : 0); p20.position.set(v ? 5 : mix(-28, -11.1, e), 0, v ? mix(24, 9.4, e) : 0); lcl.position.set(v ? -2.2 : mix(-36, -17.6, e), 0, v ? mix(24, 9.4, e) : 0); [p20, nor, lcl].forEach(o => o.scale.setScalar(Math.max(.001, e)));
    /* 3: o navio sobe por baixo do contêiner */
    const n = lim(1 - Math.abs(p - 3) * 1.35), ns = suave(n); navio.visible = mar.visible = n > 0; navio.position.y = mix(-60, -8.08, ns); mar.position.y = mix(-66, -16.72, ns); chao.visible = ns < .5; matSombra.opacity = .17 * lim(1 - ns * 2.2);
    cena.background.copy(fundo[0]).lerp(fundo[1], ns); cena.fog.color.copy(cena.background); cena.fog.near = mix(60, 120, ns); cena.fog.far = mix(260, 420, ns);
    const bal = Math.sin(tempo * .7) * .006 * ns; navio.rotation.z = bal; p40.rotation.z = bal;
    const S = sol.shadow.camera, k = mix(26, 90, ns); if (Math.abs(S.right - k) > .5) { S.left = -k; S.right = k; S.top = k * .8; S.bottom = -k * .8; S.far = 70 + 160 * ns; S.updateProjectionMatrix(); } sol.position.set(-9, 20, 13).multiplyScalar(1 + 3 * ns);
    /* 4: portas e carga */
    const a = suave((p - 3.45) / .4), sai = suave((p - 3.62) / .38); p40.portas.forEach((d, k) => d.rotation.y = (k ? -1 : 1) * a * 1.95);
    carga.forEach((g, k) => { g.visible = a > .01; const fim = [[9.6, 1.5], [9.9, -1], [12.2, .5], [4.9, 0]][k], ini = 4.9 - k * 1.8; g.position.set(k === 3 ? 4.9 : mix(ini, fim[0], sai), k === 3 ? .1 : mix(.1, -.05, sai), k === 3 ? 0 : fim[1] * suave((sai - .45) / .55)); });
    /* câmera */
    /* celular com tela baixa: o título ocupa mais da altura, então a cena recua e desce um pouco */
    const larg = W / H, livre = v ? W < 760 ? Math.min(1.45, Math.max(1, .6 * H / Math.max(1, H - (H > 560 ? 320 : 275)))) : 1 : /* computador: em janela baixa recua para não encostar nos botões; em janela alta a abertura cresce e sobe */ H < 740 ? Math.min(1.35, 1 + (740 - H) / 600) : 1 - Math.min(.16, (H - 740) / 1100) * lim(1 - p), d = q[2] * (v ? Math.max(1, .5 / larg) * 1.75 * livre : Math.max(1, 1.6 / larg) * livre), giro = p < 1 ? Math.sin(tempo * .25) * .03 : 0;
    cam.position.set(q[3] + Math.sin(q[0] + giro) * Math.cos(q[1]) * d, q[4] + Math.sin(q[1]) * d, q[5] + Math.cos(q[0] + giro) * Math.cos(q[1]) * d); cam.lookAt(q[3], q[4], q[5]);
    const dy = (q[6] - (livre - 1) * .16) * H; cam.setViewOffset(W, H, 0, dy, W, H); cam.updateMatrixWorld();
    /* abertura: o contêiner inteiro, com a lateral da porta, fica no meio da tela */
    if (p < 1) { const X = [-C / 2, C / 2].flatMap(x => [0, A].flatMap(y => [-L / 2, L / 2].map(z => ponto(x, y, z)[0]))); cam.setViewOffset(W, H, ((Math.min(...X) + Math.max(...X)) / 2 - W / 2) * (1 - p), dy, W, H); }
    /* a perspectiva aumenta o lado mais próximo: acha o ponto em que o logo fica no meio da lateral como ela aparece na tela */
    const tela = x => ponto(p40.position.x + x, A / 2, p40.position.z + L / 2)[0], meio = (tela(-C / 2) + tela(C / 2)) / 2; let x1 = -2, x2 = 2;
    for (let k = 0; k < 14; k++) { const x = (x1 + x2) / 2; if ((tela(x - LOGO / 2) + tela(x + LOGO / 2)) / 2 < meio) x1 = x; else x2 = x; } poeLogo((x1 + x2) / 2);
  }
  const ponto = (x, y, z) => { v3.set(x, y, z).project(cam); return [(v3.x + 1) / 2 * W, (1 - v3.y) / 2 * H]; };
  function desenha(agora) {
    quadro = 0; const dt = Math.min(.05, (agora - ult) / 1000 || 0); ult = agora; const d = alvo - p; p = Math.abs(d) < .0005 ? alvo : p + d * Math.min(1, dt * 9 || .15);
    const vivo = !quieto && p > 2.3 && p < 3.7; if (vivo) { tempo += dt; onda(tempo * 1.1); }
    monta(); r.render(cena, cam);
    const at = p40.position; aoDesenhar({ p, fatias: p40.fatias.map((f, k) => W / H < .8 ? k === 3 ? ponto(f.position.x + .6, -2.9, 2.4) : ponto(f.position.x + .3, A + .7, -L / 2 - 1) : ponto(f.position.x, A + .35, 0)), tamanhos: [ponto(lcl.position.x, 2.1, lcl.position.z - (W / H < .8 ? .9 : 0)), ponto(p20.position.x, A20 + .4, p20.position.z - (W / H < .8 ? 1.2 : 0)), ponto(nor.position.x, A + .4, nor.position.z - (W / H < .8 ? 1.2 : 0)), ponto(at.x, A + .4, at.z - (W / H < .8 ? 1.2 : 0))] });
    if (p !== alvo || vivo) pede();
  }
  function pede() { if (!quadro && !pausado) quadro = requestAnimationFrame(desenha); }
  const api = {
    ir(x, ja) { alvo = lim(x, 0, 4); if (ja) p = alvo; pede(); },
    tamanho() { W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; r.setSize(W, H, false); cam.aspect = W / H; pede(); },
    pausa(x) { pausado = x; if (!x) { ult = performance.now(); pede(); } }
  };
  api.tamanho(); return api;
};
