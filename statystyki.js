/* Statystyki odwiedzin (Umami): bez cookies i bez danych z formularza.
   Do Umami trafia adres podstrony, źródło wejścia i nazwy kliknięć. Treść formularza, kwoty i link do wyceny nie są wysyłane.
   Własne urządzenie wyłącza się z liczenia adresem https://domhart.pl/?licznik=nie, a włącza ?licznik=tak */
(()=>{
const ID='64595991-e442-4896-af70-3e6aa2e87c3c',SKRYPT='https://cloud.umami.is/script.js'; // identyfikator strony z panelu Umami; pusty = nic nie jest liczone
const D=document,$=i=>D.getElementById(i);
// adres z chwili wejścia, bo kalkulator po wczytaniu wyceny z linku czyści parametry
let wejscie=location.href;try{wejscie=performance.getEntriesByType('navigation')[0].name||wejscie}catch(e){}
const q=new URL(wejscie).searchParams;

const licznik=q.get('licznik');
if(licznik==='nie'||licznik==='tak'){
  let t=licznik==='nie'?'To urządzenie nie jest już liczone w statystykach.':'To urządzenie jest znowu liczone w statystykach.';
  try{licznik==='nie'?localStorage.setItem('umami.disabled','1'):localStorage.removeItem('umami.disabled')}catch(e){t='Przeglądarka nie pozwala tego zapamiętać. Wyłącz tryb prywatny i spróbuj ponownie.'}
  const p=D.createElement('p');p.setAttribute('role','status');p.textContent=t;
  p.style.cssText='position:fixed;z-index:999;left:50%;top:84px;transform:translateX(-50%);width:max-content;max-width:calc(100vw - 32px);margin:0;padding:14px 20px;border-radius:12px;background:#17181a;color:#fff;font-size:16px;box-shadow:0 8px 30px #0006';
  D.body.append(p);setTimeout(()=>p.remove(),8000)}

let wylaczone=false;try{wylaczone=!!localStorage.getItem('umami.disabled')}catch(e){}
if(!ID||wylaczone||location.hostname!=='domhart.pl'||navigator.webdriver)return;

// z adresu zostają tylko oznaczenia kampanii (utm_...), bez konfiguracji domu i identyfikatorów z reklam
const utm=new URLSearchParams([...q].filter(([k])=>k.startsWith('utm_'))).toString();
const adres=location.pathname.replace(/index\.html$/,'')+(utm?'?'+utm:'');
let kolejka=[];
const wyslij=(name,data)=>kolejka?kolejka.push([name,data]):umami.track(p=>({...p,url:adres,referrer:(p.referrer||'').split(/[?#]/)[0],...(name?{name,data}:{})}));
const raz=new Set(),jeden=(n,d)=>{const k=n+JSON.stringify(d||'');if(!raz.has(k)){raz.add(k);wyslij(n,d)}};

wyslij(); // wejście na stronę
const s=D.createElement('script');s.src=SKRYPT;s.async=true;
for(const [k,v] of Object.entries({websiteId:ID,autoTrack:'false',domains:'domhart.pl',doNotTrack:'true'}))s.dataset[k]=v;
s.onload=()=>{if(!window.umami)return;const k=kolejka;kolejka=null;for(const x of k)wyslij(...x)};
D.head.append(s);

// ---- kliknięcia
const tekst=b=>b.textContent.replace(/\s+/g,' ').trim().slice(0,80);
const WYBOR={typy:'Typ domu',segTyp:'Kondygnacje',segGar:'Garaż',zakres:'Zakres',dodB:'Dodatki'};
D.addEventListener('click',e=>{const b=e.target.closest?.('a,button');if(!b)return;const h=b.getAttribute('href')||'';
  if(h.startsWith('tel:'))return wyslij('Klik: telefon');
  if(h.includes('wa.me/'))return wyslij('Klik: WhatsApp');
  if(h.startsWith('mailto:'))return wyslij('Klik: e-mail');
  if(b.id==='cpPdf')return wyslij('Kalkulator: PDF');
  if(b.id==='cpLink')return wyslij('Kalkulator: skopiował link');
  if(b.id==='mDet'||b.id==='szczD')return jeden('Kalkulator: szczegółowa wycena');
  if(b.id==='tabViz')return e.isTrusted&&jeden('Kalkulator: wizualizacja domu'); // bez kliknięć skryptu, gdy model 3D nie ruszy
  if(b.dataset.film)return jeden('Obejrzał film');
  if(b.dataset.full)return jeden('Otworzył zdjęcia');
  const g=b.closest('#typy,#segTyp,#segGar,#kalkPanel #zakres,#dodB');
  if(g&&b.getAttribute('aria-pressed')!=='true')wyslij('Kalkulator: wybór',{[WYBOR[g.id]]:tekst(b)})},true);
D.addEventListener('toggle',e=>{if(e.target.matches?.('details[open]')&&e.target.closest('#pytania'))jeden('Przeczytał pytanie',{pytanie:tekst(e.target.querySelector('summary'))})},true);

// ---- kalkulator i formularz: patrzymy na stan strony, więc kod kalkulatora o statystykach nic nie wie
const kP=$('kalkPanel'),fOk=$('fOk'),form=$('form');
if(kP){
  const otwarty=()=>{if(!kP.hidden)jeden('Kalkulator: otwarty',{skad:q.get('w')==='1'?'link do wyceny':'przycisk'})};otwarty();
  new MutationObserver(l=>{otwarty();if(!kP.hidden&&l.some(m=>m.attributeName==='data-krok'))jeden('Kalkulator: krok '+kP.dataset.krok)}).observe(kP,{attributes:true,attributeFilter:['hidden','data-krok']});
  $('box3d')?.addEventListener('pointerdown',()=>jeden('Kalkulator: obracał model 3D'))}
if(form)form.addEventListener('focusin',()=>jeden('Formularz: zaczął pisać'));
if(fOk)new MutationObserver(()=>{if(!fOk.hidden)wyslij('Formularz: wysłany',{wizja:/wizję/.test(fOk.textContent)?'tak':'nie'})}).observe(fOk,{attributes:true,attributeFilter:['hidden']});

// ---- obejrzane części strony: liczą się po 1,5 sekundy na środku ekranu
const CZESC={kalkulator:'Kalkulator',uslugi:'Budowa domów',realizacje:'Realizacje',proces:'Jak pracujemy','robimy-tez':'Robimy też',pytania:'Pytania',kontakt:'Kontakt','przed-po':'Przed i po',zdjecia:'Zdjęcia',filmy:'Filmy',zakres:'Zakres prac',koszt:'Koszt',cena:'Cena'};
if('IntersectionObserver'in window){const czeka=new Map(),o=new IntersectionObserver(l=>{for(const {target:t,isIntersecting:w} of l){clearTimeout(czeka.get(t));if(w)czeka.set(t,setTimeout(()=>{o.unobserve(t);jeden('Obejrzał część strony',{czesc:CZESC[t.id]||t.id})},1500))}},{rootMargin:'-50% 0px -50% 0px'});
  for(const e of D.querySelectorAll('section.band[id]'))o.observe(e)}

// ---- czas z otwartą kartą, wysyłany przy wyjściu lub przełączeniu karty
let od=D.hidden?0:performance.now(),razem=0,ostatnio=0;
D.addEventListener('visibilitychange',()=>{if(!D.hidden){od=performance.now();return}
  if(od)razem+=(performance.now()-od)/1000;od=0;if(razem-ostatnio<3)return;ostatnio=razem;
  wyslij('Koniec oglądania',{czas:razem<10?'do 10 s':razem<30?'10-30 s':razem<60?'30-60 s':razem<180?'1-3 min':razem<600?'3-10 min':'ponad 10 min'})});
})();
