export type Kind='seat'|'back'|'arm'|'front-table'|'insert'|'side-table'|'table';
export type Product={code:string;name:string;kind:Kind;width:number;depth:number;height:number;shape?:'s-right'|'s-left'|'corner'|'circle';ports?:'right'|'both'|'corner';hostWidth?:number};
export const CATALOG:Product[]=[
 {code:'2000',name:'Panca 2 posti',kind:'seat',width:1.2,depth:.6,height:.43,ports:'both'},
 {code:'3000',name:'Panca 3 posti',kind:'seat',width:1.8,depth:.6,height:.43,ports:'both'},
 {code:'2L00',name:'Terminale 2 posti',kind:'seat',width:1.2,depth:.6,height:.43,ports:'right'},
 {code:'3L00',name:'Terminale 3 posti',kind:'seat',width:1.8,depth:.6,height:.43,ports:'right'},
 {code:'2C00',name:'Centrale 2 posti',kind:'seat',width:1.2,depth:.6,height:.43,ports:'both'},
 {code:'3C00',name:'Centrale 3 posti',kind:'seat',width:1.8,depth:.6,height:.43,ports:'both'},
 {code:'SR00',name:'Elemento a S destro',kind:'seat',width:.93,depth:1.02,height:.43,shape:'s-right',ports:'both'},
 {code:'SL00',name:'Elemento a S sinistro',kind:'seat',width:.93,depth:1.02,height:.43,shape:'s-left',ports:'both'},
 {code:'A000',name:'Elemento angolare',kind:'seat',width:.7,depth:.7,height:.43,shape:'corner',ports:'corner'},
 {code:'5P0S',name:'Panca quadrata',kind:'seat',width:1.2,depth:1.2,height:.4},
 {code:'5P0R',name:'Panca circolare',kind:'seat',width:1.56,depth:1.56,height:.4,shape:'circle'},
 {code:'220W',name:'Schienale 2 posti',kind:'back',width:1.2,depth:.15,height:.8,hostWidth:1.2},
 {code:'330W',name:'Schienale 3 posti',kind:'back',width:1.8,depth:.15,height:.8,hostWidth:1.8},
 {code:'BB00',name:'Bracciolo',kind:'arm',width:.16,depth:.6,height:.55},
 {code:'TF0R',name:'Tavolino frontale',kind:'front-table',width:.3,depth:.4,height:.65},
 {code:'TR01',name:'Tavolino centrale singolo',kind:'insert',width:.6,depth:.6,height:.375},
 {code:'TR02',name:'Tavolino centrale doppio',kind:'insert',width:.6,depth:.6,height:.42},
 {code:'TL3R',name:'Tavolino laterale Ø 30',kind:'side-table',width:.3,depth:.3,height:.65},
 {code:'TL4R',name:'Tavolino laterale Ø 40',kind:'side-table',width:.4,depth:.4,height:.65},
 {code:'TLOR',name:'Tavolino laterale 40 × 30',kind:'side-table',width:.4,depth:.3,height:.65},
 {code:'TR00',name:'Coffee table Ø 50',kind:'table',width:.5,depth:.5,height:.29,shape:'circle'},
 {code:'TR0H',name:'Coffee table Ø 40',kind:'table',width:.4,depth:.4,height:.45,shape:'circle'},
 {code:'TR0L',name:'Coffee table Ø 60',kind:'table',width:.6,depth:.6,height:.37,shape:'circle'},
];
export const PRODUCT=Object.fromEntries(CATALOG.map(p=>[p.code,p]));
export const LABEL:Record<Kind,string>={seat:'Sedute',back:'Schienali',arm:'Braccioli','front-table':'Tavolini frontali',insert:'Tavolini centrali','side-table':'Tavolini laterali',table:'Coffee table'};
export const isAttachment=(p:Product)=>['back','arm','front-table','insert','side-table'].includes(p.kind);
