/* Modo lectura fácil: letra máis grande e clara, máis espazo entre liñas e letras.
   Actívase co botón «Aa» do menú. Gárdase neste navegador. */
(function(){
  var cs=document.currentScript,src=cs?cs.getAttribute('src')||'':'';
  var K='lectura-facil',on=false,d=document,h=d.documentElement;
  try{on=localStorage.getItem(K)==='1';}catch(e){}
  var css=
   'html.lf body>*:not(#menu-fijo):not(script):not(style):not(#mf-onbox){zoom:1.15}'+
   'html.lf body,html.lf body *:not(#menu-fijo):not(#menu-fijo *):not(svg):not(svg *):not(canvas){font-family:"Atkinson Hyperlegible",Verdana,Tahoma,"Segoe UI",sans-serif!important}'+
   'html.lf body{line-height:1.65}'+
   'html.lf p,html.lf li,html.lf td,html.lf th,html.lf label,html.lf .q,html.lf .opt,html.lf .fb,html.lf .small,html.lf .mrow,html.lf h1,html.lf h2,html.lf h3,html.lf h4{line-height:1.6!important;letter-spacing:.035em!important;word-spacing:.14em!important;text-align:left}'+
   'html.lf em,html.lf i{font-style:normal}'+
   'html.lf .opt{margin-bottom:10px!important}'+
   'html.lf table td,html.lf table th{padding-top:8px!important;padding-bottom:8px!important}'+
   '#menu-fijo .mf-lf{flex:0 0 auto!important;padding:0 10px!important;font-family:Georgia,serif!important;font-size:15px!important}'+
   '#menu-fijo .mf-lf[aria-pressed="true"]{background:#ffd54a!important;color:#1f2a5c!important}';
  var st=d.createElement('style');st.textContent=css;(d.head||h).appendChild(st);
  var fnt=false;
  function fonte(){if(fnt)return;fnt=true;var l=d.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap';(d.head||h).appendChild(l);}
  function aplica(){h.classList.toggle('lf',on);if(on)fonte();if(b){b.setAttribute('aria-pressed',on?'true':'false');b.title=on?'Lectura fácil: activada (toca para quitala)':'Lectura fácil: letra máis grande e clara';}}
  var n=d.getElementById('menu-fijo'),b=null;
  if(n){b=d.createElement('a');b.href='#';b.className='mf-lf';b.setAttribute('role','button');b.setAttribute('aria-label','Lectura fácil');b.textContent='Aa';
    b.onclick=function(e){e.preventDefault();on=!on;try{localStorage.setItem(K,on?'1':'0');}catch(x){}aplica();};
    var ref=n.querySelector('.mf-on')||n.querySelector('.mf-yo');n.insertBefore(b,ref||null);}
  aplica();
  /* Modo foco: rexistro de saídas e premios por concentración (só nas páxinas de estudo) */
  if(!window.__foco){window.__foco=1;window.FOCO_ESTUDIO_PAG=src.indexOf('../')===0;window.FOCO_ESTUDIO=window.FOCO_ESTUDIO_PAG;var fs=d.createElement('script');fs.src=src.replace(/lectura-facil\.js.*$/,'foco.js');(d.head||h).appendChild(fs);}
})();
