/* Wspólne dodatki strony i podstron: motyw jasny/ciemny, pasek kontaktu na telefonie */
(()=>{
const D=document,H=D.documentElement,ruch=!matchMedia('(prefers-reduced-motion: reduce)').matches;
// ---- motyw: domyślnie jak w systemie, po kliknięciu wybór zostaje zapamiętany
const mt=D.getElementById('motyw'),sys=matchMedia('(prefers-color-scheme: dark)');
if(mt){
  const ciemny=()=>H.dataset.theme?H.dataset.theme==='dark':sys.matches;
  const opis=()=>{const c=ciemny();mt.classList.toggle('c',c);mt.setAttribute('aria-label',c?'Włącz jasny motyw':'Włącz ciemny motyw')};
  opis();sys.addEventListener('change',opis);
  mt.addEventListener('click',()=>{const nowy=ciemny()?'light':'dark',zm=()=>{H.dataset.theme=nowy;opis()};
    try{localStorage.setItem('motyw',nowy)}catch(e){}
    if(!ruch||!D.startViewTransition)return zm();
    const r=mt.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,p=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
    H.classList.add('zmMotyw');const v=D.startViewTransition(zm);
    v.ready.then(()=>H.animate({clipPath:[`circle(0 at ${x}px ${y}px)`,`circle(${p}px at ${x}px ${y}px)`]},{duration:650,easing:'cubic-bezier(.3,.7,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{});
    v.finished.finally(()=>H.classList.remove('zmMotyw'))});
}
// ---- pasek kontaktu: znika przy formularzu, w stopce i podczas pisania
const pasek=D.getElementById('mbar');
if(pasek){let pole=false;const wid=new Set(),st=()=>{const s=pole||wid.size>0;pasek.classList.toggle('schowany',s);pasek.inert=s};
  if('IntersectionObserver'in window){const o=new IntersectionObserver(l=>{for(const e of l)e.isIntersecting?wid.add(e.target):wid.delete(e.target);st()},{rootMargin:'0px 0px -70px 0px'});
    for(const e of D.querySelectorAll('#form,.konc,footer'))o.observe(e)}
  const pisze=e=>e.matches&&e.matches('input:not([type=range]):not([type=checkbox]),textarea');
  D.addEventListener('focusin',e=>{pole=!!pisze(e.target);st()});D.addEventListener('focusout',()=>{pole=false;st()})}
// ---- rozwijane menu na telefonie i tablecie
const mb=D.getElementById('menuB'),nv=D.getElementById('nav');
if(mb&&nv){mb.hidden=false;nv.classList.add('mob');
  const ust=o=>{nv.classList.toggle('otw',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Zamknij menu':'Menu')};
  mb.addEventListener('click',()=>ust(!nv.classList.contains('otw')));
  D.addEventListener('click',e=>{if(e.target.closest('#menuL a')||!e.target.closest('#nav'))ust(false)});
  D.addEventListener('keydown',e=>{if(e.key==='Escape'&&nv.classList.contains('otw')){ust(false);mb.focus()}})}
// ---- przed i po: przeciąganie po zdjęciu albo strzałki na klawiaturze
for(const s of D.querySelectorAll('.ppo')){const r=s.querySelector('input'),ust=v=>{r.value=v=Math.max(0,Math.min(100,v));s.style.setProperty('--p',v+'%');r.setAttribute('aria-valuetext','Widać '+Math.round(v)+'% zdjęcia sprzed prac')};let on=false;
  const m=e=>{const b=s.getBoundingClientRect();ust((e.clientX-b.left)/b.width*100)};
  r.addEventListener('input',()=>ust(+r.value));ust(50);
  s.addEventListener('pointerdown',e=>{if(e.button)return;on=true;s.setPointerCapture(e.pointerId);if(e.pointerType==='mouse')m(e)});
  s.addEventListener('pointermove',e=>{if(on)m(e)});s.addEventListener('click',m);
  for(const k of['pointerup','pointercancel'])s.addEventListener(k,()=>{on=false})}
// ---- film na podstronie: rusza po kliknięciu, w miejscu zdjęcia
for(const b of D.querySelectorAll('[data-graj]'))b.addEventListener('click',()=>{const v=D.createElement('video');v.src=b.dataset.graj;v.controls=v.loop=v.muted=v.playsInline=true;v.setAttribute('aria-label',b.getAttribute('aria-label').replace('Odtwórz film: ',''));b.replaceWith(v);v.focus();v.play().catch(()=>{})});
})();
