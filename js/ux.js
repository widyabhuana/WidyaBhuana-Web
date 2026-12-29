document.addEventListener('click',e=>{
  const a=e.target.closest('a[href*="#"]');
  if(!a)return;
  const u=new URL(a.href),t=document.getElementById(u.hash.slice(1));
  if(!t||u.pathname!==location.pathname)return;
  e.preventDefault();
  t.scrollIntoView({behavior:'smooth'});
},true);

addEventListener('load',()=>{
  const id=location.hash.slice(1);
  if(!id)return;
  let n=0;
  const cek=setInterval(()=>{
    const t=document.getElementById(id);
    if(t){t.scrollIntoView();history.replaceState(history.state,'',location.pathname)}
    if(t||++n>30)clearInterval(cek);
  },100);
});
