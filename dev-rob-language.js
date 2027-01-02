/* Lessico bilingue locale, stili e creazione procedurale di creature. */
window.C14 = window.C14 || {};
C14.RobLanguage = (() => {
  // La prima voce è il termine italiano usato dagli strumenti.
  const rows = `
crea|create|make|generate|build|craft|invent|creare|creami|crei|creiamo|genera|generare|realizza|realizzare|costruisci|costruire|inventami|inventa|fammi|fare|fai|creato
disegna|draw|paint|disegnare|disegnami|dipingi|dipingere
aggiungi|add|insert|aggiungere|inserisci|inserire
modifica|edit|modify|change|modificare|cambia|cambiare
elimina|delete|remove|rimuovi|cancella|eliminare
sposta|move|muovi|posiziona|spostare
ruota|rotate|spin|gira|ruotare
scala|scale|resize|ridimensiona|ingrandisci|rimpicciolisci
anima|animate|animare|animami
componi|compose|comporre|componimi
spiega|explain|spiegare|spiegami
descrivi|describe|descrivere|descrivimi
mostra|show|mostrami|visualizza
salva|save|salvare
condividi|share|condividere
prova|test|prova|verifica|controlla|check
mostro|monster|monsters|mostri|mostriciattolo|monstrum
creatura|creature|creatures|creature
personaggio|character|characters|personaggi|omino
animale|animal|animals|animali
drago|dragon|dragons|draghi
gatto|cat|cats|kitten|gattino|micio|gatti
cane|dog|dogs|puppy|cagnolino|cani
pesce|fish|pesci
rana|frog|frogs|rane
uccello|bird|birds|uccelli
lupo|wolf|wolves|lupi
fantasma|ghost|ghosts|fantasmi
robot|robots|automa|automi
alieno|alien|aliens|extraterrestre
mostro|beast|beasts
testa|head|heads
corpo|body|bodies
occhio|eye|eyes|occhi
bocca|mouth|mouths
dente|tooth|teeth|denti
corna|horn|horns|corno
ala|wing|wings|ali
braccio|arm|arms|braccia
gamba|leg|legs|gambe
coda|tail|tails
zampa|paw|paws|zampe
antenna|antenna|antennae|antenne
artigli|claws|artiglio
triste|sad|unhappy|melanconico|malinconico
allegro|happy|joyful|felice|allegra|felici
arrabbiato|angry|furious|furioso|arrabbiata
spaventoso|scary|frightening|creepy|horror|inquietante|terrificante
carino|cute|adorable|tenero|carina
cosmico|cosmic|stellare|spaziale
ghiaccio|ice|icy|gelido|gelo
fuoco|fire|fiery|infuocato
foresta|forest|bosco|boschivo
acqua|water|acquatico
ombra|shadow|shadows|ombre
rosso|red|rossa|rossi|rosse
blu|blue|azzurro|azzurra
verde|green|verdi
giallo|yellow|gialla|gialli
viola|purple|violet|violetto
rosa|pink
nero|black|nera|neri
bianco|white|bianca|bianchi
arancione|orange|arancioni
grigio|gray|grey|grigia
dorato|gold|golden|dorata
argento|silver|argentato
grande|big|large|huge|enorme|gigante
piccolo|small|little|tiny|piccola
lungo|long|lunga
corto|short|corta
tre|three|3
quattro|four|4
cinque|five|5
sei|six|6
due|two|2
uno|one|1
modello|model|models|modelli
scena|scene|scenes|scene
forma|shape|shapes|forme
cubo|cube|cubes|cubi
sfera|sphere|spheres|sfere
cilindro|cylinder|cylinders|cilindri
cono|cone|cones|coni
piano|plane|planes
toro|torus
cerchio|circle|circles|cerchi|pallino
rettangolo|rectangle|rectangles|quadrato|square|squares
triangolo|triangle|triangles
stella|star|stars|stelle
cuore|heart|hearts
freccia|arrow|arrows
linea|line|lines|linee
livello|layer|layers|livelli
colore|color|colour|colors|colours|colori
texture|textures|materiale|material|materials|materiali
ombra|shadow|shadows
disegno|drawing|drawings|disegni
animazione|animation|animations|animazioni
fotogramma|frame|frames|fotogrammi
movimento|motion|movement|movimenti
rimbalza|bounce|bouncing|rimbalzante|rimbalzare
camminata|walk|walking|camminare
salta|jump|jumping|saltare|saltella
musica|music|musical|musiche
melodia|melody|melodies|melodie
suono|sound|sounds|suoni|audio
effetto|effect|effects|effetti
strumento|instrument|instruments|strumenti
tristezza|sadness
allegro|cheerful
lento|slow|slower|lenta
veloce|fast|faster|rapido
traccia|track|tracks|tracce
video|videos
titolo|title|titles|titoli
clip|clips
codice|code|codici
funzione|function|functions|funzioni
variabile|variable|variables|variabili
porta|door|doors
pulsante|button|buttons
timer|countdown|cronometro
checkpoint|respawn
errore|error|errors|bug|bugs|errori
come|how
cosa|what
perché|why|perche
esempio|example|examples|esempi
idea|ideas|idee
fantasia|fantasy|immaginazione|creativity
ciao|hello|hi|hey
grazie|thanks|thank
progetto|project|projects|progetti
modulo|module|modules|moduli
schermo|screen|screens
finestra|window|windows|finestre
cartella|folder|folders|cartelle
anteprima|preview|previews
esporta|export|exporter|esportare
importa|import|importare
guida|guide|guides
regola|rule|rules|regole
istruzione|instruction|instructions|istruzioni
risposta|answer|answers|risposte
domanda|question|questions|domande
aiuto|help|assistance
capire|understand|comprendere
descrivi|describe|descrivimi
inventare|imagine
storia|story|stories|racconto
mondo|world|worlds|mondi
città|city|cities
villaggio|village|villages
castello|castle|castles
torre|tower|towers
montagna|mountain|mountains
isola|island|islands
oceano|ocean|oceans
fiume|river|rivers
caverna|cave|caves
deserto|desert|deserts
palude|swamp|swamps
nuvola|cloud|clouds
luna|moon|moons
sole|sun
galassia|galaxy|galaxies
pianeta|planet|planets
portale|portal|portals
cristallo|crystal|crystals
lanterna|lantern|lanterns
labirinto|maze|labyrinth
giardino|garden|gardens
fiore|flower|flowers
albero|tree|trees
radice|root|roots
foglia|leaf|leaves
fungo|mushroom|mushrooms
piuma|feather|feathers
scaglia|scale|scales
guscio|shell|shells
tentacolo|tentacle|tentacles
proboscide|trunk
pinna|fins|fin
pelliccia|fur
pelle|skin
scheletro|skeleton
maschera|mask|masks
corazza|armor|armour
mantello|cloak|cape
cappello|hat|hats
viso|face|faces
orecchio|ear|ears|orecchie
naso|nose|noses
sorriso|smile|smiles
sopracciglio|eyebrow|eyebrows
zanna|fang|fangs
ruota|wheel|wheels
spirale|spiral|spirals
ellisse|ellipse|oval
rombo|diamond|rhombus
esagono|hexagon|hexagons
poligono|polygon|polygons
curva|curve|curves
bordo|edge|edges|border
contorno|outline|contours
riempimento|fill|filling
sfondo|background|backgrounds
luce|light|lights
riflesso|reflection|reflections
bagliore|glow
sfumatura|gradient|gradients
trasparenza|transparency|opacity|opacità
ruvidità|roughness
metallo|metal|metallic
vetro|glass
legno|wood
plastica|plastic
pietra|stone|stones
fumo|smoke
nebbia|fog|mist
pioggia|rain
neve|snow
vento|wind
tuono|thunder
scintilla|spark|sparks
magia|magic|magical
misterioso|mysterious
luminoso|bright|glowing
scuro|dark
morbido|soft
buffo|funny|silly
calmo|calm|peaceful
stanco|tired
sorpreso|surprised
confuso|confused
curioso|curious
gentile|kind|friendly
coraggioso|brave
velenoso|poisonous
fantascienza|scifi
avventura|adventure
prospettiva|perspective
inquadratura|framing
montaggio|editing
ritaglio|crop|cropping
durata|duration
tempo|time|timing
ritmo|rhythm|beat
nota|note|notes
accordo|chord|chords
basso|bass
flauto|flute
pianoforte|piano
violino|violin
tamburo|drum|drums
volume|loudness
eco|echo
riverbero|reverb
silenzio|silence
sussurro|whisper
script|scripts
classe|class|classes
oggetto|object|objects|oggetti
lista|list|lists
array|arrays
stringa|string|strings
numero|number|numbers
testo|text|texts
ciclo|loop|loops
condizione|condition|conditions
restituisci|return
compila|compile
esegui|run|execute
rete|network
gioco|game|games
giocatore|player|players
collisione|collision|collisions
gravità|gravity
velocità|speed|velocity
posizione|position
rotazione|rotation
dimensione|size|dimensions
direzione|direction
azione|action|actions
ombra|darkness
`.trim().split("\n");
  const words=new Map(),canonical=new Set();
  for(const row of rows){
    const [base,...aliases]=row.split("|"); canonical.add(base);
    for(const word of [base,...aliases])if(!words.has(word))words.set(word,base);
  }
  const phrases=[
    [/\bhow are you\b/gi,"come stai"],[/\bthank you\b/gi,"grazie"],[/\bplease\b/gi,""],
    [/\b(i (?:would like|want) to (?:create|make|build)|can you (?:create|make|build)|make me|create me|vorrei creare|voglio creare|puoi creare|puoi fare)\b/gi,"crea"],
    [/\b(?:i would like|i want|vorrei|voglio)\b/gi,"crea"],
    [/\b(?:how do i|how can i|how to|come faccio a|come posso)\b/gi,"come"],
    [/\b(?:a|an|the|un|una|uno|il|lo|la|i|gli|le)\b/gi,m=>/^(a|an|the)$/i.test(m)?"un":m],
    [/\b(?:with|having|con)\b/gi,"con"],
    [/\b(?:in 3d|3d)\b/gi,"3d"],[/\b(?:in 2d|2d)\b/gi,"2d"]
  ];
  const plain=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const spell=new Map();
  for(const [w,b] of words){const k=plain(w);if(!spell.has(k))spell.set(k,b);}
  function near(word){
    if(word.length<5||word.length>22)return null;
    let found=null;
    for(const [candidate,base] of spell){
      if(Math.abs(candidate.length-word.length)>1)continue;
      let a=0,b=0,errors=0;
      while(a<word.length&&b<candidate.length){
        if(word[a]===candidate[b]){a++;b++;continue;}
        if(++errors>1)break;
        if(word.length>candidate.length)a++;
        else if(candidate.length>word.length)b++;
        else {a++;b++;}
      }
      errors+=word.length-a+candidate.length-b;
      if(errors<=1){if(found&&found!==base)return null;found=base;}
    }
    return found;
  }
  function normalize(input){
    const original=String(input||"");
    // Conserva stringhe quotate, codice e nomi esplicitamente delimitati.
    return original.split(/(`[^`]*`|"[^"]*"|“[^”]*”)/g).map((part,i)=>{
      if(i%2)return part;
      let t=part;
      for(const [re,to] of phrases)t=t.replace(re,to);
      return t.replace(/[\p{L}]+/gu,word=>{
        const low=plain(word.toLocaleLowerCase("it")),base=spell.get(low);
        if(base)return base;
        // Correzione solo per parole simili in modo univoco a un termine noto.
        return near(low)||word;
      });
    }).join("");
  }
  function isEnglish(s){return /\b(please|create|make|draw|monster|would|want|how|with|generate|build|scary|cute|character|sound|music|can you|a dragon)\b/i.test(s);}
  const voices={
    amichevole:{create:["Ecco una proposta da sviluppare insieme.","Ti preparo una base che possiamo rifinire."],unknown:["Non sono sicuro della risposta. Puoi darmi un dettaglio in più?"]},
    ironico:{create:["Gli ingranaggi hanno avuto un'idea.","Il laboratorio ha appena sfornato una proposta."],unknown:["La mia sfera di cristallo è in manutenzione. Mi manca un dettaglio affidabile."]},
    energico:{create:["Si parte!","Mettiamo in moto il progetto!"],unknown:["Mi manca un dato per andare avanti. Dammi un dettaglio e ripartiamo!"]},
    tranquillo:{create:["Prepariamo una base con calma.","Ho organizzato una prima versione da rivedere."],unknown:["Prendiamoci un momento. Mi manca un'informazione per rispondere bene."]},
    tecnico:{create:["Proposta operativa.","Ho preparato una modifica verificabile."],unknown:["Dati insufficienti. Specifica obiettivo, modulo e risultato atteso."]},
    sarcastico:{create:["Persino il mio compilatore è incuriosito.","Il caos creativo ha finalmente un piano."],unknown:["Questa volta la mia scatola degli attrezzi è vuota. Serve un dettaglio in più."]},
    curioso:{create:["Ho esplorato una possibilità. Che ne pensi?","Proviamo questa idea e vediamo dove ci porta."],unknown:["Mi incuriosisce, ma mi manca il contesto. Cosa vuoi ottenere?"]}
  };
  const conversations={
    amichevole:["Ciao! Come va? Su cosa lavoriamo oggi?","Sto bene, grazie! Com'è la tua giornata?","Di niente, sono qui per aiutarti.","A presto! Riprendiamo quando vuoi."],
    ironico:["Ciao! Gli ingranaggi hanno fatto colazione. Che inventiamo?","La mia rotella gira bene. Tu come stai?","Figurati! La mia cassetta degli attrezzi è sempre aperta.","Alla prossima! Metto gli ingranaggi in pausa."],
    energico:["Ciao! Pronti a creare! Da dove partiamo?","Carico e pronto! Che progetto affrontiamo?","Grande! Continuiamo quando vuoi.","A presto! Torneremo a creare insieme."],
    tranquillo:["Ciao. Possiamo partire con calma. Come va?","Sto bene, grazie. Possiamo procedere al tuo ritmo.","Di niente. Prendiamoci tutto il tempo necessario.","A presto. Il progetto può aspettare."],
    tecnico:["Ciao. Indica il modulo e il risultato desiderato.","Operativo. Qual è il prossimo obiettivo?","Prego. Posso verificare altri dettagli.","Sessione conclusa. Alla prossima."],
    sarcastico:["Ciao! Il caos creativo è ufficialmente operativo. Che progettiamo?","Funziono. Nessun aggiornamento ribelle, per ora. Tu?","Prego! Un punto per la squadra dei progetti.","A presto. Lascio il caos creativo in modalità riposo."],
    curioso:["Ciao! Cosa ti piacerebbe esplorare oggi?","Sto bene. Sono curioso di sapere cosa stai costruendo!","Di niente! Quale possibilità esploriamo adesso?","A presto! Mi incuriosisce vedere come evolverà il progetto."]
  };
  function converse(message,style){
    const m=plain(message.toLowerCase().trim()).replace(/[.!?]+$/g,"").replace(/\s+rob$/,"");
    const bank=conversations[style]||conversations.amichevole;
    const index=/^(ciao|salve|ehi|buongiorno|buonasera)$/.test(m)?0:
      /^(come stai|come va|tutto bene)$/.test(m)?1:
      /^(grazie|grazie mille|ti ringrazio)$/.test(m)?2:
      /^(a presto|arrivederci|a dopo|buonanotte)$/.test(m)?3:-1;
    if(index>=0)return {reply:bank[index],expression:index===3?"encouraging":"happy"};
    if(/\b(sono triste|mi sento triste|ho avuto una brutta giornata|sono giu)\b/.test(m))
      return {reply:"Mi dispiace che tu ti senta così. Se ti va, puoi raccontarmi cosa è successo. Possiamo anche prenderci una pausa dal progetto.",expression:"concerned"};
    return null;
  }
  function style(result,req,original){
    if(!result||typeof result.reply!=="string"||result.matchedExample)return result;
    const tone=voices[req.character?.style]||voices.amichevole;
    let reply=result.reply;
    if(result.actions?.length){
      const n=[...String(original)].reduce((a,c)=>a+c.charCodeAt(0),0)%tone.create.length;
      reply=tone.create[n]+" "+reply;
    }else if(result.unknownQuestion){
      reply=tone.unknown[0];
    }else if(result.expression==="focused"&&/^(come|spiega|perché|perche|how|explain)\b/i.test(original)&&!result.matchedExample&&!result.navigationRequest){
      const openings={ironico:"Mettiamo in ordine gli ingranaggi.",energico:"Vediamo subito!",tranquillo:"Procediamo con calma.",tecnico:"Procedura di riferimento.",sarcastico:"Anche i dettagli meritano il loro momento di gloria.",curioso:"Esploriamo il procedimento."};
      const opening=openings[req.character?.style];if(opening)reply=opening+" "+reply;
    }
    // Le preferenze libere possono chiedere una risposta breve.
    const instructions=String(req.character?.instructions||"");
    if(/\b(breve|conciso|sintetico|short|brief)\b/i.test(instructions)&&reply.length>260&&!result.actions?.length&&!result.navigationRequest){
      const sentences=reply.match(/[^.!?]+[.!?]+(?:\s|$)/g);if(sentences?.length)reply=sentences.slice(0,2).join("").trim();
    }
    return {...result,reply};
  }
  return {normalize,isEnglish,style,converse,wordCount:words.size};
})();
