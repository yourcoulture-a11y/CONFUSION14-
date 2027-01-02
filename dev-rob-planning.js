/* Pianificazione locale e narrazione composizionale. Nessuna modifica al progetto. */
window.C14 = window.C14 || {};
C14.RobPlanning = (() => {
  const norm = s => String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
  const pick = a => a[Math.floor(Math.random()*a.length)];
  const fresh = () => globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
  const vocabulary=["progetta","progettare","pianifica","realistico","realistica","realistici","realistiche","creatura","creature","mostro","mostri","personaggio","personaggi","animazione","animazioni","modelling","texture","movimento","movimenti","mettigli","aggiungigli","storia","storie","racconto","racconti","musica","triste","tristi","ombra","ombre","script"];
  function distanceOne(a,b){
    if(Math.abs(a.length-b.length)>1)return false;
    let i=0,j=0,edits=0;
    while(i<a.length&&j<b.length){
      if(a[i]===b[j]){i++;j++;continue;}
      if(++edits>1)return false;
      if(a.length>=b.length)i++;
      if(b.length>=a.length)j++;
    }
    return edits+(a.length-i)+(b.length-j)===1;
  }
  function repair(message){
    const raw=String(message||"");
    if(raw.length>220||/[\n{}=\x60;]/.test(raw))return raw;
    const s=raw.replace(/\b[a-zA-Z]{5,}\b/g,word=>{
      const lower=word.toLowerCase();
      if(vocabulary.includes(lower))return word;
      const candidates=vocabulary.filter(v=>distanceOne(lower,v));
      return candidates.length===1?candidates[0]:word;
    });
    return s.replace(/^(?:fallo|falla|rendilo|rendila)\s+(?:sembrare|apparire)\s+(?:pi[uù]\s+)?(?:vero|vera|reale|credibile)[.!?]*$/i,"Rendilo più realistico");
  }
  const catalog = {
    "Modelling": [
      ["creatura",["corpo","arti","tratti del viso"],["definire la silhouette","posizionare le forme","differenziare i materiali"],"controllare la leggibilità da più viste"],
      ["edificio",["volumi","aperture","tetto"],["impostare le proporzioni","ripetere i moduli","definire la luce"],"verificare scala e allineamenti"],
      ["oggetto",["base","dettagli","materiali"],["individuare le forme principali","aggiungere particolari","preparare l'illuminazione"],"controllare sovrapposizioni e normali"],
      ["scena",["primo piano","sfondo","luci"],["disporre i volumi","scegliere la camera","bilanciare i materiali"],"verificare la composizione da più angoli"]
    ],
    "Design": [
      ["personaggio",["silhouette","palette","dettagli"],["abbozzare le forme","separare i livelli","aggiungere ombre coerenti"],"controllare la leggibilità in piccolo"],
      ["illustrazione",["soggetto","sfondo","luce"],["impostare la composizione","scegliere i colori","rifinire i contrasti"],"verificare il punto focale"],
      ["interfaccia",["navigazione","contenuti","controlli"],["organizzare le gerarchie","disegnare i controlli","verificare gli stati"],"controllare contrasto e leggibilità"],
      ["texture",["motivo","variazione","scala"],["disegnare un motivo","preparare varianti","controllare le giunzioni"],"verificare la ripetizione"]
    ],
    "Animation 2D": [
      ["movimento",["posa iniziale","posa estrema","intervalli"],["disegnare le pose chiave","interpolare a mano","regolare i tempi"],"controllare continuità e silhouette"],
      ["rimbalzo",["caduta","impatto","risalita"],["segnare le altezze","disegnare la compressione","regolare gli intervalli"],"verificare che ogni salto perda energia"],
      ["camminata",["contatto","passaggio","sollevamento"],["preparare le pose","alternare i piedi","ripetere il ciclo"],"controllare lo scatto tra ultimo e primo frame"],
      ["effetto",["origine","espansione","svanimento"],["definire la forma","variare dimensione e opacità","regolare la durata"],"verificare la direzione del movimento"]
    ],
    "Animation 3D": [
      ["movimento",["posa","traiettoria","arrivo"],["definire le pose","inserire keyframe","regolare l'interpolazione"],"controllare velocità e collisioni"],
      ["scena",["camera","soggetto","luci"],["scegliere l'inquadratura","animare il soggetto","bilanciare la luce"],"verificare la continuità"],
      ["salto",["preparazione","volo","atterraggio"],["posare il corpo","animare l'arco","rifinire l'impatto"],"controllare l'appoggio"],
      ["rotazione",["asse","angolo","durata"],["scegliere il perno","inserire i keyframe","regolare la curva"],"verificare il verso"]
    ],
    "Soundtrack and Sounds": [
      ["musica",["melodia","armonia","ritmo"],["scegliere tonalità e tempo","abbozzare il motivo","bilanciare gli strumenti"],"ascoltare il mix senza clipping"],
      ["effetto",["attacco","corpo","coda"],["scegliere il timbro","disegnare l'inviluppo","regolare la durata"],"controllare il livello d'ascolto"],
      ["ambiente",["fondo","eventi","spazio"],["scegliere un fondo","disporre eventi sporadici","aggiungere profondità"],"verificare che il ciclo non abbia stacchi"],
      ["ritmo",["accenti","pause","variazioni"],["impostare la griglia","disporre gli attacchi","variare alcuni colpi"],"controllare il groove all'ascolto"]
    ],
    "Video Editing": [
      ["montaggio",["clip","tagli","audio"],["ordinare le clip","rifinire i tagli","sincronizzare l'audio"],"controllare continuità e livelli"],
      ["titolo",["testo","sfondo","durata"],["scegliere la gerarchia","posizionare il titolo","regolare l'entrata"],"verificare la leggibilità"],
      ["trailer",["apertura","sviluppo","chiusura"],["selezionare i momenti chiave","costruire il ritmo","inserire il titolo"],"controllare il crescendo"],
      ["doppiaggio",["voce","immagini","pause"],["preparare le battute","allineare gli attacchi","bilanciare i livelli"],"verificare il sincronismo"]
    ],
    "Script": [
      ["meccanica",["evento","stato","risultato"],["definire l'evento","gestire lo stato","scrivere i controlli"],"provare anche i casi limite"],
      ["interfaccia",["input","stato","risposta"],["elencare gli input","separare la logica","collegare gli eventi"],"provare input vuoti"],
      ["utilità",["parametri","calcolo","ritorno"],["definire gli ingressi","separare le funzioni","verificare i risultati"],"provare valori inattesi"],
      ["gioco",["regole","azioni","punteggio"],["descrivere le regole","modellare lo stato","gestire gli eventi"],"controllare vittoria e sconfitta"]
    ]
  };
  const aliases = {
    "Modelling":/\b(modell\w*|modelling|mesh|scena 3d|creatura|mostro|cubo|sfera|castello|astronave|veicolo)\b/,
    "Design":/\b(design|disegn\w*|illustrazion\w*|texture|palette|logo|manifesto|icona|paesaggio)\b/,
    "Animation 2D":/\b(animazione 2d|frame|fotogramm\w*|rimbalzo|camminata|gif)\b/,
    "Animation 3D":/\b(animazione 3d|keyframe|traiettoria)\b/,
    "Soundtrack and Sounds":/\b(musica|suon\w*|audio|melodia|colonna sonora|ritmo|strument\w*)\b/,
    "Video Editing":/\b(video|montaggio|clip|doppiaggio|trailer)\b/,
    "Script":/\b(script\w*|codice|luau|javascript|python|funzion\w*|programmare)\b/
  };
  const targets = ["creatura","edificio","oggetto","scena","personaggio","illustrazione","interfaccia","texture","movimento","rimbalzo","camminata","effetto","salto","rotazione","musica","ambiente","ritmo","montaggio","titolo","trailer","doppiaggio","meccanica","utilita","gioco"];
  // Ricette di lavoro, non prodotti finiti. Ogni riga descrive una struttura da progettare.
  const extra = {
    "Modelling":[
      ["veicolo",["carrozzeria","ruote","fari"],["impostare l'ingombro","separare le parti","scegliere i materiali"],"verificare assi e proporzioni"],
      ["pianta",["fusto","rami","foglie"],["costruire il fusto","distribuire i rami","variare le foglie"],"controllare la silhouette"],
      ["robot",["torso","giunti","sensori"],["definire i volumi","collegare i giunti","aggiungere i sensori"],"verificare che gli arti abbiano spazio"],
      ["castello",["mura","torri","ingresso"],["definire la pianta","ripetere le torri","rifinire le aperture"],"controllare la scala delle porte"],
      ["mobile",["struttura","piani","maniglie"],["misurare il volume","aggiungere i supporti","scegliere i materiali"],"verificare gli incastri"],
      ["astronave",["scafo","propulsori","cabina"],["definire la sagoma","posizionare i moduli","illuminare la cabina"],"controllare le viste laterali"]],
    "Design":[
      ["manifesto",["titolo","immagine","testo"],["stabilire la gerarchia","allineare gli elementi","scegliere i contrasti"],"leggere il titolo a distanza"],
      ["logo",["simbolo","lettere","spazi"],["abbozzare il simbolo","scegliere le proporzioni","provare una versione monocromatica"],"controllare la leggibilità in piccolo"],
      ["mappa",["percorsi","luoghi","legenda"],["tracciare i percorsi","segnare i luoghi","aggiungere la legenda"],"verificare che i simboli siano distinguibili"],
      ["icona",["sagoma","spazi interni","colore"],["semplificare la sagoma","allineare alla griglia","provare su sfondi diversi"],"controllare la lettura a 24 pixel"],
      ["paesaggio",["orizzonte","piani","luce"],["impostare la profondità","separare i piani","bilanciare i colori"],"verificare il punto focale"]],
    "Animation 2D":[
      ["volo",["battito","planata","arrivo"],["disegnare le pose","variare gli intervalli","chiudere il ciclo"],"controllare la traiettoria"],
      ["esplosione",["nucleo","espansione","fumo"],["definire l'impatto","allargare le forme","dissolvere i bordi"],"verificare la perdita di energia"],
      ["corsa",["appoggio","volo","recupero"],["disegnare gli estremi","alternare gli appoggi","regolare il timing"],"controllare il contatto col suolo"],
      ["morphing",["forma iniziale","forme intermedie","forma finale"],["allineare i punti","disegnare i passaggi","regolare la durata"],"verificare la continuità"]],
    "Animation 3D":[
      ["volo",["corpo","traiettoria","camera"],["impostare i punti","animare l'inclinazione","regolare la camera"],"controllare la velocità"],
      ["camera",["inquadratura","percorso","fuoco"],["scegliere i punti","inserire i keyframe","regolare le curve"],"evitare attraversamenti"],
      ["porta",["perno","angolo","tempo"],["posizionare il perno","animare la rotazione","rifinire l'arresto"],"verificare il movimento del perno"],
      ["saluto",["posa","gesto","ritorno"],["definire le pose","inserire i keyframe","rifinire le curve"],"controllare le articolazioni"]],
    "Soundtrack and Sounds":[
      ["temporale",["pioggia","tuono","spazio"],["preparare il fondo","variare gli eventi","bilanciare il mix"],"controllare i picchi"],
      ["laser",["attacco","scivolamento","coda"],["scegliere il timbro","disegnare l'altezza","regolare il decadimento"],"ascoltare a volume moderato"],
      ["ninnananna",["motivo","accordi","pause"],["scegliere un tempo lento","abbozzare una melodia","variare le frasi"],"verificare la dinamica"],
      ["battaglia",["percussioni","basso","tema"],["impostare il ritmo","aggiungere il tema","creare una pausa"],"controllare il margine del mix"],
      ["passi",["impatto","attrito","intervallo"],["scegliere la superficie","variare gli attacchi","regolare il ritmo"],"evitare ripetizioni identiche"]],
    "Video Editing":[
      ["documentario",["intervista","immagini","audio"],["ordinare il racconto","inserire immagini di copertura","bilanciare le voci"],"controllare chiarezza e sincronismo"],
      ["spot",["apertura","prodotto","titolo"],["scegliere il messaggio","montare le clip","rifinire il titolo"],"controllare la durata"],
      ["recap",["momenti chiave","musica","chiusura"],["selezionare le scene","organizzare i tagli","sincronizzare l'audio"],"verificare la comprensibilità"],
      ["tutorial",["passaggi","riprese","didascalie"],["ordinare le azioni","inserire le spiegazioni","rifinire i tempi"],"controllare che ogni passaggio sia visibile"]],
    "Script":[
      ["inventario",["elementi","quantità","interfaccia"],["definire lo stato","gestire aggiunte","aggiornare la vista"],"provare duplicati e quantità zero"],
      ["checkpoint",["evento","posizione","ripristino"],["definire il punto","salvare lo stato","gestire il ritorno"],"provare il primo accesso"],
      ["dialogo",["battute","scelte","stato"],["definire i nodi","collegare le scelte","gestire la fine"],"provare tutti i percorsi"],
      ["timer",["durata","stato","notifica"],["definire il tempo","aggiornare il contatore","fermare il ciclo"],"provare avvio e arresto"],
      ["punteggio",["evento","valore","vista"],["definire le regole","aggiornare il valore","mostrare il risultato"],"provare eventi ripetuti"],
      ["porta",["contatto","stato","chiusura"],["rilevare l'interazione","controllare lo stato","gestire la chiusura"],"provare interazioni simultanee"]]
  };
  for(const [module,rows] of Object.entries(extra))catalog[module].push(...rows);
  targets.push(...Object.values(extra).flatMap(rows=>rows.map(row=>row[0])));
  function inspect(context={}) {
    let data;try{data=typeof context.text==="string"?JSON.parse(context.text):context.text;}catch{}
    if(!data||typeof data!=="object"){
      const source=String(context.text||"");
      const symbols=[...source.matchAll(/\b(?:function|function\s+|local\s+function|def|class)\s+([A-Za-z_]\w*)/g)].map(m=>m[1]).slice(0,12);
      return {available:!!source,symbols,characters:source.length};
    }
    const out={available:true};
    for(const k of ["objects","frames","tracks","clips","layers","keyframes"])if(Array.isArray(data[k]))out[k]=data[k].length;
    if(typeof data.selected==="string")out.selected=data.selected.slice(0,80);
    if(Array.isArray(data.objects)){
      const item=data.objects.find(o=>o.id===data.selected);
      if(item)out.selectedName=String(item.name||item.kind||"").slice(0,80);
    }
    return out;
  }
  function contextual(req) {
    const s=norm(req.message),m=s.match(/^(?:mettigli|mettile|aggiungigli|aggiungile|dagli|dale|fallo|falla|rendilo|rendila) (.+)$/);
    if(!m||req.memory?.planState||/realistic|realismo/.test(m[1]))return null;
    const turns=req.memory?.turns||[],last=turns.at(-1),info=inspect(req.context);
    const previous=norm(last?.user),matches=targets.filter(t=>new RegExp("\\b"+t+"\\b").test(previous));
    const creature=/\b(mostro|drago|alieno|creatura|personaggio)\b/.test(previous);
    const target=info.selectedName||(matches.length===1?matches[0]:creature?"creatura":null);
    if(!target)return null;
    const module=catalog[req.context?.module]?req.context.module:creature?"Modelling":null;
    if(!module)return null;
    let advice;
    if(/occhi|occhio/.test(m[1]))advice="Distribuisci gli occhi sulla testa, lasciando spazio tra le forme. Controlla la posizione dalla vista frontale e laterale.";
    else if(/ali|ala/.test(m[1]))advice="Posiziona le ali vicino alle spalle o al dorso. Verifica che la silhouette resti leggibile.";
    else if(/trist|felic|spavent/.test(m[1]))advice="Definisci prima posa, silhouette e dettagli espressivi. Verifica che luce e colori sostengano l'emozione.";
    else advice="Individua la parte da cambiare, definisci la modifica e controlla che resti coerente con il resto.";
    return {reply:"Mi riferisco a «"+target+"». Per "+m[1]+" proporrei questo passaggio. "+advice+
      "\nNon ho modificato il progetto.",expression:"thinking",planState:{module,target:creature?"creatura":matches[0]||"oggetto",label:target,id:fresh()}};
  }
  function resolve(message,req) {
    const s=norm(message),state=req.memory?.planState;
    const refer=/\b(rendilo|rendila|rendili|fallo|falla|fagli|mettigli|mettile|aggiungigli|aggiungile|questo|quello|questa|quella|piu realistico|piu realistico|piu realistica)\b/.test(s);
    const explicit=Object.keys(aliases).filter(k=>aliases[k].test(s));
    const exact=explicit.find(k=>norm(k)===s||s.includes(norm(k)));
    const named=Object.keys(catalog).filter(k=>catalog[k].some(row=>new RegExp("\\b"+row[0]+"\\b").test(s)));
    const module=exact||(explicit.length===1?explicit[0]:null)||
      (refer&&state?.module&&catalog[state.module]?state.module:null)||
      (named.length===1?named[0]:null)||(catalog[req.context?.module]?req.context.module:null);
    const target=targets.slice().sort((a,b)=>b.length-a.length).find(t=>new RegExp("\\b"+t+"\\b").test(s))||(refer?state?.target:null);
    return {module,target,refer,explicit};
  }
  function plan(req) {
    const s=norm(req.message),previous=req.memory?.planState;
    if(previous&&/^(?:cosa stiamo progettando|quale piano|che piano|cosa hai scelto|what are we planning)[\s?]*$/.test(s))
      return {reply:"Stiamo progettando "+(previous.label||previous.target)+" in "+previous.module+". Il piano è ancora una proposta.",expression:"focused",planState:previous};
    const ask=/^(?:mi aiuti a progettare |aiutami a progettare |come (?:potrei|posso|si puo) progettare |prepara un piano |fammi un piano |pianifica |progetta |dammi idee per |vorrei progettare |voglio progettare |inventami un idea )/.test(s);
    const follow=previous&&/^(?:un altra|un altro|altre idee|altra idea|altro piano|variante|piu dettagli|approfondisci|e se |invece |rendilo |rendila )/.test(s);
    if(!ask&&!follow)return null;
    if(/^(?:come (?:posso|si puo)|aiutami a) (?:spostare|ruotare|scalare|eliminare|aggiungere|importare|esportare|scrivere|creare uno script)/.test(s))return null;
    const r=resolve(req.message,req);
    if(follow&&!r.explicit.length&&previous?.module&&catalog[previous.module])r.module=previous.module;
    if(!r.module)return {reply:"Quale modulo vuoi usare per il progetto? Posso preparare un piano per Design, Modelling, animazione, audio, video o Script.",expression:"thinking"};
    const rows=catalog[r.module],match=rows.find(row=>r.target===row[0])||
      (/\b(mostro|drago|alieno)\b/.test(s)?rows.find(row=>row[0]==="creatura"):null);
    let row=match||pick(rows.filter(x=>x[0]!==previous?.target).length?rows.filter(x=>x[0]!==previous?.target):rows);
    if(follow&&!r.target&&previous?.module===r.module)row=rows.find(x=>x[0]===previous.target)||row;
    const styles=["essenziale","dettagliata","sperimentale"].filter(v=>v!==previous?.variant);
    const variant=pick(styles);
    const techniques={
      essenziale:"Prepara una prima versione con i soli elementi indispensabili.",
      dettagliata:"Suddividi ogni elemento in parti modificabili e annota le dipendenze.",
      sperimentale:"Prova due soluzioni con una caratteristica diversa e confronta i risultati."
    };
    const info=inspect(req.context),detail=info.selectedName?" Nel progetto risulta selezionato «"+info.selectedName+"».":"";
    const constraints=pick(["partire da una bozza semplice","limitare inizialmente il numero di elementi","preparare due varianti da confrontare"]);
    const custom=s.match(/(?:progetta|progettare|pianifica|piano per|idee per) (?:un |uno |una |il |la |l )?(.{2,65}?)(?: in (?:modelling|design|script)|$)/)?.[1];
    const label=follow&&previous?.label&&row[0]===previous.target?previous.label:match?row[0]:(custom||row[0]);
    const constraintRules=[
      [/realistic|realismo/, "Usa riferimenti di proporzione, varia luce e materiali e controlla i dettagli da vicino."],
      [/horror|inquietant|spavent/, "Lavora su attesa, contrasto e dettagli insoliti. Confronta una versione più discreta con una più intensa."],
      [/semplic|minimal|base/, "Riduci gli elementi al minimo leggibile e aggiungi dettagli solo dopo la prima prova."],
      [/mobile|legger|ottimizz/, "Riduci la complessità delle risorse e verifica le prestazioni sul dispositivo di destinazione."],
      [/trist|malincon/, "Scegli forme o ritmi raccolti e verifica che l'atmosfera resti coerente."],
      [/fantasy|magic|fantastic/, "Definisci una regola fantastica riconoscibile e ripetila nei dettagli."],
      [/veloc|breve|secondi/, "Definisci una durata o un limite di tempo prima di distribuire i passaggi."]
    ];
    const constraintsForRequest=constraintRules.filter(([re])=>re.test(s)).map(([,text])=>text);
    const reply="Piano per "+label+" in "+r.module+"\n"+
      "Elementi da preparare\n"+row[1].join(", ")+".\n"+
      "Passaggi\n"+row[2].map((x,i)=>(i+1)+". "+x+".").join("\n")+
      "\nVerifica\n"+row[3]+".\nApproccio "+variant+"\n"+techniques[variant]+" Ti suggerisco di "+constraints+"."+detail+
      (constraintsForRequest.length?"\nVincoli da considerare\n"+constraintsForRequest.join("\n"):"")+
      (r.module==="Script"&&info.symbols?.length?" \nNel testo aperto ho trovato "+info.symbols.join(", ")+".": "")+
      "\nQuesto è un piano. Non ho costruito o modificato nulla.";
    return {reply,expression:"thinking",planState:{module:r.module,target:row[0],label,variant,id:fresh()}};
  }
  return {plan,contextual,resolve,inspect,catalog,repair};
})();
