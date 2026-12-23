/* Wycena jako PDF, składana w całości w przeglądarce. Nic nie jest nigdzie wysyłane.
   Czcionki (Manrope, Instrument Serif, licencja OFL) są w pdf-fonty.json. */
const W=595.28,H=841.89,M=44;
const kol=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255).toFixed(3)).join(' ');
const bajty=s=>{const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;return u};
const jpeg=u=>{const b=atob(u.split(',')[1]);return bajty(b)};
async function logo(){const i=new Image();i.src='logo-poziome-jasne.webp';await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const x=c.getContext('2d');x.fillStyle='#17181a';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0);return {d:jpeg(c.toDataURL('image/jpeg',.93)),w:c.width,h:c.height}}
async function foto(u){const i=new Image();i.src=u;await i.decode();return {d:jpeg(u),w:i.naturalWidth,h:i.naturalHeight}}

export async function zrobPdf(d){
  const [F,lg,dom]=await Promise.all([fetch('pdf-fonty.json').then(r=>{if(!r.ok)throw Error('czcionki');return r.json()}),logo(),d.zdjecie?foto(d.zdjecie).catch(()=>null):null]);
  const strony=[];let s,y;
  const tw=t=>t.replace(/(?<![\p{L}])([aiouwzAIOUWZ]) /gu,'$1\u00a0').replace(/(\d) (tys\.|zł|m²)/g,'$1\u00a0$2');d.zalozenia=d.zalozenia.map(tw);d.uwaga=tw(d.uwaga);
  const gl=(f,t)=>[...t].map(z=>F[f].mapa[z]??F[f].mapa['?']);
  const szer=(f,r,t,o=0)=>gl(f,t).reduce((a,g)=>a+F[f].szer[g],0)*r/1000+o*Math.max(0,[...t].length-1);
  const tekst=(f,r,k,x,yy,t,o=0)=>{s.c.push(`BT /${f} ${r} Tf ${kol(k)} rg ${o} Tc ${x.toFixed(2)} ${(H-yy).toFixed(2)} Td <${gl(f,t).map(g=>g.toString(16).padStart(4,'0')).join('')}> Tj ET`)};
  const prawo=(f,r,k,x,yy,t,o=0)=>tekst(f,r,k,x-szer(f,r,t,o),yy,t,o);
  const pole=(k,x,yy,w,h)=>s.c.push(`${kol(k)} rg ${x.toFixed(2)} ${(H-yy-h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  const obraz=(n,x,yy,w,h)=>s.c.push(`q ${w.toFixed(2)} 0 0 ${h.toFixed(2)} ${x.toFixed(2)} ${(H-yy-h).toFixed(2)} cm /${n} Do Q`);
  const link=(x,yy,w,h,u)=>s.l.push({r:[x,H-yy-h,x+w,H-yy].map(v=>v.toFixed(2)).join(' '),u});
  const lam=(f,r,t,w)=>{const o=[];let b='';for(const q of t.split(' ')){const n=b?b+' '+q:q;if(b&&szer(f,r,n)>w){o.push(b);b=q}else b=n}if(b)o.push(b);return o};
  const akapit=(f,r,k,x,t,w,in_=1.5)=>{for(const l of lam(f,r,t,w)){tekst(f,r,k,x,y,l);y+=r*in_}};
  const stopka=()=>{pole('#d9d4ca',M,H-58,W-2*M,.6);tekst('B',9.5,'#151618',M,H-38,'504 055 546');link(M,H-48,62,14,'tel:+48504055546');
    tekst('B',9.5,'#151618',M+78,H-38,'kontakt@domhart.pl');link(M+78,H-48,100,14,'mailto:kontakt@domhart.pl');tekst('B',9.5,'#151618',M+194,H-38,'domhart.pl');link(M+194,H-48,56,14,'https://domhart.pl/')};
  const nowa=()=>{s={c:[],l:[]};strony.push(s);pole('#17181a',0,0,W,strony.length>1?56:92);const h=strony.length>1?22:32,w=h*lg.w/lg.h;obraz('Lg',M,strony.length>1?17:30,w,h);
    prawo('N',9.5,'#bcbec1',W-M,strony.length>1?32:44,strony.length>1?'Wycena orientacyjna, '+d.data:'Wycena z '+d.data);if(strony.length===1)prawo('N',9.5,'#bcbec1',W-M,59,'Stawki z '+d.stawki);stopka();y=strony.length>1?92:0};
  const miejsce=h=>{if(y+h>H-76){nowa()}};
  const naglowek=t=>{miejsce(60);y+=20;tekst('B',12.5,'#151618',M,y,t);y+=11;pole('#d9d4ca',M,y,W-2*M,.6);y+=17};

  nowa();
  // tytuł i dom
  y=138;tekst('N',29,'#151618',M,y,'Orientacyjna ',-.6);tekst('I',32,'#8a5517',M+szer('N',29,'Orientacyjna ',-.6)+2,y,'wycena domu');
  y=170;const maDom=!!dom,lw=maDom?232:W-2*M,y0=y;
  if(maDom){const w=W-2*M-lw-22,h=w*.68;s.c.push(`q ${(W-M-w).toFixed(2)} ${(H-y0-h).toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re W n`);const k=Math.max(w/dom.w,h/dom.h),dw=dom.w*k,dh=dom.h*k;obraz('Dm',W-M-w-(dw-w)/2,y0-(dh-h)/2,dw,dh);s.c.push('Q');y=y0+h}
  const yd=y;y=y0+9;
  for(const [a,b] of d.dom){tekst('N',9.5,'#5e5f60',M,y,a);const l=lam('B',10.5,b,lw-104);for(const q of l){tekst('B',10.5,'#151618',M+104,y,q);y+=15}y+=6.500}
  y=Math.max(y,yd)+16;
  // cena
  pole('#17181a',M,y,W-2*M,86);tekst('N',9.5,'#bcbec1',M+22,y+24,'Orientacyjny koszt wybranych etapów, brutto');tekst('N',25,'#ffffff',M+22,y+52,d.suma,-.5);tekst('N',9.5,'#bcbec1',M+22,y+71,d.podSuma);y+=100;
  // etapy
  naglowek('Koszt etapów');
  for(const e of d.etapy){miejsce(24);tekst('B',10.5,e.jest?'#151618':'#85868a',M,y,e.nazwa);tekst('N',10,'#5e5f60',M+190,y,e.zakres);prawo(e.jest?'B':'N',10.5,e.jest?'#151618':'#85868a',W-M,y,e.kwota);y+=9;pole('#ebe6dc',M,y,W-2*M,.5);y+=16}
  if(d.materialy.length){miejsce(58+Math.ceil(d.materialy.length/2)*40);naglowek('Co jest policzone');const kw=(W-2*M-24)/2;for(let i=0;i<d.materialy.length;i+=2){const p=d.materialy.slice(i,i+2).map(([a,b])=>[a,lam('B',10,b,kw)]),h=15+Math.max(...p.map(q=>q[1].length))*14+9;miejsce(h);p.forEach(([a,l],n)=>{const x=M+n*(kw+24);tekst('N',9.5,'#5e5f60',x,y,a);l.forEach((q,m)=>tekst('B',10,'#151618',x,y+15+m*14,q))});y+=h}}
  naglowek('Co zakłada ta wycena');
  for(const t of d.zalozenia){const l=lam('N',9.5,t,W-2*M-16);miejsce(l.length*14+4);pole('#8a5517',M,y-3.500,8,.8);for(const q of l){tekst('N',9.5,'#3d3e40',M+16,y,q);y+=14}y+=3}
  const uw=lam('N',9.5,d.uwaga,W-2*M-36),uh=uw.length*14+36;miejsce(uh+14);y+=8;pole('#f2efe9',M,y,W-2*M,uh);pole('#a0651f',M,y,2.5,uh);let yy=y+20;tekst('B',10.5,'#151618',M+18,yy,'To nie jest oferta');yy+=16;for(const q of uw){tekst('N',9.5,'#3d3e40',M+18,yy,q);yy+=14}
  y+=uh+24;miejsce(20);const tl='Otwórz tę wycenę w kalkulatorze';tekst('B',10.5,'#8a5517',M,y,tl);const wl=szer('B',10.5,tl);pole('#8a5517',M,y+3,wl,.7);link(M,y-11,wl,17,d.link);

  // ---- zapis pliku
  const cz=[],poz=[];let dl=0;const dod=u=>{u=typeof u==='string'?bajty(u):u;cz.push(u);dl+=u.length},ob=(n,t,st)=>{poz[n]=dl;dod(`${n} 0 obj\n`);if(st){dod(`<<${t}/Length ${st.length}>>\nstream\n`);dod(st);dod('\nendstream')}else dod(t);dod('\nendobj\n')};
  dod('%PDF-1.6\n%\xe2\xe3\xcf\xd3\n');let n=5;const nr=()=>n++;const fo={};
  const utf=t=>'<FEFF'+[...t].map(z=>z.charCodeAt(0).toString(16).padStart(4,'0')).join('')+'>';
  for(const k in F){const f=F[k],a=nr(),b=nr(),c=nr(),e=nr(),u=nr();fo[k]=a;const ttf=bajty(atob(f.ttf)),nz='DOMHRT+'+({N:'Manrope-Regular',B:'Manrope-Bold',I:'InstrumentSerif-Italic'})[k];
    ob(a,`<</Type/Font/Subtype/Type0/BaseFont/${nz}/Encoding/Identity-H/DescendantFonts[${b} 0 R]/ToUnicode ${u} 0 R>>`);
    ob(b,`<</Type/Font/Subtype/CIDFontType2/BaseFont/${nz}/CIDSystemInfo<</Registry(Adobe)/Ordering(Identity)/Supplement 0>>/FontDescriptor ${c} 0 R/CIDToGIDMap/Identity/DW 500/W[0[${f.szer.join(' ')}]]>>`);
    ob(c,`<</Type/FontDescriptor/FontName/${nz}/Flags ${k==='I'?68:4}/FontBBox[${f.bbox.join(' ')}]/ItalicAngle ${k==='I'?-12:0}/Ascent ${f.asc}/Descent ${f.desc}/CapHeight 700/StemV 80/FontFile2 ${e} 0 R>>`);
    ob(e,`/Length1 ${ttf.length}`,ttf);
    const m=Object.entries(f.mapa).map(([z,g])=>`<${g.toString(16).padStart(4,'0')}> <${z.charCodeAt(0).toString(16).padStart(4,'0')}>`);let bf='';for(let i=0;i<m.length;i+=100){const q=m.slice(i,i+100);bf+=`${q.length} beginbfchar\n${q.join('\n')}\nendbfchar\n`}
    ob(u,'',bajty(`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /U def /CMapType 2 def 1 begincodespacerange <0000> <FFFF> endcodespacerange\n${bf}endcmap end end`))}
  const xo={};for(const [k,i] of[['Lg',lg],['Dm',dom]])if(i){const a=nr();xo[k]=a;ob(a,`/Type/XObject/Subtype/Image/Width ${i.w}/Height ${i.h}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`,i.d)}
  ob(3,`<</Font<<${Object.entries(fo).map(([k,v])=>`/${k} ${v} 0 R`).join('')}>>/XObject<<${Object.entries(xo).map(([k,v])=>`/${k} ${v} 0 R`).join('')}>>>>`);
  const st=[];strony.forEach((q,i)=>{s=q;prawo('N',9.5,'#5e5f60',W-M,H-38,`${i+1} / ${strony.length}`);const a=nr(),b=nr();st.push(a);
    ob(a,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${W} ${H}]/Resources 3 0 R/Contents ${b} 0 R/Annots[${q.l.map(l=>`<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${l.r}]/A<</S/URI/URI(${l.u.replace(/[()\\]/g,'\\$&')})>>>>`).join('')}]>>`);ob(b,'',bajty(q.c.join('\n')))});
  ob(1,`<</Type/Catalog/Pages 2 0 R/Lang(pl-PL)/ViewerPreferences<</DisplayDocTitle true>>>>`);ob(2,`<</Type/Pages/Count ${st.length}/Kids[${st.map(a=>a+' 0 R').join(' ')}]>>`);ob(4,`<</Title${utf('Orientacyjna wycena domu, DOMHART')}/Author(DOMHART)>>`);
  const x=dl;dod(`xref\n0 ${n}\n0000000000 65535 f \n${Array.from({length:n-1},(_,i)=>String(poz[i+1]).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${n}/Root 1 0 R/Info 4 0 R>>\nstartxref\n${x}\n%%EOF`);
  return new Blob(cz,{type:'application/pdf'});
}
