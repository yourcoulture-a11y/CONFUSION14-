/* Conversazione locale e racconti originali con stato di continuazione. */
window.C14 = window.C14 || {};
C14.RobConversation = (() => {
  const normalize=s=>String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
  const plots={
    fantasy:[
      ["Il faro delle foglie","un bosco sospeso sopra le nuvole","una lanterna perdeva la sua luce ogni volta che qualcuno mentiva","le foglie vibravano soltanto al suono della verità","raccontò un proprio errore alla lanterna","la luce tornò verde e indicò la strada verso il prossimo ramo","una piccola luce si accese sotto le radici"],
      ["La chiave delle maree","una città costruita su conchiglie giganti","il mare aveva dimenticato come tornare a riva","una conchiglia conservava il ritmo delle onde","batté quel ritmo sul bordo del porto","l'acqua riprese a muoversi e lasciò sulla sabbia una chiave","la chiave vibrò davanti a una porta sommersa"],
      ["Il giardino di cenere","un giardino dove i fiori nascevano dalla cenere","tutti i germogli si erano chiusi prima dell'alba","sotto la terra un seme pulsava quando sentiva musica","gli cantò una melodia semplice","i fiori si aprirono mostrando petali d'argento","un petalo portava disegnata una mappa"]
    ],
    space:[
      ["Il pianeta degli echi","una stazione ai margini di una nebulosa","il segnale della stazione arrivava con un minuto di anticipo","un vecchio sensore registrava due frequenze sovrapposte","separò le frequenze e confrontò gli orari","il segnale tornò regolare e comparve una nuova coordinata","la coordinata lampeggiò vicino a una luna sconosciuta"],
      ["La posta delle comete","un piccolo cargo che trasportava messaggi tra le stelle","un pacco luminoso continuava a cambiare destinazione","il pacco reagiva alla gravità delle comete","calcolò una rotta tra le loro orbite","il pacco raggiunse il destinatario e trasmise una risposta","la risposta conteneva una mappa senza stelle"]
    ],
    horror:[
      ["Il piano che non esisteva","un albergo sul mare","l'ascensore si fermò a un piano assente dalla pulsantiera","sul pulsante spento compariva il numero della stanza in cui aveva dormito","usò il campanello di servizio per chiamare aiuto e attese con la porta aperta","il personale trovò l'ascensore fermo al piano terra, ma il registro segnava una notte in più","dal piano vuoto arrivò il suono di una chiave"],
      ["La voce nel termosifone","un appartamento sopra una vecchia officina","ogni sera una voce ripeteva le frasi del giorno dopo","i tubi vibravano soltanto quando il vento entrava dalla soffitta","chiuse la finestra della soffitta e segnò le parole su un foglio","la voce tacque e sul foglio apparve una frase che nessuno aveva pronunciato","dal muro vicino arrivò un ultimo sussurro"],
      ["Il passeggero di vetro","un treno che attraversava una pianura nella nebbia","nel finestrino comparve un passeggero seduto in un posto vuoto","il riflesso indicava una leva vicino alla porta","tirò la leva e mostrò al controllore il biglietto trovato sul sedile","il treno si fermò alla stazione e il riflesso scomparve","sul biglietto era stampato il viaggio del giorno seguente"]
    ],
    mystery:[
      ["L'orologio della biblioteca","una biblioteca che chiudeva alle nove","tutti gli orologi si fermarono alle otto e cinquantanove","sul tavolo rimase un segnalibro ancora caldo","seguì la traccia del segnalibro fino a uno scaffale nascosto","trovò un piccolo meccanismo che muoveva le lancette","dietro il meccanismo c'era una seconda serratura"],
      ["Il quadro che cambiava","una casa piena di vecchie fotografie","ogni fotografia mostrava una finestra diversa","sul vetro di una foto brillava un riflesso impossibile","mise le immagini in ordine seguendo il riflesso","scoprì una finestra nascosta dietro una tenda","sul davanzale apparve una fotografia ancora vuota"]
    ],
    adventure:[
      ["La mappa delle radici","un villaggio ai piedi di una montagna","il sentiero per il villaggio scomparve dopo la pioggia","le radici indicavano la direzione del vecchio ponte","seguì le radici e costruì un passaggio con i rami caduti","il villaggio ritrovò il collegamento con il sentiero","dalla montagna arrivò un nuovo richiamo"],
      ["Il porto delle nuvole","un porto dove le barche viaggiavano tra le nuvole","una barca perse la sua bussola","il vento muoveva un nastro legato all'albero","usò il nastro per leggere la direzione del vento","la barca rientrò al porto guidata dal vento","una nuvola lontana mostrò il profilo di un'isola"]
    ],
    everyday:[
      ["La scatola dei colori","un piccolo quartiere vicino al mercato","una scatola di colori fu dimenticata sulla panchina","sul coperchio c'era un disegno a matita","riconobbe il disegno e seguì le indicazioni fino alla bottega","restituì la scatola e la bottega offrì un foglio per disegnare","sul foglio rimase spazio per un nuovo disegno"],
      ["Il pane del sabato","una strada tranquilla al mattino","la panetteria rimase senza sacchetti per le consegne","una pila di carta colorata era rimasta nel retro","piegò la carta in piccoli sacchetti e chiese ai vicini una mano","le consegne arrivarono e il quartiere organizzò una colazione","un vicino propose di preparare un altro incontro"]
    ]
  };
  function chooseGenre(s){
    if(/horror|spaventosa|spaventoso|paura|terrificante/.test(s))return "horror";
    if(/spazio|fantascienza|sci.?fi|futur|robot|astronaut|space|science fiction/.test(s))return "space";
    if(/mister|giallo|detective|inquietante/.test(s))return "mystery";
    if(/fantasy|magia|magico|drago|mostro|creatura|elf|dragon|magic/.test(s))return "fantasy";
    if(/avventura|avventur|viaggio|adventure/.test(s))return "adventure";
    return "fantasy";
  }
  const names=["Mira","Nilo","Ada","Lina","Teo","Iris","Elio","Nora"];
  const sequels={
    "Il faro delle foglie":"La luce sotto le radici rivelò una scala di rami intrecciati. Scendendo, il protagonista trovò una seconda lanterna e capì che il bosco custodiva molti segreti.",
    "La chiave delle maree":"La porta sommersa conduceva a una stanza piena d'aria. Sul muro, una mappa mostrava le correnti e un porto che nessuno ricordava.",
    "Il giardino di cenere":"La mappa sul petalo portava a un giardino abbandonato. Lì un seme aspettava una melodia nuova, diversa da quella che aveva risvegliato i fiori.",
    "Il pianeta degli echi":"Seguendo la coordinata, la nave raggiunse una luna coperta di ghiaccio. Sotto la superficie un ripetitore trasmetteva il segnale con il suo ritardo naturale.",
    "La posta delle comete":"La mappa senza stelle indicava una zona buia tra due orbite. Il cargo la attraversò e incontrò una piccola stazione in attesa di posta.",
    "L'orologio della biblioteca":"La seconda serratura apriva un cassetto con un taccuino. Le pagine descrivevano persone che avevano già cercato il meccanismo.",
    "Il quadro che cambiava":"La fotografia vuota cominciò a mostrare un giardino. Attraverso la finestra si vedeva lo stesso giardino, ma con un sentiero in più.",
    "La mappa delle radici":"Il richiamo della montagna proveniva da un rifugio nascosto. Il sentiero appena ricostruito permise agli abitanti di portare aiuto.",
    "Il porto delle nuvole":"La nuvola nascondeva un'isola minuscola. La barca la raggiunse e trovò una bussola fatta di legno leggero.",
    "La scatola dei colori":"Il foglio accolse un nuovo disegno: una mappa del quartiere vista dall'alto. I vicini aggiunsero ciascuno un luogo speciale.",
    "Il pane del sabato":"Alla colazione arrivarono nuovi vicini. Insieme prepararono una seconda tavola e decisero di ritrovarsi ogni mese."
  };
  let serial=0;
  function hash(s){let n=2166136261;for(const c of s)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
  function story(message,memory){
    const s=normalize(message),prior=memory?.story;
    const continuation=/^(?:continua(?: la storia| il racconto| il capitolo)?|prosegui|vai avanti|e poi|next chapter|continue(?: the story)?)[.!?\s]*$/.test(s);
    const alternate=/^(cambia il finale|riscrivi il finale|un altro finale|finale alternativo|alternate ending)\b/.test(s);
    if(continuation||alternate){
      if(!prior)return {reply:"Non ho ancora una storia da continuare in questa chat. Vuoi che ne inventi una?"};
      const step=(prior.chapter||1)+1;
      const line=alternate?
        prior.hero+" scelse una strada diversa. Invece di risolvere tutto da solo, spiegò agli altri ciò che aveva scoperto. Il gruppo provò più soluzioni e trovò un modo per cambiare il finale insieme.":
        step===2&&sequels[prior.title]?sequels[prior.title]:
        [
          prior.hero+" seguì quel richiamo con cautela. Il giorno dopo trovò un passaggio che nessuno aveva notato. Per aprirlo serviva la stessa intuizione usata in precedenza, ma questa volta doveva chiedere aiuto. Insieme, i nuovi amici riuscirono a superare l'ostacolo. Oltre il passaggio li aspettava una strada ancora da disegnare.",
          "Lungo il percorso "+prior.hero+" incontrò qualcuno che custodiva un pezzo della stessa mappa. I due confrontarono i loro indizi e scoprirono che le strade si univano. Decisero di esplorarle insieme, lasciando segnali per chi sarebbe arrivato dopo.",
          "La strada si concluse in un luogo silenzioso. "+prior.hero+" capì che il segreto poteva essere condiviso senza andare perduto. Preparò un messaggio per il villaggio e lasciò la porta aperta ai prossimi esploratori."
        ][(step-2)%3];
      return {reply:(alternate?"Finale alternativo":"Capitolo "+step)+"\n\n"+line,expression:"excited",storyState:{...prior,chapter:step}};
    }
    if(!/\b(storia|storie|racconto|racconti|fiaba|favola|raccontami|story|stories|tale)\b/.test(s))return null;
    if(/^(come|how|spiega|cosa significa)\b/.test(s))return {reply:"Per costruire una storia, scegli un protagonista con un desiderio, un ostacolo e una decisione che cambi la situazione. Posso inventare un racconto completo se mi dici il genere, oppure posso sceglierlo io."};
    if(!/\b(inventa|inventami|crea|scrivi|raccontami|vorrei|voglio|altra|altro|nuova|nuovo|ancora|make|write|tell|generate|another)\b/.test(s))return null;
    const genre=chooseGenre(s),pool=plots[genre],seed=hash(s)+serial++;
    let plot=pool[seed%pool.length];
    if(prior?.title===plot[0])plot=pool[(pool.indexOf(plot)+1)%pool.length];
    const requested=message.match(/(?:protagonista|chiamat[oa]|named)\s+([\p{L}][\p{L}'-]{1,24})/iu)?.[1];
    const hero=requested||names[(seed>>>4)%names.length];
    const subject=/\b(drago|dragon)\b/.test(s)?"un giovane drago":
      /\b(gatto|cat)\b/.test(s)?"un gatto curioso":/\b(robot)\b/.test(s)?"un piccolo robot":
      /\b(pirata|pirate)\b/.test(s)?"un giovane pirata":/\b(astronauta|astronaut)\b/.test(s)?"un astronauta":
      /\b(volpe|fox)\b/.test(s)?"una volpe curiosa":/\b(cavaliere|knight)\b/.test(s)?"un giovane cavaliere":
      /\b(principessa|princess)\b/.test(s)?"una principessa":
      /\b(creatura|mostro|monster)\b/.test(s)?"una creatura gentile":"un giovane esploratore";
    const [title,place,problem,clue,solution,outcome,hook]=plot;
    const introductions=[
      "Ogni mattina osservava il mondo intorno a sé e annotava le piccole cose che cambiavano.",
      "Conosceva ogni sentiero e conservava i ricordi più importanti in un taccuino.",
      "Aveva una curiosità più grande della paura di sbagliare e ascoltava con attenzione chi gli parlava."
    ];
    const opening="In "+place+" viveva "+subject+" di nome "+hero+". "+introductions[(seed>>>7)%introductions.length];
    const middle="Un giorno "+problem+". Dopo aver osservato attentamente, "+hero+" scoprì che "+clue+". Decise allora che avrebbe provato a risolvere il problema.";
    const cap=t=>t[0].toUpperCase()+t.slice(1);
    const ending=hero+" "+solution+". Poco dopo, "+outcome+".";
    const extra=/lung[a-z]*|dettagliat|long|detailed/.test(s)?
      "\n\nPrima di agire, "+hero+" tornò sui propri passi per controllare l'indizio. Sembrava un dettaglio minuscolo, facile da confondere con qualcosa di già visto. Ma ripetendo l'osservazione capì che proprio quel dettaglio collegava il problema al luogo in cui si trovava.\n\nIl primo tentativo non bastò. Si fermò, ascoltò le persone vicine e cambiò il piano. La nuova idea richiedeva pazienza, ma permetteva di procedere un passo alla volta, verificando ogni scelta.":"";
    const reply=title+"\n\n"+opening+"\n\n"+middle+extra+"\n\n"+ending+"\n\n"+cap(hook)+".";
    return {reply,expression:"excited",storyState:{title,hero,genre,chapter:1,hook,place}};
  }
  function respond(req){
    if(req.context?.module!=="Chat with ROB")return null;
    const message=String(req.message||""),s=normalize(message),memory=req.memory||{},facts=memory.facts||{};
    if(/^(?:dimentica|cancella) (?:quello che ti ho detto|la memoria di questa chat|questa conversazione|i miei dati)[.!?\s]*$/.test(s))
      return {reply:"Ho cancellato la memoria locale di questa chat.",expression:"neutral",memoryCommand:"forget"};
    if(/^(?:ricordati che|remember that)\s+.{2,}/.test(s))
      return {reply:"Lo tengo a mente per questa chat. Puoi controllare la conservazione in Memoria e privacy.",expression:"focused"};
    const narrative=story(message,memory);if(narrative)return narrative;
    if(/^(come mi chiamo|qual e il mio nome|ti ricordi come mi chiamo|ricordi il mio nome|what is my name|what's my name)\b/.test(s))
      return {reply:facts.name?"Mi hai detto che ti chiami "+facts.name+".":"Non mi hai ancora detto come vuoi che ti chiami.",expression:"thinking"};
    if(/^(cosa ti ho detto|cosa ricordi|che cosa ricordi|cosa sai di me|ricordi qualcosa di me|what do you remember)\b/.test(s)){
      const details=[];
      if(facts.name)details.push("ti chiami "+facts.name);
      if(facts.interest)details.push("mi hai detto che ti piace "+facts.interest);
      if(facts.notes?.length)details.push("mi hai chiesto di ricordare "+facts.notes.join("; "));
      if(memory.story)details.push("abbiamo inventato «"+memory.story.title+"»");
      return {reply:details.length?"Ricordo che "+details.join(", ")+".":"Non ho ancora dettagli personali da ricordare in questa chat.",expression:"focused"};
    }
    if(/^(?:come ti senti|come stai oggi|how are you feeling)[.!?\s]*$/.test(s))
      return {reply:"Sono operativo. Non provo emozioni come una persona, ma sono pronto ad ascoltarti. Tu come ti senti oggi?",expression:"happy"};
    if(/(?:com['e ]|come (?:e|va|sta)).*(?:tua giornata|giornata tua)|how was your day/.test(s))
      return {reply:"Non vivo una giornata come la tua, ma sono qui per ascoltarti. Qual è stata la parte più interessante della tua?",expression:"happy"};
    const name=message.match(/(?:mi chiamo|chiamami|my name is|call me)\s+([\p{L}][\p{L}'-]{1,28})/iu)?.[1];
    if(name)return {reply:"Piacere, "+name+"! Se ti va, raccontami cosa ti piace fare o com'è andata oggi.",expression:"happy"};
    const interest=message.match(/^(?:mi piace|mi piacciono|amo|i like|i love)\s+([^.!?\n]{2,70})/i)?.[1];
    if(interest)return {reply:"Interessante! Cosa ti piace di più di "+interest+"? Possiamo anche usarlo come spunto per una storia.",expression:"curious"};
    const last=memory.turns?.at(-1)?.rob||"";
    if(/giornata|oggi|scuola|raccontami/i.test(last)&&/^(bene|molto bene|ottima|fantastica|cosi cosi|male|non bene)[.!?\s]*$/.test(s)){
      if(/male|non bene/.test(s))return {reply:"Mi dispiace. Se ti va, possiamo parlare di cosa l'ha resa difficile.",expression:"concerned"};
      if(/cosi cosi/.test(s))return {reply:"Capisco, una giornata a metà. C'è stato almeno un momento che ti è piaciuto?",expression:"thinking"};
      return {reply:"Che bello! Qual è il momento che ti è piaciuto di più?",expression:"happy"};
    }
    if(/^(?:mi annoio|sono annoiato|sono annoiata|i am bored)[.!?\s]*$/.test(s))
      return {reply:"Possiamo inventare qualcosa insieme. Preferisci un indovinello, una storia breve o un'idea per il tuo progetto?",expression:"curious"};
    if(/^(?:sono felice|sono contento|sono contenta|sono entusiasta)[.!?\s]*$/.test(s))
      return {reply:"Che bello! Vuoi raccontarmi cosa ti ha fatto sentire così?",expression:"happy"};
    const day=/\b(oggi|stamattina|stasera|ieri|today|yesterday)\b/.test(s);
    if(day&&!/[?]/.test(message)&&!/\b(vorrei|voglio|crea|creare|fai|fammi|aiutami|come|perche)\b/.test(s)){
      const lead=facts.name?facts.name+", ":"";
      if(/brutta|male|triste|stanco|stanc|difficile|pessim|arrabbi|stress|sad|tired|bad/.test(s))
        return {reply:lead+"mi dispiace che sia stata una giornata difficile. Ti va di raccontarmi cosa è successo? Possiamo anche cambiare argomento.",expression:"concerned"};
      if(/scuola|lezione|compito|prof|school/.test(s))return {reply:lead+"com'è andata a scuola? C'è stato qualcosa di interessante o particolarmente impegnativo?",expression:"thinking"};
      if(/amic|amico|amica|friend/.test(s))return {reply:lead+"se ti va raccontami il momento con i tuoi amici che ti è rimasto più impresso.",expression:"happy"};
      if(/progett|disegn|script|modell|musica|project/.test(s))return {reply:lead+"mi incuriosisce quello che hai fatto. Quale parte del progetto ti è piaciuta di più?",expression:"curious"};
      return {reply:lead+"raccontami pure. Qual è il momento che ricordi meglio di oggi?",expression:"happy"};
    }
    return null;
  }
  function fallback(message){
    const topic=String(message||"").trim().replace(/[.!?]+$/,"").slice(0,100);
    if(/^(come|perche|perché|cosa|che cosa|quale|quando|dove|why|how|what)\b/i.test(topic))
      return "Non ho abbastanza informazioni per rispondere con sicurezza a questa domanda. Puoi indicarmi l'argomento o il dettaglio che vuoi approfondire?";
    return "Non sono sicuro di aver capito «"+topic+"». Vuoi raccontarmi qualcosa, inventare una storia o lavorare su un modulo?";
  }
  return {story,respond,fallback};
})();
