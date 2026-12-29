let D={};function setD(x){D=x}
const LEG=`H: Internação hospitalar
H¹: Internação com especialidade e/ou público-alvo diferenciado (verifique com a operadora)
HA: Internação hospitalar adulto
LAB: Laboratório (verifique com a operadora as unidades e procedimentos com cobertura)
M: Maternidade
PA: Pronto atendimento
PS: Pronto-socorro geral
PS¹: Pronto-socorro com especialidade e/ou público-alvo diferenciado (verifique com a operadora)
PSA: Pronto-socorro adulto
PSP: Pronto-socorro infantil e/ou pediátrico`;
const CE=[["cons","Consultas eletivas",12],["ps","Consulta em pronto-socorro",1],["eb","Exames básicos (sangue, raio-x, eletro)",10],["ee","Exames especiais (ressonância, tomografia)",1],["pb","Procedimentos básicos",1],["pe","Procedimentos especiais",0],["ter","Terapias (fisioterapia, fono, nutrição, psicoterapia, T. ocupacional): sessões",12],["int","Internação (valor fixo por internação)",0]];
const PF={A:{cons:30,ps:80,eb:20,ee:100,pb:35,pe:140,ter:60,int:180},B:{cons:30,ps:90,eb:25,ee:110,pb:60,pe:150,ter:60,int:220},C:{cons:55,ps:130,eb:35,ee:130,pb:60,pe:170,ter:70,int:400},D:{cons:90,ps:200,eb:45,ee:150,pb:80,pe:200,ter:90,int:550},E:{cons:100,ps:220,eb:50,ee:160,pb:100,pe:220,ter:100,int:600}};
const perfSel=(i,v)=>{const opt=(val,lab)=>`<option value="${esc(val)}"${v==val?" selected":""}>${esc(lab)}</option>`;
 const NM={cons:"consulta",ps:"PS",ter:"terapia",int:"internação"};
 const g=(D.copT||[]).map((T,ti)=>`<optgroup label="Tabela colada: ${esc(T.tag||"coparticipação")}">${T.cols.map((col,ci)=>opt("T"+ti+":"+ci,col+": "+Object.keys(NM).filter(k=>T.rows[k]).map(k=>NM[k]+" R$ "+T.rows[k].v[ci]).join(" · "))).join("")}</optgroup>`).join("");
 return `<select data-p="${i}.perfil"><option value="">Não definida</option>${g}<optgroup label="Tabelas padrão Amil">${Object.entries(PF).map(([k,f])=>opt(k,k+": consulta R$ "+f.cons+" · PS R$ "+f.ps+" · terapia R$ "+f.ter+" · internação R$ "+f.int)).join("")}</optgroup></select>`};
function autoPerfil(p){if(p.perfil||!/amil|supermed/i.test(p.op||""))return;const n=String(p.nome||"").trim();
 if(/^bronze/i.test(n)&&!/\b(DF|PR)\b/i.test(n))p.perfil="A";else if(/^(prata|ouro)/i.test(n))p.perfil="B";else if(/^platinum/i.test(n))p.perfil="C"}
function pn(p){const d=D.planos.filter(q=>q.nome===p.nome).length>1;return d&&p.copart?p.nome+" · copart. "+String(p.copart).toLowerCase():p.nome}
const STATES=new Set("acre,alagoas,amapa,amazonas,bahia,ceara,distrito federal,espirito santo,goias,maranhao,mato grosso,mato grosso do sul,minas gerais,para,paraiba,parana,pernambuco,piaui,rio de janeiro,rio grande do norte,rio grande do sul,rondonia,roraima,santa catarina,sao paulo,sergipe,tocantins,nenhum".split(","));
const nz=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
function isHead(z){const m=String(z).match(/^(.+) - (.+)$/);return STATES.has(nz(z))||!!(m&&STATES.has(nz(m[2])))}
function parseHosp(){return lines(D.hosp).map(r=>{const a=r[0].split(" :: "),nm=a.pop(),rg=a[0]||"",k=rg.indexOf(" - "),bairro=nm.split(" — ")[1]||"";
  let cy,sb="";
  if(k>0){cy=rg.slice(0,k);sb=rg.slice(k+3);if(STATES.has(nz(sb)))sb=""}
  else cy=bairro||(rg?"Outras cidades":"");
  return{nm,cy,sb,c:r.slice(1)}})}
const cidSort=(a,b)=>a=="São Paulo"?-1:b=="São Paulo"?1:a.localeCompare(b,"pt");
function HRsel(){return parseHosp().filter(h=>!D.cidSel||D.cidSel.includes(h.cy))}
function cidTxt(){const s=D.cidSel;if(!s)return D.cidade||"";if(s.length==1)return s[0];if(s.length>1&&s.length<=3)return s.slice(0,-1).join(", ")+" e "+s[s.length-1];return D.cidade||""}
const FX=["0-18","19-23","24-28","29-33","34-38","39-43","44-48","49-53","54-58","59+"];
const brl=n=>(+n||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=(s,r=document)=>r.querySelector(s);
function waNum(n){n=String(n).replace(/\D/g,"");return n.length>=12&&n.startsWith("55")?n:"55"+n}
function migra(){const o="Um canal direto para resolver o que a operadora costuma empurrar para o call center.",n="Um canal direto para resolver o que a operadora costuma empurrar para o call center, com apoio na solicitação de reembolso, na aprovação de guias e na liberação de consultas.";
 if(typeof D.extras=="string"&&D.extras.includes(o)&&!D.extras.includes("liberação de consultas"))D.extras=D.extras.replace(o,n);
 if(typeof D.hosp=="string"){
  const RD=/^(?:-|[A-Z]{1,3}[¹²³*]?(?:,[A-Z]{1,3}[¹²³*]?)*)$/,CD=w=>RD.test(w)&&/[¹²³*,]/.test(w);let last="";
  D.hosp=D.hosp.split("\n").map(l=>{const k=l.indexOf(" :: ");if(k<0)return l;const rg=l.slice(0,k),m=rg.match(/^(.+?)\s-\s(.+)$/);
   if(m&&m[2].split(/\s+/).every(w=>RD.test(w))&&m[2].split(/\s+/).some(CD))return (last?last+" :: ":"")+l.slice(k+4);
   last=rg;return l}).join("\n")}
 if(typeof D.cidade=="string")D.cidade=D.cidade.replace(/^(.*\be\s+regi[aã]o)\s+e\s+regi[aã]o$/i,"$1")}
function lines(t){return String(t||"").split("\n").map(l=>l.trim()).filter(Boolean).map(l=>l.split(";").map(x=>x.trim()))}
function tot(i){const total=num(D.planos[i].total);if(total>0)return total;return D.faixas.reduce((a,f)=>a+(+f.n||0)*(+f.v[i]||0),0)}
function vidas(){const x=D.faixas.reduce((a,f)=>a+(+f.n||0),0);return x>0?x:(+D.vidas||0)}
function num(x){x=String(x??"").trim();if(x.includes(","))x=x.replace(/\./g,"").replace(",",".");return parseFloat(x)||0}
function render(){
 D.planos.forEach(autoPerfil);
 if(!D.planos.some(p=>p.nome||(+p.total))){$("#out").innerHTML='<p style="padding:60px 20px;text-align:center;color:#666">Cole o comparativo da cotação para ver a prévia da proposta.</p>';return}
 const pls=D.planos, T=pls.map((_,i)=>tot(i)), best=T.indexOf(Math.min(...T)), nv=vidas();
 const nm=p=>`${esc(p.op)}<small>${esc(pn(p))}</small>`;
 const head=pls.map(p=>`<th>${nm(p)}`).join("");
 const base=[["Produto","prod"],["Abrangência","abr"],["Acomodação","acom"],["Coparticipação","copart"],["Hospitais credenciados","hosp"],["Laboratórios","labs"],["Reembolso de consulta","remb"]].filter(([l,k])=>pls.some(p=>p[k]));
 const rowsB=base.map(([l,k])=>`<tr><td>${l}${pls.map(p=>`<td>${esc(p[k])}`).join("")}</tr>`).join("")+lines(D.bene).map(r=>`<tr><td>${esc(r[0])}${pls.map((_,i)=>`<td>${esc(r[i+1]||"—")}`).join("")}</tr>`).join("");
 const LEGL=String(D.legenda||LEG).split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const k=x.indexOf(":");return k>0?[x.slice(0,k).trim(),x.slice(k+1).trim()]:null}).filter(Boolean);
 const used=new Set(String(D.hosp||"").concat(";",D.lab||"").split(/[;,\s]+/));
 let LU=LEGL.filter(([a])=>used.has(a));if(!LU.length)LU=LEGL;
 const legHtml=`<div class=leg>${LU.map(([a,b])=>`<div><b>${esc(a)}</b> ${esc(b)}</div>`).join("")}</div>`;
 const hu=/^\s*(https?:\/\/|[\w./-]+\.(jpe?g|png|webp|avif)\s*$)/i.test(D.hero||"")?String(D.hero).trim().replace(/['"()\s]/g,c=>encodeURIComponent(c)):"";
 const rowsL=lines(D.lab).map(r=>`<tr><td>${esc(r[0])}${pls.map((_,i)=>`<td>${esc(r[i+1]||"não tem")}`).join("")}</tr>`).join("");
 const HR=HRsel(),fav=new Set(D.fav||[]);
 const rowsH=HR.map(h=>`<tr${fav.has(h.nm)?" class=fav":""} data-c="${esc(h.cy)}" data-s="${esc(h.sb)}" data-n="${esc(h.nm.toLowerCase())}"><td>${esc(h.nm.split(" — ")[0])}${(()=>{const bs=[h.nm.split(" — ")[1],h.sb].filter(Boolean).join(" · ");return bs?`<small style="display:block;color:var(--mut)">${esc(bs)}</small>`:""})()}${fav.has(h.nm)?'<span class=star>★ Escolhido</span>':""}${pls.map((_,i)=>`<td>${esc(h.c[i]||"não tem")}`).join("")}</tr>`).join("");
 const cities=[...new Set(HR.map(h=>h.cy).filter(Boolean))].sort(cidSort);
 const filtHtml=`<div class=fl><input id=hq type=search placeholder="Buscar hospital pelo nome" aria-label="Buscar hospital pelo nome">${cities.length>1?`<div class=chips id=hc><button type=button class=on aria-pressed=true data-c="">Todas</button>${cities.map(c=>`<button type=button aria-pressed=false data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>`:""}<div class=chips id=hs></div><p class=note id=hn></p></div>`;
 const cards=pls.map((p,i)=>`<div class="card ${i==best&&pls.length>1?"best":""}">${i==best&&pls.length>1?'<span class=tag>MENOR PREÇO</span>':""}<small>${esc(p.op)}</small><div><b>${esc(pn(p))}</b></div><div class=big>${brl(T[i])}</div><small>por mês, ${nv?(nv==1?"1 vida":`todas as ${nv} vidas`):"total do grupo"}</small>
 ${[["Produto","prod"],["Acomodação","acom"],["Abrangência","abr"],["Coparticipação","copart"],["Hospitais","hosp"],["Laboratórios","labs"],["Reembolso","remb"]].filter(([l,k])=>p[k]).map(([l,k])=>`<div class=kv><span>${l}</span><span>${esc(p[k])}</span></div>`).join("")}</div>`).join("");
 const rowsF=D.faixas.filter(f=>+f.n>0).map(f=>`<tr><td>${f.f}<td>${f.n}${pls.map((_,i)=>`<td class=r>${brl(f.v[i])}<small style="display:block;color:var(--mut)">${f.n} × ${brl(f.v[i]/1)}</small>`).join("")}</tr>`).join("");
 const cop=p=>{const t=String(p.copart||"").trim();return !t||/^(n|sem)/i.test(t)?"n":/parcial/i.test(t)?"p":"c"};
 const hasCop=pls.some(p=>cop(p)!="n");
 const copTab=p=>{const v=String(p.perfil||"");if(/^T\d+:\d+$/.test(v)){const[ti,ci]=v.slice(1).split(":").map(Number),T=(D.copT||[])[ti];return T?k=>{const r=T.rows[k];return r&&r.v[ci]!=null?r.v[ci]:undefined}:null}const f=PF[v];return f?k=>f[k]:null};
 const cost=(p,k)=>{const t=cop(p);if(t=="n")return 0;const g=copTab(p);if(!g)return null;if(t=="p"&&k!="ter")return 0;return g(k)};
 const FV=(D.fav||[]).map(n=>HR.find(h=>h.nm===n)).filter(Boolean);
 const covd=(h,i)=>{const c=String(h.c[i]||"").trim();return !!c&&!/^n[aã]o tem$/i.test(c)};
 const favN=pls.map((_,i)=>FV.filter(h=>covd(h,i)).length),favMax=Math.max(0,...favN);
 const favHtml=FV.length?`<section><div class=w><h2>Os hospitais que você escolheu</h2><p class=sub>Veja em quais planos cada hospital está na rede.</p>
 <div class=cards>${pls.map((p,i)=>`<div class="card ${favN[i]==favMax&&favMax>0?"best":""}">${favN[i]==favMax&&favMax>0?`<span class=tag>${favMax==FV.length?"COBRE TODOS":"COBRE MAIS"}</span>`:""}<small>${esc(p.op)}</small><div><b>${esc(pn(p))}</b></div><div class=big>${favN[i]} de ${FV.length}</div><small>hospitais escolhidos na rede</small></div>`).join("")}</div>
 <div class=tw><table><thead><tr><th>Hospital${head}</tr></thead><tbody>${FV.map(h=>{const bs=[h.nm.split(" — ")[1],h.sb].filter(Boolean).join(" · ");return`<tr><td>${esc(h.nm.split(" — ")[0])}${bs?`<small style="display:block;color:var(--mut)">${esc(bs)}</small>`:""}${pls.map((_,i)=>covd(h,i)?`<td><b class=ok>✓ ${esc(h.c[i])}</b>`:`<td class=no>não tem`).join("")}</tr>`}).join("")}</tbody></table></div></div></section>`:"";
 const wa=`https://wa.me/${waNum(D.whats)}?text=${encodeURIComponent("Olá "+D.corretor+", vi a proposta e quero seguir com o plano.")}`;
 $("#out").innerHTML=`
 <div class="hero${hu?" img":""}"${hu?` style="--img:url('${hu}')"`:""}><div class=w><small>Proposta para ${esc(D.cliente)}</small><h1>Seu plano de saúde, comparado lado a lado</h1></div></div>
 <section><div class=w><h2>Qual o plano adequado ao seu perfil?</h2><p class=sub>${rowsF?"Valores mensais por faixa etária, já com o total do grupo.":"Valor mensal total do grupo para cada plano."}</p><div class=cards>${cards}</div>
 ${rowsF?`<div class=tw><table><thead><tr><th>Faixa<th>Vidas${head.replace(/<th>/g,"<th class=r>")}</tr></thead><tbody>${rowsF}<tr><td><b>Total mensal</b><td><b>${nv}</b>${T.map((t,i)=>`<td class=r><b style="${i==best?"background:#ffb238;color:#0b0b0b;padding:2px 8px":""}">${brl(t)}</b>`).join("")}</tr></tbody></table></div>`:""} <details style="margin-top:24px"><summary style="cursor:pointer;font-weight:700">Ver quadro comparativo de benefícios</summary><div class=tw style="margin-top:10px"><table><thead><tr><th>Benefício${head}</tr></thead><tbody>${rowsB}</tbody></table></div></details></div></section>
 ${favHtml}
 ${rowsH?`<section><div class=w><h2>Onde você vai ser atendido</h2><p class=sub>Rede credenciada${cidTxt()?" em <b>"+esc(cidTxt())+"</b>":""}.</p>${filtHtml}<div class=tw><table><thead><tr><th>Hospital${head}</tr></thead><tbody>${rowsH}</tbody></table></div><p class=note style="margin:20px 0 8px"><b>Significado das siglas</b></p>${legHtml}${rowsL?`<details style="margin-top:18px"><summary style="cursor:pointer;font-weight:700">Ver laboratórios (${lines(D.lab).length})</summary><div class=tw style="margin-top:10px"><table><thead><tr><th>Laboratório${head}</tr></thead><tbody>${rowsL}</tbody></table></div></details>`:""}</div></section>`:""}
 ${hasCop?`<section><div class=w><h2>Vale a pena o plano com coparticipação?</h2><p class=sub>Você paga a mensalidade e, quando usa, só uma parte de cada atendimento, sempre com teto por item. Ajuste as quantidades por ano para a realidade da sua família.</p>
 <div class=tw><table><thead><tr><th>O que costuma acontecer<th class=r>Usos por ano${pls.map(p=>`<th class=r>${nm(p)}<small>teto por uso</small>`).join("")}</tr></thead><tbody>${CE.map(([k,n,q],j)=>`<tr><td>${esc(n)}<td class=r><input type=number min=0 class=q data-q="${j}" value="${q}">${pls.map(p=>{const c=cost(p,k);return`<td class=r>${c==null?"—":c===0?"sem custo":(k=="int"?brl(c)+" fixo":"até "+brl(c))}`}).join("")}</tr>`).join("")}</tbody></table></div>
 <div class=res id=res></div><p class=note>${pls.some(p=>cop(p)=="p")?"Nos planos com coparticipação parcial, a tabela da operadora prevê cobrança apenas nas terapias. ":""}Valores máximos conforme a tabela da operadora: em muitos atendimentos você paga menos que o teto. Estimativa para comparação, sem garantia de uso.</p></div></section>`:""}
 ${lines(D.extras).length?`<section><div class=w><h2>O que você tem conosco, além do plano</h2><p class=sub>Serviços incluídos, sem custo adicional, enquanto o plano estiver ativo.</p><div class=ex>${lines(D.extras).map(r=>{const s=r.join(";"),k=s.indexOf(":");return`<div><b>${esc(k>0?s.slice(0,k):s)}</b><span>${esc(k>0?s.slice(k+1).trim():"")}</span></div>`}).join("")}</div></div></section>`:""}
 <div class=cta><div class=w><h2>Pronto para fechar?</h2><p>Fale com ${esc(D.corretor)} e garanta as condições desta proposta.</p><a class=btn href="${wa}" target=_blank rel=noopener>Chamar no WhatsApp</a></div></div>`;
 if(HR.length){let C="",S="";const q=$("#hq"),rows=[...document.querySelectorAll("#out tr[data-c]")];
  const on=(box,b)=>{box.querySelectorAll("button").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",x===b)})};
  const apply=()=>{const t=(q.value||"").toLowerCase();let n=0;rows.forEach(r=>{const ok=(!C||r.dataset.c==C)&&(!S||r.dataset.s==S)&&(!t||r.dataset.n.includes(t));r.hidden=!ok;if(ok)n++});$("#hn").textContent=n+" de "+rows.length+" hospitais"};
  const subs=()=>C?[...new Set(HR.filter(h=>h.cy==C).map(h=>h.sb).filter(Boolean))]:[];
  const draw=()=>{const l=subs();$("#hs").innerHTML=l.length>1?`<button type=button class=on aria-pressed=true data-s="">Todas as zonas</button>`+l.map(z=>`<button type=button aria-pressed=false data-s="${esc(z)}">${esc(z)}</button>`).join(""):""};
  $("#out .fl").onclick=ev=>{const b=ev.target.closest("button");if(!b)return;
   if(b.dataset.c!==undefined){C=b.dataset.c;S="";on($("#hc"),b);draw()}else if(b.dataset.s!==undefined){S=b.dataset.s;on($("#hs"),b)}apply()};
  q.oninput=apply;apply()}
 document.querySelectorAll("#out section").forEach((x,i)=>x.classList.add(i%2?"dk":"lt"));
 if(hasCop){
  const calc=()=>{const q=CE.map((_,j)=>+$(`[data-q="${j}"]`).value||0);
   $("#res").innerHTML=pls.map((p,i)=>{const t=cop(p),n=`${esc(p.op)} ${esc(pn(p))}`;
    if(t=="n")return`<div class=kv><span>${n}</span><b>${brl(T[i])} (sem coparticipação)</b></div>`;
    if(!copTab(p))return`<div class=kv><span>${n}</span><b>${brl(T[i])} + uso (tabela não definida)</b></div>`;
    const u=CE.reduce((a,[k],j)=>a+q[j]*(cost(p,k)||0),0)/12;
    return`<div class=kv><span>${n}: mensalidade + até ${brl(u)}/mês de uso</span><b>até ${brl(T[i]+u)}/mês</b></div>`}).join("")};
  $("#out").querySelectorAll("[data-q]").forEach(i=>i.oninput=calc);calc();
 }
}

