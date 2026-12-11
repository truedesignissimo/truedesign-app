# Abisko — configuratore

Sorgenti: scheda `TRUE_Abisko_Tech-Sheet-2.pdf` e archivio `TRUE_Abisko-seating_3D.zip` pubblicati da True Design. L'archivio contiene 3DM, 3DS e DWG.

La tavola 3DS contiene le geometrie usate per i moduli rettilinei e curvi, panca, pouf e tavolini. Gli otto terminali curvi riutilizzano la geometria del modulo centrale e il bracciolo originale, riposizionato sui punti di appoggio. Le posizioni delle dodici composizioni sono ricostruite sui supporti CAD e confrontate con la scheda; le loro quote complessive sono usate per scegliere fra le soluzioni di montaggio, non sono misurazioni certificate. Il divano indipendente AB 3000 è ricavato allungando il modello AB 2000, mantenendo le dimensioni originali di braccioli e gambe.

Rigenerazione con il 3DS originale:

1. `node prepare-cad.mjs '/percorso/TRUE_Abisko seating_3D.3ds'`
2. `node prepare-footprints.mjs`
3. `node prepare-supports.mjs`
4. `node prepare-terminal-arms.mjs`
5. `node prepare-thumbnails.mjs`

`domain.ts` gestisce le sagome, il posizionamento e la rotazione; `support-layout.ts` individua le gambe condivise; `example-catalog.ts` registra gli elementi dei dodici esempi e `example-builder.ts` ne ricostruisce le posizioni. Le immagini dei tessuti sono campioni indicativi, non codici tessuto certificati.
