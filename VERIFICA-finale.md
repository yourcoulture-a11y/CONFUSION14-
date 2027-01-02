# Verifica finale

## Prove locali

Il sito è stato aperto in Edge automatizzato con viewport desktop e mobile da 390 px. Firebase era simulato. Una domanda sui quasicristalli è stata cercata su Wikipedia reale anche dal browser. Sono stati verificati il volto di ROB, la visualizzazione di una risposta con fonte, l'apertura dei moduli, le proposte e la loro applicazione in Design, Modelling, Animation 2D, Animation 3D, Script e Video Editing.

Nel modulo audio sono stati provati composizione, avvio e arresto, esportazione WAV e presenza di campioni non nulli nel file. La qualità artistica e la resa su altoparlanti richiedono ascolto umano.

Le cinque schede principali sono state provate in modalità notte, insieme alla modalità giorno e al blocco del pannello Admin per un utente ordinario. La simulazione non verifica Firebase Authentication reale.

Sono stati corretti un ciclo di aggiornamento di Missioni che poteva bloccare la pagina, il riconoscimento delle forme geometriche semplici, un aggiornamento tardivo degli editor già chiusi e la durata del render audio. Sono stati recuperati gli asset disponibili nella cartella originale. Per cinque tessere senza immagine sono state disegnate illustrazioni geometriche sostitutive. Sono stati aggiunti manifest e service worker per l'installazione sul dispositivo e le notifiche locali.

Il ponte locale per Studio è stato provato con token valido e non valido e con uno script contenente un delimitatore aperto. Il test non esegue Luau.

## Servizi esterni

La console del progetto Firebase confusion14 era accessibile in lettura. Le regole Firestore visualizzate consentono lettura e scrittura a chiunque. Non sono state modificate. Il sito attuale dipende da accessi non autenticati e pubblicare subito regole restrittive interromperebbe varie funzioni. Serve una migrazione e una prova delle regole con tutti i ruoli prima di pubblicarle. Non usare dati sensibili o rendere pubblico il progetto in questo stato.

L'associazione degli account admin richiede Firebase Authentication e credenziali amministrative locali come indicato in LEGGIMI-ROB-ruoli-Studio.md. Non sono stati creati account o cambiati permessi nel progetto reale.

La ricerca su Wikipedia in italiano ha risposto con la voce Quasicristallo. È stata corretta la corrispondenza tra singolare e plurale. Il test copre questa domanda e non garantisce risposte corrette per ogni argomento.

Roblox Studio ha aperto il programma di installazione all'avvio. Il plugin non è stato installato o verificato dentro Studio. La procedura è in LEGGIMI-ROB-ruoli-Studio.md.

Per notifiche push a sito chiuso serve anche configurare VAPID e un mittente server. La configurazione VAPID attuale è vuota.
