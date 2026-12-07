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
const perfSel=(i,v)=>`<select data-p="${i}.perfil"><option value="">Não definida</option>${Object.entries(PF).map(([k,f])=>`<option value="${k}"${v==k?" selected":""}>${k}: consulta R$ ${f.cons} · PS R$ ${f.ps} · terapia R$ ${f.ter} · internação R$ ${f.int}</option>`).join("")}</select>`;
function autoPerfil(p){if(!p.perfil&&/^prata ii$/i.test(String(p.nome||"").trim())&&/amil/i.test(p.op||""))p.perfil="B"}
// Cidade do filtro: é a que aparece embaixo do nome do hospital (depois do " — ").
// Nas capitais abaixo, o texto depois do " — " é o bairro: mostra-se só a cidade do começo da linha.
const CAPITAIS=/^(Belo Horizonte|São Paulo|Rio de Janeiro|Brasília|Curitiba|Porto Alegre|Salvador|Recife|Fortaleza|Goiânia|Campinas)$/i;
// Começo de linha que na verdade é pedaço de nome de hospital quebrado na importação
const NAO_E_CIDADE=/^(H |Hosp|Sta |Santa Casa|Casa de |Inst )|-$|^Minas Gerais$/;
// Cidades que chegaram cortadas na importação
const CORRIGE={"Indaia":"Dores do Indaiá","Vitória":"Santa Vitória","Gonçalo do Sapucai":"São Gonçalo do Sapucaí","Sebastiao do Paraiso":"São Sebastião do Paraíso"};
function parseHosp(){return lines(D.hosp).map(r=>{const a=r[0].split(" :: ");let nm=a.pop();const rg=a[0]||"",k=rg.indexOf(" - ");
 let cy=k>0?rg.slice(0,k):rg,sb=k>0?rg.slice(k+3):"";
 const[nome,local]=nm.split(" — ");
 if(CAPITAIS.test(cy)){if(sb==="Minas Gerais")sb=""}
 else if(local||NAO_E_CIDADE.test(rg)){
  const sc=nome.match(/^Sta Casa de Misericórdia de (.+)$/);
  cy=local||(sc?sc[1]:nome);cy=CORRIGE[cy]||cy;sb="";
  if(nome==="MG"&&/-$/.test(rg))nm=`${rg} MG — ${local}`;
 }
 return{nm,cy,sb:cy==="São Paulo"?sb:"",c:r.slice(1)}})}
// Texto embaixo do hospital: em São Paulo, bairro e zona; nas demais, só a cidade
function localHosp(h){return h.cy==="São Paulo"?[h.nm.split(" — ")[1],h.sb].filter(Boolean).join(" · "):h.cy}
const FX=["0-18","19-23","24-28","29-33","34-38","39-43","44-48","49-53","54-58","59+"];
const brl=n=>(+n||0).toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const $=(s,r=document)=>r.querySelector(s);
function waNum(n){n=String(n).replace(/\D/g,"");return n.length>=12&&n.startsWith("55")?n:"55"+n}
function migra(){const o="Um canal direto para resolver o que a operadora costuma empurrar para o call center.",n="Um canal direto para resolver o que a operadora costuma empurrar para o call center, com apoio na solicitação de reembolso, na aprovação de guias e na liberação de consultas.";
 if(typeof D.extras=="string"&&D.extras.includes(o)&&!D.extras.includes("liberação de consultas"))D.extras=D.extras.replace(o,n)}
function lines(t){return String(t||"").split("\n").map(l=>l.trim()).filter(Boolean).map(l=>l.split(";").map(x=>x.trim()))}
function tot(i){const x=D.faixas.reduce((a,f)=>a+(+f.n||0)*(+f.v[i]||0),0);return x>0?x:num(D.planos[i].total)}
function vidas(){const x=D.faixas.reduce((a,f)=>a+(+f.n||0),0);return x>0?x:(+D.vidas||0)}
function num(x){x=String(x??"").trim();if(x.includes(","))x=x.replace(/\./g,"").replace(",",".");return parseFloat(x)||0}
// Coluna da tabela de coparticipação (D.copTab) que vale para o plano: escolhida à mão ou deduzida pelo nome (Bronze, Prata, Ouro, Platinum) e pelo tipo (parcial/total)
function colCop(p,t){const T=D.copTab;if(!T||!T.cols)return null;
 if(p.copCol!==undefined&&p.copCol!==""&&T.cols[+p.copCol])return T.cols[+p.copCol];
 const nz=x=>String(x||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),g=t=="p"?"p":"t",nome=nz(p.nome);
 const dele=T.cols.filter(c=>c.g==g&&(!c.op||nz(p.op).includes(nz(c.op))));
 const em=dele.filter(c=>c.op&&!c.tier&&nome.includes(nz(c.nome)));if(em.length)return em[0];
 const m=nome.match(/platinum|ouro|prata|bronze/);if(!m)return null;
 const ok=dele.filter(c=>c.tier&&nz(c.nome).includes(m[0])),mais=/mais/.test(nome);
 return ok.find(c=>/mais/.test(nz(c.nome))==mais)||ok[0]||null}
function render(){
 D.planos.forEach(autoPerfil);
 const pls=D.planos, T=pls.map((_,i)=>tot(i)), best=T.indexOf(Math.min(...T)), nv=vidas();
 const nm=p=>`${esc(p.op)}<small>${esc(p.nome)}</small>`;
 const head=pls.map(p=>`<th>${nm(p)}`).join("");
 const base=[["Produto","prod"],["Abrangência","abr"],["Acomodação","acom"],["Coparticipação","copart"],["Hospitais credenciados","hosp"],["Laboratórios","labs"],["Reembolso de consulta","remb"]].filter(([l,k])=>pls.some(p=>p[k]));
 const rowsB=base.map(([l,k])=>`<tr><td>${l}${pls.map(p=>`<td>${esc(p[k])}`).join("")}</tr>`).join("")+lines(D.bene).map(r=>`<tr><td>${esc(r[0])}${pls.map((_,i)=>`<td>${esc(r[i+1]||"—")}`).join("")}</tr>`).join("");
 const LEGL=String(D.legenda||LEG).split("\n").map(x=>x.trim()).filter(Boolean).map(x=>{const k=x.indexOf(":");return k>0?[x.slice(0,k).trim(),x.slice(k+1).trim()]:null}).filter(Boolean);
 const used=new Set(String(D.hosp||"").concat(";",D.lab||"").split(/[;,\s]+/));
 let LU=LEGL.filter(([a])=>used.has(a));if(!LU.length)LU=LEGL;
 const legHtml=`<div class=leg>${LU.map(([a,b])=>`<div><b>${esc(a)}</b> ${esc(b)}</div>`).join("")}</div>`;
 const hu=/^\s*(https?:\/\/|[\w./-]+\.(jpe?g|png|webp|avif)\s*$)/i.test(D.hero||"")?String(D.hero).trim().replace(/['"()\s]/g,c=>encodeURIComponent(c)):"";
 const rowsL=lines(D.lab).map(r=>`<tr><td>${esc(r[0])}${pls.map((_,i)=>`<td>${esc(r[i+1]||"não tem")}`).join("")}</tr>`).join("");
 const HRall=parseHosp(),selC=new Set(D.cidSel||[]),HR=selC.size?HRall.filter(h=>selC.has(h.cy)):HRall,fav=new Set(D.fav||[]);
 const rowsH=HR.map(h=>`<tr${fav.has(h.nm)?" class=fav":""} data-c="${esc(h.cy)}" data-s="${esc(h.sb)}" data-n="${esc(h.nm.toLowerCase())}"><td>${esc(h.nm.split(" — ")[0])}${(()=>{const bs=localHosp(h);return bs?`<small style="display:block;color:var(--mut)">${esc(bs)}</small>`:""})()}${fav.has(h.nm)?'<span class=star>★ Escolhido</span>':""}${pls.map((_,i)=>`<td>${esc(h.c[i]||"não tem")}`).join("")}</tr>`).join("");
 const cities=[...new Set(HR.map(h=>h.cy).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
 const filtHtml=`<div class=fl><input id=hq type=search placeholder="Buscar hospital pelo nome" aria-label="Buscar hospital pelo nome">${cities.length>1?`<div class=chips id=hc><button type=button class=on aria-pressed=true data-c="">Todas</button>${cities.map(c=>`<button type=button aria-pressed=false data-c="${esc(c)}">${esc(c)}</button>`).join("")}</div>`:""}<div class=chips id=hs></div><p class=note id=hn></p></div>`;
 const cards=pls.map((p,i)=>`<div class="card ${i==best&&pls.length>1?"best":""}">${i==best&&pls.length>1?'<span class=tag>MENOR PREÇO</span>':""}<small>${esc(p.op)}</small><div><b>${esc(p.nome)}</b></div><div class=big>${brl(T[i])}</div><small>por mês, ${nv?`todas as ${nv} vidas`:"total do grupo"}</small>
 ${[["Produto","prod"],["Acomodação","acom"],["Abrangência","abr"],["Coparticipação","copart"],["Hospitais","hosp"],["Laboratórios","labs"],["Reembolso","remb"]].filter(([l,k])=>p[k]).map(([l,k])=>`<div class=kv><span>${l}</span><span>${esc(p[k])}</span></div>`).join("")}</div>`).join("");
 const rowsF=D.faixas.filter(f=>+f.n>0).map(f=>`<tr><td>${f.f}<td>${f.n}${pls.map((_,i)=>`<td class=r>${brl(f.v[i])}<small style="display:block;color:var(--mut)">${f.n} × ${brl(f.v[i]/1)}</small>`).join("")}</tr>`).join("");
 const cop=p=>{const t=String(p.copart||"").trim();return !t||/^(n|sem)/i.test(t)?"n":/parcial/i.test(t)?"p":"c"};
 const hasCop=pls.some(p=>cop(p)!="n");
 const cost=(p,k)=>{const t=cop(p);if(t=="n")return 0;
  if(D.copTab){const col=colCop(p,t);if(!col)return null;const v=col.v[k];return v===undefined?null:v}
  const f=PF[p.perfil];if(!f)return null;return t=="p"&&k!="ter"?0:f[k]};
 const FV=(D.fav||[]).map(n=>HRall.find(h=>h.nm===n)).filter(Boolean);
 const covd=(h,i)=>{const c=String(h.c[i]||"").trim();return !!c&&!/^n[aã]o tem$/i.test(c)};
 const favN=pls.map((_,i)=>FV.filter(h=>covd(h,i)).length),favMax=Math.max(0,...favN);
 const favHtml=FV.length?`<section><div class=w><h2>Os hospitais que você escolheu</h2><p class=sub>Veja em quais planos cada hospital está na rede.</p>
 <div class=cards>${pls.map((p,i)=>`<div class="card ${favN[i]==favMax&&favMax>0?"best":""}">${favN[i]==favMax&&favMax>0?`<span class=tag>${favMax==FV.length?"COBRE TODOS":"COBRE MAIS"}</span>`:""}<small>${esc(p.op)}</small><div><b>${esc(p.nome)}</b></div><div class=big>${favN[i]} de ${FV.length}</div><small>hospitais escolhidos na rede</small></div>`).join("")}</div>
 <div class=tw><table><thead><tr><th>Hospital${head}</tr></thead><tbody>${FV.map(h=>{const bs=localHosp(h);return`<tr><td>${esc(h.nm.split(" — ")[0])}${bs?`<small style="display:block;color:var(--mut)">${esc(bs)}</small>`:""}${pls.map((_,i)=>covd(h,i)?`<td><b class=ok>✓ ${esc(h.c[i])}</b>`:`<td class=no>não tem`).join("")}</tr>`}).join("")}</tbody></table></div></div></section>`:"";
 const wa=`https://wa.me/${waNum(D.whats)}?text=${encodeURIComponent("Olá "+D.corretor+", vi a proposta e quero seguir com o plano.")}`;
 $("#out").innerHTML=`
 <div class="hero${hu?" img":""}"${hu?` style="--img:url('${hu}')"`:""}><div class=w><small>Proposta para ${esc(D.cliente)}</small><h1>Seu plano de saúde, comparado lado a lado</h1></div></div>
 <section><div class=w><h2>Qual o plano adequado ao seu perfil?</h2><p class=sub>${rowsF?"Valores mensais por faixa etária, já com o total do grupo.":"Valor mensal total do grupo para cada plano."}</p><div class=cards>${cards}</div>
 ${rowsF?`<div class=tw><table><thead><tr><th>Faixa<th>Vidas${head.replace(/<th>/g,"<th class=r>")}</tr></thead><tbody>${rowsF}<tr><td><b>Total mensal</b><td><b>${nv}</b>${T.map((t,i)=>`<td class=r><b style="${i==best?"background:#ffb238;color:#0b0b0b;padding:2px 8px":""}">${brl(t)}</b>`).join("")}</tr></tbody></table></div>`:""} <details style="margin-top:24px"><summary style="cursor:pointer;font-weight:700">Ver quadro comparativo de benefícios</summary><div class=tw style="margin-top:10px"><table><thead><tr><th>Benefício${head}</tr></thead><tbody>${rowsB}</tbody></table></div></details></div></section>
 ${favHtml}
 ${rowsH?`<section><div class=w><h2>Onde você vai ser atendido</h2><p class=sub>Rede credenciada${D.cidade?" em <b>"+esc(D.cidade)+"</b>":""}.</p>${filtHtml}<div class=tw><table><thead><tr><th>Hospital${head}</tr></thead><tbody>${rowsH}</tbody></table></div><p class=note style="margin:20px 0 8px"><b>Significado das siglas</b></p>${legHtml}${rowsL?`<details style="margin-top:18px"><summary style="cursor:pointer;font-weight:700">Ver laboratórios (${lines(D.lab).length})</summary><div class=tw style="margin-top:10px"><table><thead><tr><th>Laboratório${head}</tr></thead><tbody>${rowsL}</tbody></table></div></details>`:""}</div></section>`:""}
 ${hasCop?`<section><div class=w><h2>Vale a pena o plano com coparticipação?</h2><p class=sub>Você paga a mensalidade e, quando usa, só uma parte de cada atendimento, sempre com teto por item. Ajuste as quantidades por ano para a realidade da sua família.</p>
 <div class=tw><table><thead><tr><th>O que costuma acontecer<th class=r>Usos por ano${pls.map(p=>`<th class=r>${nm(p)}<small>teto por uso</small>`).join("")}</tr></thead><tbody>${CE.map(([k,n,q],j)=>`<tr><td>${esc(n)}<td class=r><input type=number min=0 class=q data-q="${j}" value="${q}">${pls.map(p=>{const c=cost(p,k);return`<td class=r>${c===null?"—":c===0?"sem custo":(k=="int"?brl(c)+" fixo":"até "+brl(c))}`}).join("")}</tr>`).join("")}</tbody></table></div>
 <div class=res id=res></div><p class=note>${pls.some(p=>cop(p)=="p")?"Nos planos com coparticipação parcial, a tabela da operadora prevê cobrança apenas nas terapias. ":""}Valores máximos conforme a tabela da operadora: em muitos atendimentos você paga menos que o teto. Estimativa para comparação, sem garantia de uso.</p></div></section>`:""}
 ${lines(D.extras).length?`<section><div class=w><h2>O que você tem conosco, além do plano</h2><p class=sub>Serviços incluídos, sem custo adicional, enquanto o plano estiver ativo.</p><div class=ex>${lines(D.extras).map(r=>{const s=r.join(";"),k=s.indexOf(":");return`<div><b>${esc(k>0?s.slice(0,k):s)}</b><span>${esc(k>0?s.slice(k+1).trim():"")}</span></div>`}).join("")}</div></div></section>`:""}
 <div class=cta><div class=w><h2>Pronto para fechar?</h2><p>Fale com ${esc(D.corretor)} e garanta as condições desta proposta.</p><a class=btn href="${wa}" target=_blank rel=noopener>Chamar no WhatsApp</a></div></div>`;
 if(HR.length){let C="",S="";const q=$("#hq"),rows=[...document.querySelectorAll("#out tr[data-c]")];
  const on=(box,b)=>{box.querySelectorAll("button").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-pressed",x===b)})};
  const apply=()=>{const t=(q.value||"").toLowerCase();let n=0;rows.forEach(r=>{const ok=(!C||r.dataset.c==C)&&(!S||r.dataset.s==S)&&(!t||r.dataset.n.includes(t));r.hidden=!ok;if(ok)n++});$("#hn").textContent=n+" de "+rows.length+" hospitais"};
  const subs=()=>{const c=C||(cities.length==1?cities[0]:"");return c?[...new Set(HR.filter(h=>h.cy==c).map(h=>h.sb).filter(Boolean))]:[]};
  const draw=()=>{const l=subs();$("#hs").innerHTML=l.length>1?`<button type=button class=on aria-pressed=true data-s="">Todas as zonas</button>`+l.map(z=>`<button type=button aria-pressed=false data-s="${esc(z)}">${esc(z)}</button>`).join(""):""};
  $("#out .fl").onclick=ev=>{const b=ev.target.closest("button");if(!b)return;
   if(b.dataset.c!==undefined){C=b.dataset.c;S="";on($("#hc"),b);draw()}else if(b.dataset.s!==undefined){S=b.dataset.s;on($("#hs"),b)}apply()};
  q.oninput=apply;draw();apply()}
 document.querySelectorAll("#out section").forEach((x,i)=>x.classList.add(i%2?"dk":"lt"));
 if(hasCop){
  const calc=()=>{const q=CE.map((_,j)=>+$(`[data-q="${j}"]`).value||0);
   $("#res").innerHTML=pls.map((p,i)=>{const t=cop(p),n=`${esc(p.op)} ${esc(p.nome)}`;
    if(t=="n")return`<div class=kv><span>${n}</span><b>${brl(T[i])} (sem coparticipação)</b></div>`;
    if(cost(p,"cons")===null)return`<div class=kv><span>${n}</span><b>${brl(T[i])} + uso (tabela não definida)</b></div>`;
    const u=CE.reduce((a,[k],j)=>a+q[j]*cost(p,k),0)/12;
    return`<div class=kv><span>${n}: mensalidade + até ${brl(u)}/mês de uso</span><b>até ${brl(T[i]+u)}/mês</b></div>`}).join("")};
  $("#out").querySelectorAll("[data-q]").forEach(i=>i.oninput=calc);calc();
 }
}

