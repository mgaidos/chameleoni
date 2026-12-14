/* the same script serves the Czech page and the German one in /de/: only these strings differ */
const DE=document.documentElement.lang==='de';
const T=DE?{
lb:'Vergrößertes Bild',close:'Schließen',zoom:'Vergrößern: ',fs:'Fotos im Vollbild',prev:'Vorheriges Foto',next:'Nächstes Foto',
zoomN:(i,a)=>`Foto ${i} vergrößern: ${a}`,full:'Im Vollbild anzeigen',photo:(i,a)=>`Foto ${i}: ${a}`,
toDark:'Zum dunklen Modus wechseln',toLight:'Zum hellen Modus wechseln'
}:{
lb:'Zvětšený obrázek',close:'Zavřít',zoom:'Zvětšit: ',fs:'Fotografie na celou obrazovku',prev:'Předchozí fotografie',next:'Další fotografie',
zoomN:(i,a)=>`Zvětšit fotografii ${i}: ${a}`,full:'Zobrazit na celou obrazovku',photo:(i,a)=>`Fotografie ${i}: ${a}`,
toDark:'Přepnout na tmavý režim',toLight:'Přepnout na světlý režim'
};

{
/* light / dark switch: follows the system until the visitor picks one, the pick is remembered
   (the inline script in <head> applies it before the first paint) */
const root=document.documentElement,btn=document.querySelector('.theme');
const sys=matchMedia('(prefers-color-scheme: dark)');
const metas=[...document.querySelectorAll('meta[name="theme-color"]')];
const dark=()=>root.dataset.theme?root.dataset.theme==='dark':sys.matches;
const sync=()=>{const d=dark();btn.setAttribute('aria-pressed',String(d));btn.title=d?T.toLight:T.toDark;
metas.forEach(m=>{const md=root.dataset.theme?d:/dark/.test(m.media);m.content=md?'#0e1f13':'#5c9b49'})};
if(btn){
btn.hidden=false;sync();
btn.addEventListener('click',()=>{const t=dark()?'light':'dark';root.dataset.theme=t;try{localStorage.setItem('theme',t)}catch(e){}sync()});
sys.addEventListener?.('change',sync);
}
/* language switch: both pages share section ids, so the visitor lands on the same place */
document.querySelectorAll('.lang a:not([aria-current])').forEach(a=>a.addEventListener('click',()=>{a.href=a.getAttribute('href').split('#')[0]+location.hash}));
}

{
/* sub-chapter scroll-spy: highlights the current item, clears it when you leave the chapter,
   keeps the active pill visible in the horizontally scrolling mobile bar */
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const links=[...document.querySelectorAll('.side a')];
const map=new Map(links.map(a=>[a.getAttribute('href').slice(1),a]));
const mark=a=>{const nav=a.parentElement;nav.querySelectorAll('a').forEach(x=>x.classList.toggle('on',x===a));
if(nav.scrollWidth>nav.clientWidth){const l=a.offsetLeft-nav.clientWidth/2+a.offsetWidth/2;nav.scrollTo({left:l,behavior:calm.matches?'auto':'smooth'})}};
const io=new IntersectionObserver(es=>{for(const e of es){if(!e.isIntersecting)continue;const a=map.get(e.target.id);if(a)mark(a)}},{rootMargin:'-35% 0px -55% 0px'});
map.forEach((a,id)=>{const el=document.getElementById(id);if(el)io.observe(el)});
/* chapter-level: aria-current on the header nav, reset sub-nav when its chapter leaves the viewport */
const top=[...document.querySelectorAll('.top nav a')];
const chapIO=new IntersectionObserver(es=>{for(const e of es){
const id=e.target.id,t=top.find(a=>a.getAttribute('href')==='#'+id);
if(e.isIntersecting){top.forEach(a=>a.removeAttribute('aria-current'));if(t)t.setAttribute('aria-current','location')}
else{if(t)t.removeAttribute('aria-current');e.target.querySelectorAll('.side a.on').forEach(x=>x.classList.remove('on'))}
}},{rootMargin:'-45% 0px -50% 0px'});
document.querySelectorAll('#prodej,#nasi,#terarium,#vyber,#krmeni,#kontakt').forEach(el=>chapIO.observe(el));
}

{
const figs=document.querySelectorAll('.tiles figure');
if(figs.length&&'HTMLDialogElement' in window){
const dlg=document.createElement('dialog');
dlg.className='lb';
dlg.setAttribute('aria-label',T.lb);
dlg.innerHTML=`<figure><img alt=""><figcaption></figcaption></figure><button class="x" type="button" aria-label="${T.close}"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#no"/></svg></button>`;
document.body.append(dlg);
const big=dlg.querySelector('img'),cap=dlg.querySelector('figcaption');
dlg.querySelector('.x').addEventListener('click',()=>dlg.close());
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
figs.forEach(f=>{
const img=f.querySelector('img'),txt=f.querySelector('figcaption')?.textContent||img.alt;
const b=document.createElement('button');
b.type='button';b.className='zoom';b.setAttribute('aria-label',T.zoom+img.alt);
img.replaceWith(b);b.append(img);
b.addEventListener('click',()=>{
big.src=img.currentSrc||img.src;big.alt=img.alt;cap.textContent=txt;
big.style.setProperty('--w',Math.round((img.naturalWidth||img.width)*1.6)+'px');
dlg.showModal();
});
});
}
}

{
/* real header height drives the sticky offsets (sub-nav, stage, anchor padding) */
const top=document.querySelector('.top');
if(top&&'ResizeObserver' in window){const setH=()=>document.documentElement.style.setProperty('--hdr',top.offsetHeight+'px');new ResizeObserver(setH).observe(top)}
}

{
/* chameleons: one drawing (the stage), cloned for the mobile cards and the fern peek.
   Colours come from data-pal (body, stripe, belly, head), patterns from data-pat. */
const stage=document.querySelector('.stage-c'),src=stage?.querySelector('.cham-svg');
const locs=[...document.querySelectorAll('.loc[data-pal]')];
const keys=['--c-body','--c-stripe','--c-belly','--c-head'];
const paint=(el,card)=>{card.dataset.pal.split(',').forEach((c,i)=>el.style.setProperty(keys[i],c));el.dataset.pat=card.dataset.pat||''};
const fresh=id=>{const s=src.cloneNode(true);s.querySelector('clipPath').id='cham-cb-'+id;s.querySelector('[clip-path]').setAttribute('clip-path',`url(#cham-cb-${id})`);return s};
if(src&&locs.length){
document.querySelector('.loc-wrap')?.classList.add('js-locs');
/* phones: every card gets its own small chameleon, nothing to keep in sync */
locs.forEach((l,i)=>{const m=document.createElement('div');m.className='mini';m.setAttribute('aria-hidden','true');m.append(fresh('m'+i));paint(m,l);l.append(m)});
/* desktop: the stage follows the card under the pointer, but not cards that merely scroll past it */
const name=stage.querySelector('.stage-n b');
let lastScroll=0;addEventListener('scroll',()=>{lastScroll=performance.now()},{passive:true});
const pick=card=>{if(card.classList.contains('on'))return;locs.forEach(l=>l.classList.toggle('on',l===card));paint(stage,card);name.textContent=card.dataset.name};
pick(locs[0]);
locs.forEach(l=>{
l.addEventListener('click',()=>pick(l));
l.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&performance.now()-lastScroll>250)pick(l)});
l.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')pick(l)});
});
}
/* peeking chameleon in Krmení: decorative (hidden from assistive tech), new colours each time it comes out */
const band=document.getElementById('krmeni');
if(band&&src&&locs.length){
const fern=band.querySelector(':scope > .fern'),fernSrc=fern?.getAttribute('src')||'img/foto-01.webp';fern?.remove();
const svg=fresh('peek');svg.querySelectorAll('.br').forEach(x=>x.remove());
const box=document.createElement('div');box.className='peek';box.setAttribute('aria-hidden','true');
box.innerHTML=`<button class="peek-b" type="button" tabindex="-1"></button><img class="peek-f" src="${fernSrc}" alt="" width="251" height="360">`;
const btn=box.querySelector('button');btn.append(svg);band.append(box);
let shy=false,n=3;const next=()=>locs[n++%locs.length];
paint(box,next());
const show=on=>{box.classList.toggle('out',on);if(!on)setTimeout(()=>{if(!box.classList.contains('out'))paint(box,next())},950)};
btn.addEventListener('click',()=>{shy=box.classList.contains('out');show(!shy)});
new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){if(!shy)setTimeout(()=>show(true),350)}else{shy=false;show(false)}}},{threshold:.95}).observe(box);
}
/* eyes follow the pointer, like a chameleon's turret eyes */
let raf=0,px=0,py=0;
addEventListener('pointermove',e=>{px=e.clientX;py=e.clientY;if(raf)return;raf=requestAnimationFrame(()=>{raf=0;
document.querySelectorAll('.cham-svg').forEach(svg=>{const r=svg.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight||!r.width)return;
const m=svg.getScreenCTM();if(!m)return;const ex=m.a*230+m.c*83+m.e,ey=m.b*230+m.d*83+m.f;
const dx=px-ex,dy=py-ey,d=Math.hypot(dx,dy)||1,k=Math.min(3,d/40);
svg.querySelector('.pupil').style.transform=`translate(${(dx/d*k-1).toFixed(2)}px,${(dy/d*k+.5).toFixed(2)}px)`;});
})},{passive:true});
}

{
/* scroll reveal (screen only): small pieces below the first screen slide up as they enter;
   whole cards never animate, so nothing is revealed twice. Skipped with reduced motion. */
const calm=matchMedia('(prefers-reduced-motion: reduce)');
if(!calm.matches&&'IntersectionObserver' in window){
const sel='.chap-h,.card>h3,.sec-h,.loc,.compare,.choose,.sex>h3,.tiles figure,.sched>div,.day>div';
const io=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}},{rootMargin:'0px 0px -8% 0px',threshold:.08});
const fold=innerHeight;
document.querySelectorAll(sel).forEach(el=>{
if(el.getBoundingClientRect().top<fold)return;
const sib=el.parentElement?[...el.parentElement.children].filter(x=>x.matches(sel)):[];
const i=sib.indexOf(el);
if(sib.length>1&&i>0)el.style.setProperty('--d',Math.min(i*70,350)+'ms');
el.classList.add('rv');io.observe(el);
});
const showAll=root=>{if(root.matches?.('.rv'))root.classList.add('in');root.querySelectorAll('.rv').forEach(x=>x.classList.add('in'))};
/* a jump from the menu lands on finished content, not on a fade */
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const t=document.getElementById(a.getAttribute('href').slice(1));if(t)showAll(t)});
addEventListener('beforeprint',()=>showAll(document.body));
}
}

{
/* Na prodej and Naši chameleoni: the left list opens one listing at a time (without JS all listings simply stack),
   each listing's photos swipe natively (scroll-snap) and the arrows, thumbnails and keys drive the same track */
const calm=matchMedia('(prefers-reduced-motion: reduce)');

/* full screen viewer (always the full 1400 px file, not the smaller one the gallery picked from srcset): one dialog for all listings, filled with the open listing's photos */
let fs;
const viewer=()=>{
if(fs)return fs;
const d=document.createElement('dialog');d.className='fs';d.setAttribute('aria-label',T.fs);
d.innerHTML=`<div class="fs-track" tabindex="-1"></div><button class="pics-b prev" type="button" aria-label="${T.prev}"><svg aria-hidden="true"><use href="#prev"/></svg></button><button class="pics-b next" type="button" aria-label="${T.next}"><svg aria-hidden="true"><use href="#next"/></svg></button><p class="fs-n" aria-live="polite"></p><button class="fs-x" type="button" aria-label="${T.close}"><svg aria-hidden="true"><use href="#no"/></svg></button>`;
document.body.append(d);
const t=d.querySelector('.fs-track'),n=d.querySelector('.fs-n');
fs={d,t,cur:0,count:0,onClose:null};
const go=i=>{const k=(i+fs.count)%fs.count;t.scrollTo({left:k*t.clientWidth,behavior:calm.matches?'auto':'smooth'})};
const mark=i=>{fs.cur=i;n.textContent=`${i+1} / ${fs.count}`};
fs.mark=mark;
d.querySelector('.prev').addEventListener('click',()=>go(fs.cur-1));
d.querySelector('.next').addEventListener('click',()=>go(fs.cur+1));
d.querySelector('.fs-x').addEventListener('click',()=>d.close());
/* a click on the dark space around the photo closes it, a click on the photo does not */
t.addEventListener('click',e=>{if(e.target.tagName!=='IMG')d.close()});
t.addEventListener('scroll',()=>{const i=Math.round(t.scrollLeft/t.clientWidth);if(i!==fs.cur&&i<fs.count)mark(i)},{passive:true});
d.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(fs.cur+(e.key==='ArrowRight'?1:-1))}});
d.addEventListener('close',()=>{fs.onClose?.(fs.cur);t.replaceChildren()});
return fs;
};
const openFs=(imgs,i,onClose)=>{
const v=viewer();v.count=imgs.length;v.onClose=onClose;
v.t.replaceChildren(...imgs.map(img=>{const f=document.createElement('figure');const c=document.createElement('img');c.src=img.src;c.alt=img.alt;c.width=img.width;c.height=img.height;f.append(c);return f}));
v.d.querySelectorAll('.pics-b').forEach(b=>{b.hidden=imgs.length<2});
v.d.showModal();
v.t.scrollLeft=i*v.t.clientWidth;v.mark(i);v.t.focus({preventScroll:true});
};

/* the same list + listing pattern serves Na prodej and Naši chameleoni; each list switches only its own cards */
document.querySelectorAll('.shop').forEach(shop=>{
const links=[...shop.querySelectorAll('.ads a')];
const ads=[...shop.querySelectorAll('.ad')];
shop.classList.add('js-shop');
const open=(id,scroll)=>{
const ad=ads.find(a=>a.id===id)||ads[0];if(!ad)return;
ads.forEach(a=>{a.hidden=a!==ad});
links.forEach(l=>l.getAttribute('href')==='#'+ad.id?l.setAttribute('aria-current','true'):l.removeAttribute('aria-current'));
if(scroll&&ad.getBoundingClientRect().top>innerHeight*.6)ad.scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'});
};
links.forEach(l=>l.addEventListener('click',e=>{e.preventDefault();const id=l.getAttribute('href').slice(1);history.replaceState(null,'','#'+id);open(id,true)}));
/* a hash naming another section's card leaves this list as it is */
const own=()=>{const id=location.hash.slice(1);return ads.some(a=>a.id===id)?id:null};
open(own()||ads[0]?.id);
addEventListener('hashchange',()=>{const id=own();if(id)open(id)});

ads.forEach(ad=>{
const pics=ad.querySelector('.pics'),track=pics?.querySelector('.pics-track');
const slides=track?[...track.children]:[];
if(!slides.length)return;
const view=document.createElement('div');view.className='pics-view';
track.replaceWith(view);view.append(track);
const imgs=slides.map(f=>f.querySelector('img'));
/* every photo opens full screen: wrapped in a button so it works from the keyboard too */
imgs.forEach((img,i)=>{const z=document.createElement('button');z.type='button';z.className='pics-z';z.setAttribute('aria-label',T.zoomN(i+1,img.alt));img.replaceWith(z);z.append(img)});
const full=i=>{if(!('HTMLDialogElement' in window))return;openFs(imgs,i,k=>{track.scrollLeft=k*track.clientWidth;mark(k)})};
track.addEventListener('click',e=>{const z=e.target.closest('.pics-z');if(z)full([...track.querySelectorAll('.pics-z')].indexOf(z))});
const btn=(cls,label,icon)=>{const b=document.createElement('button');b.type='button';b.className='pics-b '+cls;b.setAttribute('aria-label',label);b.innerHTML=`<svg aria-hidden="true"><use href="#${icon}"/></svg>`;view.append(b);return b};
const prev=btn('prev',T.prev,'prev'),next=btn('next',T.next,'next');
const fb=btn('pics-full',T.full,'full');fb.classList.remove('pics-b');fb.addEventListener('click',()=>full(cur));
const count=document.createElement('p');count.className='pics-n';count.setAttribute('aria-live','polite');view.append(count);
const th=document.createElement('div');th.className='pics-th';
const thumbs=slides.map((f,i)=>{const img=f.querySelector('img');const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',T.photo(i+1,img.alt));
const t=document.createElement('img');t.src=img.getAttribute('src').replace(/\.webp$/,'-n.webp');t.alt='';t.width=t.height=60;t.loading='lazy';b.append(t);th.append(b);return b});
pics.append(th);
/* a single photo still opens full screen, it just needs no arrows, counter or thumbnails */
if(slides.length<2){prev.remove();next.remove();count.remove();th.remove()}
let cur=0;
const go=i=>{const n=(i+slides.length)%slides.length;track.scrollTo({left:n*track.clientWidth,behavior:calm.matches?'auto':'smooth'})};
const mark=i=>{cur=i;count.textContent=`${i+1} / ${slides.length}`;thumbs.forEach((b,k)=>k===i?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'))};
mark(0);
prev.addEventListener('click',()=>go(cur-1));
next.addEventListener('click',()=>go(cur+1));
thumbs.forEach((b,i)=>b.addEventListener('click',()=>go(i)));
track.addEventListener('scroll',()=>{const i=Math.round(track.scrollLeft/track.clientWidth);if(i!==cur&&slides[i])mark(i)},{passive:true});
track.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();go(cur+(e.key==='ArrowRight'?1:-1))}});
/* the first photo of the open listing near the top of the page is worth loading right away */
if(!ad.hidden&&shop.closest('#prodej'))slides[0].querySelector('img').loading='eager';
});
});
}

{
/* click tracking (GoatCounter events): one listener names every click by what was clicked and where.
   Does nothing while count.js is still loading or when a blocker stops it. */
/* events from the German page start with de- */
const send=(path,title)=>{if(window.goatcounter?.count)goatcounter.count({path:(DE?'de-':'')+path,title,event:true})};
const slug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const text=el=>(el.getAttribute('aria-label')||[...el.childNodes].map(n=>n.textContent).join(' ')).trim().replace(/\s+/g,' ');
/* place = the header, or the id of the nearest section / sub-chapter around the element */
const where=el=>el.closest('header')?'hlavicka':el.parentElement?.closest('[id]:not(#obsah)')?.id||'stranka';
document.addEventListener('click',e=>{
const t=e.target;if(!(t instanceof Element))return;
let el;
if((el=t.closest('a[href]'))){
const h=el.getAttribute('href'),label=text(el);
if(el.closest('.lang'))return send('jazyk-'+el.hreflang,label);
if(h.startsWith('tel:'))return send('telefon-'+where(el),label);
if(h.startsWith('mailto:'))return send('email-'+where(el),label);
if(h.startsWith('#')){
const id=h.slice(1);
if(el.matches('.skip'))return send('preskocit-na-obsah',label);
if(el.matches('.logo'))return send('logo',label);
if(el.closest('.top nav'))return send('menu-'+id,label);
if(el.closest('.toc'))return send('rozcestnik-'+id,el.querySelector('strong')?.textContent||label);
if(el.closest('.side'))return send('podmenu-'+id,label);
if(el.closest('.ads'))return send((el.closest('#nasi')?'chameleon-':'inzerat-')+id,el.querySelector('b')?.textContent||label);
if(el.matches('.totop'))return send('nahoru-'+where(el),label);
return send('odkaz-'+id+'-'+where(el),label);
}
return send('odkaz-'+slug(el.hostname||h),label);
}
if((el=t.closest('.zoom'))){
const img=el.querySelector('img');
return send(img.getAttribute('src').split('/').pop().replace(/\.\w+$/,''),img.alt);
}
if((el=t.closest('.loc[data-name]')))return send('lokalita-'+slug(el.dataset.name),el.dataset.name);
if((el=t.closest('.pics-b,.pics-th button,.pics-z,.pics-full,.fs-x')))return send('galerie-'+(el.closest('.ad')?.id||'cela-obrazovka')+'-'+(el.matches('.pics-b')?(el.matches('.next')?'dalsi':'predchozi'):el.matches('.pics-th button')?'nahled':el.matches('.fs-x')?'zavrit':'zvetsit'),el.getAttribute('aria-label'));
if(t.closest('.theme'))return send('rezim-'+(document.documentElement.dataset.theme==='dark'?'tmavy':'svetly'),'Přepínač režimu');
if(t.closest('.peek-b'))return send('chameleon-krmeni','Schovávající se chameleon');
});
}

/* printing: lazy images below the fold would otherwise print as empty tiles */
addEventListener('beforeprint',()=>document.querySelectorAll('img[loading="lazy"]').forEach(i=>{i.loading='eager'}));
