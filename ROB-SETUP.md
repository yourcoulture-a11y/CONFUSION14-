# Collegare ROB all'AI

Il server usa Node.js e la Responses API. Non richiede pacchetti aggiuntivi. La chiave viene chiesta quando avvii lo script e resta nella memoria del processo: non viene salvata nei file né nella pagina.

## Una volta sola

1. Installa Node.js se non è già presente.
2. Crea una chiave API nel pannello OpenAI Platform. La chiave API e l'uso API sono separati dall'abbonamento ChatGPT.
3. Copia `rob-server.mjs`, `avvia-rob.ps1` e la versione aggiornata di `dev-rob.js` nella cartella del progetto, accanto a `dev.html`.

## A ogni avvio

1. Apri PowerShell nella cartella del progetto ed esegui `.avvia-rob.ps1`.
2. Incolla la chiave quando viene richiesta. Alla domanda sul modello, premi Invio per usare `gpt-6-luna`, oppure scrivi un altro modello abilitato per la tua API.
3. Lascia aperta la finestra PowerShell. Copia l'indirizzo che stampa.
4. Apri Dev Tab, premi ROB e poi ⋯. Espandi **Collegamento**, incolla l'indirizzo e premi Invio.
5. Per spegnere il server, premi `Ctrl+C` nella finestra PowerShell.

Il server ascolta solo sul computer locale. A ogni avvio genera un token diverso, quindi va ricopiato in ROB dopo averlo riavviato. Se il collegamento è vuoto, ROB resta in modalità prova.

Il server può rispondere, scegliere una delle espressioni di ROB e proporre una sostituzione del contenuto del modulo. La Dev Tab mostra la proposta e aspetta che tu prema **Applica**. Per Modelling, suoni, animazioni ed editing, la qualità delle modifiche dipende da quanto bene il modello segue la struttura dati del modulo.
