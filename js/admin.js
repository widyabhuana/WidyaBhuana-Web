const sb=supabase.createClient(URL_SB,'sb_publishable_cYlq2p5LRNK0h1gM8-ni6w_SXihzUe3');
const $=id=>document.getElementById(id);
let data,tab='Kegiatan',open=null,cari='',busy=false,version=0,saved=0,timer,jeda,menyimpan=false,seret=false;

const say=(t,hilang)=>{clearTimeout(timer);$('msg').textContent=t;if(hilang)timer=setTimeout(()=>say(''),4000)};
const info=t=>$('state').textContent=t;
const jadwal=()=>{clearTimeout(jeda);info('Menyimpan...');jeda=setTimeout(simpan,1500)};
const touch=()=>{version++;jadwal()};
const change=()=>{touch();render()};

async function simpan(){
  if(menyimpan||busy)return jadwal();
  if(version===saved)return info('Tersimpan ✓');
  menyimpan=true;
  const v=version;
  const{error}=await sb.storage.from('foto').upload('content.json',
    new Blob([JSON.stringify(data)],{type:'application/json'}),
    {upsert:true,cacheControl:'0',contentType:'application/json'});
  menyimpan=false;
  if(error){info('Gagal menyimpan');return say('Gagal menyimpan: '+error.message)}
  saved=v;
  if(version===saved)info('Tersimpan ✓');else jadwal();
}

const btn=(t,fn,className='')=>el('button',{type:'button',textContent:t,onclick:fn,className});
const input=(label,value,oninput,long)=>el('label',{},label,el(long?'textarea':'input',{value,oninput}));
const field=(label,o,k,long)=>input(label,o[k]||'',e=>{o[k]=e.target.value;touch()},long);
const box=(t,...kids)=>el('section',{className:'box'},el('h3',{textContent:t}),...kids);
const go=(t,a=null)=>{tab=t;open=a;history.pushState({tab:t,id:a&&a.id},'');render();scrollTo(0,0)};

// Geser urutan: tekan, tarik, lepas
document.head.append(el('style',{textContent:
  '.list>article,.photos>.foto{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;cursor:grab}'+
  '.angkat{position:relative;z-index:4;opacity:.92;cursor:grabbing!important}'+
  '.angkat img{box-shadow:0 24px 44px #1a201455!important}'}));
addEventListener('touchmove',e=>{if(seret)e.preventDefault()},{passive:false});

const tukar=(list,dari,ke)=>{list.splice(ke,0,...list.splice(dari,1));touch()};

function geser(wadah,sel,pindah,boleh=()=>true){
  const items=()=>[...wadah.children].filter(c=>c.matches(sel));
  wadah.addEventListener('dragstart',e=>e.preventDefault());
  wadah.addEventListener('contextmenu',e=>{if(e.target.closest(sel))e.preventDefault()});
  wadah.addEventListener('pointerdown',e=>{
    const it=e.target.closest(sel);
    if(!it||e.button||!e.isPrimary||seret||e.target.closest('.danger')||!boleh())return;
    const sentuh=e.pointerType!=='mouse',x0=e.clientX,y0=e.clientY;
    let x=x0,y=y0,ox,oy,awal,terakhir,tunggu,aktif=false;
    const ikut=()=>{
      it.style.transform='';
      const r=it.getBoundingClientRect();
      it.style.transform=`translate(${x-ox-r.left}px,${y-oy-r.top}px) scale(1.04)`;
    };
    const mulai=()=>{
      const r=it.getBoundingClientRect();
      ox=x0-r.left;oy=y0-r.top;awal=items().indexOf(it);
      aktif=seret=true;it.classList.add('angkat');ikut();
    };
    const gerak=v=>{
      if(v.pointerId!==e.pointerId)return;
      x=v.clientX;y=v.clientY;
      if(!aktif){
        const jauh=Math.hypot(x-x0,y-y0);
        if(sentuh){if(jauh>8)selesai(v)}else if(jauh>6)mulai();
        return;
      }
      if(y<150)scrollBy(0,-12);else if(y>innerHeight-70)scrollBy(0,12);
      ikut();
      const t=items().find(c=>{
        if(c===it)return false;
        const r=c.getBoundingClientRect();
        return x>r.left&&x<r.right&&y>r.top&&y<r.bottom;
      });
      if(!t){terakhir=null;return}
      if(t===terakhir||t.getAnimations().length)return;
      terakhir=t;
      const lain=items().filter(c=>c!==it),lama=lain.map(c=>c.getBoundingClientRect()),urut=items();
      wadah.insertBefore(it,urut.indexOf(it)<urut.indexOf(t)?t.nextSibling:t);
      lain.forEach((c,i)=>{
        const r=c.getBoundingClientRect(),dx=lama[i].left-r.left,dy=lama[i].top-r.top;
        if(dx||dy)c.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:220,easing:'ease'});
      });
      ikut();
    };
    const selesai=v=>{
      if(v.pointerId!==e.pointerId)return;
      clearTimeout(tunggu);
      removeEventListener('pointermove',gerak);
      removeEventListener('pointerup',selesai);
      removeEventListener('pointercancel',selesai);
      if(!aktif)return;
      seret=false;it.classList.remove('angkat');it.style.transform='';
      // supaya setelah digeser tidak ikut terklik
      const tahan=c=>{c.stopPropagation();c.preventDefault()};
      addEventListener('click',tahan,{capture:true,once:true});
      setTimeout(()=>removeEventListener('click',tahan,{capture:true}),50);
      const ke=items().indexOf(it);
      if(ke!==awal)pindah(awal,ke);
    };
    addEventListener('pointermove',gerak);
    addEventListener('pointerup',selesai);
    addEventListener('pointercancel',selesai);
    if(sentuh)tunggu=setTimeout(mulai,300);
  });
}

addEventListener('click',()=>{
  if(history.state)return;
  history.replaceState({dasar:true},'');
  history.pushState({tab:'Kegiatan'},'');
},true);
onpopstate=e=>{
  if(!data)return;
  let s=e.state||{};
  if(s.dasar){s={tab:'Kegiatan'};history.pushState(s,'')}
  tab=s.tab||'Kegiatan';
  open=data.activities.find(a=>a.id===s.id)||null;
  render();scrollTo(0,0);
};

async function enter(){
  say('Memuat data...');
  try{data=await muat()}catch(e){return say('Data gagal dimuat: '+e.message)}
  $('login').hidden=true;$('panel').hidden=false;say('');render();
}
$('login').onsubmit=async e=>{
  e.preventDefault();say('Memeriksa...');
  let u=$('u').value.trim().toLowerCase();
  if(!u.includes('@'))u+='@admin.local';
  const{error}=await sb.auth.signInWithPassword({email:u,password:$('p').value});
  if(error)return say('Gagal masuk: '+error.message);
  enter();
};
sb.auth.getSession().then(r=>{if(r.data.session)enter()});
onbeforeunload=e=>{if(version!==saved||busy)e.preventDefault()};

async function kirim(f){
  const img=await createImageBitmap(f),s=Math.min(1,1600/Math.max(img.width,img.height));
  const c=el('canvas',{width:img.width*s,height:img.height*s}),g=c.getContext('2d');
  g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
  g.drawImage(img,0,0,c.width,c.height);
  const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',0.82));
  const name=crypto.randomUUID()+'.jpg';
  const{error}=await sb.storage.from('foto').upload(name,blob,{contentType:'image/jpeg'});
  if(error)throw error;
  return '/media/'+name;
}

async function upload(files,pasang){
  if(busy)return say('Tunggu unggahan sebelumnya selesai.',true);
  if(!files.length)return;
  busy=true;
  let n=0,fail=0;
  for(const f of files){
    say('Mengunggah '+(++n)+' dari '+files.length+'...');
    try{pasang(await kirim(f));version++}catch(e){fail++}
  }
  busy=false;render();jadwal();
  say((n-fail)+' foto terunggah'+(fail?', '+fail+' gagal (coba foto JPG atau PNG)':''),true);
}

// Tombol yang langsung membuka pilihan foto
function pilih(teks,pasang,banyak,className='main'){
  const f=el('input',{type:'file',accept:'image/*',multiple:!!banyak,hidden:true,
    onchange:e=>{upload([...e.target.files],pasang);e.target.value=''}});
  return el('span',{},btn(teks,()=>f.click(),className),f);
}

const petunjuk=t=>el('p',{className:'petunjuk',textContent:t});

// Gambar yang bisa diklik (tanpa tulisan tombol)
const gambarKlik=(url,label,onclick)=>el('button',{type:'button',className:'klik',onclick,ariaLabel:label,title:label},
  el('img',{src:url,alt:label}));

// Klik gambar = langsung pilih foto baru
function gantiFoto(url,label,pasang,className){
  const f=el('input',{type:'file',accept:'image/*',hidden:true,
    onchange:e=>{upload([...e.target.files],pasang);e.target.value=''}});
  return el('div',{className},gambarKlik(url,label,()=>f.click()),f);
}

// Kotak untuk satu gambar utama
function utama(judul,ket,o,k,kosong){
  return box(judul,petunjuk(ket),
    gantiFoto(o[k]?src(o[k]):kosong,'Klik untuk ganti gambar',p=>o[k]=p,'utama'),
    ...(o[k]?[el('div',{className:'aksi'},
      btn('Hapus foto',()=>{if(confirm('Hapus foto ini dari web?')){o[k]='';change()}},'danger'))]:[]));
}

// Smart ratio: lebar tiap foto mengikuti bentuk aslinya
const ukur=e=>{const i=e.target;i.closest('.foto').style.setProperty('--r',i.naturalWidth/i.naturalHeight)};

// Gaya untuk mode pilih foto
document.head.append(el('style',{textContent:
  '.bar{margin:0 0 20px}.bar button:disabled{opacity:.4;cursor:default}'+
  '.photos>.foto.memilih{position:relative;cursor:pointer}'+
  '.photos>.foto.dipilih{outline:3px solid #d9691c;outline-offset:4px;border-radius:10px}'+
  '.foto.dipilih::after{content:"✓";position:absolute;top:10px;right:10px;width:30px;height:30px;border-radius:50%;background:#d9691c;color:#fff;text-align:center;line-height:30px;font-weight:700}'}));

function photos(list){
  const terpilih=new Set();
  let mode=false;
  const tambah=pilih('+ Tambah',p=>list.push(p),true);
  const mulai=btn('Pilih',()=>{mode=true;segarkan()});
  const semua=btn('Pilih semua',()=>{list.forEach((p,i)=>terpilih.add(i));segarkan()});
  const hapus=btn('Hapus',()=>{
    if(!confirm('Hapus '+terpilih.size+' foto?'))return;
    for(let i=list.length-1;i>=0;i--)if(terpilih.has(i))list.splice(i,1);
    change();
  },'danger');
  const batal=btn('Batal',()=>{mode=false;terpilih.clear();segarkan()});

  const kartu=list.map((p,i)=>el('div',{className:'kecil',onclick:()=>{
      if(!mode)return;
      terpilih.has(i)?terpilih.delete(i):terpilih.add(i);
      segarkan();
    }},
    el('img',{src:src(p),alt:'Foto '+(i+1),loading:'lazy'})));

  const ket=el('p',{className:'petunjuk'});
  const segarkan=()=>{
    kartu.forEach((k,i)=>k.classList.toggle('dipilih',terpilih.has(i)));
    tambah.hidden=mode;
    mulai.hidden=mode||!list.length;
    semua.hidden=hapus.hidden=batal.hidden=!mode;
    hapus.textContent='Hapus ('+terpilih.size+')';
    hapus.disabled=!terpilih.size;
    ket.textContent=mode?'Klik foto untuk memilih.':list.length?'Tarik foto untuk mengatur urutan.':'';
  };
  const wadah=el('div',{className:'mini'},...kartu);
  geser(wadah,'.kecil',(d,k)=>{tukar(list,d,k);render()},()=>!mode);
  segarkan();
  return el('div',{},el('div',{className:'aksi bar'},tambah,mulai,semua,hapus,batal),ket,wadah);
}

function kegiatan(){
  const list=el('div',{className:'list'});
  const draw=()=>{
    const q=cari.toLowerCase();
    const hasil=data.activities.filter(a=>
      [a.name,a.intro,...a.items.flatMap(i=>[i.name,i.desc])].join(' ').toLowerCase().includes(q));
    list.replaceChildren(...hasil.map(a=>el('article',{},
      gambarKlik(a.cover?src(a.cover):DUMMY,'Ubah '+a.name,()=>go('Kegiatan',a)),
      el('b',{textContent:a.name}),
      el('span',{textContent:a.intro}))));
    if(!hasil.length)list.append('Tidak ditemukan.');
  };
  draw();
  // urutan hanya bisa digeser saat kotak cari kosong
  geser(list,'article',(d,k)=>tukar(data.activities,d,k),()=>!cari);
  return [el('input',{type:'search',placeholder:'Cari kegiatan...',ariaLabel:'Cari kegiatan',value:cari,
    oninput:e=>{cari=e.target.value;draw()}}),list];
}

// Halaman edit kegiatan: susunannya sama dengan halaman di web
const terbuka=new WeakSet();
function aktivitas(a,it,i){
  const judul=el('summary',{textContent:it.name||'Aktivitas baru'});
  return el('details',{open:terbuka.has(it),ontoggle:e=>e.target.open?terbuka.add(it):terbuka.delete(it)},
    judul,
    input('Nama aktivitas',it.name||'',e=>{it.name=e.target.value;judul.textContent=it.name||'Aktivitas baru';touch()}),
    field('Penjelasan',it,'desc',true),
    el('div',{className:'aksi'},
      btn('Hapus aktivitas',()=>{if(confirm('Hapus aktivitas ini?')){a.items.splice(i,1);change()}},'danger')));
}

function detail(a){
  return [
    el('div',{className:'tabs'},...data.activities.map(x=>btn(x.name,()=>go('Kegiatan',x),x===a?'on':''))),
    el('div',{className:'dua'},
      el('div',{},
        gantiFoto(a.cover?src(a.cover):DUMMY,'Klik untuk ganti cover',p=>a.cover=p,'sampul'),
        ...(a.cover?[el('div',{className:'aksi'},
          btn('Hapus cover',()=>{if(confirm('Hapus cover?')){a.cover='';change()}},'danger'))]:[])),
      el('div',{},
        el('h2',{textContent:'Tentang kegiatan'}),
        input('Nama kegiatan',a.name||'',e=>{a.name=e.target.value;$('app').querySelector('h1').textContent=a.name;touch()}),
        field('Deskripsi singkat',a,'intro',true),
        el('div',{className:'daftar'},...a.items.map((it,i)=>aktivitas(a,it,i))),
        el('div',{className:'aksi'},
          btn('+ Tambah aktivitas',()=>{const it={name:'',desc:''};a.items.push(it);terbuka.add(it);change()})))),
    el('h2',{className:'kepala',textContent:'Dokumentasi'}),
    photos(a.photos)
  ];
}

function beranda(s){
  const nama=input('Nama organisasi',[s.title1,s.title2].filter(Boolean).join('\n'),e=>{
    const[a,...b]=e.target.value.split('\n');
    s.title1=a;s.title2=b.join(' ');touch();
  },true);
  return [utama('Gambar utama beranda','Gambar bulat di bagian paling atas web. Kalau kosong, yang tampil logo.',s,'heroImage','/assets/img/logo.webp'),
    box('Tulisan bagian atas',nama,field('Kalimat pembuka',s,'subtitle')),
    box('Tentang kami',field('Judul',s,'aboutTitle'),field('Isi',s,'about',true)),
    box('Ajakan bergabung',field('Judul',s,'ctaTitle'),field('Teks',s,'ctaText',true))];
}


function galeriAdmin(){
  const grup=[...data.activities.map(a=>({nama:a.name,list:a.photos})),{nama:'Galeri',list:data.gallery}];
  if(saring>grup.length)saring=0;
  const satu=grup[saring-1];
  const foto=(satu?[satu]:grup).flatMap(g=>g.list.map((p,i)=>({g,p,i})));
  const terpilih=new Set();
  let mode=false;

  const tambah=pilih('+ Tambah',p=>(satu||grup[grup.length-1]).list.push(p),true);
  const mulai=btn('Pilih',()=>{mode=true;segarkan()});
  const semua=btn('Pilih semua',()=>{foto.forEach(f=>terpilih.add(f));segarkan()});
  const hapus=btn('Hapus',()=>{
    if(!confirm('Hapus '+terpilih.size+' foto?'))return;
    [...terpilih].sort((a,b)=>b.i-a.i).forEach(f=>f.g.list.splice(f.i,1));
    change();
  },'danger');
  const batal=btn('Batal',()=>{mode=false;terpilih.clear();segarkan()});

  const kartu=foto.map(f=>el('div',{className:'kecil',onclick:()=>{
      if(!mode)return;
      terpilih.has(f)?terpilih.delete(f):terpilih.add(f);
      segarkan();
    }},
    el('img',{src:src(f.p),alt:'Foto '+f.g.nama,loading:'lazy'}),
    ...(satu?[]:[el('span',{textContent:f.g.nama})])));

  const petunjukPilih=el('p',{className:'petunjuk'});
  const segarkan=()=>{
    kartu.forEach((k,n)=>k.classList.toggle('dipilih',terpilih.has(foto[n])));
    tambah.hidden=mode;
    mulai.hidden=mode||!foto.length;
    semua.hidden=hapus.hidden=batal.hidden=!mode;
    hapus.textContent='Hapus ('+terpilih.size+')';
    hapus.disabled=!terpilih.size;
    petunjukPilih.textContent=mode?'Klik foto untuk memilih.':satu?'Tarik foto untuk mengatur urutan.':'';
  };
  const wadah=el('div',{className:'mini'},...kartu);
  if(satu)geser(wadah,'.kecil',(d,k)=>{tukar(satu.list,d,k);render()},()=>!mode);
  segarkan();

  const tab=['Semua',...grup.map(g=>g.nama)].map((n,i)=>btn(n,()=>{saring=i;render()},i===saring?'on':''));
  return [el('div',{className:'tabs'},...tab),
    el('div',{className:'aksi bar'},tambah,mulai,semua,hapus,batal),
    petunjukPilih,
    wadah];
}
function render(){
  $('nav').replaceChildren(
    ...['Beranda','Kegiatan','Galeri','Kontak'].map(t=>btn(t,()=>go(t),tab===t?'on':'')),
    btn('Keluar',async()=>{
      if(version!==saved&&!confirm('Perubahan belum tersimpan. Tetap keluar?'))return;
      clearTimeout(jeda);saved=version;await sb.auth.signOut();location.reload();
    }));
  const s=data.site;
  const body=tab==='Kegiatan'?(open?detail(open):kegiatan())
    :tab==='Galeri'?galeriAdmin()    :tab==='Beranda'?beranda(s)
    :[box('Kontak',petunjuk('Nomor ini dipakai tombol Hubungi Kami di web.'),field('WhatsApp (diawali 62)',s,'whatsapp'),field('Link Instagram',s,'instagram'),field('Email',s,'email'))];
  const bantu={
    Beranda:'Klik gambar untuk menggantinya, atau ubah tulisan di bawahnya.',
    Kegiatan:open?'Klik cover untuk menggantinya. Foto dokumentasi terpisah, ada di bagian bawah.':'Klik cover kegiatan untuk mengubah isinya. Tekan dan tarik kartu untuk mengatur urutan.',
    Galeri:'Tambah, hapus, atau geser foto galeri.',
    Kontak:'Ubah nomor WhatsApp, Instagram, dan email.'
  };
  $('app').replaceChildren(el('h1',{textContent:open&&tab==='Kegiatan'?open.name:tab}),
    el('p',{className:'bantu',textContent:bantu[tab]+' Perubahan tersimpan otomatis.'}),...body);
}
/* ===== Tambahan: foto dokumentasi dan galeri ===== */
var saring=0;
document.head.append(el('style',{textContent:
  '.photos>.foto{flex-basis:calc(var(--r,1.33)*240px)}'+
  '.photos .asal{font-size:13px;color:#5d6152}'}));

function daftarFoto(foto,tujuan,urut,label){
  const terpilih=new Set();
  let mode=false;
  const tambah=pilih('+ Tambah',p=>tujuan.push(p),true);
  const mulai=btn('Pilih',()=>{mode=true;segarkan()});
  const semua=btn('Pilih semua',()=>{foto.forEach(f=>terpilih.add(f));segarkan()});
  const hapus=btn('Hapus',()=>{
    if(!confirm('Hapus '+terpilih.size+' foto?'))return;
    [...terpilih].sort((a,b)=>b.i-a.i).forEach(f=>f.list.splice(f.i,1));
    change();
  },'danger');
  const batal=btn('Batal',()=>{mode=false;terpilih.clear();segarkan()});

  const kartu=foto.map(f=>el('div',{className:'foto',onclick:()=>{
      if(!mode)return;
      terpilih.has(f)?terpilih.delete(f):terpilih.add(f);
      segarkan();
    }},
    el('img',{onload:ukur,src:src(f.p),alt:'Foto '+(f.i+1),loading:'lazy'}),
    ...(label?[el('span',{className:'asal',textContent:f.nama})]:[]),
    btn('Hapus',()=>{
      if(!confirm('Hapus foto ini?'))return;
      f.list.splice(f.i,1);change();
    },'danger')));

  const segarkan=()=>{
    kartu.forEach((k,n)=>{
      k.classList.toggle('memilih',mode);
      k.classList.toggle('dipilih',terpilih.has(foto[n]));
      k.querySelector('.danger').hidden=mode;
    });
    tambah.hidden=mode;
    mulai.hidden=mode||!foto.length;
    semua.hidden=hapus.hidden=batal.hidden=!mode;
    hapus.textContent='Hapus ('+terpilih.size+')';
    hapus.disabled=!terpilih.size;
  };
  const wadah=el('div',{className:'photos'},...kartu);
  if(urut)geser(wadah,'.foto',(d,k)=>{tukar(urut,d,k);render()},()=>!mode);
  segarkan();
  return el('div',{},el('div',{className:'aksi bar'},tambah,mulai,semua,hapus,batal),wadah);
}

function galeriAdmin(){
  const grup=[...data.activities.map(a=>({nama:a.name,list:a.photos})),{nama:'Galeri',list:data.gallery}];
  if(saring>grup.length)saring=0;
  const satu=grup[saring-1];
  const foto=(satu?[satu]:grup).flatMap(g=>g.list.map((p,i)=>({list:g.list,nama:g.nama,p,i})));
  const tab=['Semua',...grup.map(g=>g.nama)].map((n,i)=>btn(n,()=>{saring=i;render()},i===saring?'on':''));
  return [el('div',{className:'tabs'},...tab),
    daftarFoto(foto,(satu||grup[grup.length-1]).list,satu&&satu.list,!satu)];
}

// menggantikan photos() yang lama
function photos(list){
  if(list===data.gallery)return galeriAdmin();
  return daftarFoto(list.map((p,i)=>({list,p,i})),list,list);
}
/* ===== Video dan drag & drop ===== */
var kirimFoto=kirim;
kirim=async function(f){
  if(!f.type.startsWith('video/'))return kirimFoto(f);
  if(f.size>50*1024*1024)throw Error('video lebih dari 50 MB');
  const ext=f.type==='video/webm'?'webm':f.type==='video/quicktime'?'mov':'mp4';
  const name=crypto.randomUUID()+'.'+ext;
  const{error}=await sb.storage.from('foto').upload(name,f,{contentType:f.type});
  if(error)throw error;
  return '/media/'+name;
};

upload=async function(files,pasang){
  if(busy)return say('Tunggu unggahan sebelumnya selesai.',true);
  if(!files.length)return;
  busy=true;
  let n=0,gagal=0,sebab='';
  for(const f of files){
    say('Mengunggah '+(++n)+' dari '+files.length+'...');
    try{pasang(await kirim(f));version++}catch(e){gagal++;sebab=e.message}
  }
  busy=false;render();jadwal();
  say((n-gagal)+' file terunggah'+(gagal?', '+gagal+' gagal: '+sebab:''),true);
};

var pilihAsli=pilih;
pilih=function(...a){
  const s=pilihAsli(...a);
  s.querySelector('input').accept='image/*,video/*';
  return s;
};

var sasaran=null,sembunyi;
var daftarAsli=daftarFoto;
daftarFoto=function(foto,tujuan,urut,label){
  const wadah=daftarAsli(foto,tujuan,urut,label);
  sasaran={wadah,tujuan};
  return wadah;
};

var lepas=el('div',{className:'lepas',hidden:true});
document.body.append(lepas);
var bawaFile=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files');
addEventListener('dragover',e=>{
  if(!bawaFile(e))return;
  e.preventDefault();
  if(!sasaran||!sasaran.wadah.isConnected)return;
  const k=data.activities.find(a=>a.photos===sasaran.tujuan);
  lepas.textContent='Lepas untuk menambah ke '+(k?k.name:'Galeri (Galeri)');
  lepas.hidden=false;
  clearTimeout(sembunyi);
  sembunyi=setTimeout(()=>lepas.hidden=true,150);
});
addEventListener('drop',e=>{
  if(!bawaFile(e))return;
  e.preventDefault();
  lepas.hidden=true;
  if(!sasaran||!sasaran.wadah.isConnected)return;
  const tujuan=sasaran.tujuan;
  upload([...e.dataTransfer.files].filter(f=>/^(image|video)\//.test(f.type)),p=>tujuan.push(p));
});

document.head.append(el('style',{textContent:
  '.lepas{position:fixed;inset:16px;z-index:9;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;border:2px dashed #d9691c;border-radius:14px;background:#f6f3eaee;color:#d9691c;font-size:18px;font-weight:700;pointer-events:none}'+
  '.photos video{display:block;width:100%;height:auto;border-radius:10px;box-shadow:0 14px 28px #1a201430}'}));
/* ===== Tampilkan file video sebagai video ===== */
function pasangVideo(img){
  const u=img.getAttribute('src')||'';
  if(!/\.(mp4|webm|mov)(\?|$)/i.test(u))return;
  let v=img.nextElementSibling;
  if(v&&v.tagName==='VIDEO')return;
  img.style.display='none';
  v=document.createElement('video');
  v.src=u;v.muted=true;v.loop=true;v.autoplay=true;v.playsInline=true;
  v.onloadedmetadata=()=>v.closest('.foto')?.style.setProperty('--r',v.videoWidth/v.videoHeight);
  img.after(v);
}
new MutationObserver(()=>document.querySelectorAll('.foto img').forEach(pasangVideo))
  .observe(document.body,{subtree:true,childList:true});
/* ===== Galeri: Galeri terpisah, kegiatan mengikuti tab Kegiatan ===== */
document.head.append(el('style',{textContent:
  '.photos>.foto.tetap:not(.memilih){cursor:default}'+
  '.judul-grup{margin:0 0 20px;padding-bottom:12px;border-bottom:2px solid #1a2014}'+
  '.judul-grup.bawah{margin-top:56px}'}));

galeriAdmin=function(){
  const lain={nama:'Galeri',list:data.gallery};
  const keg=data.activities.map(a=>({nama:a.name,list:a.photos}));
  const grup=[lain,...keg];
  if(saring>grup.length)saring=0;
  const satu=grup[saring-1];
  const ambil=g=>g.list.map((p,i)=>({list:g.list,nama:g.nama,p,i}));
  const tab=el('div',{className:'tabs'},...['Semua',...grup.map(g=>g.nama)].map((n,i)=>btn(n,()=>{saring=i;render()},i===saring?'on':'')));
  if(satu)return [tab,daftarFoto(ambil(satu),satu.list,satu.list,false)];

  const bawah=daftarFoto(keg.flatMap(ambil),data.gallery,null,true);
  bawah.querySelector('.aksi > span').remove();
  bawah.querySelectorAll('.photos>.foto').forEach(k=>k.classList.add('tetap'));
  // dibuat terakhir supaya file yang diseret masuk ke Galeri
  const atas=daftarFoto(ambil(lain),data.gallery,data.gallery,false);
  return [tab,
    el('h2',{className:'judul-grup',textContent:'Galeri'}),atas,
    el('h2',{className:'judul-grup bawah',textContent:'Kegiatan'}),bawah];
};
/* ===== Ukuran foto tetap saat ganti tab ===== */
var bentuk={};
try{bentuk=JSON.parse(localStorage.getItem('bentuk'))||{}}catch(e){}

function ingat(u,r){
  if(!u||!r)return;
  bentuk[u]=r;
  try{localStorage.setItem('bentuk',JSON.stringify(bentuk))}catch(e){}
}
document.addEventListener('load',e=>{
  const i=e.target;
  if(i.tagName==='IMG'&&i.closest('.photos'))ingat(i.getAttribute('src'),i.naturalWidth/i.naturalHeight);
},true);
document.addEventListener('loadedmetadata',e=>{
  const v=e.target;
  if(v.closest('.photos'))ingat(v.getAttribute('src'),v.videoWidth/v.videoHeight);
},true);

var daftarLama=daftarFoto;
daftarFoto=function(...a){
  const hasil=daftarLama(...a);
  hasil.querySelectorAll('.photos>.foto').forEach(k=>{
    const r=bentuk[k.querySelector('img').getAttribute('src')];
    if(r)k.style.setProperty('--r',r);
  });
  return hasil;
};

document.head.append(el('style',{textContent:
  '.photos>.foto img,.photos>.foto video{aspect-ratio:var(--r,auto)}'}));
