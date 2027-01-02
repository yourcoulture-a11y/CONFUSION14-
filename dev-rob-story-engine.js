/* Racconti composti al momento da ambientazioni, problemi e conseguenze coerenti. */
window.C14 = window.C14 || {};
C14.RobStoryEngine = (() => {
  const norm=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const worlds={
    fantasy:[
      ["la valle dei campanili sospesi","una campana suonava senza essere toccata","il vento attraversava una crepa nella pietra","sigillò la crepa con una lamina incantata","i rintocchi tornarono a seguire le ore"],
      ["il bosco di vetro","gli alberi smisero di riflettere il cielo","le radici avevano raggiunto un lago oscuro","aprì un sentiero per far entrare la luce del lago","i rami tornarono a brillare"],
      ["la città sotto la montagna","le porte si chiudevano prima del tramonto","un sigillo era stato montato al contrario","rimise il sigillo nella posizione corretta","le porte si aprirono di nuovo"]
    ],
    horror:[
      ["un albergo sul lago","dal corridoio arrivavano passi senza impronte","il rumore proveniva da una stanza sigillata","confrontò il registro con le porte del piano","la porta nascosta si aprì su una stanza ancora illuminata"],
      ["una stazione abbandonata","gli altoparlanti annunciavano un treno inesistente","il messaggio cambiava a ogni ripetizione","registrò gli annunci e ne confrontò le parole","scoprì che l'ultimo annuncio indicava un'uscita"],
      ["una casa sul promontorio","la propria ombra rimase ferma sul muro","la luce proveniva da una lampada che nessuno ricordava","spense la lampada e attese nel buio","l'ombra sparì, ma dal piano di sopra qualcuno bussò"]
    ],
    space:[
      ["una colonia su Europa","il ghiaccio sotto la colonia cominciò a vibrare","un sensore indicava una cavità sotto la base","confrontò le misure e isolò il tratto instabile","la squadra spostò il laboratorio su una zona sicura"],
      ["una nave in orbita","il computer ricevette un messaggio prima che fosse inviato","l'orologio di bordo aveva due riferimenti diversi","sincronizzò gli strumenti e ripeté la misura","il segnale rivelò una falla nella rete di bordo"],
      ["una città su Marte","i droni smisero di riconoscere le strade","una tempesta aveva coperto i segnalatori","guidò un drone usando la mappa di riserva","i segnali tornarono visibili dopo la pulizia"]
    ],
    fiaba:[
      ["un villaggio tra le colline","il forno comune perse il suo calore","il combustibile era rimasto sotto la pioggia","raccolse legna asciutta insieme agli abitanti","il forno tornò a scaldare le case"],
      ["un giardino di lillà","un uccellino non riusciva a ritrovare il nido","i sentieri erano coperti da foglie nuove","seguì il profumo dei fiori fino al vecchio ramo","l'uccellino ritrovò il nido"],
      ["un porto di carta","una barchetta non voleva prendere il largo","una piega tratteneva l'acqua sul fondo","raddrizzò la piega e rinforzò la prua","la barchetta attraversò lo stagno"]
    ],
    avventura:[
      ["un arcipelago ventoso","la mappa terminava davanti a una scogliera","le maree scoprivano un passaggio solo all'alba","calcolò l'ora della bassa marea","il gruppo raggiunse l'isola vicina"],
      ["una foresta di montagna","il ponte sul torrente era crollato","un tronco stabile collegava le due rive","verificò il tronco e fissò una corda","gli esploratori attraversarono uno alla volta"],
      ["un deserto di rocce rosse","la bussola indicava direzioni diverse","i minerali disturbavano l'ago","usò le stelle per ritrovare la direzione","la carovana riprese il cammino"]
    ],
    quotidiana:[
      ["un piccolo quartiere","la biblioteca rischiava di chiudere per un guasto","il tetto lasciava entrare la pioggia","organizzò con i vicini una raccolta per ripararlo","i libri tornarono al riparo"],
      ["una scuola di musica","il concerto iniziava senza il pianoforte accordato","due corde producevano note troppo basse","chiese aiuto al tecnico e riprovò il brano","il gruppo salì sul palco insieme"],
      ["un mercato di paese","il vento portò via i cartelli delle bancarelle","i visitatori non trovavano gli ingressi","disegnò una mappa provvisoria e la distribuì","i visitatori ritrovarono la strada"]
    ]
  };
  const names=["Elia","Mira","Nilo","Ada","Luca","Iris","Teo","Lina","Samir","Nora"];
  const places={
    fantasy:["un villaggio di cristallo","un castello tra le nuvole","una biblioteca incantata","un porto di pietra"],
    horror:["un museo chiuso","un villaggio nella nebbia","un teatro abbandonato","un faro isolato"],
    space:["una stazione orbitale","una colonia su Marte","una nave interstellare","un laboratorio lunare"],
    fiaba:["un villaggio tra le colline","un giardino di lillà","un bosco di noccioli","una valle di mulini"],
    avventura:["un arcipelago ventoso","una foresta di montagna","un deserto di rocce rosse","una costa rocciosa"],
    quotidiana:["un piccolo quartiere","una scuola di musica","un mercato di paese","una biblioteca di quartiere"]
  };
  // Problema, indizio, decisione ed effetto formano un insieme coerente.
  const incidents={
    fantasy:[
      ["un sigillo smise di brillare","la luce veniva assorbita da una crepa","coprì la crepa con una lamina incantata","il sigillo riprese a brillare"],
      ["una campana suonò fuori orario","una corrente attraversava una fessura","chiuse la fessura e ascoltò di nuovo","i rintocchi tornarono regolari"],
      ["una mappa perse i suoi sentieri","le linee apparivano soltanto alla luce lunare","aspettò la luna e copiò i percorsi","il gruppo ritrovò la strada"]],
    horror:[
      ["un rumore si ripeté dietro una porta","il ritmo coincideva con il vento","controllò la finestra e la chiuse","il rumore cessò, ma dall'altra parte della porta qualcuno sospirò"],
      ["un'ombra rimase immobile sul muro","una lampada proiettava la sagoma di un oggetto nascosto","spostò la lampada per vedere meglio","la sagoma sparì e apparve una vecchia fotografia"],
      ["un messaggio si interruppe a metà","il registratore aveva il nastro bloccato","liberò il nastro e riascoltò la frase","l'ultima parola era il suo nome"]],
    space:[
      ["un sensore indicò un guasto improvviso","due strumenti misuravano valori diversi","confrontò le letture con un sensore di riserva","la squadra isolò il sensore difettoso"],
      ["il sistema perse la posizione","la mappa aveva un riferimento temporale errato","sincronizzò gli orologi e ripeté la misura","la posizione tornò stabile"],
      ["un segnale arrivò in ritardo","il ripetitore aveva accumulato dati","svuotò la coda e inviò un breve segnale di prova","il collegamento tornò regolare"]],
    fiaba:[
      ["un sentiero scomparve sotto le foglie","i sassolini bianchi erano ancora visibili","seguì i sassolini insieme agli amici","il gruppo ritrovò il sentiero"],
      ["una piccola lanterna si spense","lo stoppino era bagnato","asciugò lo stoppino e riaccese la lanterna","la luce illuminò di nuovo il cammino"],
      ["un uccellino cercò invano il nido","il ramo era stato coperto da nuove foglie","seguì il canto della famiglia fino al ramo","l'uccellino tornò al suo nido"]],
    avventura:[
      ["la mappa smise di essere leggibile","una piega nascondeva il simbolo del passaggio","distese la mappa e confrontò i simboli","il gruppo riconobbe il percorso"],
      ["un passaggio risultò impraticabile","un percorso laterale era rimasto asciutto","verificò il percorso laterale prima di proseguire","gli esploratori superarono l'ostacolo"],
      ["la bussola indicò direzioni diverse","una massa metallica disturbava l'ago","si allontanò dal metallo e ripeté la misura","l'ago tornò a indicare il nord"]],
    quotidiana:[
      ["un cartello importante sparì","il vento lo aveva spinto dietro una panchina","lo recuperò e lo fissò meglio","i visitatori ritrovarono l'ingresso"],
      ["una prova si interruppe","uno degli strumenti non era accordato","chiese aiuto e verificò le note","il gruppo poté riprendere la prova"],
      ["un appuntamento rischiò di saltare","due persone avevano segnato orari diversi","confrontò gli orari con il gruppo","tutti concordarono un nuovo orario"]]
  };
  const genres=[["horror",/horror|inquietant|paura|spavent/],["space",/fantascienz|sci.?fi|spazial|spazio|futur/],
    ["fantasy",/fantasy|magic|drago|incant/],["fiaba",/fiaba|favola|bambin/],["avventura",/avventur|pirat|esplor/],
    ["quotidiana",/quotidian|realistic|scuola|famiglia/]];
  const cap=s=>s[0].toUpperCase()+s.slice(1);
  function respond(req){
    if(req.context?.module!=="Chat with ROB")return null;
    const raw=String(req.message||""),s=norm(raw),prior=req.memory?.story;
    const next=/^(?:continua(?: la storia| il racconto| il capitolo)?|prosegui|vai avanti|e poi|next chapter|continue(?: the story)?)[.!?\s]*$/.test(s);
    const ending=/^(?:cambia il finale|riscrivi il finale|un altro finale|finale alternativo|alternate ending)\b/.test(s);
    if((next||ending)&&prior?.engine===1){
      const step=(prior.chapter||1)+1,scene=prior.scene||worlds[prior.genre]?.[prior.index];
      if(!scene)return null;
      const turns=[
        "chiese aiuto a chi conosceva quel luogo e confrontò le loro osservazioni",
        "ripercorse i propri passi per verificare il primo indizio",
        "decise di provare una soluzione più prudente insieme agli altri",
        "lasciò un segnale per chi sarebbe arrivato dopo e controllò che fosse visibile"
      ];
      const line=ending?prior.hero+" scelse di condividere la scoperta. Gli abitanti di "+scene[0]+" decisero insieme come usarla.":
        prior.hero+" "+turns[(step-2)%turns.length]+". In quel luogo restava da capire chi avrebbe custodito il segreto. Al mattino un nuovo indizio offrì una pista da seguire.";
      return {reply:(ending?"Finale alternativo":"Capitolo "+step)+"\n\n"+line,expression:"excited",storyState:{...prior,chapter:step}};
    }
    if(!/\b(storia|storie|racconto|racconti|fiaba|favola|raccontami|story|stories|tale)\b/.test(s)||
       !/\b(inventa|inventami|crea|scrivi|raccontami|vorrei|voglio|altra|altro|nuova|nuovo|ancora|make|write|tell|generate|another)\b/.test(s)||
       /^(?:come|how|spiega)\b/.test(s))return null;
    const genre=genres.find(([,r])=>r.test(s))?.[0]||
      (/\b(altra|altro|ancora|another)\b/.test(s)&&prior?.engine===1?prior.genre:null)||pick(Object.keys(worlds));
    const pool=worlds[genre],recent=Array.isArray(prior?.recent)?prior.recent:[];
    const candidates=pool.map((scene,index)=>({scene,index,key:genre+":"+index})).filter(x=>!recent.includes(x.key));
    const chosen=pick(candidates.length?candidates:pool.map((scene,index)=>({scene,index,key:genre+":"+index})));
    const generated=Math.random()<.75;
    const scene=generated?[pick(places[genre]),...pick(incidents[genre])]:chosen.scene;
    const [place,problem,clue,solution,outcome]=scene;
    const requested=raw.match(/(?:protagonista|chiamat[oa]|named)\s+([\p{L}][\p{L}'-]{1,24})/iu)?.[1];
    const hero=requested||pick(names);
    const requestedSubject=raw.match(/\b(?:di|su|su un|su una)\s+((?:un|uno|una|un['’])\s*[\p{L}]+(?:\s+(?:rosso|rossa|piccolo|piccola|triste|curioso|curiosa))?)/iu)?.[1];
    const subject=requestedSubject||(/\b(gatto|cat)\b/.test(s)?"un gatto":/\b(drago|dragon)\b/.test(s)?"un drago":/\b(robot)\b/.test(s)?"un robot":/\bmostro\b/.test(s)?"un mostro":/\b(volpe|fox)\b/.test(s)?"una volpe":"un esploratore");
    const opening=pick(["Un mattino","Una sera","All'alba","Durante una giornata di pioggia"]);
    const reflection=pick([
      "Prima di agire, cercò un indizio che potesse verificare.",
      "Si fermò ad ascoltare e confrontò quello che vedeva con i propri ricordi.",
      "Il primo tentativo non bastò. Decise di osservare meglio prima di riprovare."
    ]);
    const title=cap(place);
    const reply=title+"\n\nIl luogo della storia era "+place+". Qui viveva "+subject+" di nome "+hero+". "+opening+", "+problem+".\n\n"+reflection+" "+hero+" scoprì che "+clue+".\n\nA quel punto "+hero+" "+solution+". Poco dopo, "+outcome+".";
    return {reply,expression:"excited",storyState:{engine:1,genre,index:chosen.index,scene,hero,title,chapter:1,recent:[...recent,chosen.key].slice(-12)}};
  }
  return {respond};
})();
