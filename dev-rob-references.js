/* Ricerca esplicita di riferimenti su Wikimedia. Nessuna ricerca in background. */
window.C14=window.C14||{};
C14.RobReferences=(()=>{
  const clean=s=>String(s||"").replace(/<[^>]*>/g," ").replace(/&amp;/g,"&").replace(/\s+/g," ").trim().slice(0,600);
  const safeUrl=s=>{try{const u=new URL(s);return u.protocol==="https:"&&["commons.wikimedia.org","upload.wikimedia.org","it.wikipedia.org","creativecommons.org"].includes(u.hostname)?u.href:"";}catch{return "";}};
  async function search(query,fetcher=globalThis.fetch){
    const q=String(query||"").trim().slice(0,120);if(!q)throw Error("Inserisci un argomento.");
    const params=new URLSearchParams({action:"query",format:"json",origin:"*",generator:"search",gsrsearch:q,gsrnamespace:"6",gsrlimit:"8",
      prop:"imageinfo",iiprop:"url|extmetadata|mime",iiurlwidth:"480"});
    const json=await C14.RobWikiApi.get("https://commons.wikimedia.org/w/api.php?"+params,fetcher);
    return Object.values(json.query?.pages||{}).sort((a,b)=>(a.index||0)-(b.index||0)).flatMap(page=>{
      const info=page.imageinfo?.[0],m=info?.extmetadata||{};
      const url=safeUrl(info?.thumburl||info?.url),source=safeUrl(info?.descriptionurl);
      if(!url||!source||!/^image\/(?:jpeg|png|webp)$/.test(info?.mime||""))return [];
      return [{title:clean(page.title?.replace(/^File:/,"")),url,source,artist:clean(m.Artist?.value)||"Autore indicato nella fonte",
        license:clean(m.LicenseShortName?.value)||"Licenza da verificare",licenseUrl:safeUrl(m.LicenseUrl?.value),
        description:clean(m.ImageDescription?.value)}];
    });
  }
  async function palette(url){
    if(!safeUrl(url))throw Error("URL non valido.");
    const img=await new Promise((ok,fail)=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>ok(i);i.onerror=()=>fail(Error("Immagine non leggibile."));i.src=url;});
    const c=document.createElement("canvas");c.width=c.height=48;const x=c.getContext("2d");x.drawImage(img,0,0,48,48);
    const data=x.getImageData(0,0,48,48).data,bins=new Map();
    for(let i=0;i<data.length;i+=4){if(data[i+3]<180)continue;const rgb=[data[i],data[i+1],data[i+2]].map(n=>Math.min(255,Math.round(n/32)*32));
      const key=rgb.join(",");bins.set(key,(bins.get(key)||0)+1);}
    return [...bins].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>"#"+k.split(",").map(n=>(+n).toString(16).padStart(2,"0")).join(""));
  }
  async function descriptions(query,fetcher=globalThis.fetch){
    const q=String(query||"").trim().slice(0,120);if(!q)return [];
    const params=new URLSearchParams({action:"query",format:"json",origin:"*",generator:"search",gsrsearch:q,gsrlimit:"3",
      prop:"extracts|info",exintro:"1",explaintext:"1",exsentences:"3",inprop:"url"});
    const j=await C14.RobWikiApi.get("https://it.wikipedia.org/w/api.php?"+params,fetcher);
    return Object.values(j.query?.pages||{}).filter(p=>safeUrl(p.fullurl))
      .map(p=>({title:clean(p.title),description:clean(p.extract),source:safeUrl(p.fullurl),artist:"Contributori di Wikipedia",license:"CC BY-SA 4.0",licenseUrl:"https://creativecommons.org/licenses/by-sa/4.0/"}));
  }
  return {search,descriptions,palette,safeUrl};
})();
