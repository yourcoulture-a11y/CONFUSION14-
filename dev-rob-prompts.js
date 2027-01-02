/* Domande guidate e risposte locali. I comandi passano dagli strumenti di ROB. */
window.C14 = window.C14 || {};
C14.RobPrompts = (() => {
  const entries = {
    script: [
      ["Come controllo le parentesi?", "Usa Trova bug. Il controllo segnala parentesi non bilanciate, ma non sostituisce un compilatore."],
      ["Come scelgo Luau?", "Nel menu del linguaggio seleziona Luau. In Roblox Studio usa Script per il server e LocalScript per il client."],
      ["Come porto Luau in Studio?", "Copia il codice Luau dall’editor e incollalo in uno Script, LocalScript o ModuleScript nella posizione appropriata in Roblox Studio."],
      ["Come confronto due file?", "Usa il selettore dei file per passare tra i file. Puoi copiarli e confrontarli in un editor esterno."],
      ["crea una porta luau quando si tocca", "luau"],
      ["crea un pulsante luau", "luau"],
      ["Come eseguo JavaScript?", "Seleziona JavaScript e premi il pulsante Esegui. Guarda la console sotto l'anteprima."],
      ["Come rinomino un file?", "Premi il pulsante Rinomina nella barra dei file e inserisci il nuovo nome."]
    ],
    design: [
      ["disegna un cerchio rosso con ombra", "design"],
      ["disegna una stella gialla", "design"],
      ["disegna un cuore rosa", "design"],
      ["disegna una freccia blu", "design"],
      ["Come cambio la dimensione del pennello?", "Nella barra degli strumenti scegli il pennello e imposta la dimensione in pixel nel relativo controllo."],
      ["Come deformo un'immagine?", "Importa o seleziona l’immagine, premi Deforma a griglia e trascina i nodi gialli. Premi Fissa per applicare la deformazione."],
      ["Come uso i livelli?", "Aggiungi un livello dal pannello Livelli. Selezionalo prima di disegnare e usa l'icona di visibilità per confrontarlo con gli altri."],
      ["Come scelgo un colore?", "Apri il selettore dei colori e scegli il colore. Puoi cambiare anche opacità e dimensione del tratto."]
    ],
    modelling: [
      ["crea un gatto", "animal"], ["crea un pesce", "animal"], ["crea un drago", "animal"], ["crea una rana", "animal"],
      ["Come renderizzo un modello?", "Imposta camera, illuminazione e materiale nella scena. Controlla l'anteprima e usa l'esportazione disponibile nel modulo per salvare il risultato."],
      ["Come uso un disegno come texture?", "Salva il disegno in Design, apri il pannello texture del modello e seleziona la creazione. Regola scala e faccia di applicazione."],
      ["Come cambio il materiale?", "Seleziona un oggetto e modifica il materiale nel pannello delle proprietà. Prova la plastilina e regola la rugosità."],
      ["Come sposto un oggetto?", "Seleziona l'oggetto e modifica le coordinate X, Y e Z nel pannello delle proprietà."]
    ],
    anim2d: [
      ["fai una palla rossa che rimbalza", "motion"], ["fai una camminata blu", "motion"],
      ["Come duplico un fotogramma?", "Seleziona il fotogramma nella timeline e premi Duplica frame."],
      ["Come faccio una GIF trasparente?", "Disattiva lo sfondo nella scena, verifica che i livelli non abbiano un fondo bianco e usa l'esportazione GIF."],
      ["Come vedo il fotogramma precedente?", "Attiva l'onion skin e regola l'opacità per vedere il frame precedente mentre disegni."],
      ["Come rallento l'animazione?", "Aumenta la durata dei fotogrammi nella timeline oppure riduci la velocità di riproduzione."],
      ["Come aggiungo un livello?", "Usa Aggiungi livello nel pannello dei livelli e seleziona il nuovo livello."],
      ["Come preparo un ciclo?", "Attiva il ciclo e imposta il fotogramma iniziale e finale nella timeline."]
    ],
    anim3d: [
      ["fai ruotare il cubo", "keyframe"], ["fai saltare la sfera", "keyframe"],
      ["Come creo un keyframe?", "Seleziona l'oggetto, sposta il cursore temporale, cambia posizione o rotazione e registra il keyframe."],
      ["Come faccio un salto?", "Registra una posizione a terra, una più alta a metà e una a terra alla fine. Usa interpolazione morbida."],
      ["Come ruoto un oggetto?", "Seleziona l'oggetto e modifica gli angoli di rotazione. Registra un keyframe per conservare il cambiamento nel tempo."],
      ["Come cambio la camera?", "Usa i controlli della camera per orbitare e modificare lo zoom della vista."],
      ["Come ripeto un movimento?", "Attiva il ciclo e fai coincidere la posa iniziale con quella finale."],
      ["Come regolo l'interpolazione?", "Scegli una modalità di interpolazione nel pannello della timeline per cambiare il passaggio tra i keyframe."]
    ],
    sound: [
      ["crea musica horror lenta di 4 battute", "sound"], ["componi una melodia triste", "sound"],
      ["crea una base allegra", "sound"], ["crea un effetto vento", "sound"],
      ["Come allungo una nota?", "Seleziona la nota nel piano roll e aumenta la sua durata. Puoi anche chiedermi di allungare le note della traccia."],
      ["Come sposto una traccia?", "Usa la barra di scorrimento sotto la timeline per vedere le tracce fuori dalla zona visibile."],
      ["Come cambio strumento?", "Seleziona una traccia e scegli uno strumento nel pannello delle proprietà."],
      ["Come cambio i BPM?", "Modifica il valore BPM nella barra del progetto per cambiare il tempo della composizione."]
    ],
    video: [
      ["aggiungi titolo Benvenuti", "video"], ["aggiungi titolo Il mio gioco", "video"],
      ["Come registro lo schermo?", "Premi Registra schermo e scegli una scheda, finestra o schermo nella finestra del browser. Il browser chiede il consenso."],
      ["Come importo un'animazione 2D?", "Apri il pannello delle creazioni e scegli l'animazione salvata da aggiungere al progetto video."],
      ["Come taglio una clip?", "Seleziona la clip nella timeline e regola inizio, durata o punto di ingresso nei controlli della clip."],
      ["Come aggiungo musica?", "Importa un file audio o una creazione Soundtrack salvata e inseriscila in una traccia audio."],
      ["Come cambio il volume?", "Seleziona la clip audio e modifica il volume nel pannello delle proprietà."],
      ["Come esporto il video?", "Controlla la timeline e usa il comando di esportazione del modulo. Lascia aperta la pagina durante la generazione."]
    ],
    chat: [
      ["Che cosa sai fare?", "Posso parlare del progetto, spiegare i controlli e proporre alcune modifiche locali. Per aprire un altro modulo ti chiedo il consenso."],
      ["Che cosa sto creando?", "Posso descrivere la creazione salvata più recente. Chiedimi di riaprire un modulo per lavorarci insieme."],
      ["Come ti do il permesso di modificare?", "Apri il modulo interessato, attiva Permetti Modifica e ripeti la richiesta. Controlla la proposta e premi Applica."],
      ["Come scegli le risposte?", "Confronto la domanda con esempi locali e uso regole per scegliere gli strumenti disponibili."],
      ["Vorrei creare una musica horror", "Posso aprire Soundtrack and Sounds con questa richiesta. Conferma il passaggio quando te lo propongo."],
      ["Vorrei creare un personaggio triste", "Possiamo aprire Modelling per creare una sagoma 3D stilizzata. Ti chiederò il permesso prima di cambiare modulo."],
      ["Come cambio la voce?", "Apri le impostazioni di ROB, seleziona una voce disponibile sul dispositivo e premi Prova la voce."]
    ]
  };
  const extra = {
    script: [
      ["Che differenza c'è tra Script e LocalScript?", "Script esegue normalmente logica server; LocalScript esegue logica sul dispositivo del giocatore nelle posizioni supportate da Roblox."],
      ["Come condivido un modulo Luau?", "Crea un ModuleScript in Studio, incolla il codice e usa require con il suo percorso appropriato."],
      ["Come cerco una parola?", "Apri Cerca nella barra dell'editor, scrivi la parola e premi Trova."],
      ["Come sostituisco più parole?", "Apri Cerca e Sostituisci, inserisci i due testi e usa Tutti dopo aver controllato i risultati."],
      ["Posso provare Luau nel browser?", "L'anteprima locale esegue JavaScript, HTML e CSS. Per verificare Luau con le API Roblox usa Studio."]
    ],
    design: [
      ["Come sposto la vista con WASD?", "Ingrandisci la tela, clicca nella vista e usa WASD. Adatta tela ripristina la vista completa."],
      ["Come salvo una texture?", "Salva il disegno nelle creazioni e usa il pannello Texture per condividerlo con Modelling."],
      ["Come cambio opacità?", "Seleziona il livello e regola la sua opacità nel pannello dei livelli."],
      ["Come ruoto un'immagine?", "Seleziona l'immagine e usa la maniglia di rotazione della trasformazione."],
      ["Come annullo un tratto?", "Usa il comando Annulla nella barra superiore per tornare alla modifica precedente."]
    ],
    modelling: [
      ["crea un cane", "animal"], ["crea un uccello", "animal"],
      ["Come cambio la scala?", "Seleziona l'oggetto e modifica i valori di scala X, Y e Z nelle proprietà."],
      ["Come applico la plastilina?", "Seleziona l'oggetto, scegli il materiale plastilina e regola la rugosità."],
      ["Come preparo una scena da renderizzare?", "Disponi gli oggetti, regola camera e illuminazione e controlla l'anteprima prima di esportare."]
    ],
    anim2d: [
      ["Come funziona la trasparenza?", "Disattiva lo sfondo della scena e controlla che anche i livelli non contengano un fondo opaco."],
      ["Come cambio la durata di un frame?", "Seleziona il frame e modifica la durata nelle proprietà della timeline."],
      ["Come faccio saltare una palla?", "Prepara una posa a terra, una in aria e una di ritorno a terra. Puoi chiedermi una palla rossa che rimbalza."],
      ["Come confronto due pose?", "Attiva l'onion skin e regola l'opacità del frame precedente."],
      ["Come riproduco il ciclo?", "Imposta l'intervallo nella timeline, attiva il ciclo e premi Riproduci."]
    ],
    anim3d: [
      ["Come faccio un salto morbido?", "Registra tre pose e scegli un'interpolazione morbida. Controlla la traiettoria nell'anteprima."],
      ["Come imposto la durata?", "Modifica la durata della timeline e distribuisci i keyframe nei tempi desiderati."],
      ["Come creo una rotazione completa?", "Registra una rotazione iniziale e una finale con 360 gradi di differenza sull'asse scelto."],
      ["Come modifico la posizione?", "Seleziona l'oggetto e cambia X, Y o Z. Registra la posa nel tempo desiderato."],
      ["Come vedo l'anteprima?", "Usa Riproduci nella timeline e regola la camera per osservare la scena."]
    ],
    sound: [
      ["crea un suono horror", "sound"], ["componi una base allegra", "sound"],
      ["Come funziona il piano roll?", "Le righe rappresentano le altezze e le colonne il tempo. Seleziona una traccia e inserisci le note nella griglia."],
      ["Come abbasso il volume?", "Seleziona la traccia e riduci il volume nelle proprietà. Ascolta il risultato prima di esportare."],
      ["Come aggiungo un basso?", "Aggiungi una traccia, seleziona il basso e inserisci note più gravi della melodia."]
    ],
    video: [
      ["Come dispongo due clip?", "Trascina le clip sulla timeline e regola il loro tempo di inizio nelle proprietà."],
      ["Come cambio la trasparenza?", "Seleziona una clip visiva e modifica l'opacità nelle proprietà."],
      ["Come aggiungo un titolo?", "Aggiungi un titolo testuale e trascinalo sulla traccia visiva. Puoi modificarne testo e durata."],
      ["Come importo una creazione salvata?", "Apri il selettore delle creazioni del modulo e scegli un elemento salvato compatibile."],
      ["Come controllo il montaggio?", "Sposta il cursore temporale e premi Riproduci per verificare l'anteprima."]
    ],
    chat: [
      ["Come parliamo del progetto?", "Chiedimi che cosa stai creando. Posso descrivere la creazione salvata più recente nel browser."],
      ["Come cambio carattere?", "Apri Impostazioni ROB e seleziona un carattere. Per Personalizzato scegli anche il tono."],
      ["Come salvo una risposta mancante?", "Il pannello admin permette a un amministratore autorizzato di pubblicare una risposta verificata."],
      ["Come apro un altro modulo?", "Chiedimi di aprire il modulo desiderato. Ti mostrerò un pulsante per confermare."],
      ["Posso ascoltare le risposte?", "Nelle impostazioni attiva Leggi le risposte ad alta voce e scegli una voce disponibile sul dispositivo."]
    ]
  };
  for (const [type, rows] of Object.entries(extra)) entries[type].push(...rows);
  const norm = s => String(s).toLowerCase().trim().replace(/[.!?]+$/g, "");
  const list = type => entries[type] || entries.chat;
  const find = (type, message) => list(type).find(([q]) => norm(q) === norm(message));
  return { list, find };
})();
