/* Accesso alle API Wikimedia con cache e limiti condivisi nella scheda. */
window.C14=window.C14||{};
C14.RobWikiApi=(()=>{
  const cache=new Map(),TTL=10*60*1000,GAP=1100;
  let queue=Promise.resolve(),nextAt=0,contact="";
  try{contact=C14.Store?.read("rob:wiki-contact","")||"";}catch{}
  const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  function validContact(value){
    const s=String(value||"").trim().slice(0,200);
    if(!s)return "";
    if(/^https:\/\/[^\s()]+$/i.test(s)||/^mailto:[^\s@()]+@[^\s@()]+\.[^\s@()]+$/i.test(s))return s;
    throw Error("Inserisci un URL HTTPS o un contatto mailto: valido.");
  }
  function setContact(value){contact=validContact(value);C14.Store?.write("rob:wiki-contact",contact);return contact;}
  function agent(){
    const site=typeof location!=="undefined"&&/^https?:$/.test(location.protocol)?location.origin:"";
    const id=contact||site;return "Confusion14-ROB/1.1"+(id?" ("+id+")":"");
  }
  function retryDelay(response){
    const raw=response.headers?.get?.("Retry-After");if(!raw)return 5000;
    const seconds=Number(raw);if(Number.isFinite(seconds))return Math.max(1000,seconds*1000);
    const date=Date.parse(raw);return Number.isFinite(date)?Math.max(1000,date-Date.now()):5000;
  }
  async function get(url,fetcher=globalThis.fetch){
    const parsed=new URL(url);
    if(parsed.protocol!=="https:"||!["it.wikipedia.org","commons.wikimedia.org"].includes(parsed.hostname)||parsed.pathname!=="/w/api.php")
      throw Error("Destinazione API non consentita.");
    const hit=cache.get(url);if(hit&&Date.now()-hit.at<TTL)return hit.data;
    const run=async()=>{
      const again=cache.get(url);if(again&&Date.now()-again.at<TTL)return again.data;
      for(let attempt=0;attempt<2;attempt++){
        if(nextAt-Date.now()>30000)throw Error("Wikimedia ha chiesto una pausa più lunga. Riprova più tardi.");
        if(nextAt>Date.now())await delay(nextAt-Date.now());
        nextAt=Date.now()+GAP;
        const response=await fetcher(url,{credentials:"omit",headers:{"Api-User-Agent":agent()},signal:AbortSignal.timeout(15000)});
        if(response.status===429||response.status===503){
          const wait=retryDelay(response);nextAt=Math.max(nextAt,Date.now()+wait);
          if(attempt===0&&wait<=30000)continue;
          throw Error("Wikimedia ha chiesto di attendere prima di riprovare.");
        }
        if(!response.ok)throw Error("Wikimedia non disponibile ("+response.status+").");
        const data=await response.json();
        if(data.error){
          if(data.error.code==="maxlag")nextAt=Math.max(nextAt,Date.now()+5000);
          throw Error(String(data.error.info||"Errore API"));
        }
        cache.set(url,{at:Date.now(),data});
        if(cache.size>80)cache.delete(cache.keys().next().value);
        return data;
      }
    };
    const task=queue.then(run,run);queue=task.catch(()=>{});return task;
  }
  return {get,setContact,contact:()=>contact};
})();
