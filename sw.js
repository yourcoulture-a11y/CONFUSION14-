// Notifiche locali della pagina. Il push a sito chiuso richiede un server VAPID.
self.addEventListener("install",event=>event.waitUntil(self.skipWaiting()));
self.addEventListener("activate",event=>event.waitUntil(self.clients.claim()));
function show(title,body){
  return self.registration.showNotification(String(title||"Confusion14").slice(0,100),{
    body:String(body||"").slice(0,300),icon:"./assets/pwa-192.png"
  });
}
self.addEventListener("message",event=>{
  if(event.data?.type==="SHOW_LOCAL_PUSH")event.waitUntil(show(event.data.title,event.data.body));
});
self.addEventListener("push",event=>{
  let data={};try{data=event.data?.json()||{};}catch{}
  event.waitUntil(show(data.title,data.body));
});
self.addEventListener("notificationclick",event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const url=new URL("./index.html",self.registration.scope).href;
    const clients=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    const client=clients.find(c=>c.url.startsWith(self.registration.scope));
    if(client)return client.focus();
    return self.clients.openWindow(url);
  })());
});
