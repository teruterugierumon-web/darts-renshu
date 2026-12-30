// 電波がなくても開けるように、アプリ本体と文字を端末に置いておく
const V='darts-c76ff567',F='darts-fonts',CORE=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('darts-')&&x!==V&&x!==F).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET')return;
  if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return e.respondWith(caches.open(F).then(async c=>{const hit=await c.match(q);if(hit)return hit;const r=await fetch(q);if(r.ok||r.type==='opaque')c.put(q,r.clone());return r}));
  if(u.origin!==location.origin)return;
  if(q.mode==='navigate'){ // 新しい版があれば使い、3秒で届かなければ手元の版を開く
    const net=fetch(u.href,{cache:'no-cache'}).then(async r=>{if(!r.ok)throw 0;await (await caches.open(V)).put('./',r.clone());return r});net.catch(()=>{});
    return e.respondWith(Promise.race([net,new Promise((_,no)=>setTimeout(no,3000))]).catch(async()=>await caches.match('./')||net));
  }
  e.respondWith(caches.match(q).then(r=>r||fetch(q)));
});
