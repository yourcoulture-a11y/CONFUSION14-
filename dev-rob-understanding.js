/* Spiegazioni locali verificabili per concetti ricorrenti e domande insolite. */
window.C14 = window.C14 || {};
C14.RobUnderstanding = (() => {
  const normalize=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
    .replace(/[^a-z0-9]+/g," ").trim().replace(/\s+/g," ");
  const entries=`
variabile|variabile;variabili|Una variabile associa un nome a un valore. Per esempio, punti = 3 conserva il numero 3; un'assegnazione successiva può cambiarlo.
funzione|funzione;funzioni;function|Una funzione raccoglie istruzioni richiamabili. Può ricevere parametri e restituire un risultato, come una funzione che somma due numeri.
ciclo|ciclo;loop;cicli|Un ciclo ripete istruzioni. Un for può attraversare una lista, mentre un while ripete finché una condizione resta vera.
condizione|condizione booleana;condizione;condizioni;booleano|Una condizione produce vero o falso. Con if puoi eseguire un blocco soltanto quando il controllo è vero.
array|array;lista;liste|Un array o una lista raccoglie elementi ordinati. L'indice permette di accedere a un elemento; la convenzione degli indici dipende dal linguaggio.
evento|evento;event listener;eventi|Un evento segnala che è successo qualcosa, per esempio un clic. Un gestore registrato può reagire quando arriva l'evento.
debug|debug;bug;errore di programmazione|Il debug consiste nel riprodurre un errore, osservare valori e messaggi, isolare la causa e verificare la correzione con una prova.
luau|luau|Luau deriva da Lua ed è usato in Roblox. Una funzione collegata a Touched può reagire quando una Part viene toccata.
html|html|HTML descrive la struttura di una pagina. Un elemento button rappresenta un pulsante; CSS ne definisce l'aspetto e JavaScript può gestire il clic.
css|css|CSS definisce lo stile degli elementi di una pagina. Una regola può cambiare colore, margine e disposizione di un pulsante.
pixel|pixel;pixel immagini|Un pixel è un elemento di una griglia di immagine. Un'immagine larga 640 pixel e alta 480 contiene 640 × 480 posizioni.
livello|livello;livelli;layer;layers|Un livello separa una parte del disegno dalle altre. Puoi nascondere o spostare l'ombra su un livello senza ridisegnare il soggetto.
texture|texture;texture 3d|Una texture è un motivo o un'immagine applicata a una superficie. Una foto di legno può dare venature a un modello, seguendo la mappatura.
ombra|ombra;ombre;ombra portata|L'ombra si forma dove un oggetto blocca la luce. Per disegnarla individua la sorgente e proiettala sulla superficie opposta.
palette|palette;palette colori|Una palette è un insieme di colori scelti per un progetto. Un colore dominante e uno di accento aiutano a guidare l'attenzione.
contrasto|contrasto;contrasto cromatico|Il contrasto distingue due elementi per luminosità, colore o forma. Un testo scuro su fondo chiaro è più leggibile se la differenza di luminosità è sufficiente.
opacita|opacita;trasparenza;trasparente|L'opacità indica quanto un elemento copre ciò che sta sotto. Al 50% il livello lascia contribuire anche il colore sottostante.
deformazione|deformazione;deformare;distorsione|Una deformazione sposta punti dell'immagine per cambiarne la forma. Una griglia di controllo permette di piegare una zona mantenendo ferme le altre.
prospettiva|prospettiva|In prospettiva gli oggetti lontani appaiono più piccoli. Le rette parallele che si allontanano possono convergere verso un punto di fuga.
composizione|composizione visiva;composizione|La composizione organizza gli elementi nell'inquadratura. Dimensione, contrasto e spazio libero possono guidare lo sguardo verso il soggetto.
mesh|mesh;maglia poligonale|Una mesh descrive una superficie con vertici, spigoli e facce. Un cubo semplice ha otto vertici e sei facce quadrate.
normale|normale superficie;normali;vettore normale|Una normale è un vettore perpendicolare alla superficie. Il rendering può usarla per stimare quanto una faccia è illuminata.
render|render;rendering;renderizzare|Il rendering produce un'immagine della scena usando camera, geometria, materiali e luci. Cambiare l'illuminazione può modificare molto il risultato.
roughness|ruvidita;roughness|La rugosità descrive quanto la superficie diffonde i riflessi. Una superficie liscia tende ad avere riflessi più nitidi di una ruvida.
materiale|materiale 3d;materiali 3d;materiale del modello|Un materiale descrive come una superficie reagisce alla luce. Metallo, vetro e plastilina possono avere riflessi e trasparenze diversi.
luce|illuminazione;luce della scena;luce 3d|L'illuminazione determina come la luce raggiunge le superfici. Una luce principale definisce i volumi e una di riempimento attenua le zone scure.
uv|mappatura uv;coordinate uv;uv mapping|Le coordinate UV collegano punti della superficie 3D a punti dell'immagine 2D. Una mappa UV stirata può deformare una texture.
vertice|vertice;vertici|Un vertice è un punto della geometria. Collegando vertici si formano spigoli e facce di una mesh.
scala|scala del modello;scalare un modello|Scalare un modello ne cambia le dimensioni. Un fattore 2 uniforme raddoppia ogni lunghezza, mentre il volume diventa otto volte maggiore.
keyframe|keyframe;keyframes|Un keyframe registra uno stato in un istante. Due keyframe di posizione possono definire l'inizio e la fine di uno spostamento.
fps|fps;fotogrammi al secondo|Gli FPS indicano quanti fotogrammi vengono mostrati in un secondo. A 24 FPS, 48 fotogrammi occupano due secondi.
interpolazione|interpolazione;interpolare|L'interpolazione calcola valori intermedi tra due stati. Una curva lineare cambia a velocità costante nel parametro, una curva morbida può accelerare e rallentare.
onion|onion skin|L'onion skin mostra in trasparenza fotogrammi vicini. Aiuta a confrontare la posizione precedente e quella successiva di una mano.
frame|fotogramma;fotogrammi;frame|Un fotogramma è una singola immagine della sequenza. Mostrando più fotogrammi in ordine si percepisce il movimento.
anticipazione|anticipazione;anticipation|Nell'animazione l'anticipazione prepara un'azione. Prima di saltare, un personaggio piega le gambe e abbassa il corpo.
squash|squash and stretch;schiacciamento|Squash and stretch deforma una forma durante il movimento. Una palla può schiacciarsi al contatto e allungarsi in caduta, mantenendo circa il volume percepito.
timing|timing animazione;timing|Il timing indica la durata di un'azione. Lo spacing, cioè la distanza tra pose successive, contribuisce alla sensazione di velocità.
loop_anim|ciclo di animazione;animazione ciclica|Un ciclo di animazione ripete una sequenza. Per evitare uno scatto, confronta l'ultima posa con la prima e controlla la continuità del movimento.
bpm|bpm;beats per minute|I BPM indicano i battiti al minuto. A 120 BPM ogni battito dura mezzo secondo.
battuta|battuta musicale;battute musicali|Una battuta raggruppa battiti secondo il metro. In 4/4 contiene normalmente quattro battiti da un quarto.
riverbero|riverbero;reverb|Il riverbero nasce da molte riflessioni del suono in uno spazio. Una coda lunga può suggerire una sala grande.
eco|eco;echo|Un eco è una riflessione distinguibile dal suono diretto. Un ritardo breve può fondersi con il suono e contribuire alla sensazione di riverbero.
frequenza|frequenza sonora;frequenza del suono;hertz|La frequenza misura quante oscillazioni avvengono al secondo, in hertz. In generale una frequenza più alta corrisponde a un suono più acuto.
melodia|melodia|Una melodia è una successione di note percepita come linea. Cambiare ritmo e intervalli cambia il suo carattere.
armonia|armonia musicale;armonia|L'armonia riguarda il rapporto tra note suonate insieme o in successione. Un accordo può sostenere una melodia e creare tensione o riposo.
ritmo|ritmo musicale;ritmo|Il ritmo organizza durate e pause nel tempo. Una stessa nota può creare ritmi diversi se cambia la posizione degli attacchi.
volume|volume audio;volume sonoro|Il volume regola il livello percepito dell'audio. Nel mix conviene lasciare margine per evitare distorsione quando più tracce suonano insieme.
timeline|timeline;linea temporale|La timeline organizza elementi nel tempo. La posizione di una clip ne indica l'inizio e la lunghezza ne indica la durata.
clip|clip video;clip|Una clip è un segmento di media nella timeline. Puoi accorciarla per cambiare il punto di inizio o la durata del segmento usato.
dissolvenza|dissolvenza;fade|Una dissolvenza cambia gradualmente la visibilità o il livello audio. Una dissolvenza tra due clip può mescolare le immagini durante il passaggio.
transizione|transizione video;transizione|Una transizione collega due inquadrature. Un taglio passa subito alla successiva, mentre una dissolvenza le sovrappone per un intervallo.
codec|codec;codifica video|Un codec codifica e decodifica dati audio o video. Il formato del contenitore può ospitare flussi compressi con codec diversi.
contenitore|contenitore video;container video|Un contenitore video, come MP4, raccoglie flussi audio e video con metadati. Il contenitore e il codec svolgono compiti diversi.
bitrate|bitrate;bit rate|Il bitrate indica quanti bit vengono usati al secondo. A parità di codec e contenuto, un bitrate più alto può ridurre gli artefatti ma aumenta la dimensione.
risoluzione|risoluzione video;risoluzione immagine|La risoluzione di un'immagine indica le dimensioni della griglia di pixel. Un video 1920 × 1080 ha 1920 colonne e 1080 righe.
doppiaggio|doppiaggio|Il doppiaggio aggiunge una voce registrata sopra o al posto dell'audio originale. Allineare le battute alle immagini aiuta il sincronismo.
protagonista|protagonista;protagonisti|Il protagonista è il personaggio attorno a cui si sviluppa una storia. Un desiderio e un ostacolo aiutano a costruire le sue decisioni.
conflitto|conflitto narrativo;conflitto|Il conflitto narrativo nasce da un desiderio ostacolato. Un esploratore vuole attraversare un ponte crollato e deve scegliere come proseguire.
ambientazione|ambientazione|L'ambientazione comprende luogo, tempo e condizioni della storia. Un villaggio subacqueo pone problemi diversi da una città nel deserto.
fantasy|fantasy|Il fantasy può introdurre magia o regole immaginarie. Rendere coerenti quelle regole aiuta il lettore a capire le conseguenze delle scelte.
fantascienza|fantascienza;sci fi|La fantascienza esplora possibilità legate a scienza o tecnologia immaginate. Una nave che riceve messaggi dal futuro può creare un mistero causale.
horror|horror;racconto horror|L'horror costruisce paura o inquietudine attraverso minaccia, attesa e atmosfera. Un rumore dietro una porta chiusa può creare tensione prima della rivelazione.
finale|finale narrativo;finale di una storia|Il finale mostra le conseguenze delle scelte principali. Un finale aperto può risolvere il conflitto centrale lasciando una domanda secondaria.
punto_vista|punto di vista narrativo|Il punto di vista determina da chi osserviamo la storia. Un narratore in prima persona conosce direttamente i propri pensieri, mentre una terza persona può avere altri limiti.
ritmo_narrativo|ritmo narrativo|Il ritmo narrativo dipende da quanto spazio dedichi a eventi, descrizioni e pause. Una scena lenta prima di una scoperta può aumentare l'attesa.
colpo_scena|colpo di scena|Un colpo di scena cambia l'interpretazione di eventi precedenti. Preparare indizi coerenti rende la sorpresa comprensibile a posteriori.
gravita|gravita|La gravità è l'attrazione tra corpi con massa. Vicino alla Terra un oggetto lasciato libero accelera verso il suolo, trascurando l'aria.
riflessione|riflessione della luce;riflesso nello specchio|La riflessione avviene quando la luce rimbalza su una superficie. Su uno specchio l'angolo di riflessione uguaglia quello di incidenza rispetto alla normale.
rifrazione|rifrazione;rifrazione della luce|La rifrazione è il cambiamento di direzione della luce quando passa tra mezzi con indice diverso. Una matita nell'acqua può apparire piegata.
scattering|cielo blu;diffusione di rayleigh|Il cielo appare blu perché le molecole dell'atmosfera diffondono più efficacemente le lunghezze d'onda corte. La luce diffusa arriva da molte direzioni.
fotosintesi|fotosintesi|Nella fotosintesi le piante usano l'energia della luce per trasformare acqua e anidride carbonica in zuccheri, liberando ossigeno.
inversione|inversione dei colori;colori complementari|I colori complementari sono opposti in un dato modello cromatico. Nel modello RGB l'inverso del rosso è il ciano; il risultato dipende dal modello scelto.
probabilita|probabilita|La probabilità misura quanto è plausibile un evento, da 0 a 1. Con una moneta equilibrata, la probabilità di testa è 1/2.
algoritmo|algoritmo;algoritmi|Un algoritmo è una sequenza di passi per risolvere un problema. Per trovare il minimo in una lista puoi confrontare ogni elemento con il minimo corrente.
latenza|latenza|La latenza è il ritardo tra una richiesta e la risposta. In un gioco online può dipendere dal percorso di rete e dal tempo di elaborazione.
cache|cache|Una cache conserva dati già calcolati o scaricati per riusarli. Se i dati cambiano, può essere necessario invalidare la copia.
seme|seme casuale;random seed|Un seme casuale inizializza un generatore pseudocasuale. Con lo stesso algoritmo e lo stesso seme puoi riprodurre la sequenza.
javascript|javascript|JavaScript è un linguaggio di programmazione usato anche nelle pagine web. Può reagire a eventi, per esempio aggiornare un contatore dopo un clic.
spacing|spacing|Lo spacing è la distanza tra pose consecutive in animazione. Distanze maggiori tra fotogrammi suggeriscono un movimento più veloce.
accordo|accordo musicale;accordo|Un accordo è un insieme di note suonate insieme. Tre note come do, mi e sol formano una triade maggiore di do.
montaggio|montaggio video|Il montaggio video organizza clip, audio e titoli nella timeline. Un taglio collega due clip in un punto preciso.
narratore|narratore|Il narratore è la voce che racconta la storia. In prima persona può dire ciò che sa il personaggio che racconta.
arco|arco narrativo|Un arco narrativo descrive il cambiamento di un personaggio lungo la storia. Le sue scelte e conseguenze rendono visibile quel cambiamento.
energia|energia cinetica|L'energia cinetica dipende dalla massa e dal quadrato della velocità. A massa costante, raddoppiare la velocità quadruplica l'energia cinetica.
inerzia|inerzia|L'inerzia è la tendenza di un corpo a mantenere il proprio stato di moto in assenza di una forza risultante. Una palla ferma resta ferma finché una forza la sposta.
`;
  const concepts=entries.trim().split("\n").map(line=>{
    const [id,aliases,answer]=line.split("|");
    return {id,aliases:aliases.split(";").map(normalize),answer};
  });
  const special=[
    [/dissolvenza/,/passagg|immagin|clip/, "Una dissolvenza sovrappone gradualmente due immagini cambiando la loro opacità. Il passaggio sembra continuo perché una immagine lascia spazio all'altra."],
    [/algoritmo|ciclo/,/sempre|infinito/, "Un ciclo può continuare per sempre se la sua condizione resta vera e manca un'uscita. Controlla che il valore usato dalla condizione cambi verso la fine."],
    [/cache/,/vecch|stale|cambiat/, "Una cache può restituire una copia precedente se non viene invalidata quando i dati cambiano. Aggiorna o invalida la copia dopo la modifica."],
    [/eco/,/dirett|distingu/, "Un eco è una riflessione distinguibile dal suono diretto quando arriva con un ritardo sufficiente."],
    [/ombra/,/due bord|bordo doppio|doppi bordi/,/sfocat|nitid|luc|lampad|perche/,"Due bordi possono comparire con due luci in posizioni diverse. Una sorgente ampia crea anche una zona di penombra. Prova a spegnere una luce alla volta per distinguere i casi."],
    [/keyframe/,/cucin|pasta|cuoc/,"Un keyframe registra un valore in un istante e non cucina la pasta. In una storia puoi usarlo per animare la pentola, ma la cottura richiede calore."],
    [/gatt/,/pes|massa/,/anim|fotogramm/,"Animare un gatto sullo schermo non ne cambia la massa reale. In un'animazione puoi simulare una sensazione di leggerezza modificando le pose e i tempi."],
    [/teletrasport/,/temporal|tempo/,/cub|oggett/,"Il teletrasporto nel tempo di un cubo è un'idea fantascientifica senza un metodo dimostrato. Per una scena puoi far sparire il cubo in un fotogramma e riapparire in un altro."],
    [/matita|bastone/,/acqua/,/piegat|piegarsi|spezzat/,"La matita sembra piegata perché la rifrazione cambia la direzione della luce passando dall'acqua all'aria. La parte immersa appare spostata."],
    [/cielo/,/blu/,/sole|sembra|appare/,"Il cielo appare blu perché le molecole dell'atmosfera diffondono maggiormente la luce di lunghezza d'onda corta. Questa luce arriva ai nostri occhi anche lontano dalla direzione del Sole."],
    [/mesh|superficie/,/buia|scura|nera/,/luce|chiaro|colore/,"Una mesh chiara può apparire scura se le normali delle facce puntano lontano dalla luce o se l'illuminazione è debole. Controlla orientamento delle normali e posizione della luce."],
    [/algoritmo|ciclo|loop/,/sempre|infinito|finche|finché/,"Un ciclo può continuare per sempre se la sua condizione resta vera e manca un'uscita. Controlla che il valore usato dalla condizione cambi verso la fine."],
    [/cache/,/vecch|stale|cambiat/,"Una cache può restituire una copia precedente se non viene invalidata quando i dati cambiano. Aggiorna o invalida la copia dopo la modifica."],
    [/ombra/,/sfer|palla/,/elliss|ovale|lunga/,"L'ombra di una sfera dipende dalla direzione della luce e dalla superficie. Su un piano inclinato rispetto ai raggi può apparire ellittica; su un piano perpendicolare a raggi paralleli è circolare."],
    [/ombr[ae]/,/due luc|due sorgent|due lampad|due sole/,"Con due sorgenti, ogni sorgente può creare una propria ombra. Dove una luce è bloccata ma l'altra arriva, l'ombra è più chiara che dove entrambe sono bloccate."],
    [/ombra/,/buio|senza luce|nessuna luce|non c e luce/,"Senza luce non puoi distinguere un'ombra dalle zone illuminate. Un'ombra richiede una sorgente di luce che venga almeno in parte bloccata."],
    [/suono|rumore/,/spazio|vuoto|vacuum/,"Nel vuoto il suono non si propaga perché manca un mezzo materiale. Una nave può però trasmettere vibrazioni attraverso il suo scafo e l'aria interna."],
    [/fps|fotogrammi al secondo/,/durata|secondi|secondo/,/raddopp|doppio|meta/,"A parità di fotogrammi, raddoppiare gli FPS dimezza la durata. Se vuoi mantenere la durata, devi aggiungere fotogrammi o cambiare il modo in cui sono mostrati."],
    [/texture/,/stir|allung|deformat/,/3d|modello|uv/,"Una texture può stirarsi quando la mappatura UV distribuisce in modo irregolare l'immagine sulla superficie. Controlla la mappa UV e la scala della texture."],
    [/bpm|tempo musicale/,/veloc|velocita/,/note|melodia|ritmo/,"Aumentare i BPM accorcia la durata del battito. Le note possono restare nelle stesse posizioni relative, ma il brano viene eseguito più velocemente."],
    [/keyframe/,/fermo|immobile|uguale|stess/,"Due keyframe identici mantengono lo stesso valore tra loro se l'interpolazione non introduce variazioni. Per creare movimento cambia almeno una proprietà nel secondo keyframe."]
  ];
  function answer(message){
    let raw=String(message||"").trim();
    raw=raw.replace(/^(?:(?:ti chiedo questo|mi aiuti a ragionarci|vorrei una spiegazione semplice|ho un dubbio|puoi spiegarmi|spiegami questo fenomeno|mi aiuti a capire|non riesco a capirlo|una domanda per il mio progetto|vorrei una spiegazione|ho una curiosità|me lo spieghi con calma|puoi chiarire questo punto|mi interessa capire|sto facendo un esperimento mentale|ho immaginato una situazione strana|mi sembra un paradosso|non voglio modificare nulla|voglio sapere|che cosa ne pensi di questo)[.!?]\s*)+/i,"");
    raw=raw.replace(/^non conosco\s+(.+?)\.\s*me lo spieghi[?!]?/i,"spiegami $1");
    raw=raw.replace(/^(?:vorrei capire il concetto di|puoi chiarirmi il significato di|in parole semplici,?\s*cosa vuol dire|qual è il significato di|mi aiuti a capire cos['’]è|dammi una spiegazione di)\s+/i,"spiegami ");
    const s=normalize(raw);
    if(!/^(?:che cos e|che cosa|cos e|cosa significa|cosa sono|cosa vuol dire|perche|come funziona|come funzionano|come mai|spiegami|spiega|a cosa serve|a cosa servono|quale differenza|che differenza|what is|why|explain|se)\b/.test(s))return null;
    if(/^(?:spiegami|spiega) come (?:creare|disegnare|animare|spostare|ruotare|scrivere|comporre|aggiungere|impostare)\b/.test(s))return null;
    if(/\b(?:non voglio|non spiegare|non spiegarmi|non creare|non creare|evita di)\b/.test(s))return null;
    // Il secondo periodo può contenere dettagli di progetto. Non deve cambiare il concetto chiesto.
    const head=normalize(raw.split(/[?!.\n]/)[0]);
    for(const rule of special){const response=rule.at(-1);if(rule.slice(0,-1).every(re=>re.test(head)))return {reply:response,expression:"focused",knowledgeId:"special"};}
    // Una definizione isolata non dimostra il nesso causale richiesto.
    if(/^(?:perche|come mai|why)\b/.test(head))
      return {reply:"Non conosco una spiegazione affidabile di questo collegamento. Puoi indicarmi il contesto o chiedermi di spiegare separatamente i concetti?",expression:"thinking",unknownQuestion:{question:String(message||"")}};
    if(s.startsWith("se "))return null;
    const padded=" "+head+" ",ranked=[];
    for(const entry of concepts){
      let strength=0;
      for(const alias of entry.aliases)if(padded.includes(" "+alias+" "))strength=Math.max(strength,alias.split(" ").length*10+alias.length);
      if(strength)ranked.push({entry,strength});
    }
    ranked.sort((a,b)=>b.strength-a.strength);
    if(!ranked.length)return null;
    if(/^(?:quale differenza|che differenza)\b/.test(s)){
      if(ranked.length!==2)return null;
      return {reply:ranked[0].entry.answer+"\n\n"+ranked[1].entry.answer,expression:"focused",knowledgeId:ranked.map(x=>x.entry.id).join("+")};
    }
    // Due concetti con evidenza simile richiedono una domanda di chiarimento.
    if(ranked[1]&&ranked[0].strength-ranked[1].strength<4)return null;
    return {reply:ranked[0].entry.answer,expression:"focused",knowledgeId:ranked[0].entry.id};
  }
  return {answer,count:()=>concepts.length};
})();
