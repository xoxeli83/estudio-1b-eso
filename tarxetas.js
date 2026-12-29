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
     <h3>🃏 Tarjetas</h3><p class="small">Lee, piensa la respuesta y dale la vuelta. Las que fallas vuelven a salir.</p>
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
  W.tarxCartas=function(k){
    clearAll();
    const set=T()[k];let cola=mezcla(set.it).slice(0,12),sabia=0,feitas=0;const tot=cola.length,mal=new Set();
    const fin=()=>{if(sabia&&W.gAward)gAward(Math.max(1,Math.round(sabia/3)),30);
      shell(`<div class="page"><h2>${sabia===tot?'🔥 Todas a la primera':'✅ Hecho'}</h2><p class="small">A la primera: <b>${sabia} de ${tot}</b></p><button class="go" id="re">Otras 12</button><button class="alt" id="mn">Volver</button></div>`);
      document.getElementById('re').onclick=()=>tarxCartas(k);document.getElementById('mn').onclick=tarxMenu;};
    const paso=()=>{
      if(!cola.length)return fin();
      const [w,d,t]=cola[0];let volta=false;
      shell(`<p class="small">${set.t} · quedan ${cola.length}</p><div class="tx-carta" id="ct" role="button" tabindex="0"><div class="tx-w">${fmt(w)}</div><div class="tx-d" hidden>${fmt(d)}${t?`<div class="tx-tr">🧠 ${fmt(t)}</div>`:''}</div><div class="small tx-h">Toca para darle la vuelta</div></div><div class="tx-bt" id="cb" hidden><button class="alt" id="no">❌ No la sabía</button><button class="go" id="si">✅ La sabía</button></div>`,{pct:Math.round(feitas/(tot+mal.size)*100),say:w});
      const ct=document.getElementById('ct');
      const gira=()=>{if(volta)return;volta=true;ct.classList.add('v');ct.querySelector('.tx-d').hidden=false;ct.querySelector('.tx-h').hidden=true;document.getElementById('cb').hidden=false;};
      ct.onclick=gira;ct.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();gira();}};
      document.getElementById('si').onclick=()=>{if(!mal.has(w))sabia++;feitas++;if(W.gNota)gNota(true);ding(true);cola.shift();paso();};
      document.getElementById('no').onclick=()=>{mal.add(w);if(W.gNota)gNota(false);const c=cola.shift();cola.splice(Math.min(3,cola.length),0,c);paso();};
      keyH=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!volta)gira();}else if(volta&&e.key==='ArrowRight')document.getElementById('si').click();else if(volta&&e.key==='ArrowLeft')document.getElementById('no').click();};
    };paso();
  };
  W.tarxUne=function(k){
    clearAll();
    const set=T()[k],all=mezcla(set.it).slice(0,18),rondas=[];for(let j=0;j<all.length;j+=6)rondas.push(all.slice(j,j+6));
    if(rondas.length>1&&rondas[rondas.length-1].length<3){const u=rondas.pop();rondas[rondas.length-1].push(...u);}
    let r=0,ok1=0;const t0=Date.now();
    const ronda=()=>{
      if(r>=rondas.length){const sg=Math.round((Date.now()-t0)/1000);if(ok1&&W.gAward)gAward(Math.max(1,Math.round(ok1/3)),30);
        shell(`<div class="page"><h2>${ok1===all.length?'🔥 Perfecto':'✅ Hecho'}</h2><p class="small">Parejas a la primera: <b>${ok1} de ${all.length}</b> · Tiempo: <b>${sg} s</b></p><button class="go" id="re">Otra vez</button><button class="alt" id="mn">Volver</button></div>`);
        document.getElementById('re').onclick=()=>tarxUne(k);document.getElementById('mn').onclick=tarxMenu;return;}
      const it=rondas[r],ds=mezcla(it);let sel=null,hechos=0;const mal={};
      shell(`<p class="small">${set.t} · ronda ${r+1} de ${rondas.length}: toca uno y después su pareja</p><div class="tx-une"><div>${it.map((c,j)=>`<button class="tx-uw" data-j="${j}">${fmt(c[0])}</button>`).join('')}</div><div>${ds.map(c=>`<button class="tx-ud" data-w="${it.indexOf(c)}">${fmt(c[1])}</button>`).join('')}</div></div><div id="fb"></div>`,{pct:Math.round(r/rondas.length*100)});
      document.querySelectorAll('.tx-uw').forEach(b=>b.onclick=()=>{if(b.classList.contains('ok'))return;document.querySelectorAll('.tx-uw').forEach(x=>x.classList.remove('sel'));b.classList.add('sel');sel=+b.dataset.j;});
      document.querySelectorAll('.tx-ud').forEach(b=>b.onclick=()=>{if(sel===null||b.classList.contains('ok'))return;const w=document.querySelector(`.tx-uw[data-j="${sel}"]`);
        if(+b.dataset.w===sel){b.classList.add('ok');w.classList.remove('sel');w.classList.add('ok');ding(true);if(W.gNota)gNota(true);if(!mal[sel])ok1++;hechos++;
          const t=it[sel][2];document.getElementById('fb').innerHTML=t?`<div class="fb ok" role="status"><strong>${fmt(it[sel][0])}</strong> 🧠 ${fmt(t)}</div>`:'';sel=null;
          if(hechos===it.length)later(()=>{r++;ronda();},1400);}
        else{mal[sel]=1;ding(false);if(W.gNota)gNota(false);b.classList.add('no');later(()=>b.classList.remove('no'),500);}});
    };ronda();
  };
  /* Añade el truco de cada misión a sus fichas y los botones de acceso */
  W.tarxInit=function(){
    const TM=W.TRUCOS_M||{};
    if(typeof M!=='undefined')M.forEach(m=>{const t=TM[m.t];if(t&&!m.f.some(x=>x[0]==='🧠'))m.f.push(['🧠','Truco: '+t]);});
  };
  const st=document.createElement('style');
  st.textContent='.tx-carta{background:#fff;border:3px solid var(--line,#ccd);border-radius:18px;min-height:220px;padding:22px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:12px;text-align:center;cursor:pointer;margin:10px 0}.tx-carta.v{border-color:var(--main,#3a3a9a)}.tx-w{font-size:28px;font-weight:800}.tx-d{font-size:19px;line-height:1.45}.tx-tr{margin-top:12px;padding:10px 12px;border-radius:12px;background:var(--tint,#eef);font-size:16px}.tx-bt{display:flex;gap:10px}.tx-bt button{flex:1}'+
   '.tx-une{display:grid;grid-template-columns:minmax(110px,.7fr) 1.3fr;gap:10px}.tx-une>div{display:flex;flex-direction:column;gap:8px}.tx-uw,.tx-ud{background:#fff;border:3px solid var(--line,#ccd);border-radius:12px;padding:10px 12px;text-align:left;font-size:17px;line-height:1.25;min-height:52px;color:inherit}.tx-uw{font-weight:800}.tx-uw.sel{border-color:var(--main,#3a3a9a);background:var(--tint,#eef)}.tx-uw.ok,.tx-ud.ok{background:var(--okbg,#e3f6e5);border-color:var(--ok,#2e8b57);opacity:.75}.tx-ud.no{background:var(--nobg,#fde4e4);border-color:var(--no,#c33)}@media(max-width:520px){.tx-une{grid-template-columns:1fr 1.4fr}.tx-uw,.tx-ud{font-size:15px;padding:8px}}';
  (document.head||document.documentElement).appendChild(st);
})();
