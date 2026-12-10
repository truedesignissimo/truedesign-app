import type {Piece} from './domain';

// Configurazioni e accessori ricostruiti dalle quattro planimetrie della scheda Code.
export const examples:{number:number;pieces:Piece[]}[]=[
  {
    "number": 1,
    "pieces": [
      {
        "id": "tri",
        "code": "75TR",
        "x": 0,
        "z": 0,
        "rotation": 270
      },
      {
        "id": "sq-r",
        "code": "75SQ",
        "x": 0.7238,
        "z": 0,
        "rotation": 0
      },
      {
        "id": "re-r",
        "code": "75RE",
        "x": 1.6383,
        "z": 0,
        "rotation": 0,
        "back": "75BR"
      },
      {
        "id": "re-top",
        "code": "75RE",
        "x": -0.40031,
        "z": -0.69336,
        "rotation": 240,
        "table": "TL4R"
      },
      {
        "id": "sq-low",
        "code": "75SQ",
        "x": -0.31849,
        "z": 0.55163,
        "rotation": 120
      },
      {
        "id": "re-low",
        "code": "75RE",
        "x": -0.77574,
        "z": 1.34361,
        "rotation": 120,
        "table": "TL4R"
      }
    ]
  },
  {
    "number": 2,
    "pieces": [
      {
        "id": "tri",
        "code": "75TR",
        "x": 0,
        "z": 0,
        "rotation": 90
      },
      {
        "id": "sq-l",
        "code": "75SQ",
        "x": -0.7238,
        "z": 0.0,
        "rotation": 0,
        "back": "75BR"
      },
      {
        "id": "re-l",
        "code": "75RE",
        "x": -1.6383,
        "z": 0.0,
        "rotation": 180
      },
      {
        "id": "re-diag",
        "code": "75RE",
        "x": 0.40031,
        "z": 0.69336,
        "rotation": 60
      },
      {
        "id": "round",
        "code": "80RO",
        "x": -0.9,
        "z": 0.95,
        "rotation": 0
      }
    ]
  },
  {
    "number": 3,
    "pieces": [
      {
        "id": "tri",
        "code": "75TR",
        "x": 0,
        "z": 0,
        "rotation": 270
      },
      {
        "id": "sq-r",
        "code": "75SQ",
        "x": 0.7238,
        "z": 0,
        "rotation": 0
      },
      {
        "id": "re-r",
        "code": "75RE",
        "x": 1.6383,
        "z": 0,
        "rotation": 0,
        "table": "TL4R"
      },
      {
        "id": "sq-low",
        "code": "75SQ",
        "x": -0.31849,
        "z": 0.55163,
        "rotation": 120,
        "back": "75BR",
        "backSide": -1
      },
      {
        "id": "re-low",
        "code": "75RE",
        "x": -0.77574,
        "z": 1.34361,
        "rotation": 120
      }
    ]
  },
  {
    "number": 4,
    "pieces": [
      {
        "id": "tri",
        "code": "75TR",
        "x": 0,
        "z": 0,
        "rotation": 270
      },
      {
        "id": "re-r",
        "code": "75RE",
        "x": 0.8873,
        "z": 0,
        "rotation": 0
      },
      {
        "id": "sq-top",
        "code": "75SQ",
        "x": -0.31853,
        "z": -0.55171,
        "rotation": 240,
        "back": "75BR"
      },
      {
        "id": "sq-low",
        "code": "75SQ",
        "x": -0.31849,
        "z": 0.55163,
        "rotation": 120
      },
      {
        "id": "round",
        "code": "80RO",
        "x": 1,
        "z": -1.25,
        "rotation": 0,
        "table": "TL4R"
      }
    ]
  }
];
export function examplePieces(number:number):Piece[]{const e=examples.find(v=>v.number===number);if(!e)throw new Error('Esempio non disponibile');return e.pieces.map(p=>({...p}));}
export function randomExample(previous:number|null,random:()=>number=Math.random){const choices=examples.filter(e=>e.number!==previous);const chosen=choices[Math.min(choices.length-1,Math.floor(random()*choices.length))];return {number:chosen.number,pieces:chosen.pieces.map(p=>({...p}))};}
