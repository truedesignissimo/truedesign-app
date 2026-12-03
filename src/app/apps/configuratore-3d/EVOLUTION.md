# Linea — piano di completamento, 3 dicembre 2026

## Aggiornamento richiesto dopo la prima pubblicazione

- Download limitati a due pulsanti diretti PDF e 3DM; GLB rimosso.
- Selettore cromatico dell'app con Annulla/OK; nessuna finestra colore nativa.
- Nessuna scritta sul salvataggio sul dispositivo.
- Drag catalogo → editor 2D verificato: inserimento in posizione 4 e aggiornamento
  automatico della scena 3D e della larghezza complessiva.
- Millepiedi: scaricati i sorgenti ufficiali; audit e catalogo preliminare in
  `millepiedi/`. La preparazione distingue il sistema MP dai modelli MPL fissi.

Le note seguenti descrivono il primo rilascio; le richieste sopra le aggiornano.

Le richieste dell'utente sono il riferimento; immagini, schede e siti sono materiale di consultazione.

## 1. Composizione e selezione
- [x] Editor frontale 2D finale con colori reali, drag mouse/touch, aggiunta, rimozione e undo.
- [x] Selezione evidente nel 2D e 3D; finestra rapida per duplicare, eliminare e cambiare finiture.
- [x] Piani e fianchi globali; ante globali di default, con eccezione esplicita sul modulo selezionato.
- [x] Inserimenti rispettano le finiture globali correnti; duplicazione conserva anche l'eventuale eccezione delle ante del modulo copiato.

## 2. Resa e disposizione
- [x] Focale fissa 70 mm, senza controllo o testo; orbitazione rallentata.
- [x] Colore neutro, illuminazione studio, laccatura opaca e venatura meno artificiale.
- [x] Blocchi con raggi coerenti ispirati all'esempio Forma, mantenendo Suisse.
- [x] Catalogo compatto sotto il 3D: disegni frontali statici, un solo verde, nomi centrati e nessuna profondità.
- [x] Footer solo True Design centrato.
- [x] Editor 2D su griglia tecnica con quote complessive e per modulo.

## 3. Colore
- [x] Conversione dello spettro cromatico al RAL Classic più vicino (dataset con licenza e distanza percettiva).
- [x] Palette tono su tono: due RAL vicini applicati all'intera composizione.
- [x] Campioni, 2D, PDF e CAD usano lo stesso valore colore; il 3D conserva le variazioni di luce.

## 4. Esportazione
- [x] PDF con assonometria tecnica su fondo bianco, quote larghezze dei moduli, altezze, profondità e ingombro totale.
- [x] Download 3DM della composizione, geometria e colori dei pezzi, fianchi condivisi rimossi e unità dichiarate.
- [x] Download GLB per interoperabilità; non simulare STEP/DWG cambiando l'estensione.
- [x] Verifica dei file esportati riaprendoli; PDF renderizzato e controllato.

## 5. Rilascio e prodotti successivi
- [ ] Rilascio: completare i controlli finali e verificare deploy e catalogo pubblico dopo il push.
  Test dominio/esportazioni e build locale eseguiti; QA desktop/mobile e file PDF/3DM/GLB verificati.
- [x] Definizione delle capacità per prodotto e lista futura: Abisko, Code, Dna, Ethrio, Flap Kitchen, Inside, Linea, Millepiedi, Patch, Sibylla, Sibillino, Stone, Wing, Wing Atelier, Wing Kitchen.

Solo Linea è attivato. Per i futuri prodotti serviranno CAD separati per componente,
regole di giunzione e orientamento, compatibilità, finiture, vincoli e listini.
Le capacità dovranno distinguere composizioni lineari, piante/angoli, schienali,
accessori, impianti e materiali per parti, senza applicare le regole di Linea a tutti.

## Verifica prevista
`npm test`, `npm run typecheck`, build Next con ambiente Supabase di test;
drag avanti/indietro, aggiunta tra moduli, rimozione/undo, finiture globali e ante locali,
conversione RAL e palette; desktop e mobile; rilettura 3DM/GLB e PDF.
Pubblicazione selettiva tramite `scripts/pubblica.sh`, attesa deploy e accesso pubblico.
