/* Prove locali di comportamento. Eseguire dalla cartella del progetto. */
const fs=require("fs"),vm=require("vm"),path=require("path");
const root=process.argv[2]||"outputs";
function load(root){
  const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)};
  const document={createElement(){
    const calls=[],state={};
    const ctx=new Proxy(state,{get(o,k){
      if(k in o)return o[k];
      if(String(k).startsWith("create"))return ()=>({addColorStop(){}});
      return (...args)=>calls.push([k,...args]);
    },set(o,k,v){o[k]=v;return true;}});
    return {getContext:()=>ctx,toDataURL:()=>"data:test,"+encodeURIComponent(JSON.stringify({state,calls}))};
  }};
  const c={console,Math,crypto:require("crypto").webcrypto,structuredClone,localStorage:storage,document};c.window=c;
  vm.createContext(c);
  const files=["dev-store.js","dev-rob-memory.js","dev-rob-conversation.js","dev-rob-examples.js","dev-rob-knowledge.js","dev-rob-training.js","dev-rob-classifier.js","dev-rob-prompts.js","dev-rob-tools.js","dev-rob-language.js","dev-rob-creativity.js","dev-rob-operations.js","dev-rob-understanding.js","dev-rob-planning.js","dev-rob-story-engine.js","dev-rob.js"];
  for(const name of files){const f=path.join(root,name);if(fs.existsSync(f))vm.runInContext(fs.readFileSync(f,"utf8"),c,{filename:name});}
  return c.C14.Rob;
}
const shapes=[["cubo","cube"],["sfera","sphere"],["cilindro","cylinder"],["cono","cone"],["piano","plane"],["toro","torus"],["ottaedro","octahedron"]];
const colors=[["rosso","#e53935"],["blu","#1e88e5"],["verde","#43a047"],["giallo","#fdd835"],["viola","#8e24aa"],["rosa","#ec407a"],["nero","#222222"],["arancione","#e88a39"]];
const article=k=>k==="sfera"?"la":k==="ottaedro"?"l'":"il";
const obj=(k,i)=>({id:k,name:k,kind:shapes[i][1],position:[0,0,0],rotation:[0,0,0],scale:[1,1,1]});
const scene=JSON.stringify({objects:shapes.map(([k],i)=>obj(k,i)),selected:"cubo",duration:72,keyframes:[]});
const empty=JSON.stringify({objects:[],selected:""});
const cases=[];
function add(group,module,message,fixture,check){cases.push({group,module,message,fixture,check});}
const data=r=>r?.actions?.[0]?.data;
const close=(a,b)=>typeof a==="number"&&Math.abs(a-b)<1e-8*Math.max(1,Math.abs(b));
for(const [kind,id] of shapes)for(const [color,hex] of colors)for(let n=1;n<=5;n++)for(const verb of ["crea","aggiungi","fai"]){
  add("Modelling forme","Modelling",verb+" "+n+" "+kind+" di colore "+color,empty,r=>{
    const o=data(r)?.objects;return o?.length===n&&o.every(x=>x.kind===id&&x.color===hex);
  });
}
for(const [kind] of shapes)for(const axis of ["x","y","z"])for(const value of [0.5,1,1.5,2,2.5,3,3.5])for(const field of ["position","rotation","scale"])for(let style=0;style<2;style++){
  const verbs={position:["sposta","posiziona"],rotation:["ruota","gira"],scale:["scala","scala"]}[field];
  const phrase=verbs[style]+" "+(kind==="sfera"?"la ":kind==="ottaedro"?"l'":"il ")+kind+(style?" sull'asse ":" su ")+axis+" a "+value;
  add("Modelling trasformazioni","Modelling",phrase,scene,r=>{
    const o=data(r)?.objects,ix="xyz".indexOf(axis),original=field==="scale"?[1,1,1]:[0,0,0];
    return o?.length===7&&o.every(x=>x.id===kind?x[field].every((v,i)=>close(v,i===ix?value:original[i])):x[field].every((v,i)=>close(v,original[i])));
  });
}
for(const [kind] of shapes)for(const verb of ["elimina","rimuovi","cancella","togli","elimina dalla scena","rimuovi dalla scena"]){
  const art=article(kind),suffix=art==="l'"?art+kind:art+" "+kind;
  add("Modelling rimozione","Modelling",verb+" "+suffix,scene,r=>data(r)?.objects?.length===6&&!data(r).objects.some(o=>o.id===kind));
}
for(const shape of ["cerchio","rettangolo","triangolo","stella","freccia","cuore"])for(const [color,hex] of colors)for(const size of [40,80,120])for(const verb of ["disegna","aggiungi"]){
  add("Design forme","Design",verb+" "+shape+" di colore "+color+" dimensione "+size+" px",JSON.stringify({w:480,h:300,layers:[]}),r=>{
    const layer=data(r)?.layers?.[0];if(!layer?.png?.startsWith("data:test,"))return false;
    const draw=JSON.parse(decodeURIComponent(layer.png.slice(10)));
    if(draw.state.fillStyle!==hex)return false;
    if(shape==="cerchio")return draw.calls.some(([k,,,rad])=>k==="arc"&&close(rad,size/2));
    if(shape==="rettangolo")return draw.calls.some(([k,,,w,h])=>k==="fillRect"&&w===size&&h===size);
    return draw.calls.length>0;
  });
}
const instruments=[["pianoforte","piano"],["organo","organ"],["flauto","flute"],["archi","strings"],["basso","bass"],["campana","bell"]];
for(const mood of ["horror","triste","allegra","originale"])for(const [instrument,id] of instruments)for(const bars of [1,2,4])for(const bpm of [60,90,120,150]){
  add("Sound composizione","Soundtrack and Sounds","crea musica "+mood+" con "+instrument+" di "+bars+" battute a "+bpm+" BPM",JSON.stringify({bpm:110,bars:1,patternBars:1,tracks:[]}),r=>{
    const d=data(r),t=d?.tracks?.[0];return d?.bpm===bpm&&d?.patternBars===bars&&t?.instrument===id&&t?.notes?.length===bars*16&&t.notes.some(n=>n?.length);
  });
}
for(const [kind] of shapes)for(const axis of ["x","y","z"])for(const angle of [30,90,180,360]){
  const art=article(kind),suffix=art==="l'"?art+kind:art+" "+kind;
  add("Animation 3D rotazioni","Animation 3D","anima "+suffix+" con rotazione di "+angle+" gradi su "+axis,scene,r=>{
    const frames=data(r)?.keyframes,ix="xyz".indexOf(axis);
    return frames?.length===2&&close(frames[1].objects.find(o=>o.id===kind)?.rotation[ix],angle)&&frames[1].objects.every(o=>o.id===kind||o.rotation.every(v=>v===0));
  });
}
const scripts=[
  ["checkpoint","punto di controllo",/Checkpoint/],["moneta","moneta",/Coins/],["timer","timer",/SecondsLeft/],
  ["porta","porta al contatto",/door|porta/i],["luce","lampada",/PointLight/],["piattaforma","piattaforma mobile",/TweenService/],
  ["respawn","rinascita",/CharacterAdded/],["classifica","leaderstats",/leaderstats/],["cura","cura",/Humanoid|humanoid/],
  ["interazione","proximityprompt",/ProximityPrompt/]
];
for(const [name,subject,expected] of scripts)for(const verb of ["prepara uno script Luau per ","genera uno script Luau per ","scrivi uno script Luau per ","crea uno script Luau per "]){
  add("Script Luau","Script",verb+subject,"",r=>r?.actions?.some(a=>a.type==="replace_range"&&expected.test(a.text||"")));
}
const titles=["Alba","Bosco","Città","Deserto","Eclissi","Faro","Ghiaccio","Hotel","Isola","Lago","Montagna","Nebbia","Oceano","Ponte","Quarzo","Roccia","Sera","Tramonto","Vento","Zefiro"];
for(const title of titles)for(const duration of [2,4,8])for(const start of [0,12]){
  add("Video titoli","Video Editing",'aggiungi titolo "'+title+'" per '+duration+" secondi al secondo "+start,JSON.stringify({assets:[],tracks:[]}),r=>{
    const d=data(r),a=d?.assets?.[0],clip=d?.tracks?.[0]?.clips?.[0];
    return a?.text===title&&a.duration===duration&&clip?.start===start&&clip.duration===duration&&clip.assetId===a.id;
  });
}
for(const op of ["+","-","×","/"])for(let x=1;x<=8;x++)for(let y=1;y<=8;y++){
  const value=op==="+"?x+y:op==="-"?x-y:op==="×"?x*y:x/y;
  add("Calcolo","Chat with ROB","quanto fa "+x+" "+op+" "+y,"",r=>close(r?.calculation?.value,value));
}
const conversions=[["mm","cm",.1],["cm","m",.01],["m","km",.001],["km","m",1000],["mg","g",.001],["g","kg",.001],["kg","g",1000],["s","min",1/60],["h","min",60],["ml","l",.001]];
for(const [from,to,factor] of conversions)for(let n=1;n<=16;n++){
  add("Conversioni","Chat with ROB","converti "+n+" "+from+" in "+to,"",r=>close(r?.calculation?.value,n*factor)&&r.calculation.unit===to);
}
async function main(){
  if(cases.length!==3000||new Set(cases.map(c=>c.module+"|"+c.message)).size!==3000)throw Error("Casi mancanti o duplicati: "+cases.length);
  const old=require("./rob-benchmark.cjs"),previous=new Set(old.group.flatMap(g=>old.variants(g.phrases).map(s=>g.module+"|"+s.toLowerCase())));
  const R=load(root),rows=[],groups={};
  for(const c of cases){
    let reply,error,pass=false;
    try{reply=await R.ask({message:c.message,character:{style:"amichevole"},context:{module:c.module,text:c.fixture,language:c.module==="Script"?"luau":""}});pass=!!c.check(reply);}
    catch(e){error=String(e);}
    const row={group:c.group,module:c.module,message:c.message,pass,reply:String(reply?.reply||"").slice(0,240),...(error?{error}:{})};
    rows.push(row);groups[c.group]??={total:0,pass:0};groups[c.group].total++;if(pass)groups[c.group].pass++;
  }
  const pass=rows.filter(r=>r.pass).length;
  const report={total:rows.length,pass,fail:rows.length-pass,previousExactMatches:cases.filter(c=>previous.has(c.module+"|"+c.message.toLowerCase())).length,groups,results:rows};
  const file=process.argv[3]||"rob-3000-report.json";fs.writeFileSync(file,JSON.stringify(report,null,2));
  console.log("Totale",report.total,"Passati",pass,"Falliti",report.fail,"Coincidenze precedenti",report.previousExactMatches);
  console.log(groups);
  for(const r of rows.filter(r=>!r.pass).slice(0,20))console.log(r.group,r.message,"=>",r.reply,r.error||"");
}
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1;});
module.exports={load};
