const URL_SB='https://nlialixmtuytyyxqtajc.supabase.co';
const PUB=URL_SB+'/storage/v1/object/public/foto/';
const src=p=>p.startsWith('/media/')?PUB+p.slice(7):p;
const act=(id,name,intro,list)=>({id,name,intro,cover:'',photos:[],
  items:list.split(';').map(x=>{const[n,d]=x.split('|');return{name:n,desc:d}})});
const AWAL={
site:{title1:'Mapala',title2:'Widya Bhuana',subtitle:'Unit Kegiatan Mahasiswa pecinta alam IDB Bali.',
aboutTitle:'Tentang Kami',about:'Sejak 9 Oktober 2015, menjadi wadah mahasiswa untuk berpetualang, melestarikan alam, dan mengabdi.',
ctaTitle:'Bergabung Bersama Kami',ctaText:'Terbuka khusus untuk mahasiswa IDB Bali.',whatsapp:'6285883517384',
instagram:'https://www.instagram.com/widya_bhuana/',email:'widyabhuanaidb@gmail.com'},
activities:[
act('petualangan','Petualangan','Menjelajah alam terbuka sambil melatih fisik, mental, dan kerja sama tim.','Pendakian|Perjalanan menuju puncak gunung dengan persiapan fisik dan perlengkapan.;Berkemah|Bermalam di alam terbuka sambil belajar mengelola perkemahan.;Travelling|Perjalanan untuk mengenal tempat, alam, dan budaya setempat.'),
act('olahraga-alam','Olahraga Alam','Aktivitas yang menuntut teknik, ketahanan, dan disiplin keselamatan.','Panjat tebing|Memanjat dinding atau tebing dengan peralatan pengaman.;Rappelling & prusik|Teknik turun dan naik menggunakan tali.;Arus deras|Kegiatan di sungai berarus yang mengandalkan kekompakan tim.'),
act('konservasi','Konservasi','Wujud kepedulian terhadap kelestarian lingkungan.','Tanam mangrove|Penanaman bibit mangrove untuk melindungi pesisir.;Lomba foto lingkungan|Menyuarakan isu lingkungan lewat foto.;Penelitian|Pengamatan dan pencatatan kondisi alam.'),
act('sosial','Sosial','Kegiatan yang memberi manfaat langsung bagi masyarakat.','Pengabdian masyarakat|Membantu dan berkegiatan bersama warga.;Search and Rescue|Keterampilan pencarian dan pertolongan.'),
act('pendidikan','Pendidikan','Pembekalan dasar bagi anggota baru.','BEOC (Diklatsar)|Pendidikan dan latihan dasar sebelum berkegiatan di alam.'),
act('organisasi','Organisasi','Kegiatan yang menjaga roda organisasi tetap berjalan.','Publikasi & dokumentasi|Mengabadikan dan membagikan cerita kegiatan.;Dana usaha|Usaha mandiri untuk pendanaan kegiatan.;Ormawa Expo|Memperkenalkan organisasi kepada mahasiswa.;Musyawarah & rapat|Forum merencanakan, mengevaluasi, dan memutuskan.')],
gallery:[]};
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const DUMMY='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#e2dcc6"/><path d="M60 220L160 90l50 65 35-40 95 105z" fill="#a9a68c"/><text x="200" y="260" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#1b2a14">Foto menyusul</text></svg>');

async function muat(){
  const r=await fetch(PUB+'content.json?t='+Date.now());
  let d;
  if(r.status===400||r.status===404)d=structuredClone(AWAL);
  else if(!r.ok)throw new Error('kode '+r.status);
  else d=await r.json();
  if(!document.getElementById('login')&&!d.gallery.length)d.gallery=Array(12).fill(DUMMY);
  return d;
}
