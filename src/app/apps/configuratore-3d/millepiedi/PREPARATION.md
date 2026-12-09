# Millepiedi — preparazione del configuratore

## Stato

Sorgenti scaricate il 3 dicembre 2026; prima versione strutturale realizzata
il 9 dicembre. L'editor usa 21 elementi CAD: 11 sedute, 2 schienali, 2 tavolini
centrali, 3 laterali e 3 coffee table. Finitura neutra, pianta e 3D sincronizzati.
PDF e 3DM sono soltanto pulsanti disabilitati, come richiesto dall'utente.
L'elettrificazione è esclusa definitivamente dal prodotto.

## Sorgenti ufficiali

Pagina: https://www.truedesign.it/it/downloads/

- Modelli: https://www.truedesign.it/app/uploads/2023/09/TRUE_millepiedi_3D.zip
- Scheda: https://www.truedesign.it/app/uploads/2023/09/TRUE_Millepiedi_Millepiedi-table_WEBSITE_Tech-Sheet.pdf
- Montaggio: https://www.truedesign.it/app/uploads/2023/09/TRUE_Millepiedi_Assembly-Instructions.zip
- Catalogo: https://www.truedesign.it/app/uploads/2023/09/TRUE_Millepiedi_Catalogue.pdf
- 2D: https://www.truedesign.it/app/uploads/2023/09/TRUE_Millepiedi-benches_2D.zip

L'archivio 3D contiene panche e coffee table separati, ciascuno in 3DM, 3DS e DWG.
Il 3DM panche ha 475 oggetti: 405 Brep, 61 estrusioni, 4 mesh e 5 curve;
7 layer, senza gruppi o definizioni di blocco. Il 3DM coffee table ha 22 oggetti.
Le etichette dei codici sono esplose in geometria: si leggono nel disegno CAD,
ma non sono nomi o metadati associati ai componenti. Serve una mappa stabile
tra oggetti, varianti e parti prima di comporre automaticamente gli elementi.

## Dati già recuperabili

Il catalogo locale del Generatore Offerte contiene 34 codici della famiglia
MILLEPIEDI e 3 MILLEPIEDI TABLE, con gruppi di finitura, categorie tessuto,
accessori, immagini tecniche e prezzi con fonte `listino_2025_07`.
`catalog-draft.json` conserva i codici e i gruppi utili, senza assumere prezzi
aggiornati o correggere il catalogo dell'altra app. Alcune descrizioni importate
sono errate: MP 2L00 e MP BB00 vanno chiamati rispettivamente panca terminale
2 posti e bracciolo, come nella scheda tecnica.

Modelli identificabili visivamente nel CAD: panche 2000/3000, terminali 2L00/3L00,
centrali 2C00/3C00, S destra/sinistra, angolo A000, quadrata 5P0S e circolare
5P0R; schienali 220W/330W, varianti di bracciolo BB00, tavolini TR01/TR02 e
diversi tavolini laterali/frontali/interni/esterni.

## Attenzioni emerse dai file

- Il file panche dichiara millimetri ma le misure geometriche risultano
  compatibili con centimetri rispetto alla scheda. Non applicare alla cieca la
  conversione di Linea: verificare una panca da 120 cm e normalizzare la scala.
  Il file coffee table usa invece grandezze dell'ordine dei millimetri.
- Alcune facce non hanno mesh di rendering cached. Conservare i Brep originali
  e confrontare il 3DS incluso per ottenere una mesh web completa.
- MP 1L00 e gamma MPL della scheda non
  sono stati ancora associati con certezza a una geometria nel pacchetto pubblico.
  Non dichiararli disponibili o inventarne il dettaglio.
- La scheda distingue i modelli MPL precomposti dal sistema modulare MP;
  le varianti MPL ammettono l'accessorio Power Box ma non composizioni libere.
- Le istruzioni mostrano staffe, travi e gambe dipendenti dalla composizione;
  non si può usare la detrazione dei fianchi o il passo da 19 mm di Linea.

## Implementazione successiva

1. Separare le geometrie per codice e per ruolo: telaio/gambe, supporto legno,
   seduta, schienale, tavolino. Eseguito per i 21 elementi identificati.
2. Normalizzare assi e unità con confronto alla scheda; mantenere il CAD
   originale separato dalla mesh ottimizzata per il browser.
3. Definire connettori compatibili (posizione, direzione, attacco) e regole per
   terminali/centrali/angoli/S. Supporti e accessori dipendono dai collegamenti.
4. Editor 2D in pianta con pose x/z/rotazione, aggancio e controllo collisioni;
   3D sincronizzato sullo stesso stato. Distinta base derivata dalla composizione.
5. Selezione indipendente di metallo, legno, tessuto di seduta/schienale e piani;
   usare il catalogo tessuti già disponibile, senza ereditare i vincoli di Linea.
6. PDF quotato in pianta e prospetto, 3DM della composizione, prezzi e test di
   combinazioni valide/non valide. Solo dopo QA aggiungere la scheda prodotto.

## Informazioni da integrare

Per il prototipo modulare MP classico i file disponibili permettono di iniziare.
Per includere tutte le varianti non elettriche servono i CAD dei pezzi ancora non
identificati e la verifica delle combinazioni/attacchi accessori non documentate.
I prezzi 2025 possono restare di prova, coerentemente con l'esperimento;
un listino nuovo serve solo se si vuole già validare il totale commerciale.

## Limiti della prima versione

- La geometria web proviene dal 3DS ufficiale, completo anche dove il 3DM non
  conserva mesh di rendering. `prepare-cad.mjs` è riproducibile e registra le
  sorgenti, gli oggetti e le origini in `data/coverage.json`.
- Sagome con rientri e fori, collisioni in pianta con tolleranza 5 mm;
  l'altezza usa i vertici CAD nella posizione di montaggio. Il controllo non
  sostituisce la validazione meccanica delle combinazioni da parte di True.
- Centrali TR01/TR02: un posto da 60 cm sostituisce il rivestimento della seduta
  ospite. Il telaio originale resta visibile; non si genera una distinta di
  travi, staffe e gambe aggiuntive per la produzione.
- Laterali TL3R/TL4R/TLOR limitati alle sedute dritte. Altri attacchi per panche
  circolari/quadrate non vengono assimilati arbitrariamente al TL.
- Il modulo singolo MP 1L00 non è incluso in assenza di una geometria identificata.
- Nessuna selezione di colori o materiali, prezzo o esportazione in questa fase.
