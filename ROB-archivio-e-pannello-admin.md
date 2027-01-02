# ROB: esempi, risposte e pannello admin

## Come funziona

ROB confronta le richieste con gli esempi locali e con le risposte approvate. Il classificatore seleziona un intento vicino e gli strumenti del modulo producono la risposta o la proposta. Le domande e risposte approvate sono disponibili anche agli altri dispositivi dopo la sincronizzazione con Firestore.

Se una domanda non viene riconosciuta, ROB cambia tono in base al carattere scelto e la mette in coda per l'admin. Se non riesce a inviarla, la conserva nel browser e riprova quando la connessione ritorna. Le frasi senza forma di domanda ricevono una richiesta di chiarimento e non vengono inviate.

In **Chat with ROB → Pannello risposte admin** puoi accedere, leggere le domande, modificare la versione pubblica della domanda e approvare la risposta. Rimuovi eventuali dati personali prima di pubblicare. Una risposta approvata diventa un esempio riutilizzabile per domande simili. Ignora le domande che non vuoi pubblicare.

## Preparare Firebase

Questi passaggi richiedono l'accesso al progetto Firebase già usato dal sito.

1. In Firebase Authentication abilita **Anonymous** ed **Email/Password**.
2. Crea un utente email/password per l'admin nella scheda Users di Authentication. Copia il suo UID.
3. In Firestore crea un documento nella raccolta robAdmins con ID uguale a quell'UID. È sufficiente un campo enabled con valore true. Il documento è il permesso di amministrazione.
4. Integra i blocchi di ROB-regole-firestore-da-integrare.txt nelle regole esistenti, dentro match /databases/{database}/documents. Pubblica le regole dopo aver controllato che nessuna regola generale conceda accesso alle raccolte ROB.
5. Pubblica i file sul sito HTTPS e apri il pannello admin con l'account creato al punto 2. Ogni altro dispositivo usa un accesso anonimo per inviare domande.

L'accesso a ROB è separato dal codice di accesso del sito. Le regole Firestore controllano l'UID Firebase dell'admin. Senza questi passaggi, la coda resta locale e il pannello condiviso non funziona.

## Ricerca web facoltativa

Nelle impostazioni di ROB puoi attivare la ricerca automatica su Wikipedia. Per domande generali compatibili, il browser cerca una voce italiana e mostra un estratto con il collegamento alla fonte. La ricerca invia la domanda a Wikimedia. L'estratto resta provvisorio e non entra nell'archivio approvato da solo.

La ricerca funziona mentre la pagina è aperta. Una ricerca programmata con la pagina chiusa richiederebbe un servizio in esecuzione sul server e una configurazione separata. Quote Firebase, disponibilità e condizioni dei servizi esterni possono cambiare.

## File da copiare

Nella stessa cartella di dev.html copia dev.html, dev.css, dev-app.js, dev-rob.js, dev-rob-classifier.js, dev-rob-training.js, dev-rob-examples.js e dev-rob-knowledge.js. Conserva gli altri file dei moduli.
