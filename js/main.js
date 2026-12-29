const app=document.getElementById('app'),viewer=document.querySelector('.viewer');
const h=(tag,cls,...kids)=>el(tag,{className:cls},...kids);
const t=(tag,text,cls='')=>el(tag,{textContent:text,className:cls});
const a=(text,href,cls='')=>el('a',{textContent:text,href,className:cls});
const img=(url,cls='',alt='')=>el('img',{src:url,className:cls,alt,loading:'lazy',decoding:'async'});
const button=(cls,fn,...kids)=>el('button',{type:'button',className:cls,onclick:fn},...kids);

let list=[],pos=0;
const big=el('img',{alt:'Foto diperbesar'});
const step=n=>{pos=(pos+n+list.length)%list.length;big.src=src(list[pos])};
const view=(l,i)=>{list=l;pos=i;step(0);viewer.showModal()};
viewer.append(big,h('div','bar',button('',()=>step(-1),'‹'),button('',()=>viewer.close(),'Tutup'),button('',()=>step(1),'›')));
viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
viewer.onkeydown=e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)};

const grid=l=>l.length
  ?h('div','photos'+(l.length>4?' full':''),...l.map((p,i)=>button('frame',()=>view(l,i),img(src(p),'','Foto '+(i+1)))))
  :t('p','Foto menyusul.','lead');
const cover=(p,cls)=>p?h('div','frame '+cls,img(src(p))):h('div','empty '+cls,t('span','Foto menyusul'));
const head=(title,more)=>h('div','sec-head',t('h2',title),...(more?[more]:[]));
const band=title=>h('div','band',img('/assets/img/gunung-batur.svg','peak'),h('div','wrap',t('h1',title)));

function peak(){
  const x=document.createElement('template');
  x.innerHTML='<svg class="peak" viewBox="0 0 1000 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><path d="M0 265C160 250 320 190 450 90C540 30 590 15 640 12L668 22L700 8C750 22 810 90 865 140C915 175 960 195 1000 202V300H0Z" fill="#2b4022" stroke="#a9b897" stroke-width="2"/></svg>';
  return x.content.firstChild;
}

function home(d){
  const s=d.site,wa=m=>'https://wa.me/'+s.whatsapp+'?text='+encodeURIComponent(m);
  const all=[...d.gallery,...d.activities.flatMap(x=>x.photos)];
  return [
    h('section','hero',peak(),h('div','wrap hero-in',
      h('div','',el('h1',{},s.title1,el('br'),s.title2),t('p',s.subtitle),
        h('div','actions',a('Bergabung','/#gabung','btn'),a('Lihat kegiatan','/#kegiatan','btn line'))),
      el('img',{className:'hero-logo',src:'/assets/img/logo.webp',alt:'Logo Widya Bhuana',width:250,height:250}))),
    h('section','wrap about reveal',h('div','',t('h2',s.aboutTitle),t('small','Sejak 9 Oktober 2015')),t('p',s.about)),
    el('section',{id:'kegiatan',className:'wrap sec'},head('Kegiatan'),h('div','cards',...d.activities.map(x=>
      el('a',{className:'card reveal',href:'/'+x.id},cover(x.cover||x.photos[0],'card-photo'),t('h3',x.name),t('p',x.intro))))),
    h('section','wrap sec reveal',head('Galeri',a('Semua foto →','/galeri','more')),grid(all.slice(0,8))),
    el('section',{id:'gabung',className:'wrap sec'},h('div','cta reveal',t('h2',s.ctaTitle),t('p',s.ctaText),
      h('div','actions',a('Daftar lewat WhatsApp',wa('Halo, saya ingin gabung Mapala'),'btn'),
        a('Chat Humas untuk kerja sama',wa('Halo Humas, kami ingin mengajak kerja sama'),'btn line'))))
  ];
}

function activity(d,x){
  const c=x.cover||x.photos[0];
  return [band(x.name),h('div','wrap page',
    h('nav','tabs',...d.activities.map(y=>{const l=a(y.name,'/'+y.id);if(y===x)l.ariaCurrent='page';return l})),
    h('div','split',c?button('frame cover',()=>view([c],0),img(src(c),'',x.name)):cover('','cover'),
      h('div','',t('h2',x.name),t('p',x.intro,'lead'),h('div','acc',...x.items.map((it,i)=>
        el('details',{open:i===0},t('summary',it.name),t('p',it.desc)))))),
    head('Foto'),grid(x.photos))];
}

function galeri(d){
  const all=[...d.gallery,...d.activities.flatMap(x=>x.photos)];
  const box=h('div','',grid(all));
  const tabs=h('div','tabs',...[['Semua',all],...d.activities.map(x=>[x.name,x.photos])].map(([name,l],i)=>{
    const b=button('',()=>{[...tabs.children].forEach(k=>k.ariaPressed=String(k===b));box.replaceChildren(grid(l))},name);
    b.ariaPressed=String(i===0);
    return b;
  }));
  return [band('Galeri'),h('div','wrap page',tabs,box)];
}

const seen=new IntersectionObserver(es=>es.forEach(e=>{
  if(e.isIntersecting){e.target.classList.add('in');seen.unobserve(e.target)}
}));

let shown='';
function render(d){
  const now=JSON.stringify(d);
  if(now===shown)return;
  shown=now;
  const page=location.pathname.slice(1),x=d.activities.find(y=>y.id===page);
  app.replaceChildren(...(page==='galeri'?galeri(d):x?activity(d,x):home(d)));
  document.title=(x?x.name+' | ':page==='galeri'?'Galeri | ':'')+'Mapala Widya Bhuana';
  document.getElementById('kontak').replaceChildren(
    a('Instagram',d.site.instagram),a('Email','mailto:'+d.site.email),a('IDB Bali','https://www.idbbali.ac.id/'));
  app.querySelectorAll('.reveal').forEach(e=>seen.observe(e));
  if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}

let saved;
try{saved=JSON.parse(localStorage.getItem('isi'))}catch(e){}
if(saved)render(saved);
muat().then(d=>{try{localStorage.setItem('isi',JSON.stringify(d))}catch(e){}render(d)})
  .catch(e => app.replaceChildren(el('p', { class: 'wrap page' }, 'Isi halaman gagal dimuat: ' + e.message)));
