# Millepiedi — prima versione strutturale

## Progetto approvato

Sedute, tavolini e schienali, in finitura neutra. Composizione in pianta con
trascinamento, rotazione, selezione, duplicazione e rimozione; medesimo stato
per il 3D. Nessun componente elettrico, ora o in futuro. PDF e 3DM sono solo
pulsanti disabilitati: le esportazioni non fanno parte di questa fase.

## Piano di esecuzione

- [x] Estrarre i pezzi dai CAD ufficiali, conservando la mappa degli oggetti;
  normalizzare i centimetri reali in metri, gli assi e il piano di appoggio.
  Generare mesh e sagome 2D dai medesimi vertici; controllare scala e completezza.
- [x] Catalogo e dominio separati da Linea: pose x/z/rotazione, connettori,
  aggancio tra sedute compatibili, schienali collegati alla seduta ospite,
  tavolini autonomi o accessori. Test delle trasformazioni, collisioni,
  compatibilità, duplicazione e cancellazione degli accessori dipendenti.
- [x] Viewer Three.js con camera 70 mm e controlli lenti, selezione evidente,
  materiali neutri per ruolo. Catalogo compatto sotto al viewer; editor SVG
  in pianta quotato, drag dal catalogo e movimento dei pezzi esistenti.
- [x] Registrare Millepiedi nell'elenco prodotti solo con editor funzionante;
  verificare desktop, mobile, tastiera, build e test. Pubblicare con lo script
  selettivo del repository e verificare accesso pubblico e deploy.

File: `prepare-cad.py`, `data/*.json`, `catalog.ts`, `domain.ts`,
`domain.test.ts`, `viewer.tsx`, `plan-editor.tsx`, `configurator.tsx`,
`millepiedi.module.css`, `page.tsx`, `meshes/route.ts`, e hub prodotti esistente.

Le combinazioni strutturali non documentate non vengono presentate come
validate per la produzione. I codici senza geometria certa restano esclusi
dal catalogo utilizzabile e vengono elencati nel resoconto di copertura CAD.

## Verifiche del 9 dicembre 2026

Build di produzione riuscita; controlli del repository e typecheck passati.
Desktop e mobile: drag dal catalogo alla pianta, spostamento, annullamento,
modifica rapida, chiusura Escape, ripristino locale e inserto centrale verificati.
Prima release online: pagina, hub e mesh rispondono 200 senza login; catalogo
pubblico, attivo e assegnabile. Aggiunto un test per escludere gli helper di
selezione dal calcolo dell'inquadratura 3D.
