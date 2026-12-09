const demo={cliente:"Flávia",corretor:"Wilson Nunes",whats:"5511978854651",cidade:"São Paulo",
planos:[{op:"Amil Saúde",nome:"Prata II QP",acom:"Apartamento",abr:"Nacional",copart:"Sim",remb:"Não"},{op:"Amil Saúde",nome:"Prata QC",acom:"Enfermaria",abr:"Nacional",copart:"Sim",remb:"Não"},{op:"Amil Saúde",nome:"Bronze QC (exemplo)",acom:"Enfermaria",abr:"Regional",copart:"Sim",remb:"Não"}],
faixas:FX.map((f,i)=>({f,n:i==0||i==6?2:0,v:[i==0?224.94:i==6?558.29:0,i==0?235.92:i==6?583.44:0,i==0?198.4:i==6?489.9:0]})),
bene:"Seguro viagem internacional; Não; Não; Não\nDesconto em farmácias; Sim; Sim; Sim\nAplicativo digital; Sim; Sim; Sim",
hosp:"Hospital Santa Catarina; HOSP; HOSP; HOSP\nHospital Samaritano - Higienópolis; HOSP; HOSP; não tem\nHospital Leforte - Unidade Morumbi; HOSP; não tem; não tem",
ev:"Consultas médicas; 30; 12\nExames simples; 24.97; 6\nExames de sangue e urina; 3.42; 26\nExames grandes (ressonância, tomografia); 110; 1\nSessões (fisio, fono, nutrição); 28.79; 3",
extras:"Serviço de concierge, sem custo: Um canal direto para resolver o que a operadora costuma empurrar para o call center, com apoio na solicitação de reembolso, na aprovação de guias e na liberação de consultas.\nGestão ativa da carteira: Análise anual de preço para manter sempre o melhor plano.\nApoio na declaração de imposto de renda: Auxílio com informes e comprovantes do plano."};
D=demo;
try{const s=localStorage.getItem("prop_v2");if(s)D=JSON.parse(s)}catch(e){}
migra();
function refreshFav(){const b=$("#favl");if(!b)return;const f=new Set(D.fav||[]),HL=parseHosp();
 b.innerHTML=HL.length?HL.map(h=>`<label data-n="${esc(h.nm.toLowerCase())}"><input type=checkbox data-fav="${esc(h.nm)}"${f.has(h.nm)?" checked":""}> ${esc(h.nm)}</label>`).join(""):"<small>Importe a rede credenciada para escolher hospitais.</small>"}
// Lê a tabela "Regras de Coparticipação" colada da cotação
function parseCopAmil(t){
 const s=String(t||"").replace(/\s+/g," ").trim();
 const LB=[["cons",/Consultas eletivas/],["ps",/Consultas PS/],["eb",/Exames b[áa]sicos/],["ee",/Exames especiais/],["pb",/Procedimentos b[áa]sicos/],["pe",/Procedimentos especiais/],["ter",/Fisioterapia/],["fono",/Fonoaudiologia/],["nut",/Nutri[cç][aã]o/],["psi",/Psicoterapia/],["to",/Terapia ocupacional/],["int",/Interna[cç][aã]o\*?/]];
 const pos=LB.map(([k,r])=>{const m=r.exec(s);return m?{k,i:m.index,e:m.index+m[0].length}:null});
 if(pos.some(x=>!x))return null;
 let pre=s.slice(0,pos[0].i);const ip=pre.lastIndexOf("Procedimentos");if(ip<0)return null;
 let head=pre.slice(ip+13);const ordem=[head.search(/Parcial/i),head.search(/Total/i)];
 head=head.replace(/Coparticipa[cç][aã]o\s+(Parcial|Total)/gi," ").replace(/\s+/g," ").trim();
 const nomes=head.split(/(?<=Platinum)\s+|(?<=Ouro)\s+(?=Platinum|Bronze)|(?<=Mais)\s+(?=Prata|Platinum)/).map(x=>x.trim().replace(/,$/,"")).filter(Boolean);
 const n=nomes.length;if(n<2)return null;
 const TK=/(?:^|\s)(-)(?=\s|$)|\d+%\s*limitado a\s*R\$\s*([\d.]+,\d{2})|R\$\s*([\d.]+,\d{2})/g;
 const rows={};
 for(let q=0;q<pos.length;q++){const seg=s.slice(pos[q].e,q+1<pos.length?pos[q+1].i:s.length),v=[];let m;TK.lastIndex=0;
  while((m=TK.exec(seg))&&v.length<n)v.push(m[1]?0:num(m[2]||m[3]));
  if(v.length<n)return null;rows[pos[q].k]=v}
 let g=ordem[0]>=0&&(ordem[1]<0||ordem[0]<ordem[1])?"p":"t";
 const op=/amil/i.test(s)?"Amil":"";
 const cols=nomes.map((nm,j)=>{const c={g,op,tier:1,nome:nm,v:{}};
  ["cons","ps","eb","ee","pb","pe","int"].forEach(k=>c.v[k]=rows[k][j]);
  c.v.ter=Math.max(rows.ter[j],rows.fono[j],rows.nut[j],rows.psi[j],rows.to[j]);
  if(/platinum/i.test(nm)&&g=="p"&&j<n-1)g="t";return c});
 return{cols}}
// SulAmérica: Linha | Procedimentos | Coparticipação | Direto Clássico Especial Executivo (linhas 515 e 506)
function parseCopSul(t){
 const s=String(t||"").replace(/\s+/g," ").trim();
 const h=s.match(/Procedimentos Coparticipa[cç][aã]o ((?:[^\d\s]+ ){2,6}?)(?=\d{3} )/);if(!h)return null;
 const nomes=h[1].trim().split(" "),n=nomes.length,V="(?:-|R\\$ ?[\\d.]+,\\d{2})";
 const re=new RegExp("(\\d{3}) (.+?) (-|\\d+% do valor do evento) ((?:"+V+" ?){"+n+"})","g");
 const KS=[["cons",/Consultas eletivas/i],["ps",/pronto[- ]socorro/i],["eb",/complementares A/i],["ee",/complementares B/i],["pb",/ambulatoriais/i],["ter",/Terapias/i],["int",/Interna/i]];
 const R={};let m;
 while((m=re.exec(s))){const k=(KS.find(([k,r])=>r.test(m[2]))||[])[0];if(!k)continue;
  const v=m[4].trim().split(" ").reduce((a,x)=>{if(x==="-")a.push(null);else if(x==="R$")a.push("$");else if(a[a.length-1]==="$")a[a.length-1]=num(x);else a.push(num(x.replace("R$","")));return a},[]);
  if(v.length!=n)continue;(R[k]=R[k]||{})[m[1]]=v}
 if(!R.cons)return null;
 const base=Object.values(R).some(o=>o["515"])?"515":Object.keys(R.cons)[0],dif=new Set();
 const cols=nomes.map((nm,j)=>{const c={g:"t",op:"SulAmérica",nome:nm,v:{}};
  for(const k in R){const o=R[k],u=o[base]||Object.values(o)[0];c.v[k]=u[j]==null?0:u[j];
   Object.keys(o).forEach(l=>{if(l!==base&&o[l][j]!==u[j])dif.add(nm)})}return c});
 return{cols,nota:"SulAmérica: usei a linha "+base+(dif.size?" (a outra linha difere em "+[...dif].join(", ")+")":" (as linhas são iguais)")}}
function parseCop(t){
 const seg=String(t||"").split(/(?=Regras de Coparticipa[cç][aã]o)/i).filter(x=>x.trim()),cols=[],notas=[];
 (seg.length?seg:[String(t||"")]).forEach(x=>{const r=/Linha\s+Procedimentos/i.test(x)?parseCopSul(x):parseCopAmil(x);
  if(r){cols.push(...r.cols);if(r.nota)notas.push(r.nota)}});
 return cols.length?{cols,nota:notas.join(" ")}:null}
function copRotulo(c){return (c.op?c.op+" · ":"")+(c.g=="p"?"Parcial":"Total")+" · "+c.nome}
function refreshCop(){const b=$("#copsel");if(!b)return;const T=D.copTab;
 $("#copst").textContent=T?T.cols.length+" colunas lidas: "+T.cols.map(copRotulo).join(" | ")+(T.nota?". "+T.nota:""):"Nenhuma tabela lida: o exemplo usa a tabela padrão do sistema.";
 b.innerHTML=T?D.planos.map((p,i)=>`<div><label>${esc(p.op)} ${esc(p.nome)}<select data-copcol="${i}"><option value="">Automática (pelo nome do plano)</option>${T.cols.map((c,j)=>`<option value="${j}"${String(p.copCol)===String(j)?" selected":""}>${esc(copRotulo(c))}</option>`).join("")}</select></label></div>`).join(""):""}
function refreshCidSum(){const s=$("#cids");if(!s)return;const n=(D.cidSel||[]).length;
 s.innerHTML=n?`<b>Aparecem para o cliente (${n}):</b> `+D.cidSel.map(c=>`<button type=button data-cidx="${esc(c)}" title="Remover">${esc(c)} ×</button>`).join(" ")+` <button type=button data-cidclear>Limpar</button>`:"Nenhuma cidade marcada: <b>todas as cidades da rede aparecem</b> para o cliente."}
function refreshCid(){const b=$("#cidl");if(!b)return;
 const cs=[...new Set(parseHosp().map(h=>h.cy).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
 D.cidSel=(D.cidSel||[]).filter(x=>cs.includes(x));const s=new Set(D.cidSel);
 b.innerHTML=cs.length?cs.map(c=>`<label data-n="${esc(c.toLowerCase())}"><input type=checkbox data-cid="${esc(c)}"${s.has(c)?" checked":""}> ${esc(c)}</label>`).join(""):"<small>Importe a rede credenciada para escolher as cidades.</small>";
 const q=($("#cidq")||{}).value;if(q)b.querySelectorAll("label").forEach(l=>l.hidden=!l.dataset.n.includes(q.toLowerCase()));
 refreshCidSum()}
function editor(){
 D.planos.forEach(autoPerfil);
 const e=$("#ed");
 const pl=D.planos.map((p,i)=>`<fieldset><legend>Plano ${i+1}</legend><div class=g>
 ${[["op","Operadora"],["nome","Nome do plano"],["prod","Produto"],["acom","Acomodação"],["abr","Abrangência"],["copart","Coparticipação"],["hosp","Nº de hospitais"],["labs","Nº de laboratórios"],["remb","Reembolso"],["total","Total mensal (se não usar faixas)"]].map(([k,l])=>`<div><label>${l}<input data-p="${i}.${k}" value="${esc(p[k])}"></label></div>`).join("")}<div><label>Tabela de coparticipação${perfSel(i,p.perfil)}</label></div></div><small style="color:#666">Para escolher a tabela, confira no painel o teto de consulta e de pronto-socorro do plano.</small></fieldset>`).join("");
 const fx=`<fieldset><legend>Valores por faixa etária</legend><div class=tw><table><thead><tr><th>Faixa<th>Vidas${D.planos.map((p,i)=>`<th>Valor ${esc(p.nome||"plano "+(i+1))}`).join("")}</tr></thead><tbody>
 ${D.faixas.map((f,j)=>`<tr><td>${f.f}<td><input type=number min=0 class=q data-f="${j}.n" value="${f.n}">${D.planos.map((p,i)=>`<td><input type=number step=.01 min=0 data-f="${j}.v${i}" value="${f.v[i]??0}">`).join("")}</tr>`).join("")}</tbody></table></div></fieldset>`;
 e.innerHTML=`<div class=bar><b>Gerador de propostas · v16</b><button id=add>+ plano</button><button id=rm>− plano</button><button id=sv>Salvar e copiar link</button><button id=rs>Resumo para o cliente</button><button id=ls>Minhas propostas</button><button id=nw>Nova cotação</button><button id=lo>Sair</button><button id=pv>Atualizar prévia</button><span id=msg></span></div>
 <div class=w style="padding-top:20px"><fieldset><legend>Importar cotação completa (recomendado)</legend><p style="margin:0 0 8px;font-size:13px;color:#666">Cole o texto do comparativo enviado pelo painel (cliente, planos, valores por faixa e rede credenciada). Substitui planos, valores e rede.</p><textarea id=cp style="min-height:110px" placeholder="Cole aqui o comparativo completo"></textarea><p><button id=cpbtn type=button>Importar cotação completa</button></p></fieldset><fieldset><legend>Importar por tela do plano (traz nº de hospitais e laboratórios)</legend><p style="margin:0 0 8px;font-size:13px;color:#666">Em cada plano da cotação, clique em "Ver detalhes", selecione a página (Ctrl+A), copie e cole em um campo abaixo. Traz operadora, valores por faixa, vidas, hospitais e laboratórios.</p><div class=g>${[0,1,2].map(i=>`<div><label>Plano ${i+1}<textarea id=pl${i} style="min-height:70px" placeholder="Cole a tela do plano ${i+1}"></textarea></label></div>`).join("")}</div><p><button id=plbtn type=button>Importar planos</button></p></fieldset><fieldset><legend>Importação rápida (só totais, tela da cotação)</legend><p style="margin:0 0 8px;font-size:13px;color:#666">Cole a tela com os cards dos planos. Substitui os planos atuais.</p><div class=g><div><label>Operadora<input id=impop value="Amil Saúde"></label></div></div><textarea id=imp placeholder="Cole aqui o texto copiado da cotação"></textarea><p><button id=impbtn type=button>Importar</button></p></fieldset><fieldset><legend>Imagem de capa (opcional)</legend><div class=g><div><label>Endereço da imagem (ex.: capa.jpg ou https://...)<input data-k="hero" placeholder="capa.jpg" value="${esc(D.hero)}"></label></div></div><p style="margin:4px 0 0;font-size:13px;color:#666">Use uma foto horizontal, com as pessoas à direita e espaço livre à esquerda para o texto. Se o arquivo estiver no mesmo repositório, basta o nome dele.</p></fieldset><fieldset><legend>Cliente e corretor</legend><div class=g>
 ${[["cliente","Nome do cliente"],["cidade","Cidade da rede"],["vidas","Total de vidas (se não usar faixas)"],["corretor","Seu nome"],["whats","Seu WhatsApp (com DDD, com ou sem 55)"],["zapCliente","WhatsApp do cliente (opcional, só para enviar o resumo)"],["validade","Validade do link em dias (vazio = sem prazo)"],["msg","Mensagem para o cliente (opcional, só no resumo)"]].map(([k,l])=>`<div><label>${l}<input data-k="${k}" value="${esc(D[k])}"></label></div>`).join("")}</div></fieldset>
 ${pl}${fx}
 <fieldset><legend>Outros benefícios (um por linha: Benefício; plano 1; plano 2; plano 3)</legend><textarea data-k="bene">${esc(D.bene)}</textarea></fieldset>
 <fieldset><legend>Rede credenciada (Região :: Hospital — bairro; plano 1; plano 2; plano 3. A região é opcional)</legend><textarea data-k="hosp">${esc(D.hosp)}</textarea></fieldset>
 <fieldset><legend>Regras de coparticipação (cole a tabela da cotação)</legend><textarea data-k="copTxt" style="min-height:110px" placeholder="Cole aqui o texto &quot;Regras de Coparticipação&quot; da cotação">${esc(D.copTxt)}</textarea><p id=copst style="font-size:13px;color:#666"></p><div class=g id=copsel></div></fieldset>
 <fieldset><legend>Cidades que aparecem na proposta do cliente</legend><input id=cidq placeholder="Buscar cidade na rede importada (ex.: Ribeirão Preto)"><p id=cids style="font-size:13px;margin:8px 0 0"></p><div id=cidl class=favl></div></fieldset>
 <fieldset><legend>Hospitais de interesse do cliente</legend><input id=favq placeholder="Buscar hospital na rede importada"><div id=favl class=favl></div></fieldset>
 <fieldset><legend>Laboratórios (Nome; plano 1; plano 2; plano 3)</legend><textarea data-k="lab">${esc(D.lab)}</textarea></fieldset>
 <fieldset><legend>Legenda das siglas da rede (SIGLA: descrição, uma por linha)</legend><textarea data-k="legenda" style="min-height:150px">${esc(D.legenda||LEG)}</textarea></fieldset>
 
 <fieldset><legend>Serviços inclusos (Título: descrição)</legend><textarea data-k="extras">${esc(D.extras)}</textarea></fieldset></div>`;
 e.oninput=ev=>{const t=ev.target;
  if(t.dataset.k){D[t.dataset.k]=t.value;if(t.dataset.k=="hosp")refreshCid();if(t.dataset.k=="copTxt"){const r=parseCop(t.value);if(r)D.copTab=r;else if(!t.value.trim())D.copTab=null;refreshCop()}}
  else if(t.dataset.copcol!==undefined){D.planos[t.dataset.copcol].copCol=t.value;refreshCop()}
  else if(t.dataset.cid!==undefined){const n=t.dataset.cid;D.cidSel=(D.cidSel||[]).filter(x=>x!==n);if(t.checked)D.cidSel.push(n);refreshCidSum()}
  else if(t.id=="cidq"){const q=t.value.toLowerCase();document.querySelectorAll("#cidl label").forEach(l=>l.hidden=!!q&&!l.dataset.n.includes(q));return}
  else if(t.dataset.p){const[i,k]=t.dataset.p.split(".");D.planos[i][k]=t.value}
  else if(t.dataset.f){const[j,k]=t.dataset.f.split(".");if(k=="n")D.faixas[j].n=+t.value;else D.faixas[j].v[+k.slice(1)]=+t.value}
  else if(t.dataset.fav!==undefined){const n=t.dataset.fav;D.fav=(D.fav||[]).filter(x=>x!==n);if(t.checked)D.fav.push(n)}
  else if(t.id=="favq"){const q=t.value.toLowerCase();document.querySelectorAll("#favl label").forEach(l=>l.hidden=!!q&&!l.dataset.n.includes(q));return}
  save()};
 refreshFav();refreshCid();refreshCop();
 $("#add",e).onclick=()=>{if(D.planos.length<3){D.planos.push({op:"",nome:"",acom:"",abr:"",copart:"",remb:""});D.faixas.forEach(f=>f.v.push(0));save();editor();render()}};
 $("#rm",e).onclick=()=>{if(D.planos.length>1){D.planos.pop();D.faixas.forEach(f=>f.v.pop());save();editor();render()}};
 $("#cpbtn",e).onclick=()=>{const ct=parseCop($("#cp",e).value);if(ct){D.copTab=ct;const tx=$("#cp",e).value,ir=tx.search(/Regras de Coparticipa/i);D.copTxt=ir>=0?tx.slice(ir):tx}const r=parseCompleta($("#cp",e).value);
  if(!r||!r.planos.length){$("#msg").textContent="Não reconheci o comparativo colado.";return}
  const N=Math.min(3,r.planos.length);r.planos=r.planos.slice(0,N);r.faixas.forEach(x=>x.v=x.v.slice(0,N));
  const so=r.qtds.length&&r.qtds.length==r.faixas.length?{n:r.qtds,amb:false,fromDoc:true}:solveN(r),old=D.planos;
  D.planos=r.planos.map(q=>{const o=old.find(x=>x.nome===q.nome)||{};return{op:q.op,nome:q.nome,prod:q.prod,acom:q.acom,abr:o.abr||"",perfil:o.perfil||"",copart:q.copart,hosp:o.hosp||"",labs:o.labs||"",remb:o.remb||"",total:q.total}});
  D.faixas.forEach(f=>{f.n=0;f.v=D.planos.map(()=>0)});
  r.faixas.forEach((x,k)=>{const f=D.faixas.find(z=>z.f==x.f);if(f){f.v=x.v;f.n=so?so.n[k]:0}});
  D.vidas=so?so.n.reduce((a,b)=>a+b,0):D.vidas;
  if(r.cliente)D.cliente=r.cliente;
  const cs=[...new Set(r.hosp.map(h=>(h.reg||"").split(" - ")[0]).filter(Boolean))];if(cs.length)D.cidade=cs.length==1?cs[0]:cs[0]+" e região";
  const fm=c=>c.slice(0,N).map(z=>z=="-"?"não tem":z).join("; ");
  D.hosp=r.hosp.map(h=>(h.reg?h.reg+" :: ":"")+h.name+(h.b?" — "+h.b:"")+"; "+fm(h.c)).join("\n");
  D.lab=r.lab.map(h=>h.name+"; "+fm(h.c)).join("\n");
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
 e.addEventListener("click",ev=>{const x=ev.target.closest("[data-cidx]");
  if(ev.target.closest("[data-cidclear]")){D.cidSel=[];save();refreshCid()}
  else if(x){D.cidSel=(D.cidSel||[]).filter(c=>c!==x.dataset.cidx);save();document.querySelectorAll("#cidl input").forEach(i=>i.checked=D.cidSel.includes(i.dataset.cid));refreshCidSum()}});
 $("#pv",e).onclick=()=>{refreshFav();refreshCid();refreshCop();render();$("#out").scrollIntoView()};
 $("#sv",e).onclick=async()=>{const u=await salvar();if(u){await copiar(u);aviso("Salva. Link copiado: "+u)}};
 $("#rs",e).onclick=async()=>{const u=await salvar();if(u)abrirResumo(u)};
 $("#ls",e).onclick=listar;
 $("#lo",e).onclick=()=>FB.logout();
 $("#nw",e).onclick=()=>{if(!confirm("Começar uma nova cotação? Os dados atuais do editor serão limpos. As propostas já salvas continuam no ar."))return;
  D={...D,cliente:"",vidas:"",hosp:"",lab:"",fav:[],msg:"",zapCliente:"",validade:"",planos:[{op:"",nome:"",prod:"",acom:"",abr:"",copart:"",hosp:"",labs:"",remb:"",total:0,perfil:""}],faixas:FX.map(f=>({f,n:0,v:[0]}))};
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
function parseCompleta(t){
 const SK=/^(Informativo Referencial|corrigir eventuais|Rede Credenciada|Principais hospitais)/i;
 const L=String(t).replace(/\[([^\]]*)\]\([^)]*\)/g,"$1").split("\n").map(x=>x.trim()).filter(x=>x&&!SK.test(x));
 const ig=L.findIndex(x=>/^Geral\s+/i.test(x)),im=L.findIndex(x=>/^Modalidade\s/i.test(x));
 if(ig<0||im<ig)return null;
 const r={cliente:L.find(x=>!/^\d+\s*x$/i.test(x))||"",qtds:L.slice(0,ig).filter(x=>/^\d+\s*x$/i.test(x)).map(x=>parseInt(x)),planos:[],faixas:[],hosp:[],lab:[]};
 const hd=[L[ig].replace(/^Geral\s+/i,""),...L.slice(ig+1,im)];
 for(let k=0;k<hd.length;k+=2)r.planos.push({nome:hd[k],op:hd[k+1]||"",prod:"",acom:"",copart:"",total:0});
 const n=r.planos.length,V=/^[\d.]+,\d{2}$/,C=/^(?:-|[A-Z]{1,3}[¹²³]?(?:,[A-Z]{1,3}[¹²³]?)*)$/;
 const sp=s=>{const w=s.split(/\s+/).filter(Boolean);if(!w.length||w.length%n)return Array(n).fill("");const z=w.length/n;return r.planos.map((_,i)=>w.slice(i*z,i*z+z).join(" "))};
 let mode="h",tdone=false,buf=[],reg="";const HDR=r.planos.map(q=>q.nome).join(" ");
 for(let k=im;k<L.length;k++){const x=L[k];let m;
  if(/^(Legenda:?|Mais informações)$/i.test(x))break;
  if(/^Modalidade\s/i.test(x)){const p=sp(x.replace(/^Modalidade\s+/i,""));r.planos.forEach((q,i)=>q.prod=p[i]);continue}
  if(/^Acomoda[cç][aã]o\s/i.test(x)){const p=sp(x.replace(/^Acomoda[cç][aã]o\s+/i,""));r.planos.forEach((q,i)=>q.acom=p[i]);continue}
  if(/^Coparticipa[cç][aã]o\s/i.test(x)){const p=sp(x.replace(/^Coparticipa[cç][aã]o\s+/i,""));r.planos.forEach((q,i)=>q.copart=/^sem/i.test(p[i])?"Não":p[i]);continue}
  if(m=x.match(/^(\d+)\s*a\s*(\d+)\s+(.+)$/)){const v=m[3].split(/\s+/);if(v.length==n&&v.every(z=>V.test(z))){r.faixas.push({f:`${+m[1]}-${+m[2]}`,v:v.map(num)});continue}}
  if(m=x.match(/^(\d+)\s*(?:anos\s*)?(?:ou mais|\+)\s+(.+)$/i)){const v=m[2].split(/\s+/);if(v.length==n&&v.every(z=>V.test(z))){r.faixas.push({f:`${+m[1]}+`,v:v.map(num)});continue}}
  if(!tdone&&r.faixas.length){const v=x.split(/\s+/);if(v.length==n&&v.every(z=>V.test(z))){r.planos.forEach((q,i)=>q.total=num(v[i]));tdone=true;continue}}
  if(/^Laborat[óo]rios$/i.test(x)){mode="l";buf=[];continue}
  if(x===HDR)continue;
  const w=x.split(/\s+/);
  if(w.length>=n&&w.slice(-n).every(c=>C.test(c))){const pre=w.slice(0,-n).join(" "),c=w.slice(-n);
   if(mode=="l"){if(pre)r.lab.push({name:pre,c})}
   else{const need=pre?1:2;
    if(buf.length>=need){if(buf.length>need)reg=buf[buf.length-need-1];
     r.hosp.push({name:pre?buf[buf.length-1]:buf[buf.length-2],b:pre||buf[buf.length-1],c,reg})}
    else if(!pre&&buf.length==1)r.hosp.push({name:buf[0],b:"",c,reg})}
   buf=[]}
  else buf.push(x)}
 return r}
function save(){try{localStorage.setItem("prop_v2",JSON.stringify(D))}catch(e){}}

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
 const t=[];t.push("Cotação realizada para:",D.cliente||"","");
 if(D.msg)t.push("Mensagem:",D.msg,"");
 D.planos.forEach((p,i)=>{const c=String(p.copart||"").trim(),r=String(p.remb||"").trim();
  const partes=[p.nome,p.acom,p.abr,!c?"":/^(n|sem)/i.test(c)?"Sem copart.":"Copart. "+c,!r||/^(n|x)/i.test(r)?"":/^s/i.test(r)?"Reembolso":"Reembolso "+r].filter(Boolean);
  t.push(`Opção ${i+1} - ${p.op}`,partes.join(" | "),"Total: R$ "+tot(i).toFixed(2),"")});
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
   const r=await FB.load(id);D=r.D;D.validade=r.dias||"";CUR=a=="dup"?{id:null,novo:true}:{id,novo:false};
   save();d.close();editor();render();aviso(a=="dup"?"Cópia aberta: salve para gerar um novo link.":"Proposta aberta.")};
 }catch(e){c.textContent="Erro ao listar: "+(e.code||e.message)}}
window.entrar=async()=>{const m=$("#lmsg");m.textContent="";
 try{await FB.login($("#lemail").value.trim(),$("#lsenha").value)}catch(e){m.textContent="E-mail ou senha incorretos."}};
window.onAuth=u=>{const l=$("#login"),e=$("#ed"),o=$("#out");
 if(!u){l.hidden=false;e.hidden=true;o.hidden=true;return}
 l.hidden=true;e.hidden=false;o.hidden=false;
 if(window._st)return;window._st=1;
 const id=new URLSearchParams(location.search).get("id");
 (id?FB.load(id).then(r=>{D=r.D;D.validade=r.dias||"";CUR={id,novo:false}}).catch(()=>{}):Promise.resolve()).finally(()=>{editor();render()})};
