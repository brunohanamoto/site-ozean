/* Base da demonstração: dados fictícios, guardados só na memória desta aba. Nada sai do navegador.
   Imita as partes do Firebase que o painel usa, para a tela ser a mesma do cliente. */
(()=>{
const EMAIL="demonstracao@ozeancomex.com.br",SENHA="demonstracao",CLIENTE="demonstracao",CONTATO="Marina";
const EA={n:"Casa Modelo",r:"Casa Modelo Importadora Ltda",c:"11.111.111/0001-11"},EB={n:"Modelo Online",r:"Modelo Comércio Online Ltda",c:"22.222.222/0001-22"};
/* as datas andam com o calendário: a demonstração nunca fica velha */
const d=n=>new Date(Date.now()+n*864e5).toLocaleDateString("sv",{timeZone:"America/Sao_Paulo"}),br=s=>s.split("-").reverse().join("/"),iso=n=>new Date(Date.now()+n*864e5).toISOString();
const brl=v=>v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"}),usd=v=>"US$ "+v.toLocaleString("pt-BR",{minimumFractionDigits:2}),un=v=>v.toLocaleString("pt-BR");

/* arquivos */
const ARQ={};
function pdf(titulo,linhas,tabela,rodape=[]){
 const L=[],t=(x,y,s,f="F1",z=10,c="0.04 0.12 0.18")=>L.push(`BT /${f} ${z} Tf ${c} rg ${x} ${y} Td (${s.replace(/[\\()]/g,"\\$&")}) Tj ET`);
 L.push("q 0.93 0.95 0.96 rg BT /F2 58 Tf 0.707 0.707 -0.707 0.707 120 190 Tm (DEMONSTRA\u00c7\u00c3O) Tj ET Q","0.04 0.21 0.31 rg 0 782 595 60 re f");
 t(40,806,titulo,"F2",20,"1 1 1");t(395,808,"Documento fict\u00edcio","F1",11,"1 1 1");
 let y=750;for(const [a,b] of linhas){t(40,y,a,"F2");t(190,y,b);y-=18}
 if(tabela){y-=14;const X=tabela.x;L.push(`0.9 0.93 0.95 rg 34 ${y-6} 527 20 re f`);tabela.cab.forEach((c,i)=>t(X[i],y,c,"F2"));y-=22;for(const r of tabela.linhas){r.forEach((c,i)=>t(X[i],y,c));L.push(`0.85 0.88 0.9 RG 34 ${y-7} m 561 ${y-7} l S`);y-=22}}
 y-=8;for(const r of rodape){t(40,y,r,"F2",11);y-=18}
 t(40,40,"Empresas, valores e n\u00fameros inventados para apresentar a Plataforma Ozean. Sem valor fiscal ou comercial.","F1",9,"0.35 0.42 0.47");
 const c=L.join("\n"),O=["<</Type/Catalog/Pages 2 0 R>>","<</Type/Pages/Kids[3 0 R]/Count 1>>","<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Contents 4 0 R/Resources<</Font<</F1 5 0 R/F2 6 0 R>>>>>>",`<</Length ${c.length}>>\nstream\n${c}\nendstream`,...["Helvetica","Helvetica-Bold"].map(f=>`<</Type/Font/Subtype/Type1/BaseFont/${f}/Encoding/WinAnsiEncoding>>`)];
 let s="%PDF-1.4\n";const P=O.map((o,i)=>{const p=s.length;s+=`${i+1} 0 obj\n${o}\nendobj\n`;return p}),x=s.length;
 return s+`xref\n0 ${O.length+1}\n0000000000 65535 f \n${P.map(p=>String(p).padStart(10,"0")+" 00000 n \n").join("")}trailer\n<</Size ${O.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`}
const falta=[];
function arq(col,id,nome,texto){const a={id,nome,mime:"application/pdf",tam:texto.length,sha:"",partes:1};ARQ[col+"/"+id+"_00"]={b64:btoa(texto)};
 falta.push(crypto.subtle.digest("SHA-256",Uint8Array.from(texto,c=>c.charCodeAt(0))).then(h=>{a.sha=[...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,"0")).join("")}));return a}
const soma=I=>I.reduce((s,i)=>s+i[1]*i[2],0),qtd=I=>I.reduce((s,i)=>s+i[1],0),forn="Fornecedor Exemplo Co., Ltd., China";
const inv=(id,n,dia,E,I,rota)=>arq("arquivos",id,`Invoice ${n}.pdf`,pdf("COMMERCIAL INVOICE",[["Invoice",n],["Data",br(d(dia))],["Exportador",forn],["Importador",`${E.r}, CNPJ ${E.c}`],["Trajeto",rota],["Condição","FOB"]],{x:[40,300,370,470],cab:["Item","Qtd.","US$ unit.","Total US$"],linhas:I.map(i=>[i[0],un(i[1]),i[2].toFixed(2).replace(".",","),usd(i[1]*i[2]).slice(4)])},[`Total: ${usd(soma(I))}`]));
const pl=(id,n,E,I,cx,peso,m3)=>arq("arquivos",id,`Packing List ${n}.pdf`,pdf("PACKING LIST",[["Referência",n],["Exportador",forn],["Importador",`${E.r}, CNPJ ${E.c}`]],{x:[40,400],cab:["Item","Qtd."],linhas:I.map(i=>[i[0],un(i[1])])},[`Volumes: ${un(cx)} caixas`,`Peso bruto: ${un(peso)} kg`,`Volume: ${un(m3)} m³`]));
const docInv=(id,n,dia,E,I,rota,x)=>({id,rot:"Invoice",rec:d(dia),resumo:[{r:"Total",v:usd(soma(I))},{r:"Quantidade",v:un(qtd(I))+" un."},{r:"Importador",v:E.r}],arq:inv(id,n,dia-1,E,I,rota),st:"cliente",vr:true,...x});
const docPl=(id,n,dia,E,I,cx,peso,m3)=>({id,rot:"Packing List",rec:d(dia),resumo:[{r:"Volumes",v:un(cx)+" caixas"},{r:"Peso bruto",v:un(peso)+" kg"},{r:"Volume",v:un(m3)+" m³"}],arq:pl(id,n,E,I,cx,peso,m3),st:"consulta"});

/* importações */
const base={eta:"",etd:"",navio:"",rota:null,modal:"FCL",canal:"",livre:"",emp:EA,di:"",merc:[],titulo:"",recado:"",sim:null,faixa:null,planilha:"",itens:[],notasSim:[],ncm:"",reforma:false,resposta:null,docs:[],arqs:[],envia:false,conta:null,avisos:[]};
const av=(n,t,x)=>({d:d(n),t,x:`Olá, ${CONTATO}! Tudo bem?\n\n${x}\n\nQualquer dúvida, é só responder este e-mail.\n\nOzean Comex`});
const EXEMPLO="Valores, alíquotas e classificação fiscal desta simulação são exemplos.";
const garrafa=[["Garrafa térmica 500 ml",4000,3.2],["Garrafa térmica 1 l",2500,4.6]],mochila=[["Mochila para notebook",1800,8.9],["Mochila escolar",1200,7.4]],mochila0=[["Mochila para notebook",1800,8.9],["Mochila escolar",1000,7.4]],mesa=[["Mesa dobrável",900,14.5]],tapete=[["Tapete para yoga",3000,3.1]];
const P={
"demo-12":{...base,nome:"Garrafas térmicas, nº 12",etapa:"transito",etd:d(-30),eta:d(6),navio:"DEMO ATLANTICO",rota:{de:"Shenzhen",para:"Santos",esc:[]},envia:true,
 arqs:[docInv("d-12a","EX-120",-33,EA,garrafa,"Shenzhen para Santos",{st:"aprovado",d:d(-28),conf:{nome:"Marina Exemplo",em:iso(-28)}}),docPl("d-12b","EX-120",-33,EA,garrafa,271,3950,31)],
 avisos:[av(-2,"Impostos a pagar: garrafas térmicas",`A chegada está prevista para ${br(d(6))}. Para registrar a declaração sem atraso, deixe reservado o valor dos impostos.`),av(-29,"Carga embarcada: garrafas térmicas",`A carga embarcou em ${br(d(-30))} no navio DEMO ATLANTICO. A previsão de chegada em Santos é ${br(d(6))}, sujeita a mudança pelo armador.`)]},
"demo-13":{...base,nome:"Mochilas, nº 13",etapa:"transito",emp:EB,etd:d(-24),eta:d(17),navio:"DEMO PACIFICO",rota:{de:"Ningbo",para:"Santos",esc:[{p:"Singapura",c:d(-15),s:d(-11),n:"DEMO ORIENTE"}]},envia:true,
 arqs:[docInv("d-13b","EX-131 revisada",-22,EB,mochila,"Ningbo para Santos",{g:"g13"}),docInv("d-13a","EX-131",-27,EB,mochila0,"Ningbo para Santos",{g:"g13"}),docPl("d-13c","EX-131 revisada",-22,EB,mochila,300,2900,42)],
 avisos:[av(-9,"Previsão de chegada mudou: mochilas",`A previsão de chegada mudou de ${br(d(14))} para ${br(d(17))}. A mudança é do armador e seguimos acompanhando.`),av(-22,"Documento para aprovar: mochilas","Recebemos uma versão revisada da Invoice, com 1.200 mochilas escolares. Abra as duas no painel e aprove a que vale para o registro.")]},
"demo-14":{...base,nome:"Mesas dobráveis, nº 14",etapa:"embarque",etd:d(5),eta:d(42),navio:"DEMO AURORA",rota:{de:"Qingdao",para:"Santos",esc:[]},envia:true,
 arqs:[docInv("d-14a","EX-140",-1,EA,mesa,"Qingdao para Santos"),docPl("d-14b","EX-140",-1,EA,mesa,450,5400,58)],avisos:[av(-1,"Embarque em preparação: mesas dobráveis",`Estamos preparando o embarque. A saída está prevista para ${br(d(5))}. Precisamos ter o seguro da carga definido antes da saída do navio.`)]},
"demo-15":{...base,nome:"Tapetes para yoga, nº 15",etapa:"producao",emp:EB,modal:"LCL",recado:"O fornecedor confirmou que a produção está dentro do prazo. A mercadoria fica pronta em cerca de três semanas.",avisos:[av(-12,"Pedido fechado: tapetes para yoga","O sinal foi confirmado pelo fornecedor e a produção começou.")]},
"demo-16":{...base,nome:"Organizadores de gaveta, nº 16",etapa:"pedido",resposta:{d:d(-3)},recado:"A proforma está em conferência com o fornecedor. Assim que estiver certa, ela segue para a sua assinatura.",avisos:[av(-3,"Pedido fechado: organizadores de gaveta","O pedido entrou na fase de fechamento com o fornecedor. O próximo passo é assinar a proforma e pagar o sinal, que libera a produção.")]},
"demo-17":{...base,nome:"Potes de vidro, nº 17",etapa:"simulacao",modal:"LCL",reforma:true,ncm:"7013.49.00",planilha:"https://ozeancomex.com.br/app/demo/simulacao-potes-de-vidro.xlsx",
 sim:{fob:21600,qtd:7200,cambio:5.4,frete:2600,exw:300,ii:18,ipi:6.5,pis:2.1,cofins:9.65,icms:18,afrmm:8,iof:3.5,spread:7,siscomex:154.23,sda:450,armazenagem:3700,taxas:1800,honorarios:1800,freteNac:1500,modal:"LCL"},
 itens:[{nome:"Pote 500 ml",qtd:3600,usd:2.4},{nome:"Pote 1 l",qtd:3600,usd:3.6}],notasSim:[EXEMPLO,"Frete internacional com validade até o fim do mês.","Preço já fechado com o fornecedor."],avisos:[av(-1,"Simulação pronta: potes de vidro","A simulação está pronta, com o custo por item já nacionalizado. Veja no painel e nos diga se podemos seguir ou se quer ajustar alguma quantidade.")]},
"demo-18":{...base,nome:"Luminárias de mesa, nº 18",etapa:"simulacao",emp:EB,modal:"LCL",faixa:{alvo:58,folga:10,min:3.935,max:4.559},
 sim:{fob:13677,qtd:3000,cambio:5.4,frete:3200,exw:350,ii:18,ipi:9.75,pis:2.1,cofins:9.65,icms:18,afrmm:8,iof:3.5,spread:7,siscomex:154.23,sda:450,armazenagem:3900,taxas:1900,honorarios:1800,freteNac:1600,modal:"LCL"},
 notasSim:[EXEMPLO,"Ainda sem preço fechado: a faixa mostra até quanto dá para pagar ao fornecedor."],avisos:[av(0,"Simulação pronta: luminárias de mesa","A simulação está pronta, ainda sem preço fechado com o fornecedor. Ela mostra a faixa de preço a buscar para chegar ao seu custo-alvo.")]},
"demo-19":{...base,nome:"Utensílios de silicone, nº 19",etapa:"cotacao",modal:"LCL"},
"demo-11":{...base,nome:"Caixas organizadoras, nº 11",etapa:"desembaraco",etd:d(-41),eta:d(-4),navio:"DEMO BRASIL",canal:"Amarelo",livre:d(12),di:"26BR0000000000-0 (exemplo)",recado:"A declaração foi registrada e caiu no canal amarelo. A Receita está conferindo os documentos.",
 arqs:[docInv("d-11a","EX-110",-45,EA,[["Caixa organizadora 20 l",5200,2.35]],"Xangai para Santos",{st:"aprovado",d:d(-38),conf:{nome:"Marina Exemplo",em:iso(-38)}})],
 avisos:[av(-4,"Carga chegou ao Brasil: caixas organizadoras","A carga chegou ao Brasil. Agora a declaração de importação é registrada e a Receita define o canal de conferência. Avisamos assim que houver liberação.")]},
"demo-10":{...base,nome:"Panelas antiaderentes, nº 10",etapa:"entrega",emp:EB,etd:d(-55),eta:d(-16),navio:"DEMO SANTOS",canal:"Verde",livre:d(4),di:"26BR0000000001-1 (exemplo)",recado:"A carga foi liberada e a entrega no seu estoque está sendo agendada.",avisos:[av(-2,"Carga liberada: panelas antiaderentes","A carga foi liberada e segue para o seu estoque. Na chegada, confira a quantidade de volumes e fotografe qualquer avaria antes de assinar o recebimento.")]},
"demo-09":{...base,nome:"Toalhas de microfibra, nº 9",etapa:"fechamento",modal:"LCL",etd:d(-75),eta:d(-34),navio:"DEMO ATLANTICO",canal:"Verde",di:"26BR0000000002-2 (exemplo)",conta:{n:"DEMO-009",saldo:-1284.5,falta:"cliente",comp:null,env:null},
 avisos:[av(-1,"Nota de Despesas DEMO-009","As contas da importação estão fechadas. Conferimos cada despesa com o comprovante e o saldo a pagar é de R$ 1.284,50. Depois de transferir, envie o comprovante pelo painel.")]},
"demo-08":{...base,nome:"Garrafas térmicas, nº 8",etapa:"concluido",etd:d(-160),eta:d(-122),navio:"DEMO PACIFICO",canal:"Verde",merc:[{nome:"Garrafa térmica 500 ml",qtd:3500}],di:"26BR0000000003-3 (exemplo)"},
"demo-07":{...base,nome:"Mochilas, nº 7",etapa:"concluido",emp:EB,etd:d(-215),eta:d(-176),navio:"DEMO AURORA",canal:"Vermelho",merc:[{nome:"Mochila para notebook",qtd:1500},{nome:"Mochila escolar",qtd:900}],di:"26BR0000000004-4 (exemplo)",conta:{n:"DEMO-007",saldo:642.3,falta:"",env:null,comp:arq("comparqs","comp07","Comprovante do saldo.pdf",pdf("COMPROVANTE DE TRANSFERÊNCIA",[["Data",br(d(-150))],["De","Ozean Comex"],["Para",EB.r],["Valor","R$ 642,30"],["Referência","Nota de Despesas DEMO-007"]]))}}
};
const hora=n=>{const t=Date.now()+n*864e5;return{seconds:t/1e3,toDate:()=>new Date(t)}};
const B={respostas:[{id:"r1",proc:"demo-11",email:EMAIL,tipo:"pergunta",texto:"O canal amarelo pode atrasar a entrega?",resposta:"Pode levar alguns dias a mais, porque a Receita confere os documentos. Os seus já foram enviados, e avisamos aqui assim que houver liberação.",status:"feita",criado:hora(-3)}],
 comprovantes:[],invenvios:[],
 pedidos:[{id:"p1",cliente:CLIENTE,email:EMAIL,produto:"Kit de jardinagem",fornecedor:"Fornecedor Exemplo Co., Ltd.",qtd:2000,valor:7800,moeda:"US$",preco:"aberto",alvo:45,empresa:EA.c,sit:"negociacao",prev:d(40),obs:"Ainda negociando a embalagem.",status:"devolvido",motivo:"Envie as medidas e o peso da caixa para calcularmos o frete.",criado:hora(-2),
  arq:arq("proformas","proforma1","Proforma EX-200.pdf",pdf("PROFORMA INVOICE",[["Proforma","EX-200"],["Data",br(d(-4))],["Exportador",forn],["Importador",`${EA.r}, CNPJ ${EA.c}`]],{x:[40,300,370,470],cab:["Item","Qtd.","US$ unit.","Total US$"],linhas:[["Kit de jardinagem, 5 peças","2.000","3,90","7.800,00"]]},["Total: US$ 7.800,00"]))}]};

/* no lugar da equipe da Ozean: a demonstração responde sozinha, alguns segundos depois */
const avisa=(p,t,x)=>P[p].avisos.unshift(av(0,t,x)),nomeP=p=>P[p].nome.replace(/, nº.*/,"").toLowerCase(),depois=(s,f)=>setTimeout(()=>{f();muda()},s*1e3);
const EQUIPE={
 respostas(r){const p=P[r.proc];if(!p)return;
  if(r.tipo==="pergunta")depois(5,()=>{r.resposta="Esta é uma resposta de exemplo. No painel do cliente, a equipe da Ozean responde por aqui e a conversa fica guardada junto da importação.";r.status="feita"});
  if(r.tipo==="aprova")depois(4,()=>{r.status="feita";p.resposta={d:d(0)};p.etapa=p.faixa?"cotacao":"pedido";if(p.faixa){p.sim=null;p.faixa=null;p.recado="Faixa de preço aprovada. Estamos negociando com o fornecedor dentro dela.";p.notasSim=[]}else avisa(r.proc,"Pedido fechado: "+nomeP(r.proc),"Recebemos a sua aprovação. O próximo passo é assinar a proforma e pagar o sinal, que libera a produção.")});
  if(r.tipo==="doc-aprova")depois(4,()=>{const a=p.arqs.find(x=>x.id===r.doc);a.st="aprovado";a.d=d(0);a.conf={nome:r.nome,em:iso(0)};r.status="feita"})},
 comprovantes(c){depois(5,()=>{const p=P[c.proc];c.status="aceito";p.conta={...p.conta,falta:"",env:null,comp:c.arq};p.etapa="concluido";avisa(c.proc,"Importação concluída: "+nomeP(c.proc),"Conferimos o comprovante e as contas estão fechadas.")})},
 pedidos(o){if(o.status!=="novo")return;depois(6,()=>{if(o.status!=="novo"||o.sit==="cancelado")return;const id="demo-n"+o.id;o.status="aceito";o.proc=id;const e={negociacao:"cotacao",aguardando:"pedido",producao:"producao",pronto:"embarque"}[o.sit];P[id]={...base,nome:o.produto,etapa:e,emp:o.empresa===EB.c?EB:EA,modal:"",avisos:[]};avisa(id,"Pedido recebido: "+nomeP(id),"Recebemos o seu pedido e ele já virou uma importação no painel.")})}};

/* assistente: respostas de exemplo, montadas com o que está na tela */
const ETP={cotacao:"em cotação",simulacao:"com a simulação pronta para a sua resposta",pedido:"com o pedido sendo fechado com o fornecedor",producao:"em produção",embarque:"em preparação para o embarque",transito:"em viagem",desembaraco:"no Brasil, em liberação",entrega:"liberada, com a entrega sendo agendada",fechamento:"em fechamento de contas"};
const limpa=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const situa=v=>v.nome+": "+ETP[v.etapa]+(v.eta&&["transito","embarque"].includes(v.etapa)?`, chegada prevista em **${br(v.eta)}**`:"");
function assistente(p){const q=limpa(p),V=Object.entries(P).map(([id,v])=>({...v,id})),at=V.filter(v=>v.etapa!=="concluido"),um=V.filter(v=>q.includes(limpa(v.nome))).concat(at.filter(v=>limpa(v.nome).replace(/, n.*/,"").split(" ").some(w=>w.length>4&&q.includes(w))))[0];
 if(/outr[oa]s? (cliente|importador|empresa)|concorrente|todos os clientes/.test(q))return{texto:"Aqui só aparecem as importações da sua conta. Informações de outras empresas não são exibidas para ninguém.",abrir:[]};
 if(um)return{texto:um.etapa==="concluido"?`${um.nome}: importação concluída. A carga chegou em **${br(um.eta)}**.`:situa(um)+"."+(um.etapa==="transito"?" A previsão é do armador e pode mudar.":"")+(um.recado?" "+um.recado:""),abrir:[um.id]};
 if(/depende|preciso fazer|pendente|pendencia/.test(q)){const T=[];for(const v of at){if(v.sim&&!v.resposta)T.push(`${v.nome}: **aprovar a ${v.faixa?"faixa de preço":"simulação"}** ou pedir ajuste`);if(v.arqs.some(a=>a.st==="cliente"))T.push(`${v.nome}: **conferir e aprovar a Invoice**`);if(v.conta?.falta==="cliente")T.push(`${v.nome}: **enviar o comprovante** do saldo de ${brl(-v.conta.saldo)}`);if(v.etapa==="transito"&&v.eta<=d(14))T.push(`${v.nome}: **reservar o valor dos impostos**, com chegada prevista em ${br(v.eta)}`)}
  return{texto:T.length?"Agora dependem de você:\n"+T.map(t=>"- "+t).join("\n")+"\n\nTudo isso está em Minha mesa.":"Nada depende de você agora.",abrir:[]}}
 if(/imposto|tributo|taxa/.test(q))return{texto:"Em uma importação comum entram estes tributos:\n- Imposto de Importação (II)\n- IPI\n- PIS e COFINS de importação\n- ICMS, conforme o estado\n- AFRMM, sobre o frete marítimo\n- Taxa de uso do Siscomex\n\nAs alíquotas dependem da classificação fiscal do produto. A simulação já mostra o total e o custo por unidade.",abrir:["demo-17"]};
 if(/cheio|compartilhad|fcl|lcl/.test(q))return{texto:"A escolha depende do volume da carga. No **contêiner compartilhado**, você paga pelo espaço que ocupa, o que atende bem cargas menores. No **contêiner exclusivo**, o preço é por viagem, e o custo por unidade cai conforme você enche o espaço.\n\nNa simulação comparamos os dois quando o volume fica perto do limite.",abrir:[]};
 if(/canal/.test(q))return{texto:"O canal é a conferência que a Receita define depois do registro da declaração:\n- **Verde**: liberação direta\n- **Amarelo**: conferência dos documentos\n- **Vermelho**: conferência dos documentos e da carga",abrir:[]};
 if(/comeco|comecar|primeira/.test(q))return{texto:"O primeiro passo é a simulação de custo. Clique em **Novo pedido**, em Minha mesa, e informe o produto, a quantidade e o preço do fornecedor, se já tiver. Com isso calculamos quanto a mercadoria custa já no Brasil.",abrir:[]};
 if(/importac|carga|andamento|como estao|status|chega/.test(q))return{texto:"As suas importações em andamento:\n"+at.map(v=>"- "+situa(v)).join("\n"),abrir:[]};
 return{texto:"Nesta demonstração, o assistente responde a perguntas de exemplo: andamento das importações, chegada de uma carga, o que depende de você, impostos, tipo de contêiner e canais da Receita. No painel do cliente, ele responde a qualquer dúvida de importação.",abrir:[],ozean:true}}
window.OZ_AGENTE="demonstracao";window.OZ_AGENTE_PROCESSOS=true;
window.fetch=async(u,o)=>{if(u!=="demonstracao")throw new Error("A demonstração não acessa a internet.");const r=assistente(JSON.parse(o.body).pergunta);await new Promise(f=>setTimeout(f,900));return new Response(JSON.stringify({fontes:[],ozean:false,...r}))};

/* imitação do banco: só as chamadas que o painel faz */
const HORA={},ouve=new Set(),novoId=()=>Array.from(crypto.getRandomValues(new Uint8Array(20)),x=>"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"[x%62]).join("");
const linhas=c=>c==="painel"?Object.entries(P).map(([id,v])=>({id,emails:[EMAIL],contato:CONTATO,v:JSON.stringify({...v,id})})):B[c]||[],foto=c=>({docs:linhas(c).map(x=>({id:x.id,data:()=>({...x})}))}),muda=()=>ouve.forEach(f=>f());
const grava=(c,x)=>{for(const k in x)if(x[k]===HORA)x[k]=hora(0);return x},negado=()=>Promise.reject({code:"permission-denied"});
const escuta=f=>{const g=()=>falta.length?Promise.all(falta).then(f):f();ouve.add(g);setTimeout(g);return()=>ouve.delete(g)};
const col=c=>({where:()=>({onSnapshot:f=>escuta(()=>f(foto(c)))}),
 add:async x=>{if(!B[c])return negado();const n=grava(c,{...x,id:novoId()});B[c].push(n);EQUIPE[c]?.(n);muda();return{id:n.id}},
 doc:(id=novoId())=>({id,get:async()=>{const a=ARQ[c+"/"+id];if(a)return{exists:true,data:()=>a};if(["arquivos","comparqs","proformas"].includes(c))return{exists:false};return negado()},
  set:async x=>{ARQ[c+"/"+id]=x},update:async x=>{const n=B[c]?.find(y=>y.id===id);if(!n)return negado();Object.assign(n,grava(c,{...x}));EQUIPE[c]?.(n);muda()},
  onSnapshot:f=>escuta(()=>f({exists:c==="acessos",data:()=>({cliente:CLIENTE,contato:CONTATO,empresas:[{n:EA.n,c:EA.c},{n:EB.n,c:EB.c}],cnpjs:[EA.c,EB.c]})}))})});
const usuario={email:EMAIL,emailVerified:true,getIdToken:async()=>"",reload:async()=>{},sendEmailVerification:async()=>{}};
let dentro=null,estado=()=>{};try{if(sessionStorage.getItem("ozDemo"))dentro=usuario}catch(e){}
const entra=async()=>{dentro=usuario;try{sessionStorage.setItem("ozDemo","1")}catch(e){}estado(dentro);return{user:usuario}};
const auth={get currentUser(){return dentro},onAuthStateChanged:f=>{estado=f;setTimeout(()=>f(dentro))},signInWithEmailAndPassword:async(e,s)=>{if(e.trim().toLowerCase()!==EMAIL||s!==SENHA)throw{code:"auth/invalid-credential"};return entra()},signInWithPopup:entra,createUserWithEmailAndPassword:entra,sendPasswordResetEmail:async()=>{},
 signOut:async()=>{dentro=null;try{sessionStorage.removeItem("ozDemo")}catch(e){}history.replaceState(null,"",location.pathname)}};
window.firebase={initializeApp(){},auth:Object.assign(()=>auth,{GoogleAuthProvider:class{setCustomParameters(){}}}),firestore:Object.assign(()=>({settings(){},collection:col}),{FieldValue:{serverTimestamp:()=>HORA}})};
window.OZ_FIREBASE={};

/* a tela de entrada já vem preenchida; Recomeçar volta tudo ao início */
new MutationObserver(()=>{const e=document.getElementById("em"),s=document.getElementById("se");if(e&&!e.dataset.demo){e.dataset.demo=1;e.value=EMAIL;s.value=SENHA}}).observe(document,{childList:true,subtree:true});
document.addEventListener("click",e=>{if(e.target.id==="demo-re"){history.replaceState(null,"",location.pathname);location.reload()}});
})();
