import {jsPDF} from 'jspdf';
import {layout,totals,cm,colorLabel,colorHex,euro,type Configuration} from './domain';
import {elevationParts} from './elevation';
import {technicalFaces,project,type Point3} from './technical-drawing';
import type {MeshLibrary} from './render-assets';
const plain=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/·/g,' / ').replace(/€/g,'EUR');
export function buildPDF(config:Configuration,library:MeshLibrary,logo:Uint8Array,image=''){
 const pdf=new jsPDF({unit:'mm',format:'a4'}),t=totals(config),rows=layout(config);
 const heading=(subtitle:string)=>{const props=pdf.getImageProperties(logo);pdf.addImage(logo,'PNG',16,13,22,22*props.height/props.width);pdf.setTextColor('#252722');pdf.setFont('helvetica','bold');pdf.setFontSize(12);pdf.text('LINEA / CONFIGURATORE 3D',16,35);pdf.setFont('helvetica','normal');pdf.setFontSize(9);pdf.text(subtitle,16,42);};
 const dim=(a:number[],b:number[],offset:number,label:string)=>{const dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy);if(l<.01)return;const nx=-dy/l,ny=dx/l,aa=[a[0]+nx*offset,a[1]+ny*offset],bb=[b[0]+nx*offset,b[1]+ny*offset];pdf.setDrawColor('#7c8477');pdf.setLineWidth(.12);pdf.line(a[0],a[1],aa[0]+nx*2,aa[1]+ny*2);pdf.line(b[0],b[1],bb[0]+nx*2,bb[1]+ny*2);pdf.line(...aa as [number,number],...bb as [number,number]);for(const p of [aa,bb])pdf.line(p[0]-1,p[1]+1,p[0]+1,p[1]-1);pdf.setFontSize(7);pdf.setTextColor('#384132');const x=(aa[0]+bb[0])/2,y=(aa[1]+bb[1])/2;pdf.setFillColor('#ffffff');pdf.rect(x-pdf.getTextWidth(label)/2-1,y-2.6,pdf.getTextWidth(label)+2,4,'F');pdf.text(label,x,y,{align:'center'});};
 heading(`967 Arch / ${new Date().toLocaleDateString('it-IT')} / Quote in cm`);
 pdf.setFontSize(10);pdf.text('ASSONOMETRIA TECNICA',16,56);
 const faces=technicalFaces(config,library),points=faces.flatMap(f=>f.points);
 const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0])),minY=Math.min(...points.map(p=>p[1])),maxY=Math.max(...points.map(p=>p[1]));
 const scale=Math.min(148/Math.max(.5,maxX-minX),125/Math.max(.5,maxY-minY)),ox=105-(maxX+minX)*scale/2,oy=138-(maxY+minY)*scale/2;
 const p3=(p:Point3)=>{const [x,y]=project(p);return [ox+x*scale,oy+y*scale];};
 pdf.setDrawColor('#50584e');pdf.setFillColor('#ffffff');pdf.setLineWidth(.16);
 for(const f of faces){const p=f.points.map(([x,y])=>[ox+x*scale,oy+y*scale]);pdf.lines(p.slice(1).map((v,i)=>[v[0]-p[i][0],v[1]-p[i][1]]),p[0][0],p[0][1],[1,1],'FD',true);}
 for(const row of rows)if(row.product.width*scale>11)dim(p3([row.x,0,.24]),p3([row.x+row.product.width,0,.24]),7,cm(row.product.width));
 dim(p3([0,0,.24]),p3([t.width,0,.24]),17,`${cm(t.width)} totale`);
 dim(p3([0,0,.24]),p3([0,0,-.24]),-12,'48');
 dim(p3([0,0,-.24]),p3([0,t.height,-.24]),-12,cm(t.height));
 pdf.setTextColor('#252722');pdf.setFontSize(10);pdf.text(`Ingombro: ${cm(t.width)} x 48 x ${cm(t.height)} cm`,16,238);
 pdf.setFontSize(8);pdf.text('Quote nominali dei moduli; fianchi condivisi spessore 1,9 cm.',16,247);pdf.text('Disegno schematico dei pannelli CAD. Verificare le misure prima della produzione.',16,253);
 pdf.text('Prezzi di listino, IVA esclusa. Colori indicativi a schermo.',16,281);

 // Orthographic construction sheet makes every module height legible.
 for(let start=0;start<config.modules.length;start+=6){
  const section:Configuration={...config,modules:config.modules.slice(start,start+6),sides:config.sides.slice(start,Math.min(start+6,config.modules.length)+1)};
  const localRows=layout(section),localTotal=totals(section),label=config.modules.length>6?` / Moduli ${start+1}-${start+localRows.length}`:'';
  pdf.addPage();heading(`PROSPETTO E PIANTA${label} / Quote in cm`);
  const s=Math.min(155/Math.max(.5,localTotal.width),80/Math.max(.6,localTotal.height),90),x0=105-localTotal.width*s/2,base=149;
  for(const [index,row] of localRows.entries())for(const shape of elevationParts(section,index)){pdf.setDrawColor('#4e5949');pdf.setFillColor(shape.finish==='oak'?'#b58f65':colorHex(shape.finish));pdf.setLineWidth(.15);pdf.rect(x0+(row.x+shape.x)*s,base-(shape.y+shape.height)*s,shape.width*s,shape.height*s,'FD');}
  for(const row of localRows){dim([x0+row.x*s,base],[x0+(row.x+row.product.width)*s,base],8,cm(row.product.width));pdf.setTextColor('#384132');pdf.setFontSize(7);pdf.text(`H ${cm(row.product.height)}`,x0+(row.x+row.product.width/2)*s,base-row.product.height*s-4,{align:'center'});pdf.text(`LN ${row.module.code}`,x0+(row.x+row.product.width/2)*s,base+22,{align:'center'});}
  dim([x0,base],[x0+localTotal.width*s,base],32,`${cm(localTotal.width)} ${config.modules.length>6?'sezione':'totale'}`);dim([x0,base],[x0,base-localTotal.height*s],-8,cm(localTotal.height));
  pdf.setFontSize(10);pdf.setTextColor('#252722');pdf.text('PIANTA',16,207);
  const py=222;pdf.setDrawColor('#4e5949');pdf.setLineWidth(.15);for(const row of localRows)pdf.rect(x0+row.x*s,py,row.product.width*s,.48*s);dim([x0+localTotal.width*s,py],[x0+localTotal.width*s,py+.48*s],-8,'48');
  pdf.setFontSize(8);pdf.text('Larghezze complessive al netto dei fianchi condivisi.',16,281);
 }

 pdf.addPage();heading('MODULI E FINITURE');let y=56;
 if(image){const props=pdf.getImageProperties(image),h=Math.min(70,178*props.height/props.width),w=h*props.width/props.height;pdf.addImage(image,'PNG',105-w/2,y,w,h);y+=h+12;}
 for(const [i,row] of rows.entries()){
  if(y>245){pdf.addPage();heading('Moduli e finiture / continua');y=56;}
  pdf.setTextColor('#252722');pdf.setFont('helvetica','bold');pdf.setFontSize(11);pdf.text(`${i+1}. LN ${row.module.code}`,16,y);pdf.text(plain(euro(row.module.door==='oak'?row.product.oak??row.product.price:row.product.price)),194,y,{align:'right'});pdf.setFont('helvetica','normal');pdf.setFontSize(9);
  pdf.text(plain(`${row.product.name} / ${cm(row.product.width)} x 48 x ${cm(row.product.height)} cm`),16,y+6);pdf.text(plain(`Ripiani e struttura: ${colorLabel(row.module.frame)}`),16,y+12);if(row.product.doors)pdf.text(plain(`Ante: ${colorLabel(row.module.door)}`),16,y+18);y+=29;
 }
 if(y>205){pdf.addPage();heading('Fianchi e riepilogo');y=56;}
 pdf.setFontSize(10);pdf.setFont('helvetica','bold');pdf.text('FIANCHI / DA SINISTRA A DESTRA',16,y);y+=7;pdf.setFont('helvetica','normal');pdf.setFontSize(9);
 for(const [i,finish] of config.sides.entries()){if(y>262){pdf.addPage();heading('Fianchi / continua');y=56;}pdf.text(plain(`${i+1}${i>0&&i<config.modules.length?' (condiviso)':''}: ${colorLabel(finish)}`),16,y);y+=6;}
 if(y>230){pdf.addPage();heading('Riepilogo');y=56;}y+=10;pdf.text(plain(`Somma moduli: ${euro(t.subtotal)}`),16,y);pdf.text(plain(`Fianchi condivisi: -${euro(t.deduction)}`),16,y+7);pdf.setFont('helvetica','bold');pdf.setFontSize(16);pdf.text(plain(`Totale di listino: ${euro(t.price)}`),16,y+20);pdf.setFontSize(9);pdf.setFont('helvetica','normal');pdf.text('Prezzi di listino in EUR. IVA esclusa.',16,y+29);
 for(let i=1;i<=pdf.getNumberOfPages();i++){pdf.setPage(i);pdf.setFontSize(8);pdf.setTextColor('#777777');pdf.text(`${i} / ${pdf.getNumberOfPages()}`,194,288,{align:'right'});}
 return pdf;
}
export async function exportPDF(config:Configuration,image:string){
 const [logoResponse,meshResponse]=await Promise.all([fetch('/Assets/Logo%20True.png'),fetch('/apps/configuratore-3d/meshes?v=2')]);if(!logoResponse.ok||!meshResponse.ok)throw Error('Assets unavailable');
 const pdf=buildPDF(config,await meshResponse.json(),new Uint8Array(await logoResponse.arrayBuffer()),image);pdf.save('True-Linea-configurazione.pdf');
}
