/* Tarjetas, parejas y trucos de memoria, comunes a todas las asignaturas.
   Cada página define window.TARX = {clave:{t:'título', it:[[término, significado, truco], ...]}}
   y, si quiere, window.TRUCOS_M = {'título de misión':'truco'}. */
(function(){
  const W=window;
  const mezcla=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const T=()=>W.TARX||{};
  W.tarxMenu=function(){
    clearAll();
    const S=Object.entries(T());
    shell(`<div class="page"><h2>🧠 Tarjetas y trucos</h2><p class="small">Lo clave del tema, cada cosa con un truco para no olvidarla.</p>
     <h3>🃏 Tarjetas</h3><p class="small">Piensa la respuesta y elige el significado: la tarjeta solo se gira cuando contestas. Las que fallas vuelven a salir.</p>
     ${S.map(([k,v])=>`<button class="mrow" data-c="${k}"><span class="s">🃏</span>${v.t}</button>`).join('')}
     <h3>🔗 Parejas</h3><p class="small">Une cada cosa con su significado, contra el reloj.</p>
     ${S.map(([k,v])=>`<button class="mrow" data-u="${k}"><span class="s">🔗</span>${v.t}</button>`).join('')}
     <button class="mrow" id="tx-all"><span class="s">📋</span>Ver todos los trucos</button></div>`);
    document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>tarxCartas(b.dataset.c));
    document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>tarxUne(b.dataset.u));
    document.getElementById('tx-all').onclick=tarxLista;
  };
  W.tarxLista=function(){
    clearAll();
    const S=Object.values(T()),TM=W.TRUCOS_M||{};
    shell(`<div class="page"><h2>📋 Todos los trucos</h2>
     ${Object.keys(TM).length?`<h3>Por misión</h3><table>${Object.entries(TM).map(([m,t])=>`<tr><td><b>${m}</b></td><td>🧠 ${fmt(t)}</td></tr>`).join('')}</table>`:''}
     ${S.map(v=>`<h3>${v.t}</h3><table>${v.it.map(([w,d,t])=>`<tr><td><b>${fmt(w)}</b></td><td>${fmt(d)}${t?`<br><span class="small">🧠 ${fmt(t)}</span>`:''}</td></tr>`).join('')}</table>`).join('')}
     <button class="alt no-print" id="tx-v">Volver</button></div>`);
    document.getElementById('tx-v').onclick=tarxMenu;
  };
  /* Tarjetas «sin trampa»: hay que elegir el significado antes de ver la vuelta */
  W.cartasQuiz=function(o){
    const F=o.fmt||fmt,gl=o.lang==='gl',L=gl?{piensa:'🤔 Pensa a resposta…',elige:'Escolle o significado',eligeW:'Que palabra é?',bien:'Ben!',mal:'Non. Era:',sig:'Seguinte',quedan:'quedan',fin1:'🔥 Todas á primeira',fin2:'✅ Feito',prim:'Á primeira',rep:'Repasa estas',otras:'Outras 12',vol:'Volver'}
      :{piensa:'🤔 Piensa la respuesta…',elige:'Elige el significado',eligeW:'¿Qué palabra es?',bien:'¡Bien!',mal:'No. Era:',sig:'Siguiente',quedan:'quedan',fin1:'🔥 Todas a la primera',fin2:'✅ Hecho',prim:'A la primera',rep:'Repasa estas',otras:'Otras 12',vol:'Volver'};
    clearAll();
    const pool=o.items,cola=mezcla(pool).slice(0,12),tot=cola.length,mal=new Set(),fallos=[];let sabia=0;
    const fin=()=>{if(sabia&&W.gAward)gAward(Math.max(1,Math.round(sabia/3)),30);
      shell(`<div class="page"><h2>${sabia===tot?L.fin1:L.fin2}</h2><p class="small">${L.prim}: <b>${sabia} de ${tot}</b></p>${fallos.length?`<h3>${L.rep}</h3><table>${fallos.map(c=>`<tr><td><b>${F(c[0])}</b></td><td>${F(c[1])}</td></tr>`).join('')}</table>`:''}<button class="go" id="re">${L.otras}</button><button class="alt" id="mn">${L.vol}</button></div>`);
      document.getElementById('re').onclick=o.again;document.getElementById('mn').onclick=o.back;};
    const paso=()=>{
      if(!cola.length)return fin();
      const c=cola[0],[w,d,t]=c,inv=Math.random()<.35;
      const preg=inv?d:w,resp=inv?w:d;
      const otros=mezcla(pool.filter(x=>x!==c).map(x=>inv?x[0]:x[1]).filter(x=>x!==resp));
      const ops=mezcla([resp,...[...new Set(otros)].slice(0,3)]);
      shell(`<p class="small">${o.titulo} · ${L.quedan} ${cola.length}</p><div class="tx-carta"><div class="tx-w">${F(preg)}</div><div class="tx-d" id="vd" hidden></div></div>
        <p class="small" id="ps">${L.piensa}</p><div class="tx-ops" id="ops" hidden><p class="small"><b>${inv?L.eligeW:L.elige}</b></p>${ops.map((x,i)=>`<button class="opt tx-op" data-i="${i}">${F(x)}</button>`).join('')}</div><div id="fb"></div>`,{pct:Math.round((tot-cola.length)/tot*100)});
      let listo=false,hecho=false;
      later(()=>{listo=true;const p=document.getElementById('ps');if(p)p.hidden=true;const q=document.getElementById('ops');if(q)q.hidden=false;},1800);
      document.querySelectorAll('.tx-op').forEach(b=>b.onclick=()=>{if(!listo||hecho)return;hecho=true;const bien=ops[+b.dataset.i]===resp;
        document.querySelectorAll('.tx-op').forEach(x=>{x.disabled=true;if(ops[+x.dataset.i]===resp)x.classList.add('ok');else if(x===b)x.classList.add('no');});
        const vd=document.getElementById('vd');vd.hidden=false;vd.innerHTML=`<b>${F(w)}</b> = ${F(d)}${t?`<div class="tx-tr">🧠 ${F(t)}</div>`:''}`;vd.parentNode.classList.add('v');
        if(bien){if(!mal.has(c))sabia++;if(W.gNota)gNota(true);ding(true);cola.shift();}
        else{if(!mal.has(c)){mal.add(c);fallos.push(c);}if(W.gNota)gNota(false);ding(false);const x=cola.shift();cola.splice(Math.min(3,cola.length),0,x);}
        document.getElementById('fb').innerHTML=`<div class="fb ${bien?'ok':'no'}" role="status"><strong>${bien?L.bien:L.mal}</strong> ${F(resp)}</div><button class="go" id="nx" ${bien?'':'disabled'}>${L.sig}</button>`;
        const nx=document.getElementById('nx');nx.onclick=paso;if(!bien)later(()=>{nx.disabled=false;nx.focus();},2500);else nx.focus();});
      keyH=null;
    };paso();
  };
  W.tarxCartas=function(k){const set=T()[k];cartasQuiz({titulo:set.t,items:set.it,again:()=>tarxCartas(k),back:tarxMenu});};
  W.tarxUne=function(k){
    clearAll();
    const set=T()[k],all=mezcla(set.it).slice(0,18),rondas=[];for(let j=0;j<all.length;j+=6)rondas.push(all.slice(j,j+6));
    if(rondas.length>1&&rondas[rondas.length-1].length<3){const u=rondas.pop();rondas[rondas.length-1].push(...u);}
    let r=0,ok1=0;const t0=Date.now(),fallos=[];
    const ronda=()=>{
      if(r>=rondas.length){const sg=Math.round((Date.now()-t0)/1000);if(ok1&&W.gAward)gAward(Math.max(1,Math.round(ok1/3)),30);
        shell(`<div class="page"><h2>${ok1===all.length?'🔥 Perfecto':'✅ Hecho'}</h2><p class="small">Parejas a la primera: <b>${ok1} de ${all.length}</b> · Tiempo: <b>${sg} s</b></p>${fallos.length?`<h3>Repasa estas</h3><table>${fallos.map(c=>`<tr><td><b>${fmt(c[0])}</b></td><td>${fmt(c[1])}</td></tr>`).join('')}</table>`:''}<button class="go" id="re">Otra vez</button><button class="alt" id="mn">Volver</button></div>`);
        document.getElementById('re').onclick=()=>tarxUne(k);document.getElementById('mn').onclick=tarxMenu;return;}
      const it=rondas[r],ds=mezcla(it);let sel=null,hechos=0,bloq=false;const mal={};
      shell(`<p class="small">${set.t} · ronda ${r+1} de ${rondas.length}: toca uno y después su pareja. Piensa antes: si fallas, esa pareja queda fallada.</p><div class="tx-une"><div>${it.map((c,j)=>`<button class="tx-uw" data-j="${j}">${fmt(c[0])}</button>`).join('')}</div><div>${ds.map(c=>`<button class="tx-ud" data-w="${it.indexOf(c)}">${fmt(c[1])}</button>`).join('')}</div></div><div id="fb"></div>`,{pct:Math.round(r/rondas.length*100)});
      document.querySelectorAll('.tx-uw').forEach(b=>b.onclick=()=>{if(bloq||b.classList.contains('ok')||b.classList.contains('fx'))return;document.querySelectorAll('.tx-uw').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=+b.dataset.j;});
      document.querySelectorAll('.tx-ud').forEach(b=>b.onclick=()=>{if(bloq||sel===null||b.classList.contains('ok')||b.classList.contains('fx'))return;const w=document.querySelector(`.tx-uw[data-j="${sel}"]`);
        if(+b.dataset.w===sel){b.classList.add('ok');w.classList.remove('sel');w.classList.add('ok');ding(true);if(W.gNota)gNota(true);if(!mal[sel])ok1++;hechos++;
          const t=it[sel][2];document.getElementById('fb').innerHTML=t?`<div class="fb ok" role="status"><strong>${fmt(it[sel][0])}</strong> 🧠 ${fmt(t)}</div>`:'';sel=null;
          if(hechos===it.length)later(()=>{r++;ronda();},1400);}
        else{const j=sel;mal[j]=1;fallos.push(it[j]);ding(false);if(W.gNota)gNota(false);b.classList.add('no');later(()=>b.classList.remove('no'),700);
          const cb=document.querySelector(`.tx-ud[data-w="${j}"]`);w.classList.remove('sel');w.classList.add('fx');cb.classList.add('fx');hechos++;sel=null;bloq=true;
          document.getElementById('fb').innerHTML=`<div class="fb no" role="status"><strong>✗ Esa no. Esta pareja queda fallada:</strong> ${fmt(it[j][0])} = ${fmt(it[j][1])}${it[j][2]?' · 🧠 '+fmt(it[j][2]):''}</div>`;
          later(()=>{bloq=false;if(hechos===it.length){r++;ronda();}},2200);}});
    };ronda();
  };
  /* Añade el truco de cada misión a sus fichas y los botones de acceso */
  W.tarxInit=function(){
    const TM=W.TRUCOS_M||{};
    if(typeof M!=='undefined')M.forEach(m=>{const t=TM[m.t];if(t&&!m.f.some(x=>x[0]==='🧠'))m.f.push(['🧠','Truco: '+t]);});
  };
  const st=document.createElement('style');
  st.textContent='.tx-carta{background:#fff;border:3px solid var(--line,#ccd);border-radius:18px;min-height:220px;padding:22px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;text-align:center;cursor:pointer;margin:10px 0}.tx-carta.v{border-color:var(--main,#3a3a9a)}.tx-w{font-size:28px;font-weight:800}.tx-d{font-size:19px;line-height:1.45}.tx-tr{margin-top:12px;padding:10px 12px;border-radius:12px;background:var(--tint,#eef);font-size:16px}.tx-bt{display:flex;gap:10px}.tx-bt button{flex:1}'+
   '.tx-uw.fx,.tx-ud.fx{border-color:#e0892b!important;background:#fff1e0!important;color:#7a4a12!important;opacity:.75;pointer-events:none}'+
   '.tx-ops{display:flex;flex-direction:column;gap:8px;margin-top:10px}.tx-carta .tx-d{margin-top:12px}'+
   '.tx-une{display:grid;grid-template-columns:minmax(110px,.7fr) 1.3fr;gap:10px}.tx-une>div{display:flex;flex-direction:column;gap:8px}.tx-uw,.tx-ud{background:#fff;border:3px solid var(--line,#ccd);border-radius:12px;padding:10px 12px;text-align:left;font-size:17px;line-height:1.25;min-height:52px;color:inherit}.tx-uw{font-weight:800}.tx-uw.sel{border-color:var(--main,#3a3a9a);background:var(--tint,#eef)}.tx-uw.ok,.tx-ud.ok{background:var(--okbg,#e3f6e5);border-color:var(--ok,#2e8b57);opacity:.75}.tx-ud.no{background:var(--nobg,#fde4e4);border-color:var(--no,#c33)}@media(max-width:520px){.tx-une{grid-template-columns:1fr 1.4fr}.tx-uw,.tx-ud{font-size:15px;padding:8px}}';
  (document.head||document.documentElement).appendChild(st);
})();
