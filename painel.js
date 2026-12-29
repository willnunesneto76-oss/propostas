const demo={cliente:"Flávia",corretor:"Wilson Nunes",whats:"5511978854651",cidade:"São Paulo",
planos:[{op:"Amil Saúde",nome:"Prata II QP",acom:"Apartamento",abr:"Nacional",copart:"Sim",remb:"Não"},{op:"Amil Saúde",nome:"Prata QC",acom:"Enfermaria",abr:"Nacional",copart:"Sim",remb:"Não"},{op:"Amil Saúde",nome:"Bronze QC (exemplo)",acom:"Enfermaria",abr:"Regional",copart:"Sim",remb:"Não"}],
faixas:FX.map((f,i)=>({f,n:i==0||i==6?2:0,v:[i==0?224.94:i==6?558.29:0,i==0?235.92:i==6?583.44:0,i==0?198.4:i==6?489.9:0]})),
bene:"Seguro viagem internacional; Não; Não; Não\nDesconto em farmácias; Sim; Sim; Sim\nAplicativo digital; Sim; Sim; Sim",
hosp:"Hospital Santa Catarina; HOSP; HOSP; HOSP\nHospital Samaritano - Higienópolis; HOSP; HOSP; não tem\nHospital Leforte - Unidade Morumbi; HOSP; não tem; não tem",
ev:"Consultas médicas; 30; 12\nExames simples; 24.97; 6\nExames de sangue e urina; 3.42; 26\nExames grandes (ressonância, tomografia); 110; 1\nSessões (fisio, fono, nutrição); 28.79; 3",
extras:"Serviço de concierge, sem custo: Um canal direto para resolver o que a operadora costuma empurrar para o call center, com apoio na solicitação de reembolso, na aprovação de guias e na liberação de consultas.\nGestão ativa da carteira: Análise anual de preço para manter sempre o melhor plano.\nApoio na declaração de imposto de renda: Auxílio com informes e comprovantes do plano."};
const STAND=["corretor","whats","extras","bene","legenda","hero","validade"];
const CFG0=(()=>{const c={};STAND.forEach(k=>c[k]=demo[k]||"");c.validade="7";return c})();
function blankD(c){return{...c,cliente:"",cidade:"",vidas:"",hosp:"",lab:"",fav:[],msg:"",zapCliente:"",cidSel:null,copT:[],planos:[{op:"",nome:"",prod:"",acom:"",abr:"",copart:"",hosp:"",labs:"",remb:"",total:0,perfil:""}],faixas:FX.map(f=>({f,n:0,v:[0]}))}}
const stand=()=>{const c={};STAND.forEach(k=>c[k]=D[k]);return c};
let CFG=CFG0;try{const s=localStorage.getItem("prop_cfg");if(s)CFG={...CFG0,...JSON.parse(s)}}catch(e){}
D=blankD(CFG);migra();
let LASTDIAG="";
function refreshCid(){const b=$("#cidl");if(!b)return;const A=parseHosp(),m=new Map();A.forEach(h=>{if(h.cy)m.set(h.cy,(m.get(h.cy)||0)+1)});
 b.innerHTML=m.size?[...m.entries()].sort((a,b)=>cidSort(a[0],b[0])).map(([c,n])=>`<label><input type=checkbox data-cid="${esc(c)}"${!D.cidSel||D.cidSel.includes(c)?" checked":""}> ${esc(c)} (${n})</label>`).join(""):"<small>Importe a rede credenciada para escolher as cidades.</small>"}
function refreshFav(){const b=$("#favl");if(!b)return;const f=new Set(D.fav||[]),HL=HRsel();
 b.innerHTML=HL.length?HL.map(h=>`<label data-n="${esc(h.nm.toLowerCase())}"><input type=checkbox data-fav="${esc(h.nm)}"${f.has(h.nm)?" checked":""}> ${esc(h.nm)}</label>`).join(""):"<small>Importe a rede credenciada para escolher hospitais.</small>"}
function editor(){
 D.planos.forEach(autoPerfil);
 const e=$("#ed");
 const pl=D.planos.map((p,i)=>`<fieldset><legend>Plano ${i+1}</legend><div class=g>
 ${[["op","Operadora"],["nome","Nome do plano"],["prod","Produto"],["acom","Acomodação"],["abr","Abrangência"],["copart","Coparticipação"],["hosp","Nº de hospitais"],["labs","Nº de laboratórios"],["remb","Reembolso"],["total","Total mensal (se não usar faixas)"]].map(([k,l])=>`<div><label>${l}<input data-p="${i}.${k}" value="${esc(p[k])}"></label></div>`).join("")}<div><label>Tabela de coparticipação${perfSel(i,p.perfil)}</label></div></div><small style="color:#666">Para escolher a tabela, confira no painel o teto de consulta e de pronto-socorro do plano.</small></fieldset>`).join("");
 const fx=`<fieldset><legend>Valores por faixa etária</legend><div class=tw><table><thead><tr><th>Faixa<th>Vidas${D.planos.map((p,i)=>`<th>Valor ${esc(p.nome||"plano "+(i+1))}`).join("")}</tr></thead><tbody>
 ${D.faixas.map((f,j)=>`<tr><td>${f.f}<td><input type=number min=0 class=q data-f="${j}.n" value="${f.n}">${D.planos.map((p,i)=>`<td><input type=number step=.01 min=0 data-f="${j}.v${i}" value="${f.v[i]??0}">`).join("")}</tr>`).join("")}</tbody></table></div></fieldset>`;
 e.innerHTML=`<div class=bar><b>Gerador de propostas · v25</b><button id=add>+ plano</button><button id=rm>− plano</button><button id=sv>Salvar e copiar link</button><button id=rs>Resumo para o cliente</button><button id=ls>Minhas propostas</button><button id=nw>Nova cotação</button><button id=lo>Sair</button><button id=pv>Atualizar prévia</button><span id=msg></span></div>
 <div class=w style="padding-top:20px"><fieldset><legend>Importar cotação completa (recomendado)</legend><p style="margin:0 0 8px;font-size:13px;color:#666">Cole o texto do comparativo enviado pelo painel (cliente, planos, valores por faixa e rede credenciada). Substitui planos, valores e rede.</p><textarea id=cp style="min-height:110px" placeholder="Cole aqui o comparativo completo"></textarea><p><button id=cpbtn type=button>Importar cotação completa</button></p><div id=diag style="font-size:13px;margin-top:8px"></div></fieldset><fieldset><legend>Importar por tela do plano (traz nº de hospitais e laboratórios)</legend><p style="margin:0 0 8px;font-size:13px;color:#666">Em cada plano da cotação, clique em "Ver detalhes", selecione a página (Ctrl+A), copie e cole em um campo abaixo. Traz operadora, valores por faixa, vidas, hospitais e laboratórios.</p><div class=g>${[0,1,2].map(i=>`<div><label>Plano ${i+1}<textarea id=pl${i} style="min-height:70px" placeholder="Cole a tela do plano ${i+1}"></textarea></label></div>`).join("")}</div><p><button id=plbtn type=button>Importar planos</button></p></fieldset><fieldset><legend>Importação rápida (só totais, tela da cotação)</legend><p style="margin:0 0 8px;font-size:13px;color:#666">Cole a tela com os cards dos planos. Substitui os planos atuais.</p><div class=g><div><label>Operadora<input id=impop value="Amil Saúde"></label></div></div><textarea id=imp placeholder="Cole aqui o texto copiado da cotação"></textarea><p><button id=impbtn type=button>Importar</button></p></fieldset><fieldset><legend>Imagem de capa (opcional)</legend><div class=g><div><label>Endereço da imagem (ex.: capa.jpg ou https://...)<input data-k="hero" placeholder="capa.jpg" value="${esc(D.hero)}"></label></div></div><p style="margin:4px 0 0;font-size:13px;color:#666">Use uma foto horizontal, com as pessoas à direita e espaço livre à esquerda para o texto. Se o arquivo estiver no mesmo repositório, basta o nome dele.</p></fieldset><fieldset><legend>Cliente e corretor</legend><div class=g>
 ${[["cliente","Nome do cliente"],["cidade","Cidade da rede"],["vidas","Total de vidas (se não usar faixas)"],["corretor","Seu nome"],["whats","Seu WhatsApp (com DDD, com ou sem 55)"],["zapCliente","WhatsApp do cliente (opcional, só para enviar o resumo)"],["validade","Validade do link em dias (vazio = sem prazo)"],["msg","Mensagem para o cliente (opcional, só no resumo)"]].map(([k,l])=>`<div><label>${l}<input data-k="${k}" value="${esc(D[k])}"></label></div>`).join("")}</div></fieldset>
 ${pl}${fx}
 <fieldset><legend>Outros benefícios (um por linha: Benefício; plano 1; plano 2; plano 3)</legend><textarea data-k="bene">${esc(D.bene)}</textarea></fieldset>
 <fieldset><legend>Rede credenciada (Região :: Hospital — bairro; plano 1; plano 2; plano 3. A região é opcional)</legend><textarea data-k="hosp">${esc(D.hosp)}</textarea></fieldset>
 <fieldset><legend>Cidades que aparecem na proposta</legend><p style="margin:0 0 6px;font-size:13px;color:#666">Marque só as cidades que interessam ao cliente. As demais saem da lista de hospitais e dos filtros.</p><div id=cidl class=favl></div><p style="margin:8px 0 0"><button id=cidall type=button>Marcar todas</button> <button id=cidnone type=button>Limpar</button></p></fieldset>
 <fieldset><legend>Hospitais de interesse do cliente</legend><input id=favq placeholder="Buscar hospital na rede importada"><div id=favl class=favl></div></fieldset>
 <fieldset><legend>Laboratórios (Nome; plano 1; plano 2; plano 3)</legend><textarea data-k="lab">${esc(D.lab)}</textarea></fieldset>
 <fieldset><legend>Legenda das siglas da rede (SIGLA: descrição, uma por linha)</legend><textarea data-k="legenda" style="min-height:150px">${esc(D.legenda||LEG)}</textarea></fieldset>
 
 <fieldset><legend>Serviços inclusos (Título: descrição)</legend><textarea data-k="extras">${esc(D.extras)}</textarea></fieldset></div>`;
 e.oninput=ev=>{const t=ev.target;
  if(t.dataset.k)D[t.dataset.k]=t.value;
  else if(t.dataset.p){const[i,k]=t.dataset.p.split(".");D.planos[i][k]=t.value}
  else if(t.dataset.f){const[j,k]=t.dataset.f.split(".");if(k=="n")D.faixas[j].n=+t.value;else D.faixas[j].v[+k.slice(1)]=+t.value}
  else if(t.dataset.fav!==undefined){const n=t.dataset.fav;D.fav=(D.fav||[]).filter(x=>x!==n);if(t.checked)D.fav.push(n)}
  else if(t.dataset.cid!==undefined){const all=[...document.querySelectorAll("#cidl input")],on=all.filter(x=>x.checked).map(x=>x.dataset.cid);D.cidSel=on.length==all.length?null:on;save();refreshFav();render();return}
  else if(t.id=="favq"){const q=t.value.toLowerCase();document.querySelectorAll("#favl label").forEach(l=>l.hidden=!!q&&!l.dataset.n.includes(q));return}
  save()};
 refreshCid();refreshFav();{const g=$("#diag",e);if(g)g.innerHTML=LASTDIAG}
 $("#cidall",e).onclick=()=>{D.cidSel=null;save();refreshCid();refreshFav();render()};
 $("#cidnone",e).onclick=()=>{D.cidSel=[];save();refreshCid();refreshFav();render()};
 $("#add",e).onclick=()=>{if(D.planos.length<3){D.planos.push({op:"",nome:"",acom:"",abr:"",copart:"",remb:""});D.faixas.forEach(f=>f.v.push(0));save();editor();render()}};
 $("#rm",e).onclick=()=>{if(D.planos.length>1){D.planos.pop();D.faixas.forEach(f=>f.v.pop());save();editor();render()}};
 $("#cpbtn",e).onclick=()=>{const raw=$("#cp",e).value,r=parseCompleta(raw);
  if(!r||!r.planos.length){$("#msg").textContent="Não reconheci o comparativo colado.";return}
  const tot0=r.planos.length,N=Math.min(3,r.planos.length);r.planos=r.planos.slice(0,N);r.faixas.forEach(x=>x.v=x.v.slice(0,N));
  const so=r.qtds.length&&r.qtds.length==r.faixas.length?{n:r.qtds,amb:false,fromDoc:true}:solveN(r),old=D.planos;
  D.planos=r.planos.map(q=>{const o=old.find(x=>x.nome===q.nome)||{};return{op:q.op,nome:q.nome,prod:q.prod,acom:q.acom,abr:o.abr||"",perfil:o.perfil||"",copart:q.copart,hosp:o.hosp||"",labs:o.labs||"",remb:o.remb||"",total:q.total}});
  D.copT=parseCopTables(raw);const maps=[];
  D.planos.forEach(q=>{if(/^T/.test(q.perfil||""))q.perfil="";if(!q.perfil){const mp=mapCop(q);if(mp){q.perfil=mp.v;maps.push(q.nome+" → "+mp.col)}}});
  D.faixas.forEach(f=>{f.n=0;f.v=D.planos.map(()=>0)});
  r.faixas.forEach((x,k)=>{const f=D.faixas.find(z=>z.f==x.f);if(f){f.v=x.v;f.n=so?so.n[k]:0}});
  D.vidas=so?so.n.reduce((a,b)=>a+b,0):D.vidas;
  if(r.cliente)D.cliente=r.cliente;
  const cs=[...new Set(r.hosp.map(h=>(h.reg||"").split(" - ")[0]).filter(Boolean))];if(cs.length)D.cidade=cs.length==1||/ e regi[aã]o$/i.test(cs[0])?cs[0]:cs[0]+" e região";
  const fm=c=>c.slice(0,N).map(z=>z=="-"?"não tem":z).join("; ");
  D.cidSel=null;D.hosp=r.hosp.map(h=>(h.reg?h.reg+" :: ":"")+h.name+(h.b?" — "+h.b:"")+"; "+fm(h.c)).join("\n");
  D.lab=r.lab.map(h=>h.name+"; "+fm(h.c)).join("\n");
  const cc=new Map();parseHosp().forEach(h=>cc.set(h.cy,(cc.get(h.cy)||0)+1));
  const regs=[...new Set(r.hosp.map(h=>h.reg).filter(Boolean))],sus=s=>s.length>38||/[,.;:]/.test(s)||/^[a-zà-ú]/.test(s),bad=[...new Set([...cc.keys(),...regs].filter(sus))];
  LASTDIAG=`<b>Conferência da importação:</b> ${N} plano(s)${tot0>N?` (o comparativo tem ${tot0}; só os 3 primeiros foram usados)`:""} · ${r.hosp.length} hospitais · ${cc.size} cidades · ${r.lab.length} laboratórios · vidas: ${D.vidas||"não identificadas"}.<br>Títulos de região lidos: ${regs.length?regs.map(esc).join(" | "):"nenhum"}.<br>Coparticipação: ${D.copT.length?D.copT.map(t=>esc(t.tag||"tabela")+" ("+t.cols.length+" colunas)").join(" | "):"nenhuma tabela reconhecida no texto (planos Amil usam as tabelas padrão)"}${maps.length?" · ligados: "+maps.map(esc).join(" | "):""}.`
   +(!r.hosp.length?`<br><span style="color:#b00"><b>Atenção:</b> nenhum hospital foi reconhecido.</span>`:"")
   +(cc.has("Outras cidades")?`<br><span style="color:#b00"><b>Atenção:</b> ${cc.get("Outras cidades")} hospital(is) sem cidade identificada (aparecem como "Outras cidades").</span>`:"")
   +(bad.length?`<br><span style="color:#b00"><b>Atenção:</b> estes itens parecem frases e não cidades: ${bad.map(esc).join(" | ")}</span>`:"");
  save();editor();render();
  $("#msg").textContent=N+" plano(s), "+r.hosp.length+" hospitais e "+r.lab.length+" laboratórios importados."+(!so?" Não consegui deduzir o nº de vidas por faixa: preencha na tabela.":so.amb?" Há mais de uma combinação possível de vidas: confira a tabela por faixa.":" Vidas por faixa "+(so.fromDoc?"lidas do documento":"deduzidas dos totais")+" ("+D.vidas+" no total): confira.")};
 $("#plbtn",e).onclick=()=>{const T=[0,1,2].map(i=>($("#pl"+i,e).value||"").trim()),idx=T.map((x,i)=>x?i:-1).filter(i=>i>=0);
  if(!idx.length){$("#msg").textContent="Cole a tela de pelo menos um plano.";return}
  const nPl=Math.max(D.planos.length,idx[idx.length-1]+1);
  while(D.planos.length<nPl)D.planos.push({op:"",nome:"",prod:"",acom:"",abr:"",copart:"",hosp:"",labs:"",remb:"",total:0});
  D.faixas.forEach(f=>{f.n=0;while(f.v.length<nPl)f.v.push(0)});
  let ok=0;
  idx.forEach(i=>{const r=parsePlano(T[i]);if(!r.nome&&!r.total)return;ok++;
   Object.assign(D.planos[i],{op:r.op||D.planos[i].op,nome:r.nome,prod:r.prod,acom:r.acom,copart:r.copart,hosp:r.hosp,labs:r.labs,total:r.total});
   D.faixas.forEach(f=>f.v[i]=0);
   r.faixas.forEach(x=>{const f=D.faixas.find(f=>f.f==x.f);if(f){f.n=x.n;f.v[i]=x.v}})});
  D.vidas=D.faixas.reduce((a,f)=>a+f.n,0)||D.vidas;
  save();editor();render();$("#msg").textContent=ok?ok+" plano(s) importado(s).":"Não reconheci o texto colado."};
 $("#impbtn",e).onclick=()=>{const txt=$("#imp",e).value,pp=parseCot(txt,$("#impop",e).value.trim());
  if(!pp.length){$("#msg").textContent="Não encontrei planos no texto colado.";return}
  const n=pp.slice(0,3);D.planos=n;D.faixas.forEach(f=>{f.v=n.map(()=>0);f.n=0});
  const v=txt.match(/(\d+)\s*vidas/i);if(v)D.vidas=+v[1];
  save();editor();render();$("#msg").textContent=n.length+" plano(s) importado(s)."+(pp.length>3?" Só os 3 primeiros foram usados.":"")};
 $("#pv",e).onclick=()=>{refreshCid();refreshFav();render();$("#out").scrollIntoView()};
 $("#sv",e).onclick=async()=>{const u=await salvar();if(u){await copiar(u);aviso("Salva. Link copiado: "+u)}};
 $("#rs",e).onclick=async()=>{const u=await salvar();if(u)abrirResumo(u)};
 $("#ls",e).onclick=listar;
 $("#lo",e).onclick=()=>FB.logout();
 $("#nw",e).onclick=()=>{if(!confirm("Começar uma nova cotação? Os dados atuais do editor serão limpos. As propostas já salvas continuam no ar."))return;
  D=blankD(stand());LASTDIAG="";
  CUR={id:null,novo:true};save();editor();render()};
}
function parseCot(t,op){
 t=String(t).replace(/\[([^\]]*)\]\([^)]*\)/g,"$1").replace(/Ver hospitais/gi,"").replace(/^\s*Enviar\s*$/gim,"");
 const out=[];
 t.split(/Ver detalhes/i).forEach(b=>{
  const m=[...b.matchAll(/R\$\s*([\d.]+,\d{2})/g)];if(!m.length)return;
  const last=m[m.length-1];
  const L=b.slice(0,last.index).split("\n").map(x=>x.replace(/^\s*[*\-•]\s*/,"").trim()).filter(Boolean);
  const hi=L.findIndex(x=>/\d+\s*Hospitais/i.test(x)),ai=L.findIndex(x=>/Enfermaria|Apartamento/i.test(x)),ci=L.findIndex(x=>/coparticipa/i.test(x));
  const an=ai>=0?ai:ci>=0?ci:hi;if(an<1)return;
  const pi=an>1&&/sa[uú]de|odonto|pme|ades|empresarial|individual/i.test(L[an-1])?an-1:-1;
  const c=ci>=0?L[ci]:"";
  out.push({op:op||"",nome:pi>=0?L[pi-1]:L[an-1],prod:pi>=0?L[pi]:"",acom:ai>=0?L[ai]:"",abr:"",
   copart:/sem/i.test(c)?"Não":c.replace(/coparticipa[cç][aã]o/i,"").trim(),remb:"",hosp:hi>=0?L[hi].match(/\d+/)[0]:"",total:num(last[1])});
 });
 return out}
function parsePlano(t){
 const L=String(t).replace(/\[([^\]]*)\]\([^)]*\)/g,"$1").split("\n").map(x=>x.replace(/^\s*[*\-•]\s*/,"").trim()).filter(Boolean);
 const r={nome:"",op:"",prod:"",acom:"",copart:"",hosp:"",labs:"",total:0,faixas:[]};
 const i0=L.findIndex(x=>/^Plano\s+/i.test(x));
 if(i0>=0){r.nome=L[i0].replace(/^Plano\s+/i,"").trim();const o=L[i0+1]||"";
  if(!/^voltar$/i.test(o)){const m=o.match(/^(.*?)\s+(PME|Empresarial|Ades[aã]o|Individual)$/i);r.op=m?m[1]:o;r.prod=m?m[2]:""}}
 const a=L.find(x=>/enfermaria|apartamento/i.test(x));if(a)r.acom=/enfermaria/i.test(a)?"Enfermaria":"Apartamento";
 const c=L.find(x=>/^(sem\s+)?coparticipa/i.test(x));if(c)r.copart=/^sem/i.test(c)?"Não":c.replace(/^coparticipa[cç][aã]o/i,"").trim();
 L.forEach((x,k)=>{let m=x.match(/^(\d+)\s*a\s*(\d+)\s*anos/i),f=m?`${+m[1]}-${+m[2]}`:null;
  if(!f&&/^\d+\s*anos?\s*(ou mais|\+)/i.test(x))f=parseInt(x)+"+";
  const v=(L[k+1]||"").match(/(\d+)\s*x\s*R\$\s*([\d.]+,\d{2})/i);
  if(f&&v)r.faixas.push({f,n:+v[1],v:num(v[2])})});
 const tt=L.join("\n").match(/R\$\s*([\d.]+,\d{2})\s*\/\s*m[eê]s/i);if(tt)r.total=num(tt[1]);
 const h=L.join("\n").match(/(\d+)\s*Hospitais/i),lb=L.join("\n").match(/(\d+)\s*Laborat/i);
 if(h)r.hosp=h[1];if(lb)r.labs=lb[1];
 return r}
function solveN(r){const F=r.faixas,T=r.planos.map(p=>p.total);if(!F.length||!T.every(x=>x>0))return null;
 const sol=[],cur=Array(F.length).fill(0);
 (function go(i,sum){if(sol.length>200)return;
  if(i==F.length){if(Math.abs(sum-T[0])<.01&&T.every((t,j)=>Math.abs(F.reduce((a,f,q)=>a+cur[q]*f.v[j],0)-t)<.01))sol.push(cur.slice());return}
  for(let c=0;c<=12&&sum+c*F[i].v[0]<=T[0]+.01;c++){cur[i]=c;go(i+1,sum+c*F[i].v[0])}cur[i]=0})(0,0);
 if(!sol.length)return null;
 const tv=a=>a.reduce((x,y)=>x+y,0);sol.sort((a,b)=>tv(a)-tv(b));
 return{n:sol[0],amb:sol.length>1}}
function mapCop(p){const pw=nz(p.nome).split(/\s+/),po=nz(p.op);let best=null;
 (D.copT||[]).forEach((T,ti)=>{if(T.tag&&po&&!nz(T.tag).includes(po))return;
  T.cols.forEach((col,ci)=>{const cw=nz(col).split(/\s+/);if(cw.length<=pw.length&&cw.every((w,i)=>w===pw[i])&&(!best||cw.length>best.n))best={v:"T"+ti+":"+ci,n:cw.length,col}})});
 return best}
function parseCopTables(t){
 const L=String(t).normalize("NFC").replace(/[\u00a0\u2007\u202f\u200b]/g," ").split("\n").map(x=>x.replace(/[ \t]+/g," ").trim()).filter(Boolean);
 const canon=l=>{l=nz(l);return /internac/.test(l)?"int":/pronto|\bps\b|hospitalar/.test(l)?"ps":/fisio|fono|nutri|psico|ocupacional|^terapias?\b/.test(l)?"ter":/complementares a|exames?.*basic/.test(l)?"eb":/complementares b|exames?.*especia/.test(l)?"ee":/procedimentos?.*especia/.test(l)?"pe":/procedimentos?.*(basic|ambulator)/.test(l)?"pb":/consulta/.test(l)?"cons":""};
 const FTR=/^Informativo Referencial|assinatura do contrato|n[aã]o vinculando|reservamos o direito|eventuais erros/i;
 const out=[];let tag="";
 for(let i=0;i<L.length;i++){let m=L[i].match(/^Informa[cç][õo]es adicionais sobre o plano (.+)$/i);if(m){tag=m[1];continue}
  m=L[i].match(/^Procedimentos?\s+(?:Percentual\s+)?([^$]+)$/i);if(!m||/\d/.test(m[1]))continue;
  const cols=m[1].trim().split(/\s+/),rows=[];let lab="",pct=null;
  for(let j=i+1;j<L.length;j++){const y=L[j];
   if(FTR.test(y))continue;
   if(/^\*|^Regras|^Mais informa|^Exemplos|^Grupos?\s/i.test(y))break;
   if(/^\d+%$/.test(y)){pct=parseInt(y);continue}
   const mm=y.match(/^(.*?)\s*((?:R\$\s*[\d.]+,\d{2}\s*)+)$/);
   if(mm){const v=[...mm[2].matchAll(/R\$\s*([\d.]+,\d{2})/g)].map(z=>num(z[1])),l=(mm[1]||lab).replace(/\*+/g,"").replace(/Valor fixo/i,"").trim();rows.push({l,pct:/valor fixo/i.test(mm[1]||"")?null:pct,v});lab="";continue}
   if(rows.length&&y.length>45)break;
   lab=y}
  if(rows.length&&rows.every(r=>r.v.length==rows[0].v.length)&&cols.length==rows[0].v.length){
   const by={};rows.forEach(r=>{const k=canon(r.l);if(k&&!by[k])by[k]={l:r.l,pct:r.pct,v:r.v}});
   if(Object.keys(by).length)out.push({tag,cols,rows:by})}}
 return out}
function parseCompleta(t){
 const SK=/^(Informativo Referencial|corrigir eventuais|eventuais erros|dará apenas|Rede Credenciada|Principais hospitais)/i,HEAD=/^([A-ZÀ-Ú][^-]{2,30} - (Centro|Zona (Norte|Sul|Leste|Oeste))|ABCD|Grande (SP|São Paulo)|Baixada.*|.+ e Regi[aã]o|Litoral.*)$/i,FT=/assinatura do contrato|n[aã]o vinculando|reservamos o direito|eventuais erros/i;
 const L=String(t).normalize("NFC").replace(/[\u00a0\u2007\u202f\u200b]/g," ").replace(/\[([^\]]*)\]\([^)]*\)/g,"$1").split("\n").map(x=>x.replace(/[ \t]+/g," ").trim()).filter(x=>x&&x.length<=70&&!SK.test(x)&&!FT.test(x));
 const ig=L.findIndex(x=>/^Geral\s+/i.test(x)),im=L.findIndex(x=>/^Modalidade\s/i.test(x));
 if(ig<0||im<ig)return null;
 const r={cliente:L.find(x=>!/^\d+\s*x$/i.test(x))||"",qtds:L.slice(0,ig).filter(x=>/^\d+\s*x$/i.test(x)).map(x=>parseInt(x)),planos:[],faixas:[],hosp:[],lab:[]};
 const hd=[L[ig].replace(/^Geral\s+/i,""),...L.slice(ig+1,im)];
 for(let k=0;k<hd.length;k+=2)r.planos.push({nome:hd[k],op:hd[k+1]||"",prod:"",acom:"",copart:"",total:0});
 const n=r.planos.length,V=/^[\d.]+,\d{2}$/,UF=/^(SP|RJ|MG|PR|SC|RS|BA|GO|DF|ES|PE|CE|MT|MS)[¹²³]?$/,C={test:z=>/^(?:-|[A-Z]{1,3}[¹²³*]?(?:,[A-Z]{1,3}[¹²³*]?)*)$/.test(z)&&!z.split(",").some(k=>UF.test(k))};
 const CD=z=>C.test(z)&&/[¹²³*,]/.test(z),BR=z=>/\s-\s/.test(z)&&z.split(/\s+/).some(CD);
 const sp=s=>{const w=s.split(/\s+/).filter(Boolean);if(!w.length||w.length%n)return Array(n).fill("");const z=w.length/n;return r.planos.map((_,i)=>w.slice(i*z,i*z+z).join(" "))};
 let mode="h",tdone=false,buf=[],reg="";const nms=r.planos.map(q=>q.nome),uq=[...new Set(nms)],nc=uq.length,col=nms.map(x=>uq.indexOf(x)),HDR=uq.join(" ");
 for(let k=im;k<L.length;k++){const x=L[k];let m;
  if(/^(Legenda:?|Mais informações)$/i.test(x))break;
  if(/^Modalidade\s/i.test(x)){const p=sp(x.replace(/^Modalidade\s+/i,""));r.planos.forEach((q,i)=>q.prod=p[i]);continue}
  if(/^Acomoda[cç][aã]o\s/i.test(x)){const p=sp(x.replace(/^Acomoda[cç][aã]o\s+/i,""));r.planos.forEach((q,i)=>q.acom=p[i]);continue}
  if(/^Coparticipa[cç][aã]o\s/i.test(x)){const rs=x.replace(/^Coparticipa[cç][aã]o\s+/i,""),m2=rs.match(/(?:Sem\s+Coparticipa[cç][aã]o|Parcial|Completa|Total)(?:\s+\d+%)?/gi),p=m2&&m2.length==n?m2:sp(rs);r.planos.forEach((q,i)=>q.copart=/^sem/i.test(p[i])?"Não":p[i]);continue}
  if(m=x.match(/^(\d+)\s*a\s*(\d+)\s+(.+)$/)){const v=m[3].split(/\s+/);if(v.length==n&&v.every(z=>V.test(z))){r.faixas.push({f:`${+m[1]}-${+m[2]}`,v:v.map(num)});continue}}
  if(m=x.match(/^(\d+)\s*(?:anos\s*)?(?:ou mais|\+)\s+(.+)$/i)){const v=m[2].split(/\s+/);if(v.length==n&&v.every(z=>V.test(z))){r.faixas.push({f:`${+m[1]}+`,v:v.map(num)});continue}}
  if(!tdone&&r.faixas.length){const v=x.split(/\s+/);if(v.length==n&&v.every(z=>V.test(z))){r.planos.forEach((q,i)=>q.total=num(v[i]));tdone=true;continue}}
  if(/^Laborat[óo]rios$/i.test(x)){mode="l";buf=[];continue}
  if(x===HDR)continue;
  const w=x.split(/\s+/);
  if(w.length>=nc&&w.slice(-nc).every(z=>C.test(z))){const pre=w.slice(0,-nc).join(" "),c0=w.slice(-nc),c=col.map(j=>c0[j]);
   if(mode=="l"){if(pre)r.lab.push({name:pre,c})}
   else{buf=buf.filter(z=>(HEAD.test(z)||isHead(z))&&!BR(z)?(reg=z,false):true);const need=pre?1:2;
    if(buf.length>=need){if(buf.length>need&&!BR(buf[buf.length-need-1]))reg=buf[buf.length-need-1];
     r.hosp.push({name:pre?buf[buf.length-1]:buf[buf.length-2],b:pre||buf[buf.length-1],c,reg})}
    else if(!pre&&buf.length==1)r.hosp.push({name:buf[0],b:"",c,reg});else if(pre&&!buf.length)r.hosp.push({name:pre,b:"",c,reg})}
   buf=[]}
  else if(/^-\s+\S/.test(x)&&buf.length)buf[buf.length-1]+=" "+x;else buf.push(x)}
 const KB=[...new Set(r.hosp.map(h=>h.b).filter(Boolean))].sort((a,b)=>b.length-a.length);
 r.hosp.forEach(h=>{if(h.b)return;const k=KB.find(z=>h.name.endsWith(" "+z));if(k){h.b=k;h.name=h.name.slice(0,-k.length-1).trim()}});
 return r}
function save(){try{localStorage.setItem("prop_cfg",JSON.stringify(stand()))}catch(e){}}

/* ===== Firebase / painel ===== */
let CUR={id:null,novo:true};
function aviso(t){const m=$("#msg");if(m)m.textContent=t}
function novoId(){const a="abcdefghjkmnpqrstuvwxyz23456789",r=crypto.getRandomValues(new Uint8Array(10));return[...r].map(x=>a[x%a.length]).join("")}
function linkCliente(id){return location.href.replace(/[?#].*$/,"").replace(/[^/]*$/,"")+"?id="+id}
async function copiar(t){try{await navigator.clipboard.writeText(t);return true}catch(e){prompt("Copie:",t);return false}}
async function salvar(){
 if(!D.cliente||!D.planos.length){aviso("Preencha ao menos o nome do cliente e um plano.");return null}
 if(!CUR.id){CUR.id=novoId();CUR.novo=true}
 try{await FB.save(CUR.id,D,+D.validade||0,CUR.novo);CUR.novo=false;save();return linkCliente(CUR.id)}
 catch(e){aviso("Não consegui salvar: "+(e.code||e.message));return null}}
function resumoTxt(link){
 const dinheiro=n=>"R$ "+(+n||0).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
 const t=[];t.push("Cotação realizada para:",D.cliente||"","");
 if(D.msg)t.push("Mensagem:",D.msg,"");
 D.planos.forEach((p,i)=>{const c=String(p.copart||"").trim(),r=String(p.remb||"").trim();
  const partes=[p.nome,p.acom,p.abr,!c?"":/^(n|sem)/i.test(c)?"Sem copart.":"Copart. "+c,!r||/^(n|x)/i.test(r)?"":/^s/i.test(r)?"Reembolso":"Reembolso "+r].filter(Boolean);
  t.push(`*Opção ${i+1} - ${p.op}*`,partes.join(" | "),"Total: *"+dinheiro(tot(i))+"*","")});
 t.push("Link da Cotação:",link,"","Clique no link acima para visualizar a cotação completa com todos os detalhes dos planos, incluindo descrição dos valores, hospitais, laboratórios e mais informações");
 return t.join("\n")}
function abrirResumo(u){const d=$("#dlg"),c=$("#dlgc"),txt=resumoTxt(u);
 c.innerHTML=`<h3 style="margin-top:0">Resumo para enviar ao cliente</h3><textarea id=rst readonly style="min-height:280px">${esc(txt)}</textarea><p><button id=rcp type=button>Copiar resumo</button> <button id=rwa type=button>Abrir no WhatsApp</button> <button id=rcl type=button>Fechar</button></p>`;
 c.onclick=async ev=>{const id=ev.target.id;
  if(id=="rcp"){await copiar(txt);aviso("Resumo copiado.")}
  if(id=="rwa"){const n=String(D.zapCliente||"").replace(/\D/g,"");window.open("https://wa.me/"+(n?waNum(n):"")+"?text="+encodeURIComponent(txt),"_blank")}
  if(id=="rcl")d.close()};
 d.showModal()}
async function listar(){const d=$("#dlg"),c=$("#dlgc");c.innerHTML="Carregando…";if(!d.open)d.showModal();
 try{const L=await FB.list();
  c.innerHTML=`<h3 style="margin-top:0">Minhas propostas</h3>`+(L.length?`<div class=tw><table><tbody>${L.map(x=>`<tr><td><b>${esc(x.cliente)}</b><small style="display:block;color:#666">${x.data?x.data.toLocaleString("pt-BR"):""}${x.expira?" · válida até "+x.expira.toLocaleDateString("pt-BR"):""}</small><td><button type=button data-a=abrir data-id="${x.id}">Abrir</button> <button type=button data-a=link data-id="${x.id}">Link</button> <button type=button data-a=dup data-id="${x.id}">Duplicar</button> <button type=button data-a=del data-id="${x.id}">Apagar</button></tr>`).join("")}</tbody></table></div>`:"<p>Nenhuma proposta salva ainda.</p>")+`<p><button type=button data-a=fechar>Fechar</button></p>`;
  c.onclick=async ev=>{const b=ev.target.closest("button[data-a]");if(!b)return;const id=b.dataset.id,a=b.dataset.a;
   if(a=="fechar"){d.close();return}
   if(a=="link"){await copiar(linkCliente(id));aviso("Link copiado.");return}
   if(a=="del"){if(confirm("Apagar esta proposta? O link enviado ao cliente deixará de funcionar.")){await FB.remove(id);if(CUR.id==id)CUR={id:null,novo:true};listar()}return}
   const r=await FB.load(id);D=r.D;D.validade=r.dias||"";migra();CUR=a=="dup"?{id:null,novo:true}:{id,novo:false};
   LASTDIAG="";save();d.close();editor();render();aviso(a=="dup"?"Cópia aberta: salve para gerar um novo link.":"Proposta aberta.")};
 }catch(e){c.textContent="Erro ao listar: "+(e.code||e.message)}}
window.entrar=async()=>{const m=$("#lmsg");m.textContent="";
 try{await FB.login($("#lemail").value.trim(),$("#lsenha").value)}catch(e){m.textContent="E-mail ou senha incorretos."}};
window.onAuth=u=>{const l=$("#login"),e=$("#ed"),o=$("#out");
 if(!u){l.hidden=false;e.hidden=true;o.hidden=true;return}
 l.hidden=true;e.hidden=false;o.hidden=false;
 if(window._st)return;window._st=1;
 const id=new URLSearchParams(location.search).get("id");
 (id?FB.load(id).then(r=>{D=r.D;D.validade=r.dias||"";migra();CUR={id,novo:false}}).catch(()=>{}):Promise.resolve()).finally(()=>{editor();render()})};
