# ROB · 3.000 nuove prove

Le 3.000 richieste non hanno coincidenze testuali con le 1.000 precedenti nello stesso modulo. Prima delle correzioni passavano 1079/3.000 controlli. Dopo le correzioni passano 3000/3.000.

| Area | Prima | Dopo |
|---|---:|---:|
| Modelling forme | 735/840 | 840/840 |
| Modelling trasformazioni | 111/882 | 882/882 |
| Modelling rimozione | 24/42 | 42/42 |
| Design forme | 168/288 | 288/288 |
| Sound composizione | 0/288 | 288/288 |
| Animation 3D rotazioni | 1/84 | 84/84 |
| Script Luau | 40/40 | 40/40 |
| Video titoli | 0/120 | 120/120 |
| Calcolo | 0/256 | 256/256 |
| Conversioni | 0/160 | 160/160 |

## Prova aggiuntiva con ambiguità

Su 96 richieste scritte a mano riguardanti ambiguità, condizioni, negazioni, valori invalidi e altre situazioni, i controlli superavano 49/96 prima e 96/96 dopo. I controlli verificano soprattutto che ROB non proponga modifiche indesiderate e che gestisca alcuni errori numerici.

## Che cosa cambia

- Modelling identifica gli oggetti per tipo quando sono univoci e chiede chiarimenti in caso di ambiguità. Le trasformazioni su un asse usano il valore indicato.
- Animation 3D prepara rotazioni con angolo e asse espliciti.
- Design riconosce dimensioni in pixel e arancione. Le dimensioni richieste vengono limitate alla tela.
- Sound applica strumento della melodia, BPM e lunghezza di una, due o quattro battute alle basi generate.
- Video Editing accetta titoli con durata e posizione esplicite.
- ROB calcola operazioni aritmetiche semplici e converte alcune unità compatibili, segnalando la divisione per zero.

## Come interpretare i risultati

Le 3.000 richieste comprendono molte combinazioni di forme, colori, valori e formulazioni. Non sono 3.000 problemi indipendenti di ragionamento. I controlli automatici verificano proprietà specifiche dei dati proposti, dei calcoli e, in alcuni casi, del disegno simulato. Le 96 richieste aggiuntive coprono casi difficili soprattutto di sicurezza delle modifiche. I casi sono stati usati anche per correggere il sistema, quindi il risultato non misura la precisione su domande mai viste.

Il test usa JavaScript in Node con browser e canvas simulati. Non verifica la resa visiva, l'audio effettivo, Firebase, l'interfaccia pubblicata o l'esecuzione di Luau in Roblox Studio. ROB resta un assistente locale basato su regole ed esempi. Non è stato addestrato un modello linguistico generale.

## Ripetere le prove

Nel pacchetto delle prove sono presenti gli script e i rapporti JSON. Con Node.js, dalla cartella estratta, esegui i comandi seguenti.

```text
node rob-test-3000.cjs
node rob-challenge.cjs
```

I rapporti generati contengono le singole richieste e i risultati.
