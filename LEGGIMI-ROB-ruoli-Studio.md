# ROB · ruoli, file, musica e Studio

## Aggiornamento

Fai una copia del sito e sostituisci i file con quelli dello ZIP. Mantieni le cartelle assets, rob-setup e rob-studio. Usa lo stesso sito HTTPS per index.html e dev.html. Il browser condivide la sessione Firebase sullo stesso origin.

## Admin del sito

Il pannello ROB usa il ruolo del documento users con ID uguale all'UID Firebase. Non chiede un secondo codice. Gli admin esistenti devono essere associati una volta a Firebase Authentication.

1. In Firebase Authentication abilita Email/Password e Anonymous. Mantieni role uguale ad admin in minuscolo nei documenti users degli amministratori.
2. Sul computer del gestore, con Node.js e credenziali amministrative per il progetto confusion14, apri un terminale nella cartella rob-setup. Configura Application Default Credentials, per esempio con `gcloud auth application-default login` usando un account autorizzato al progetto. Il comando richiede Google Cloud CLI installata.
3. Esegui `npm install firebase-admin` e poi `node provision-admin.cjs`. Lo script crea gli account Firebase con gli ID dei documenti admin e deriva la password dal codice esistente. Per risincronizzare password dopo un cambio del codice usa `node provision-admin.cjs --reset`. Non pubblicare credenziali o la cartella node_modules.
4. Integra i blocchi di ROB-regole-firestore-da-integrare.txt nelle regole esistenti. Prima di pubblicare, proteggi role e accessCode nelle regole users e rimuovi eventuali permessi generali che consentono scritture indiscriminate. Per gli aggiornamenti non amministrativi puoi usare `!request.resource.data.diff(resource.data).affectedKeys().hasAny(['role','accessCode'])` insieme ai controlli già presenti sull'identità. Alla creazione consenti soltanto il ruolo user ai client ordinari. Le regole di esempio vanno adattate al resto del sito.
5. Esci dall'accesso automatico e accedi al sito con il codice del tuo admin. Apri Dev Tab e il pannello risposte ROB.

Il login originale del sito cerca accessCode in Firestore dal browser. Se le regole permettono di leggere i documenti users, i codici possono essere esposti. Questo sistema resta adatto soltanto a prove controllate finché non viene sostituito con un login sicuro per tutti gli utenti. Proteggi anche la lettura delle domande ROB. Non usare dati sensibili o pubblicare il sito in questa configurazione. Il codice non crea account sul progetto Firebase da solo.

## Disegni e musica

In Modelling, Design e Animation ROB cerca riferimenti su Wikimedia, mostra fonte e autore quando disponibili e prova a ricavarne i colori. La forma è costruita da modelli procedurali locali. Non è presente un modello di visione capace di interpretare liberamente ogni immagine. Se la rete fallisce ROB usa la palette locale.

In Soundtrack and Sounds chiedi per esempio “Componi musica horror a 72 BPM”. ROB prepara tema, accordi, basso, arpeggio e impulsi modificabili. Il motore genera un ciclo di una, due o quattro battute. Puoi ascoltare ed esportare WAV dal modulo.

## File e Luau

Nel pannello ROB premi Analizza file e scegli un file fino a 1 MB. Il browser legge soltanto il file selezionato. ROB controlla delimitatori, stringhe e commenti. Il controllo è lessicale e non sostituisce il type checker di Studio. Il modulo Script offre anche esempi Luau per checkpoint, monete, piattaforme e leaderstats. Attiva Permetti Modifica e usa un file vuoto.

## Plugin Roblox Studio locale

1. Apri un terminale nella cartella rob-studio ed esegui `node bridge.cjs`. Copia il token temporaneo mostrato. Il ponte ascolta solo su 127.0.0.1 e si ferma con Ctrl+C.
2. In Studio crea uno Script temporaneo e incolla il contenuto di ROB.plugin.lua. Selezionalo in Explorer e usa Save as Local Plugin dal menu Plugins, seguendo la procedura di Studio. Elimina lo Script temporaneo dal gioco.
3. Apri ROB dalla barra dei plugin. Inserisci il token. Consenti al plugin l'accesso HTTP a 127.0.0.1 se richiesto. Seleziona uno Script, LocalScript o ModuleScript in Explorer e premi Analizza script selezionato.
4. Puoi chiedere spiegazioni su tipi, eventi, tabelle, cicli e funzioni. Il ponte restituisce controlli locali e spiegazioni predefinite. Non modifica gli script e non esegue codice. Il token cambia a ogni avvio.

Riferimenti ufficiali https://create.roblox.com/docs/studio/plugins e https://create.roblox.com/docs/cloud-services/http-service
