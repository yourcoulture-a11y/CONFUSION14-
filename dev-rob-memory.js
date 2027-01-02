/* Memoria locale limitata. La persistenza tra sessioni richiede consenso. */
window.C14 = window.C14 || {};
C14.RobMemory = (() => {
  const live=new Map(),storageKey="rob:conversation-memory:v1",prefKey="rob:memory-options:v1";
  const read=(k,fallback)=>C14.Store?.read(k,fallback)??fallback;
  const write=(k,v)=>C14.Store?.write(k,v)??false;
  let options={persist:false,submitUnknown:false,...read(prefKey,{})};
  if(options.persist){
    const saved=read(storageKey,{});
    for(const [key,value] of Object.entries(saved))if(value&&Array.isArray(value.turns))live.set(key,value);
  }
  const empty=()=>({turns:[],facts:{},story:null});
  function get(key){return structuredClone(live.get(key)||empty());}
  function save(){if(options.persist)return write(storageKey,Object.fromEntries(live));return true;}
  function record(key,message,result){
    const m=get(key),text=String(message||"").trim().slice(0,1200),reply=String(result?.reply||"").slice(0,2400);
    if(result?.memoryCommand==="forget"){live.delete(key);save();return;}
    if(!text||!reply)return;
    m.turns.push({user:text,rob:reply,at:Date.now()});
    while(m.turns.length>40||JSON.stringify(m.turns).length>26000)m.turns.shift();
    const name=text.match(/(?:mi chiamo|chiamami|my name is|call me)\s+([\p{L}][\p{L}'-]{1,28})/iu)?.[1];
    if(name)m.facts.name=name;
    const hobby=text.match(/(?:mi piace|mi piacciono|amo|i like|i love)\s+([^.!?\n]{2,70})/i)?.[1];
    if(hobby)m.facts.interest=hobby;
    const note=text.match(/^(?:ricordati che|remember that)\s+(.{2,300})/i)?.[1];
    if(note)m.facts.notes=[...(m.facts.notes||[]),note].slice(-8);
    if(result.storyState)m.story=structuredClone(result.storyState);
    if(result.planState)m.planState=structuredClone(result.planState);
    else if(!/^(?:un altro|un'altra|un altra|più dettagli|piu dettagli|approfondisci|e se|invece|rendilo|rendila)/i.test(text))delete m.planState;
    m.clarification=result.clarificationState?structuredClone(result.clarificationState):null;
    live.delete(key);live.set(key,m);
    while(live.size>30)live.delete(live.keys().next().value);
    save();
  }
  function setOptions(next){
    options={...options,...next};write(prefKey,options);
    if(options.persist)return save();
    C14.Store?.remove(storageKey);return true;
  }
  function clear(){live.clear();C14.Store?.remove(storageKey);}
  return {get,record,clear,setOptions,options:()=>({...options}),canSubmit:()=>!!options.submitUnknown};
})();
