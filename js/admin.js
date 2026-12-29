<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Dashboard Widya Bhuana</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Source+Sans+3:wght@400;600&display=swap">
<style>
*{box-sizing:border-box}
[hidden]{display:none!important}
body{margin:0;background:#fff;color:#1c2118;font:16px/1.5 'Source Sans 3',sans-serif}
h1,h3{margin:0;font-weight:600}
h1{font-size:26px;margin-bottom:24px}
h3{font-size:17px;margin-bottom:4px}
button{padding:8px 14px;border:1px solid #ddd;border-radius:6px;background:#fff;color:inherit;font:inherit;font-size:15px;cursor:pointer}
.main{background:#1b2915;border-color:#1b2915;color:#fff}
.danger{color:#a32015;border-color:transparent;padding-left:0;padding-right:0}
label{display:block;margin-top:16px;font-size:14px;color:#666}
input:not([type=file]),textarea{display:block;width:100%;margin-top:4px;padding:10px 12px;border:1px solid #ddd;border-radius:6px;font:16px 'Source Sans 3',sans-serif;color:#1c2118}
textarea{min-height:96px;resize:vertical}
:focus-visible{outline:2px solid #d9691e;outline-offset:1px}

#login{max-width:320px;margin:15vh auto;padding:0 16px}
#login img{height:56px}
#login h1{margin:12px 0 0}
#login button{width:100%;margin-top:20px}

#panel{display:grid;grid-template-columns:210px 1fr;min-height:100vh}
aside{position:sticky;top:0;height:100vh;display:flex;flex-direction:column;padding:20px 12px;border-right:1px solid #eee}
.brand{display:flex;align-items:center;gap:8px;padding:0 8px;font-weight:600}
.brand img{height:32px}
nav{display:flex;flex-direction:column;gap:2px;flex:1;margin-top:24px}
nav button{border:0;text-align:left;padding:9px 12px;color:#666}
nav button.on{background:#f2f2ee;color:#1c2118;font-weight:600}
nav button:last-child{margin-top:auto}
.foot{padding:12px 12px 0;font-size:13px;color:#888}
.foot a{display:block;color:inherit}
main{width:100%;max-width:680px;padding:32px 24px 96px}

.lead,.chips{display:none}
.box{padding:0 0 28px;margin-bottom:28px;border-bottom:1px solid #eee}
.box:last-child{border:0}
.box>button{margin-top:14px}
.item{margin-top:12px;padding-bottom:4px;border-bottom:1px dashed #e5e5e5}
.list{margin-top:12px}
.list button{display:flex;width:100%;align-items:center;gap:14px;padding:12px 0;border:0;border-bottom:1px solid #eee;border-radius:0;text-align:left}
.list img{width:64px;height:48px;object-fit:cover;border-radius:4px;flex:none}
.list span{flex:1;min-width:0;font-size:14px;color:#777}
.list b{display:block;font-size:17px;color:#1c2118}
.list i{font-style:normal;color:#aaa}
.drop{margin-top:10px;padding:16px;border:1px dashed #ccc;border-radius:6px}
.drop input{display:block;margin-top:8px;max-width:100%}
.photos{display:grid;gap:10px;margin-top:14px;grid-template-columns:repeat(auto-fill,minmax(130px,1fr))}
.photos div{display:flex;flex-direction:column;align-items:flex-start;gap:4px}
.photos img{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:6px}
#msg{position:fixed;right:16px;bottom:16px;z-index:3;margin:0;max-width:90vw;padding:10px 16px;border-radius:6px;background:#1c2118;color:#fff}
#msg:empty{display:none}

@media(max-width:700px){
#panel{display:block}
aside{height:auto;z-index:2;background:#fff;border:0;border-bottom:1px solid #eee;padding:10px 12px}
nav{flex-direction:row;overflow-x:auto;margin-top:8px}
nav button{white-space:nowrap}
nav button:last-child{margin:0}
.foot{position:absolute;right:12px;top:14px;padding:0}
.foot a{display:none}
main{padding:20px 16px 80px}
}
</style>
</head>
<body>
<form id="login">
  <img src="/assets/img/logo.webp" alt="">
  <h1>Masuk Dashboard</h1>
  <label>Username<input id="u" type="text" autocomplete="username" autocapitalize="none" required></label>
  <label>Password<input id="p" type="password" autocomplete="current-password" required></label>
  <button class="main">Masuk</button>
</form>
<div id="panel" hidden>
  <aside>
    <div class="brand"><img src="/assets/img/logo.webp" alt="">Widya Bhuana</div>
    <nav id="nav"></nav>
    <div class="foot"><span id="state"></span><a href="/" target="_blank">Lihat web</a></div>
  </aside>
  <main id="app"></main>
</div>
<p id="msg" aria-live="polite"></p>
<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>
<script src="/js/data.js"></script>
<script src="/js/admin.js"></script>
</body>
</html>
