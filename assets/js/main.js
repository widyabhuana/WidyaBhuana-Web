// Memperbesar foto saat diklik
document.querySelectorAll('.photos button').forEach(b=>b.onclick=()=>{const d=document.getElementById('zoom');d.querySelector('img').src=b.firstElementChild.src;d.showModal()});
