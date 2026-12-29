const app=document.getElementById('app'),zoom=document.getElementById('zoom');
const text=(tag,t,className='')=>el(tag,{textContent:t,className});
const link=(t,href,className='btn')=>el('a',{textContent:t,href,className});
const section=(id,...kids)=>el('section',{id,className:'wrap'},...kids);
function hero(...kids){
  const h=el('div',{className:'hero'});
  h.innerHTML='<svg viewBox="0 0 1000 220" preserveAspectRatio="none" aria-hidden="true"><path d="M0 200L250 150L420 60L520 30L550 45L580 25L700 110L800 160L1000 185V220H0Z" fill="#2b3f22" stroke="#a9b897"/></svg>';
  h.append(el('div',{className:'inner'},...kids));
  return h;
}
const gallery=list=>list.length?el('div',{className:'photos'},...list.map(p=>
  el('img',{src:src(p),alt:'Dokumentasi',loading:'lazy',onclick:()=>{zoom.firstElementChild.src=src(p);zoom.showModal()}})))
  :text('p','Foto belum tersedia.');
zoom.onclick=()=>zoom.close();

function render(d){
  const s=d.site,page=location.pathname.slice(1);
  const wa=m=>'https://wa.me/'+s.whatsapp+'?text='+encodeURIComponent(m);
  const a=d.activities.find(x=>x.id===page);
  if(page==='galeri'){
    app.replaceChildren(section('galeri',text('h1','Galeri'),
      gallery([...d.gallery,...d.activities.flatMap(x=>x.photos)])));
  }else if(a){
    app.replaceChildren(
      hero(el('div',{},text('h1',a.name),text('p',a.intro))),
      section('isi',el('div',{className:'cards'},...a.items.map(i=>
        el('div',{className:'card'},text('h3',i.name),text('p',i.desc))))),
      section('foto',text('h2','Foto'),gallery(a.photos)));
  }else{
    app.replaceChildren(
      hero(el('div',{},el('h1',{},s.title1,el('br'),s.title2),text('p',s.subtitle),
          link('Gabung sekarang',wa('Halo, saya ingin gabung Mapala'),'btn main'),
          link('Lihat kegiatan','/#kegiatan')),
        el('img',{className:'logo',src:'/assets/img/logo.webp',alt:'Logo'})),
      section('tentang',text('h2',s.aboutTitle),text('p',s.about)),
      section('kegiatan',text('h2','Kegiatan'),el('div',{className:'cards'},...d.activities.map(x=>{
        const c=link('','/'+x.id,'card'),img=x.cover||x.photos[0];
        if(img)c.append(el('img',{src:src(img),alt:''}));
        c.append(text('h3',x.name),text('p',x.intro));
        return c;
      }))),
      section('gabung',text('h2',s.ctaTitle),text('p',s.ctaText),
        link('Daftar lewat WhatsApp',wa('Halo, saya ingin gabung Mapala'),'btn main'),
        link('Chat Humas untuk kerja sama',wa('Halo Humas, kami ingin mengajak kerja sama')),
        el('p',{},link('Instagram',s.instagram,''),' · ',link(s.email,'mailto:'+s.email,''))));
  }
  if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
muat().then(render).catch(()=>render(AWAL));
