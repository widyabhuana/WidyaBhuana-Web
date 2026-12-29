const sb=supabase.createClient(URL_SB,'sb_publishable_cYlq2p5LRNK0h1gM8-ni6w_SXihzUe3');
const $=id=>document.getElementById(id);
let data,tab='Kegiatan',open=null,filter='',cari='',busy=false,version=0,saved=0,timer,jeda,menyimpan=false;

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

async function upload(files,list){
  if(busy)return say('Tunggu unggahan sebelumnya selesai.',true);
  busy=true;
  let n=0,fail=0;
  for(const f of files){
    say('Mengunggah '+(++n)+' dari '+files.length+'...');
    try{
      const img=await createImageBitmap(f),s=Math.min(1,1600/Math.max(img.width,img.height));
      const c=el('canvas',{width:img.width*s,height:img.height*s}),g=c.getContext('2d');
      g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);
      g.drawImage(img,0,0,c.width,c.height);
      const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',0.82));
      const name=crypto.randomUUID()+'.jpg';
      const{error}=await sb.storage.from('foto').upload(name,blob,{contentType:'image/jpeg'});
      if(error)throw error;
      list.push('/media/'+name);version++;
    }catch(e){fail++}
  }
  busy=false;render();jadwal();
  say((n-fail)+' foto terunggah'+(fail?', '+fail+' gagal':''),true);
}

function photos(list,a){
  return el('div',{},
    el('label',{className:'drop'},'Pilih foto (boleh banyak sekaligus)',
      el('input',{type:'file',multiple:true,accept:'image/*',onchange:e=>upload([...e.target.files],list)})),
    el('div',{className:'photos'},...list.map((p,i)=>el('div',{},
      el('img',{src:src(p),alt:'Foto '+(i+1),loading:'lazy'}),
      ...(a?[btn(a.cover===p?'✓ Sampul':'Jadikan sampul',()=>{a.cover=p;change()},a.cover===p?'main':'')]:[]),
      btn('Hapus',()=>{
        if(!confirm('Hapus foto ini?'))return;
        list.splice(i,1);if(a&&a.cover===p)a.cover='';change();
      },'danger')))));
}

function kegiatan(){
  const list=el('div',{className:'list'}),chips=el('div',{className:'chips'});
  const draw=()=>{
    const q=cari.toLowerCase();
    const hasil=data.activities.filter(a=>(!filter||a.id===filter)&&
      [a.name,a.intro,...a.items.flatMap(i=>[i.name,i.desc])].join(' ').toLowerCase().includes(q));
    list.replaceChildren(...hasil.map(a=>{
      const foto=a.cover||a.photos[0];
      return el('button',{type:'button',onclick:()=>go('Kegiatan',a)},
        el('img',{src:foto?src(foto):DUMMY,alt:''}),
        el('span',{},el('b',{textContent:a.name}),a.intro),
        el('i',{textContent:'→'}));
    }));
    if(!hasil.length)list.append('Tidak ditemukan.');
    chips.replaceChildren(...[{id:'',name:'Semua'},...data.activities].map(a=>
      btn(a.name,()=>{filter=a.id;draw()},filter===a.id?'on':'')));
  };
  draw();
  return [el('input',{type:'search',placeholder:'Cari kegiatan...',ariaLabel:'Cari kegiatan',value:cari,
    oninput:e=>{cari=e.target.value;draw()}}),chips,list];
}

function detail(a){
  return [btn('← Semua kegiatan',()=>go('Kegiatan')),
    box('Informasi',field('Nama kegiatan',a,'name'),field('Deskripsi singkat',a,'intro',true)),
    box('Aktivitas',...a.items.map((it,i)=>el('div',{className:'item'},
        field('Nama aktivitas',it,'name'),field('Penjelasan',it,'desc',true),
        btn('Hapus aktivitas',()=>{if(confirm('Hapus aktivitas ini?')){a.items.splice(i,1);change()}},'danger'))),
      btn('+ Tambah aktivitas',()=>{a.items.push({name:'',desc:''});change()})),
    box('Foto',photos(a.photos,a))];
}

function beranda(s){
  const judul=input('Nama organisasi',[s.title1,s.title2].filter(Boolean).join(' '),e=>{
    const[a,...b]=e.target.value.trim().split(/\s+/);
    s.title1=a;s.title2=b.join(' ');touch();
  });
  return [box('Bagian atas',judul,field('Kalimat pembuka',s,'subtitle')),
    box('Tentang kami',field('Judul',s,'aboutTitle'),field('Isi',s,'about',true)),
    box('Ajakan bergabung',field('Judul',s,'ctaTitle'),field('Teks',s,'ctaText',true))];
}

const KET={Beranda:'Teks di halaman utama.',Kegiatan:'Pilih kegiatan untuk mengubah isi dan fotonya.',
  Galeri:'Foto yang tampil di halaman galeri.',Kontak:'Nomor dan akun yang dihubungi pengunjung.'};

function render(){
  $('nav').replaceChildren(
    ...Object.keys(KET).map(t=>btn(t,()=>go(t),tab===t?'on':'')),
    btn('Keluar',async()=>{
      if(version!==saved&&!confirm('Perubahan belum tersimpan. Tetap keluar?'))return;
      clearTimeout(jeda);saved=version;await sb.auth.signOut();location.reload();
    }));
  const s=data.site;
  const body=tab==='Kegiatan'?(open?detail(open):kegiatan())
    :tab==='Galeri'?[box('Foto galeri',photos(data.gallery))]
    :tab==='Beranda'?beranda(s)
    :[box('Kontak',field('WhatsApp (diawali 62)',s,'whatsapp'),field('Link Instagram',s,'instagram'),field('Email',s,'email'))];
  $('app').replaceChildren(
    el('h1',{textContent:open&&tab==='Kegiatan'?open.name:tab}),
    el('p',{className:'lead',textContent:KET[tab]}),...body);
}
