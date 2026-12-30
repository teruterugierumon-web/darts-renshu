// 電波がなくても開けるように、アプリ本体と文字を端末に置いておく
const V='darts-12/30 09:54 378560',CORE=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','fonts/barlow-700.woff2','fonts/zen-500.woff2','fonts/zen-700.woff2','fonts/zen-900.woff2'].map(u=>new Request(u,{cache:'reload'}));
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('darts-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(u.origin!==location.origin||u.search)return; // ?付きは版の確認なので手元の控えを使わない
  if(q.mode==='navigate'){ // 新しい版があれば使い、3秒で届かなければ手元の版を開く
    const net=fetch(u.href,{cache:'no-cache'}).then(async r=>{if(!r.ok)throw 0;await (await caches.open(V)).put('./',r.clone());return r});e.waitUntil(net.catch(()=>{}));
    return e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]).catch(async()=>await (await caches.open(V)).match('./')||net));
  }
  e.respondWith(caches.match(q).then(r=>r||fetch(q)));
});
