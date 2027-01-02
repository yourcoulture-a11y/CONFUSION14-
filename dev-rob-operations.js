/* Operazioni locali verificabili su numeri e progetti. */
window.C14 = window.C14 || {};
C14.RobOperations = (() => {
  const kinds={cubo:"cube",sfera:"sphere",cilindro:"cylinder",cono:"cone",piano:"plane",toro:"torus",ottaedro:"octahedron"};
  const axisIndex={x:0,y:1,z:2};
  const units={
    mm:["lunghezza",.001],cm:["lunghezza",.01],m:["lunghezza",1],km:["lunghezza",1000],
    mg:["massa",.000001],g:["massa",.001],kg:["massa",1],
    s:["tempo",1],min:["tempo",60],h:["tempo",3600],
    ml:["volume",.001],l:["volume",1]
  };
  const number=s=>Number(s.replace(",","."));
  function calculate(message){
    const s=message.trim().toLowerCase().replace(/[?!.]+$/,"");
    const a=s.match(/^(?:quanto fa|calcola|quanto vale|risolvi)\s+(-?\d+(?:[.,]\d+)?)\s*([+*×/÷−-])\s*(-?\d+(?:[.,]\d+)?)$/);
    if(a){
      const x=number(a[1]),y=number(a[3]),op=a[2];
      if((op==="/"||op==="÷")&&y===0)return {reply:"La divisione per zero non è definita.",expression:"focused"};
      const value=op==="+"?x+y:op==="-"||op==="−"?x-y:op==="*"||op==="×"?x*y:x/y;
      if(!Number.isFinite(value))return {reply:"Il risultato supera i numeri gestibili."};
      return {reply:"Il risultato è "+new Intl.NumberFormat("it-IT",{maximumFractionDigits:12}).format(value)+".",calculation:{value},expression:"focused"};
    }
    const b=s.match(/^(?:converti|quanto sono|quanti sono|trasforma)\s+(-?\d+(?:[.,]\d+)?)\s*(mm|cm|km|m|mg|kg|g|min|h|s|ml|l)\s+(?:in|a)\s+(mm|cm|km|m|mg|kg|g|min|h|s|ml|l)$/);
    if(b){
      const from=units[b[2]],to=units[b[3]];
      if(from[0]!==to[0])return {reply:"Le due unità misurano grandezze diverse. Scegli unità compatibili."};
      const value=number(b[1])*from[1]/to[1];
      return {reply:new Intl.NumberFormat("it-IT",{maximumFractionDigits:12}).format(value)+" "+b[3]+".",calculation:{value,unit:b[3]},expression:"focused"};
    }
    return null;
  }
  function read(req){try{return JSON.parse(req.context?.text||"")}catch{return null}}
  function action(d,reply){return {reply,expression:"focused",preview:reply,actions:[{type:"replace_document",data:d}]};}
  function target(d,kind){
    const matches=d.objects.filter(o=>o.kind===kinds[kind]);
    return matches.length===1?{object:matches[0]}:{error:matches.length?"Ci sono più oggetti di quel tipo. Indica un nome univoco.":"Non trovo quell'oggetto nella scena."};
  }
  function model(req,s){
    const kind="(cubo|sfera|cilindro|cono|piano|toro|ottaedro)";
    const article="(?:il |la |lo |l['’])";
    const move=s.match(new RegExp("^(sposta|muovi|posiziona|ruota|gira|scala) "+article+kind+" (?:su|sull['’]asse)\\s*([xyz]) (?:a|di|=)\\s*(-?\\d+(?:[.,]\\d+)?)[.!]?$","i"));
    const remove=s.match(new RegExp("^(?:elimina|rimuovi|cancella|togli) (?:dalla scena )?"+article+kind+"[.!]?$","i"));
    if(!move&&!remove)return null;
    const d=read(req);if(!Array.isArray(d?.objects))return {reply:"Non riesco a leggere la scena."};
    const k=(move?move[2]:remove[1]).toLowerCase(),found=target(d,k);
    if(found.error)return {reply:found.error};
    const o=found.object;
    if(remove){d.objects=d.objects.filter(x=>x!==o);return action(d,"Ho preparato la rimozione di "+o.name+".");}
    const op=move[1].toLowerCase(),axis=move[3].toLowerCase(),value=number(move[4]);
    if(!Number.isFinite(value)||(/scala/.test(op)&&value<=0))return {reply:"La scala deve essere positiva."};
    const field=/scala/.test(op)?"scale":/ruota|gira/.test(op)?"rotation":"position";
    if(!Array.isArray(o[field]))return {reply:"Le proprietà dell'oggetto non sono valide."};
    o[field][axisIndex[axis]]=value;
    return action(d,"Ho preparato "+field+" di "+o.name+" sull'asse "+axis.toUpperCase()+" a "+value+".");
  }
  function animation(req,s){
    const m=s.match(/^anima (?:il |la |lo |l['’])(cubo|sfera|cilindro|cono|piano|toro|ottaedro) con (?:una )?rotazione di (-?\d+(?:[.,]\d+)?) gradi (?:su|sull['’]asse) ([xyz])[.!]?$/);
    if(!m)return null;
    const d=read(req);if(!Array.isArray(d?.objects))return {reply:"Non riesco a leggere la scena."};
    const found=target(d,m[1]);if(found.error)return {reply:found.error};
    const angle=number(m[2]),ix=axisIndex[m[3]],duration=Math.max(24,Math.min(600,d.duration||72));
    const snapshot=()=>d.objects.map(o=>({id:o.id,position:[...o.position],rotation:[...o.rotation],scale:[...o.scale]}));
    const first=snapshot(),last=snapshot();last.find(o=>o.id===found.object.id).rotation[ix]+=angle;
    const camera=()=>JSON.parse(JSON.stringify(d.camera||{yaw:.7,pitch:.42,zoom:62,bg:"#f5f8fc",perspective:true}));
    d.keyframes=(d.keyframes||[]).filter(k=>k.time!==0&&k.time!==duration).concat([{time:0,objects:first,camera:camera()},{time:duration,objects:last,camera:camera()}]).sort((a,b)=>a.time-b.time);
    d.easing="linear";d.time=0;d.duration=duration;
    return action(d,"Ho preparato due keyframe per "+found.object.name+" con rotazione di "+angle+" gradi.");
  }
  function video(req,s){
    const m=s.match(/^aggiungi (?:il )?titolo "([^"\n]{1,80})"(?: per (\d{1,2}) secondi al secondo (\d{1,3}))?[.!]?$/i);
    if(!m)return null;
    const d=read(req);if(!d)return {reply:"Non riesco a leggere la timeline."};
    const duration=m[2]===undefined?4:+m[2],start=+m[3]||0;if(!duration)return {reply:"La durata deve essere maggiore di zero."};
    const id=()=>globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2);
    const a={id:id(),kind:"title",name:"Titolo · "+m[1],text:m[1],color:"#ffffff",duration};
    d.assets||=[];d.tracks||=[];let tr=d.tracks.find(t=>t.kind==="visual");
    if(!tr){tr={id:id(),name:"Video 1",kind:"visual",clips:[]};d.tracks.unshift(tr);}
    d.assets.push(a);tr.clips||=[];tr.clips.push({id:id(),assetId:a.id,start,duration,offset:0,volume:100,opacity:100});
    return action(d,"Ho preparato il titolo alla posizione "+start+" s per "+duration+" s.");
  }
  function handle(req){
    const s=String(req.message||"").trim().toLowerCase(),module=req.context?.module;
    const calc=calculate(s);if(calc)return calc;
    if(["Modelling","Animation 3D","Design","Animation 2D","Soundtrack and Sounds","Video Editing","Script"].includes(module)){
      const verb="(?:sposta|muovi|posiziona|ruota|gira|scala|elimina|rimuovi|cancella|togli|crea|aggiungi|modifica|cambia)";
      if(new RegExp("^non\\s+(?:spostare|muovere|ruotare|scalare|rimuovere|toccare|cambiare|eliminare|modificare|cancellare)\\b").test(s))
        return {reply:"Va bene, lascio il progetto invariato.",expression:"neutral"};
      if(new RegExp("^"+verb+"\\b").test(s)&&(/\b(?:oppure|solo (?:se|quando|dopo)|e poi)\b|\s+o\s+(?:il|la|lo|l['’])|\s+e\s+(?:il|la|lo|l['’])/.test(s)||new RegExp("\\s+e\\s+"+verb+"\\b").test(s)) ||
         /^(?:se puoi|se la|se il|prima di|prima di ruotare|non eliminare nulla)\b/.test(s))
        return {reply:"Per preparare la modifica mi serve una scelta esplicita. Indicami una sola azione e l'oggetto su cui intervenire.",expression:"thinking"};
      if(module==="Modelling"&&/^(?:come si|come posso|come faccio|spiega come|spiegami come)\b/.test(s)){
        if(/ruot|rotaz|gir/.test(s))return {reply:"Seleziona l'oggetto nella scena e modifica l'angolo di rotazione sull'asse X, Y o Z nelle proprietà.",expression:"focused"};
        if(/scal|ingrand|ridur/.test(s))return {reply:"Seleziona l'oggetto e regola i valori di scala nelle proprietà. Usa valori positivi per le dimensioni.",expression:"focused"};
        if(/elimin|rimuov|cancell/.test(s))return {reply:"Seleziona l'oggetto nella scena e usa il comando di eliminazione. Controlla la selezione prima di confermare.",expression:"focused"};
        if(/spost|muov|posizion/.test(s))return {reply:"Seleziona l'oggetto e modifica le coordinate di posizione X, Y e Z nelle proprietà.",expression:"focused"};
      }
      if(module==="Modelling"&&/^(?:sposta|muovi|posiziona|ruota|gira|scala)\b.*\b(?:su|sull['’]asse)\s*[xyz]\s*(?:a|di|=)\s*(?:$|(?:nan|infinito|zero)\b)/i.test(s))
        return {reply:"Indica un valore numerico valido per l'asse. Per la scala deve essere maggiore di zero.",expression:"thinking"};
    }
    if(module==="Modelling")return model(req,s);
    if(module==="Animation 3D")return animation(req,s);
    if(module==="Video Editing"){
      const result=video(req,String(req.message||"").trim());if(result)return result;
    }
    if(module==="Soundtrack and Sounds"){
      const m=s.match(/^(?:imposta|regola) il (tempo|volume) (?:a|al) (\d+(?:[.,]\d+)?)\s*(bpm|%)[.!]?$/);
      if(m){
        const d=read(req),n=number(m[2]);if(!Array.isArray(d?.tracks)||!d.tracks.length)return {reply:"Aggiungi prima una traccia."};
        if(m[1]==="tempo"&&m[3]==="bpm"&&n>=40&&n<=240){d.bpm=n;return action(d,"Ho preparato il tempo a "+n+" BPM.");}
        if(m[1]==="volume"&&m[3]==="%"&&n>=0&&n<=100){
          const t=d.tracks.find(x=>s.includes(String(x.name||"").toLowerCase()))||d.tracks[0];t.volume=n/100;
          return action(d,"Ho preparato il volume di "+(t.name||"prima traccia")+" al "+n+"%.");
        }
        return {reply:"Usa un tempo tra 40 e 240 BPM oppure un volume tra 0 e 100%."};
      }
    }
    return null;
  }
  function soundOptions(result,message){
    const d=result?.actions?.[0]?.data;if(!d?.tracks?.length)return result;
    const s=message.toLowerCase(),instrument=[["pianoforte","piano"],["organo","organ"],["flauto","flute"],["archi","strings"],["basso","bass"],["campana","bell"]].find(([name])=>s.includes(name));
    const bpm=s.match(/\b(\d{2,3})\s*bpm\b/),bars=s.match(/\b([124])\s*battut[ae]\b/);
    if(bpm)d.bpm=Math.max(40,Math.min(240,+bpm[1]));
    if(bars){
      const n=+bars[1];d.bars=n;d.patternBars=n;
      for(const t of d.tracks){
        const old=t.notes||[],dur=t.durations||[];
        t.notes=Array.from({length:n*16},(_,i)=>old.length?old[i%old.length]:null);
        t.durations=Array.from({length:n*16},(_,i)=>dur.length?dur[i%dur.length]:1);
        t.patternBars=n;
      }
    }
    if(instrument&&!d.tracks[0].effect)d.tracks[0].instrument=instrument[1];
    if(bpm||bars||instrument)result={...result,reply:"Ho preparato la base"+(instrument?" con "+instrument[0]+" nella melodia":"")+", "+d.bpm+" BPM e "+d.patternBars+" battute."};
    return result;
  }
  const plain=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().replace(/[.!?]+$/,"");
  function proposal(d,reply){return {reply,expression:"focused",preview:reply,actions:[{type:"replace_document",data:d}]};}
  async function appearance(req,request){
    const module=req.context?.module,d=read(req);
    if(module==="Modelling"||module==="Animation 3D"){
      if(!Array.isArray(d?.objects)||!d.objects.length)return {reply:"La scena è vuota. Aggiungi un oggetto, poi potrò proporti luce e materiali più leggibili."};
      const objects=d.objects.filter(o=>o.visible!==false&&!o.locked);
      if(!objects.length)return {reply:"Non ci sono oggetti visibili e sbloccati da modificare."};
      for(const o of objects){
        if(module==="Modelling"){
          if(o.material!=="metal"&&o.material!=="glass"&&o.material!=="glow")o.material="matte";
          o.roughness=Math.max(45,Math.min(70,Number(o.roughness??55)));
        }else o.roughness=Math.max(.45,Math.min(.7,Number(o.roughness??.55)));
      }
      if(module==="Modelling"){
        d.camera||={yaw:.7,pitch:.5,zoom:54,perspective:true,bg:"#f8fbff",light:75};
        d.camera.light=75;
        d.lights||=[{id:globalThis.crypto?.randomUUID?.()||"key-light",name:"Luce principale",direction:[-.4,.8,.5],intensity:.7}];
        if(!d.lights.some(l=>l.name==="Luce di riempimento"))
          d.lights.push({id:globalThis.crypto?.randomUUID?.()||"fill-light",name:"Luce di riempimento",direction:[.7,.3,.4],intensity:.25});
      }else d.light=.75;
      return proposal(d,"Ho preparato una proposta per "+objects.length+" oggetti visibili e sbloccati, con materiali opachi dove appropriato e luce regolata. Il risultato resta stilizzato. Controlla l'anteprima e premi Applica se ti piace.");
    }
    if(module==="Soundtrack and Sounds"){
      if(!Array.isArray(d?.tracks)||!d.tracks.length)return {reply:"Non vedo tracce. Crea prima una base o importa un suono."};
      d.master||={filter:"none",cutoff:6000,echo:0,reverb:0,drive:0};
      d.master.reverb=Math.max(d.master.reverb||0,14);
      for(const t of d.tracks)if(Array.isArray(t.notes)&&!t.sample&&!t.effect){
        t.durations||=Array(t.notes.length).fill(1);
        t.notes.forEach((note,i)=>{if(note?.length)t.durations[i]=Math.max(1,Math.min(8,t.durations[i]||1));});
      }
      return proposal(d,"Ho preparato un riverbero leggero per dare profondità alla base. Ascolta la proposta dopo averla applicata. Il timbro resta quello degli strumenti sintetizzati.");
    }
    if(module==="Design"){
      const layer=d?.layers?.[d.active||0];
      if(!layer?.png||!String(layer.png).startsWith("data:image/"))return {reply:"Seleziona un livello con un disegno. Posso proporre un'ombra morbida sul livello attivo."};
      if(typeof Image==="undefined")return {reply:"Per preparare l'ombra serve la tela aperta nel browser."};
      try{
        const img=new Image();
        await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=layer.png;});
        const canvas=document.createElement("canvas");canvas.width=d.w||img.width;canvas.height=d.h||img.height;
        const ctx=canvas.getContext("2d");if(!ctx)throw Error("canvas");
        const size=Math.max(2,Math.min(canvas.width,canvas.height)*.018);
        ctx.shadowColor="rgba(25,30,40,.35)";ctx.shadowBlur=size;ctx.shadowOffsetX=size*.65;ctx.shadowOffsetY=size;
        ctx.drawImage(img,0,0,canvas.width,canvas.height);layer.png=canvas.toDataURL("image/png");
        return proposal(d,"Ho preparato un'ombra morbida sul livello attivo per suggerire profondità. Controlla la proposta e premi Applica se ti piace.");
      }catch{return {reply:"Non sono riuscito a leggere il livello. Il disegno è rimasto invariato."};}
    }
    return null;
  }
  async function followup(req){
    const s=plain(req.message),module=req.context?.module,turns=req.memory?.turns||[],last=turns.at(-1);
    const direction=/^(?:aspetto|l aspetto|laspetto|aspetto visivo|l'aspetto|funzionamento|il funzionamento|atmosfera|l'atmosfera)$/.test(s);
    const pending=req.memory?.clarification;
    const directionPrompt=t=>/vuoi cambiare l'aspetto, il funzionamento o l'atmosfera/i.test(t?.rob||"");
    const legacyTurn=directionPrompt(last)?last:
      (plain(last?.user)==="aspetto"&&/non ho capito/i.test(last?.rob||"")?turns.at(-2):null);
    const legacy=directionPrompt(legacyTurn);
    const realistic=/\b(?:realistic[oaie]|realism[oa]|realisticamente)\b/.test(s)&&
      /^(?:rend\w*|fai|fammi|vorrei|voglio|piu|realismo|realistico|realistica)\b/.test(s);
    if(/^(?:non (?:rendi|render|rendere|fai)|evita di render)\w*\b/.test(s))return {reply:"Va bene, lascio il progetto invariato.",expression:"neutral"};
    if(/^(?:come|spiega|perche)\b/.test(s))return null;
    if(direction&&(pending||legacy)){
      const original=pending?.request||legacyTurn?.user||last?.user||"";
      if(/aspetto/.test(s)&&/\brealistic[oaie]\b|\brealism[oa]\b/.test(plain(original))){
        const result=await appearance(req,original);if(result)return result;
        if(module==="Chat with ROB")return {reply:"Chiaro, vuoi migliorare l'aspetto. Su quale creazione lavoriamo, un modello 3D o un disegno 2D?",clarificationState:{request:original,stage:"module"},expression:"thinking"};
        return {reply:"Chiaro, vuoi migliorare l'aspetto. Indicami quale elemento vuoi rendere più realistico e se preferisci luce, texture o dettagli.",expression:"thinking"};
      }
      const tips={Modelling:"Posso intervenire su luce e materiali della scena.",Design:"Posso aggiungere un'ombra al livello attivo.","Soundtrack and Sounds":"Posso regolare il riverbero della base.","Animation 3D":"Posso regolare la luce della scena."};
      return {reply:"Hai scelto "+s+". "+(tips[module]||"Dimmi quale elemento vuoi cambiare e che risultato desideri."),expression:"thinking"};
    }
    if(pending?.stage==="module"&&module==="Chat with ROB"){
      const target=/^(?:modello 3d|modelling|3d)$/.test(s)?["modelling","Modelling"]:/^(?:disegno 2d|design|2d)$/.test(s)?["design","Design"]:null;
      if(target)return {reply:"Vuoi che apra "+target[1]+" con la richiesta di migliorare l'aspetto?",navigationRequest:{type:target[0],name:target[1],fresh:false,message:"Rendi più realistico l'aspetto della creazione"},expression:"thinking"};
    }
    if(realistic){
      const result=await appearance(req,req.message);if(result)return result;
      if(module==="Chat with ROB")return {reply:"Certo. Su quale creazione vuoi lavorare, un modello 3D o un disegno 2D?",clarificationState:{request:req.message,stage:"module"},expression:"thinking"};
      return {reply:"Che cosa vuoi rendere più realistico? Indicami l'elemento e il risultato, per esempio luce della scena, movimento o dettagli del disegno.",clarificationState:{request:req.message,stage:"direction"},expression:"thinking"};
    }
    return null;
  }
  const infinitives={creare:"crea",crearmi:"crea",aggiungere:"aggiungi",disegnare:"disegna",animare:"anima",
    duplicare:"duplica",spostare:"sposta",ruotare:"ruota",scalare:"scala",eliminare:"elimina",rimuovere:"rimuovi",
    scrivere:"scrivi",preparare:"prepara",comporre:"componi",regolare:"regola",impostare:"imposta",spiegare:"spiega",
    parlare:"parliamo",raccontarti:"raccontarti",renderlo:"rendilo",renderla:"rendila",
    inventare:"inventa",ricordare:"ricorda",dirmi:"dimmi",darmi:"dammi",spiegare:"spiega",indicare:"indica"};
  function normalizeRequest(message,module){
    let s=String(message||"").trim();
    // Una premessa informativa non autorizza modifiche.
    s=s.replace(/^(?:(?:non voglio modificare nulla|voglio sapere|mi aiuti a ragionarci|vorrei una spiegazione semplice|ho un dubbio|una domanda per il mio progetto)[.!?]\s*)+(?=(?:perché|perche|come funziona|che differenza|se|che cos|cosa)(?=\s|$))/i,"");
    // Rimuove formule di cortesia e conserva il contenuto della richiesta.
    s=s.replace(/^(?:(?:per favore|per piacere|per cortesia|rob)[,\s]+)+/i,"")
      .replace(/[, \s]+(?:per favore|per piacere|per cortesia)[.!?]*$/i,"").trim();
    if(module!=="Chat with ROB"){
      const purpose=/\s+per\s+(?:un|uno|una|il|lo|la)\s+(?:gioco|corto|scena|castello|città|laboratorio|bosco|viaggio|villaggio|storia|faro|metropoli)(?=\s|$|[?!.])[^.!?]*([?!.]?)$/i;
      s=s.replace(purpose,"$1").trim();
    }
    s=s.replace(/^(?:dai|ti prego|per il momento|per ora|lascia stare|ora)[,\s]+/i,"");
    s=s.replace(/^ti chiedo di non\s+/i,"non ");
    s=s.replace(/^(?:preferisco non|non serve|non occorre)\s+/i,"non ")
      .replace(/^(?:non è necessario|non c['’]è bisogno di)\s+/i,"non ")
      .replace(/^(?:per ora )?evita di\s+/i,"non ");
    if(/^(?:evita di|non voglio|non devi)\s+/i.test(s))
      return "non "+s.replace(/^(?:evita di|non voglio|non devi)\s+/i,"");
    s=s.replace(/^(?:in che modo posso|puoi mostrarmi come|vorrei sapere come|quali sono i passaggi per|come si fa a|mi mostri i passaggi per|vorrei capire come|come si procede per|illustrami come|mi descrivi come)\s+/i,"come posso ");
    const m=s.match(/^(?:mi dai una mano a|potresti per favore|ti andrebbe di|ti dispiacerebbe|puoi aiutarmi a|sarebbe possibile|sarebbe utile|avrei bisogno di|mi piacerebbe|mi occorre|mi serve|desidero|potresti|riesci a|mi aiuti a|ho bisogno di|ti chiedo di|prova a|ti va di|puoi|vorrei)\s+([a-zàèéìòù]+)\b(.*)$/i);
    if(m&&infinitives[m[1].toLowerCase()])s=infinitives[m[1].toLowerCase()]+m[2];
    if(/^adesso\s+/i.test(s))s=s.replace(/^adesso\s+/i,"");
    s=s.replace(/^(?:puoi|potresti|riesci a)\s+render(?:lo|la|li|le)\b/i,"rendilo")
      .replace(/^(?:puoi|potresti|riesci a)\s+rendere\b/i,"rendilo")
      .replace(/^(?:spiegare|spiega)\s+lo script\b/i,"spiega lo script")
      .replace(/^(?:ricorda|ricordare)\s+il mio nome\b/i,"come mi chiamo")
      .replace(/^dirmi cosa ricordi di me\b/i,"cosa ricordi di me")
      .replace(/^parlare dei miei interessi\b/i,"parliamo dei miei interessi")
      .replace(/^raccontarti una giornata difficile\b/i,"oggi ho avuto una giornata difficile")
      .replace(/^darmi idee\b/i,"dammi idee");
    s=s.replace(/^(?:(?:puoi|potresti|vorrei|riesci a|mi aiuti a|ho bisogno di|ti chiedo di|prova a|mi piacerebbe|avrei bisogno di|ti va di|puoi aiutarmi a|sarebbe possibile)\s+)?parlare dei miei interessi\b/i,"parliamo dei miei interessi")
      .replace(/^(?:(?:puoi|vorrei|riesci a|mi aiuti a|ho bisogno di|ti chiedo di|prova a|mi piacerebbe|avrei bisogno di|ti va di|puoi aiutarmi a|sarebbe possibile)\s+)?raccontarti una giornata difficile\b/i,"oggi ho avuto una giornata difficile")
      .replace(/^(?:(?:puoi|vorrei|riesci a|mi aiuti a|ho bisogno di|ti chiedo di|prova a)\s+)?(?:dirmi|dimmi) cosa ricordi di me\b/i,"cosa ricordi di me");
    return s.replace(/[?]+$/,"").trim();
  }
  function confirmation(req){
    if(!/^(?:fallo|si[, ]+procedi|ok[, ]+fallo|va bene[, ]+prepara la proposta|confermo[, ]+puoi procedere|si[, ]+fallo|procedi pure|si[, ]+prepara la proposta|d'accordo[, ]+procedi|confermo la proposta|va bene[, ]+fallo|puoi procedere|si[, ]+vai avanti|prepara pure la proposta|confermo[, ]+procedi)[.!?]*$/.test(plain(req.message)))return null;
    const last=req.memory?.turns?.at(-1);
    if(!last||!/vuoi che|posso preparare|preparo la proposta|procedere con|confermi/i.test(last.rob||""))return null;
    if(!last.user||/^(?:fallo|si|ok|confermo)\b/i.test(last.user))return null;
    return {...req,message:last.user,memory:{...req.memory,turns:req.memory.turns.slice(0,-1)}};
  }
  function guide(req){
    const s=plain(req.message),module=req.context?.module;
    if(!/^(?:come (?:posso|faccio a|si|fare)|spiegami come|spiega come|quali passi|mi spieghi come|dove metto|indicare dove|indica dove)\b/.test(s) &&
       !(module==="Script"&&/^(?:spiega|spiegami|spiegare)\b/.test(s)))return null;
    if(module==="Script"){
      const lessons=[
        [/checkpoint|controllo/,"Nel checkpoint usa Touched per identificare il giocatore e salva il CFrame. Metti lo Script nella Part; uno script di respawn leggerà il valore in CharacterAdded."],
        [/monet|coin/,"Nello Script della Part usa Touched, verifica il giocatore e incrementa l'attributo Coins. Usa un debounce per evitare conteggi ripetuti."],
        [/timer|conto/,"In uno Script aggiorna SecondsLeft a intervalli regolari e arresta il conto a zero. Apri un file vuoto e chiedi il template timer."],
        [/porta|contatto/,"Nello Script della porta usa Touched, verifica Humanoid, disattiva CanCollide per due secondi e ripristinalo."],
        [/lampad|luce/,"Per una lampada lampeggiante aggiungi un PointLight alla Part e cambia Enabled nello Script."],
        [/piattaform/,"Usa TweenService nello Script della piattaforma per interpolare la posizione tra due punti."],
        [/respawn|rinascit/,"In ServerScriptService collega PlayerAdded e CharacterAdded. Al respawn leggi il checkpoint e usa PivotTo."],
        [/leaderstats|classific|punt/,"In ServerScriptService crea la cartella leaderstats per ogni giocatore e aggiungi un valore numerico per il punteggio."],
        [/cura|guarisc|heal/,"Nello Script della Part identifica Humanoid al contatto e aumenta Health senza superare MaxHealth."],
        [/prompt|interaz/,"Aggiungi un ProximityPrompt alla Part e collega Triggered nello Script per eseguire l'interazione."]
      ];
      const l=lessons.find(([re])=>re.test(s));
      if(l)return {reply:l[1],expression:"focused"};
    }
    const rules={
      "Modelling":[[/creare|aggiungere|costruire/,"Scegli una forma nel menu e premi Aggiungi forma. Selezionala per modificarne posizione, scala e materiale."],
        [/ruot|rotaz|gira/,"Seleziona l'oggetto e modifica Rotazione X, Y o Z nelle proprietà. Gli angoli sono in gradi."],
        [/spost|muov|posizion/,"Seleziona l'oggetto e modifica le coordinate Posizione X, Y e Z nelle proprietà."],
        [/scal|ingrand|ridur|dimension/,"Seleziona l'oggetto e modifica Dimensione X, Y o Z. Usa valori positivi."],
        [/elimin|rimuov|cancell/,"Seleziona l'oggetto nell'elenco e premi Elimina. Controlla prima la selezione."],
        [/texture/,"Seleziona un oggetto, scegli una texture nel pannello e premi Applica texture. Regola scala e rotazione."],
        [/render/,"Scegli vista e dimensione del render, poi premi Esporta PNG. Puoi attivare lo sfondo trasparente."],
        [/material|luce|realist/,"Seleziona l'oggetto e regola Materiale e Ruvidità. Per la luce usa Intensità luce e aggiungi una luce di riempimento se serve."]],
      "Animation 2D":[[/duplic|fotogramm|frame/,"Seleziona un fotogramma nella timeline e premi Duplica frame. Usa onion skin per confrontare le pose."],
        [/rimbal|salt/,"Per il rimbalzo o il salto disegna la palla in posizioni successive. Aumenta la distanza tra le pose in caduta e schiacciala al contatto."],
        [/cammina/,"Per la camminata disegna le pose di contatto, passaggio e sollevamento. Duplica e varia i fotogrammi, poi controlla il ciclo."],
        [/./,"Usa la timeline per aggiungere fotogrammi, regola gli FPS e confronta le pose con onion skin."]],
      "Animation 3D":[[/rotaz|ruot|gira/,"Per la rotazione registra un keyframe iniziale e uno finale con un angolo diverso. Scegli l'interpolazione e riproduci il movimento."],
        [/salt/,"Registra la posa a terra, una posa più alta a metà e il ritorno a terra. Riproduci la timeline per controllare il salto."],
        [/./,"Seleziona un oggetto, regola la posa e aggiungi un keyframe alla posizione temporale desiderata. Ripeti per la posa finale."]],
      "Design":[[/texture|deform/,"Seleziona il livello. Per deformare un'immagine usa Deforma a griglia e trascina i nodi, poi fissa il risultato."],
        [/ombra|realist/,"Individua la direzione della luce. Aggiungi un livello per l'ombra sul lato opposto e ammorbidisci i bordi."],
        [/color|palette/,"Apri la ruota dei colori e scegli il colore della forma. Controlla il contrasto con lo sfondo."],
        [/./,"Scegli uno strumento dalla barra, disegna sul livello attivo e usa i livelli per separare gli elementi."]],
      "Soundtrack and Sounds":[[/effett|rumore/,"Nel pannello Effetto sonoro scegli forma d'onda, frequenze e durata. Ascolta e aggiungi l'effetto come traccia."],
        [/volume/,"Seleziona la traccia e regola il suo volume. Riproduci il mix e controlla che non distorca."],
        [/tempo|bpm/,"Modifica il campo Tempo in BPM sopra la timeline. Un valore maggiore rende la base più veloce."],
        [/trist|horror|alleg|music|melod|compor|compon/,"Nel piano roll scegli una scala minore per un tono triste o una maggiore per uno allegro. Imposta i BPM, inserisci la melodia e aggiungi basso e armonia."],
        [/effett|suon/,"Nel pannello Effetto sonoro scegli forma d'onda, frequenze e durata. Ascolta e aggiungi l'effetto come traccia."]],
      "Video Editing":[[/titolo|testo|scritta/,"Aggiungi un titolo alla libreria, inseriscilo nella traccia video e regola posizione e durata nella timeline."],
        [/registr|schermo/,"Premi Registra schermo e scegli la finestra nella richiesta del browser. Al termine salva la registrazione nella timeline."],
        [/./,"Importa i media nella libreria, posiziona le clip sulla timeline e regola inizio, durata e volume nelle proprietà."]],
      "Script":[[/./,"Scegli il linguaggio e apri il file. Per un esempio Luau usa un file vuoto e specifica il comportamento, per esempio una porta al contatto. Metti lo script nell'oggetto indicato dalla proposta."]],
        "Chat with ROB":[[/storia|racconto|fiaba|fantas|idee/,"Per inventare una storia, scegli un protagonista, un desiderio e un ostacolo. Aggiungi una decisione e una conseguenza."],
        [/./,"Dimmi quale creazione o modulo vuoi usare. Posso spiegare i controlli disponibili e preparare alcune proposte da confermare."]]
    };
    const match=rules[module]?.find(([re])=>re.test(s));
    return match?{reply:match[1],expression:"focused"}:null;
  }
  function social(req){
    if(req.context?.module!=="Chat with ROB")return null;
    const s=plain(req.message),facts=req.memory?.facts||{};
    if(/^(?:parliamo dei miei interessi|parlami dei miei interessi)\b/.test(s))
      return {reply:facts.interest?"Mi hai detto che ti piace "+facts.interest+". Quale aspetto ti interessa di più?":"Che cosa ti piace fare nel tempo libero? Possiamo partire da un gioco, una passione o un progetto.",expression:"curious"};
    if(/^(?:come posso|come faccio a|spiegami come|quali passi|mi spieghi come)\b.*\b(?:ricordare|parlare|dirmi|ricordi|raccontarti)\b/.test(s))
      return {reply:/nome/.test(s)?"Per ricordare il tuo nome in questa chat, puoi scrivermi «Mi chiamo…». Poi chiedimi «Come mi chiamo?». La conservazione tra sessioni dipende da Memoria e privacy.":/raccontarti/.test(s)?"Per raccontarmi la tua giornata, puoi iniziare da cosa è successo oggi e da come ti sei sentito. Ti ascolto e possiamo ragionarci insieme.":"Possiamo partire da un interesse concreto. Raccontami cosa ti piace e cosa vorresti approfondire, poi ragioniamo insieme.",expression:"focused"};
    return null;
  }
  return {handle,soundOptions,followup,normalizeRequest,confirmation,guide,social};
})();
