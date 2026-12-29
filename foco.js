/* Modo foco: anota cuándo se sale de la página de estudio (otra pestaña, otra app, minimizar)
   y premia la concentración. El registro se guarda solo en este navegador. */
(function(){
  var d=document,K='foco',ESTUDIO=!!window.FOCO_ESTUDIO&&window.top===window;
  var MIN_SALIDA=5,IDLE=180,HITOS=[[10,1],[20,2],[30,3],[45,4]],COMBO=[[3,1],[6,2],[10,3]],DIAS=[[3,3],[5,5],[7,7]],MIN_DIA=20;
  function hoy(t){var x=t?new Date(t):new Date();return x.getFullYear()+'-'+('0'+(x.getMonth()+1)).slice(-2)+'-'+('0'+x.getDate()).slice(-2);}
  function load(){var s=null;try{s=JSON.parse(localStorage.getItem(K)||'null');}catch(e){}s=s||{};s.log=s.log||[];s.dias=s.dias||{};s.combo=s.combo||0;s.prem=s.prem||{};return s;}
  function save(s){try{s.log=s.log.slice(-250);var ks=Object.keys(s.dias).sort();while(ks.length>60)delete s.dias[ks.shift()];localStorage.setItem(K,JSON.stringify(s));}catch(e){}}
  function dia(s,k){k=k||hoy();return s.dias[k]=s.dias[k]||{s:0,x:0,f:0,m:0,r:0};}
  function mmss(sec){sec=Math.round(sec);var m=Math.floor(sec/60),r=sec%60;return m?(m+' min'+(r?' '+r+' s':'')):r+' s';}
  function pag(){var t=(d.title||'').replace(/\s*[·|–-].*$/,'');return t||location.pathname.split('/').pop();}
  var css='#foco-btn{flex:0 0 auto!important;padding:0 10px!important;white-space:nowrap}'+
   '#foco-btn.on{background:#2e7d5b!important;color:#fff!important}'+
   '.foco-ov{position:fixed;inset:0;z-index:99999;background:rgba(18,24,48,.72);display:flex;align-items:center;justify-content:center;padding:16px}'+
   '.foco-card{background:#fff;color:#1f2a5c;border-radius:18px;max-width:460px;width:100%;max-height:88vh;overflow:auto;padding:22px 20px;font:16px/1.5 system-ui,sans-serif;box-shadow:0 10px 40px rgba(0,0,0,.35)}'+
   '.foco-card h2{margin:0 0 8px;font-size:22px}.foco-card p{margin:8px 0}.foco-card ul{margin:8px 0;padding-left:20px}.foco-card li{margin:4px 0}'+
   '.foco-card button{display:block;width:100%;margin-top:12px;padding:13px;border:0;border-radius:12px;font:700 17px system-ui,sans-serif;cursor:pointer;background:#3b3fa5;color:#fff}'+
   '.foco-card button.sec{background:#e8eaf6;color:#1f2a5c}'+
   '.foco-card table{width:100%;border-collapse:collapse;font-size:14px;margin:6px 0}.foco-card td,.foco-card th{border-bottom:1px solid #e3e6f0;padding:5px 4px;text-align:left}'+
   '.foco-kpi{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.foco-kpi div{background:#f1f3fb;border-radius:12px;padding:8px 10px}.foco-kpi b{display:block;font-size:20px}'+
   '.foco-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99998;background:#1f2a5c;color:#fff;padding:12px 18px;border-radius:14px;font:700 16px system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.3);max-width:90vw;text-align:center}'+
   '@media (prefers-color-scheme:dark){.foco-card{background:#1d2340;color:#eef}.foco-kpi div{background:#2a3157}.foco-card button.sec{background:#2a3157;color:#eef}.foco-card td,.foco-card th{border-color:#333b66}}';
  var st=d.createElement('style');st.textContent=css;(d.head||d.documentElement).appendChild(st);

  function ov(html,btns){cierra();var o=d.createElement('div');o.className='foco-ov';o.id='foco-ov';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');
    var c=d.createElement('div');c.className='foco-card';c.innerHTML=html;o.appendChild(c);
    (btns||[['Cerrar',null]]).forEach(function(b){var e=d.createElement('button');e.textContent=b[0];if(b[2])e.className=b[2];e.onclick=function(){cierra();if(b[1])b[1]();};c.appendChild(e);});
    d.body.appendChild(o);var f=c.querySelector('button');if(f)f.focus();}
  function cierra(){var o=d.getElementById('foco-ov');if(o)o.remove();}
  var tt=null;function toast(t){var e=d.createElement('div');e.className='foco-toast';e.setAttribute('role','status');e.textContent=t;d.body.appendChild(e);clearTimeout(tt);tt=setTimeout(function(){e.remove();},4500);}

  /* ---- premios ---- */
  var propio=false;
  function premio(n,txt){var g=window.gAward;if(typeof g!=='function')return;propio=true;try{g(n);}catch(e){}propio=false;toast('⭐ +'+n+' · '+txt);}

  /* ---- estado de la sesión ---- */
  var racha=0,ultimaAct=Date.now(),salidaEn=null,pausaHasta=0,dados={};
  function marcaAct(){ultimaAct=Date.now();}
  ['pointerdown','keydown','touchstart','wheel'].forEach(function(ev){d.addEventListener(ev,marcaAct,{passive:true,capture:true});});

  function tick(){
    if(d.hidden||Date.now()<pausaHasta)return;
    var s=load(),di=dia(s);
    if(Date.now()-ultimaAct>IDLE*1000){pinta();return;}
    racha++;di.s++;if(racha>di.m)di.m=racha;
    HITOS.forEach(function(h){var k='h'+h[0];if(racha>=h[0]*60&&!dados[k]){dados[k]=1;premio(h[1],h[0]+' min concentrado sin salir 🔥');}});
    if(di.s>=MIN_DIA*60&&!di.ok){di.ok=1;var n=diasSeguidos(s);DIAS.forEach(function(p){var k='d'+p[0]+'_'+hoy();if(n===p[0]&&!s.prem[k]){s.prem[k]=1;save(s);premio(p[1],n+' días seguidos estudiando concentrado 🏆');}});toast('✅ Día de foco conseguido: '+MIN_DIA+' min concentrado hoy');}
    save(s);pinta();
  }
  function diasSeguidos(s){var n=0,x=new Date();for(;;){var k=hoy(x.getTime());if(s.dias[k]&&s.dias[k].ok){n++;x.setDate(x.getDate()-1);}else break;}return n;}

  /* retos seguidos: cada premio de la página sin haber salido suma al combo */
  function envuelve(){var g=window.gAward;if(typeof g!=='function'||g.__foco)return;
    var w=function(n){var r=g.apply(this,arguments);if(!propio&&n>0){var s=load();s.combo++;save(s);
      COMBO.forEach(function(c){if(s.combo===c[0])setTimeout(function(){premio(c[1],c[0]+' retos seguidos sin salir 💪');},900);});}return r;};
    w.__foco=1;window.gAward=w;}

  function sale(){if(Date.now()<pausaHasta)return;salidaEn=Date.now();}
  function vuelve(){
    if(salidaEn===null)return;var seg=(Date.now()-salidaEn)/1000;salidaEn=null;marcaAct();
    if(seg<MIN_SALIDA)return;
    var s=load(),di=dia(s);di.x++;di.f+=Math.round(seg);s.log.push({t:Date.now()-seg*1000,d:Math.round(seg),p:pag(),k:'sale'});
    var combo=s.combo;s.combo=0;save(s);var antes=racha;racha=0;dados={};pinta();
    ov('<h2>👀 Has salido de la página</h2><p>Has estado fuera <b>'+mmss(seg)+'</b>. Queda anotado en el registro de foco.</p>'+
      ((antes>=60||combo>0)?'<p>Tu racha vuelve a cero'+(antes>=60?' (llevabas <b>'+mmss(antes)+'</b>)':'')+(combo>0?' y los retos seguidos también ('+combo+')':'')+'.</p>':'')+
      '<p>Si necesitas un descanso, usa <b>☕ Pausa</b> en el botón 👁️: no cuenta como salida.</p>',[['Vuelvo al estudio',null]]);
  }
  d.addEventListener('visibilitychange',function(){if(!ESTUDIO)return;if(d.hidden)sale();else vuelve();});
  window.addEventListener('pagehide',function(){salidaEn=null;try{sessionStorage.setItem('foco-nav',String(Date.now()));}catch(e){}});

  /* ---- botón del menú y panel ---- */
  var btn=null;
  function pinta(){if(!btn)return;var p=Date.now()<pausaHasta;btn.textContent=ESTUDIO?(p?'☕ '+Math.ceil((pausaHasta-Date.now())/60000)+'′':'👁️ '+Math.floor(racha/60)+'′'):'👁️';
    btn.classList.toggle('on',ESTUDIO&&racha>=600);btn.title=ESTUDIO?'Modo foco: '+mmss(racha)+' concentrado sin salir':'Registro de foco';}
  function panel(){
    var s=load(),di=dia(s),ks=Object.keys(s.dias).sort().reverse().slice(0,7);
    var log=s.log.slice(-40).reverse();
    var h='<h2>👁️ Modo foco</h2><p>La web anota cuándo sales a otra página o app y cuánto tiempo. Tus padres lo pueden ver aquí. Si aguantas concentrado, ganas ⭐ extra.</p>'+
     '<div class="foco-kpi"><div>Ahora sin salir<b>'+mmss(racha)+'</b></div><div>Hoy concentrado<b>'+mmss(di.s)+'</b></div><div>Salidas hoy<b>'+di.x+(di.f?' <small>('+mmss(di.f)+' fuera)</small>':'')+'</b></div><div>Retos seguidos<b>'+s.combo+'</b></div><div>Mejor racha hoy<b>'+mmss(di.m)+'</b></div><div>Días de foco seguidos<b>'+diasSeguidos(s)+'</b></div></div>'+
     '<p><b>Premios extra</b></p><ul><li>10 min sin salir: ⭐ +1 · 20 min: ⭐ +2 · 30 min: ⭐ +3 · 45 min: ⭐ +4</li><li>3 retos seguidos sin salir: ⭐ +1 · 6: ⭐ +2 · 10: ⭐ +3</li><li>Día de foco = '+MIN_DIA+' min concentrado. 3 días seguidos: ⭐ +3 · 5: ⭐ +5 · 7: ⭐ +7</li></ul>'+
     '<p><b>Últimos días</b></p><table><tr><th>Día</th><th>Concentrado</th><th>Salidas</th><th>Fuera</th></tr>'+ks.map(function(k){var x=s.dias[k];return '<tr><td>'+k.slice(8)+'/'+k.slice(5,7)+(x.ok?' ✅':'')+'</td><td>'+Math.round(x.s/60)+' min</td><td>'+x.x+'</td><td>'+mmss(x.f)+'</td></tr>';}).join('')+'</table>'+
     '<p><b>Registro</b> (últimas salidas y pausas)</p>'+(log.length?'<table><tr><th>Cuándo</th><th>Qué</th><th>Tiempo</th></tr>'+log.map(function(e){var x=new Date(e.t);return '<tr><td>'+('0'+x.getDate()).slice(-2)+'/'+('0'+(x.getMonth()+1)).slice(-2)+' '+('0'+x.getHours()).slice(-2)+':'+('0'+x.getMinutes()).slice(-2)+'</td><td>'+(e.k==='pausa'?'☕ Pausa':'🚪 Salió')+' · '+String(e.p).replace(/</g,'&lt;')+'</td><td>'+mmss(e.d)+'</td></tr>';}).join('')+'</table>':'<p>Sin salidas anotadas. 👌</p>')+
     '<p style="font-size:13px;opacity:.75">El registro se guarda solo en este dispositivo y navegador.</p>';
    var b=[];
    if(ESTUDIO&&Date.now()>=pausaHasta)b.push(['☕ Pausa de 5 min (no cuenta como salida)',pausa,'sec']);
    b.push(['Cerrar',null]);ov(h,b);
  }
  function pausa(){if(racha<15*60&&!confirmaPausa())return;pausaHasta=Date.now()+5*60000;var s=load();s.log.push({t:Date.now(),d:300,p:pag(),k:'pausa'});save(s);pinta();toast('☕ Pausa de 5 min. Tu racha te espera.');
    setTimeout(function(){pausaHasta=0;marcaAct();pinta();if(ESTUDIO)ov('<h2>⏰ Fin de la pausa</h2><p>A por el siguiente reto. Tu racha sigue en <b>'+mmss(racha)+'</b>.</p>',[['Vamos',null]]);},5*60000);}
  function confirmaPausa(){ov('<h2>☕ Pausa</h2><p>Las pausas se ganan: necesitas <b>15 min concentrado</b> seguidos. Llevas <b>'+mmss(racha)+'</b>.</p>',[['Sigo estudiando',null]]);return false;}

  function aviso(){var s=load();if(s.visto===hoy())return;s.visto=hoy();save(s);
    ov('<h2>👁️ Modo foco activado</h2><ul><li>Si sales a otra página o app, <b>queda anotado</b> (hora y tiempo fuera) y tus padres lo ven.</li><li>Si aguantas concentrado, ganas <b>⭐ extra</b>: a los 10, 20, 30 y 45 min.</li><li>Retos seguidos sin salir y días seguidos de foco también dan premio.</li><li>¿Necesitas aire? <b>☕ Pausa</b> de 5 min en el botón 👁️ cuando lleves 15 min.</li></ul>',[['Entendido, a por ello',null]]);}


  /* ---- Anti-trampas: pensar antes de contestar, leer los fallos y escribir de verdad ---- */
  var EST_PAG=!!window.FOCO_ESTUDIO_PAG,bloqHasta=0;
  function aviso2(t){toast(t);}
  function antiTrampas(){
    try{if(typeof OPT_DELAY!=='undefined'&&OPT_DELAY<1600)OPT_DELAY=1600;}catch(e){}
    /* pegar texto: no */
    ['paste','drop'].forEach(function(ev){d.addEventListener(ev,function(e){var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA')){e.preventDefault();aviso2('✍️ Aquí hay que escribirlo tú, sin pegar.');}},true);});
    /* tras un fallo: unos segundos para leer la explicación */
    d.addEventListener('click',function(e){if(Date.now()<bloqHasta){var b=e.target.closest&&e.target.closest('#fb button,#nx,.go');if(b){e.preventDefault();e.stopImmediatePropagation();}}},true);
    d.addEventListener('keydown',function(e){if(Date.now()<bloqHasta&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopImmediatePropagation();}},true);
    /* ver el modelo solo después de escribir algo de verdad */
    d.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#ok');if(!b)return;var ta=d.querySelector('textarea#ans');if(ta&&ta.value.trim().replace(/\s+/g,' ').length<15){e.preventDefault();e.stopImmediatePropagation();aviso2('✍️ Escribe primero tu respuesta (al menos una frase).');ta.focus();}},true);
    var norm=function(x){return String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/<[^>]+>/g,' ').replace(/[^a-z0-9ñ]+/g,' ').trim();};
    function parecido(resp,modelo){var m=norm(modelo).split(' ').filter(function(w){return w.length>=4;});if(!m.length)return 1;var r=' '+norm(resp)+' ',u={},n=0,t=0;m.forEach(function(w){if(u[w])return;u[w]=1;t++;if(r.indexOf(' '+w.slice(0,Math.max(4,w.length-2)))>=0)n++;});return n/t;}
    var vistos=new WeakSet();
    new MutationObserver(function(){
      var no=d.querySelector('.fb.no');
      if(no&&!vistos.has(no)){vistos.add(no);bloqHasta=Date.now()+2500;var bs=d.querySelectorAll('#fb button,#nx');bs.forEach(function(b){b.style.opacity='.45';});setTimeout(function(){bs.forEach(function(b){b.style.opacity='';});},2500);}
      var ae=d.querySelector('.autoev');
      if(ae&&!vistos.has(ae)){vistos.add(ae);var ta=d.querySelector('textarea#ans')||d.querySelector('#ans'),mo=d.querySelector('.modelo');
        if(ta&&mo){var p=parecido(ta.value,mo.textContent),sb=d.getElementById('sb'),sr=d.getElementById('sr');
          if(p<.3&&sb){sb.disabled=true;sb.style.opacity='.4';if(sr&&p<.15){sr.disabled=true;sr.style.opacity='.4';}
            var nota=d.createElement('p');nota.className='small';nota.textContent='🔎 Tu respuesta se parece poco al modelo ('+Math.round(p*100)+' %). Para marcar «Bien» tiene que incluir las ideas clave.';ae.parentNode.insertBefore(nota,ae);}}}
      d.querySelectorAll('button').forEach(function(b){if(vistos.has(b))return;if(b.textContent.trim()==='¡Hecho!'||b.textContent.trim()==='Feito!'||b.textContent.trim()==='¡Feito!'){vistos.add(b);var s=45,lab=b.textContent.trim();b.disabled=true;b.textContent=lab+' ('+s+')';var iv=setInterval(function(){s--;if(!b.isConnected){clearInterval(iv);return;}if(s<=0){clearInterval(iv);b.disabled=false;b.textContent=lab;}else b.textContent=lab+' ('+s+')';},1000);}});
    }).observe(d.body,{childList:true,subtree:true});
  }
  function init(){
    var n=d.getElementById('menu-fijo');
    if(n){btn=d.createElement('a');btn.href='#';btn.id='foco-btn';btn.setAttribute('role','button');btn.setAttribute('aria-label','Modo foco');
      btn.onclick=function(e){e.preventDefault();panel();};var ref=n.querySelector('.mf-lf')||n.querySelector('.mf-on')||n.querySelector('.mf-yo');n.insertBefore(btn,ref||null);}
    pinta();
    if(EST_PAG)antiTrampas();
    if(!ESTUDIO)return;
    envuelve();setTimeout(envuelve,1500);
    setInterval(tick,1000);
    setTimeout(aviso,600);
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init);else init();
})();
