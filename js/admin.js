const sb=supabase.createClient(URL_SB,'sb_publishable_cYlq2p5LRNK0h1gM8-ni6w_SXihzUe3');
const $=id=>document.getElementById(id);
let data,tab='Kegiatan',open=null,cari='',busy=false,version=0,saved=0,timer,jeda,menyimpan=false;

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

function photos(list){
  return el('div',{className:'photos'},
    ...list.map((p,i)=>el('div',{className:'foto'},
      el('img',{onload:ukur,src:src(p),alt:'Foto '+(i+1),loading:'lazy'}),
      btn('Hapus',()=>{
        if(!confirm('Hapus foto ini?'))return;
        list.splice(i,1);change();
      },'danger'))),
    pilih('+ Tambah foto',p=>list.push(p),true,'tambah'));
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

function render(){
  $('nav').replaceChildren(
    ...['Beranda','Kegiatan','Galeri','Kontak'].map(t=>btn(t,()=>go(t),tab===t?'on':'')),
    btn('Keluar',async()=>{
      if(version!==saved&&!confirm('Perubahan belum tersimpan. Tetap keluar?'))return;
      clearTimeout(jeda);saved=version;await sb.auth.signOut();location.reload();
    }));
  const s=data.site;
  const body=tab==='Kegiatan'?(open?detail(open):kegiatan())
    :tab==='Galeri'?[box('Foto galeri',petunjuk('Tampil di menu Galeri dan bagian Galeri di beranda.'),photos(data.gallery))]
    :tab==='Beranda'?beranda(s)
    :[box('Kontak',petunjuk('Nomor ini dipakai tombol Hubungi Kami di web.'),field('WhatsApp (diawali 62)',s,'whatsapp'),field('Link Instagram',s,'instagram'),field('Email',s,'email'))];
  const bantu={
    Beranda:'Klik gambar untuk menggantinya, atau ubah tulisan di bawahnya.',
    Kegiatan:open?'Klik cover untuk menggantinya. Foto dokumentasi terpisah, ada di bagian bawah.':'Klik cover kegiatan untuk mengubah cover, tulisan, dan dokumentasi.',
    Galeri:'Tambah atau hapus foto galeri.',
    Kontak:'Ubah nomor WhatsApp, Instagram, dan email.'
  };
  $('app').replaceChildren(el('h1',{textContent:open&&tab==='Kegiatan'?open.name:tab}),
    el('p',{className:'bantu',textContent:bantu[tab]+' Perubahan tersimpan otomatis.'}),...body);
}
