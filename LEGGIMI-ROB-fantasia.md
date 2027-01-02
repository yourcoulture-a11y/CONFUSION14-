# Aggiornamento ROB

Per aggiornare solo ROB copia dev.html, dev-rob.js, dev-rob-language.js e dev-rob-creativity.js nella stessa cartella degli altri file dev. Il pacchetto completo include anche Void Chess e gli altri moduli.

## Prove

- In Chat with ROB scrivi “vorrei creare un mostro”. ROB propone di aprire Modelling. Conferma il passaggio, attiva Permetti Modifica e applica la proposta.
- In Modelling prova “crea un mostro blu con tre occhi e ali”.
- Prova anche “create a scary blue monster with three eyes and wings”.
- In Design prova “disegna un mostro della foresta”.
- In Animation 2D prova “crea un mostro che salta”.
- In Chat with ROB prova “dammi idee per un mostro” o “dammi idee per una storia”.
- Cambia il carattere nelle impostazioni di ROB e prova “ciao”, “come stai”, “grazie” e una richiesta creativa.

## Come estendere

Il lessico e i sinonimi si trovano in dev-rob-language.js. La tabella usa il termine italiano come prima voce e separa gli alias con |. Il sistema riconosce termini di dominio, alcune varianti e refusi di una lettera. Non contiene tutte le parole delle due lingue e non traduce liberamente ogni frase. Le risposte sono prevalentemente in italiano.

Le creature sono assemblate da primitive modificabili. In dev-rob-creativity.js trovi palette, temi, dettagli e regole di composizione. Le varianti dipendono anche dall'ordine delle richieste nella sessione. Le risposte restano locali e richiedono la conferma prima di modificare un progetto.

## Verifiche

Sono stati eseguiti test locali per le richieste italiane e inglesi, i sette caratteri, la generazione 3D e il passaggio tra moduli. Non è stato pubblicato né verificato il sito Firebase dal vivo.
