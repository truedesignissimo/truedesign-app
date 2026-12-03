import {jsPDF} from 'jspdf';
import {layout,totals,cm,colorLabel,euro,type Configuration} from './domain';
import fronts from './data/fronts.json';
const plain=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/·/g,' / ').replace(/€/g,'EUR');
export async function exportPDF(config:Configuration,image:string){
 const pdf=new jsPDF({unit:'mm',format:'a4'});const t=totals(config);const rows=layout(config);
 const logoResponse=await fetch('/Assets/Logo%20True.png');if(!logoResponse.ok)throw Error('Logo unavailable');const logo=new Uint8Array(await logoResponse.arrayBuffer());
 const heading=(subtitle:string)=>{const props=pdf.getImageProperties(logo);pdf.addImage(logo,'PNG',16,13,22,22*props.height/props.width);pdf.setTextColor('#252722');pdf.setFont('helvetica','bold');pdf.setFontSize(12);pdf.text('LINEA / CONFIGURATORE 3D',16,35);pdf.setFont('helvetica','normal');pdf.setFontSize(9);pdf.text(subtitle,16,42);};
 heading(`967 Arch / ${new Date().toLocaleDateString('it-IT')}`);
 if(image){const props=pdf.getImageProperties(image);const height=Math.min(105,178*props.height/props.width);const width=height*props.width/props.height;pdf.addImage(image,'PNG',16+(178-width)/2,48,width,height);}
 pdf.setFontSize(10);pdf.text('PROSPETTO FRONTALE',16,164);
 const scale=Math.min(178/Math.max(.5,t.width),55);const base=255;const origin=16+(178-t.width*scale)/2;
 for(const [index,row] of rows.entries()){const shapes=fronts[row.module.code as keyof typeof fronts];for(const s of [...shapes].sort((a,b)=>Number(a[0]==='door')-Number(b[0]==='door'))){const [role,x,y,w,h]=s;if(role==='left'&&index>0&&rows[index-1].product.height>=row.product.height)continue;if(role==='right'&&index<rows.length-1&&rows[index+1].product.height>row.product.height)continue;pdf.setDrawColor('#555951');pdf.setFillColor(role==='door'?'#d8d6cf':'#f1f0eb');pdf.setLineWidth(.12);pdf.rect(origin+(row.x+Number(x))*scale,base-(Number(y)+Number(h))*scale,Number(w)*scale,Number(h)*scale,'FD');}}
 pdf.setDrawColor('#777777');pdf.line(origin,base+6,origin+t.width*scale,base+6);pdf.setFontSize(9);pdf.text(`${cm(t.width)} x 48 x ${cm(t.height)} cm`,105,base+13,{align:'center'});
 pdf.setFontSize(8);pdf.text('Anteprime cromatiche indicative. Prezzi di listino, IVA esclusa.',16,281);
 pdf.addPage();heading('Moduli e finiture');let y=56;
 for(const [i,row] of rows.entries()){
  if(y>245){pdf.addPage();heading('Moduli e finiture / continua');y=56;}
  pdf.setFont('helvetica','bold');pdf.setFontSize(11);pdf.text(`${i+1}. LN ${row.module.code}`,16,y);pdf.text(plain(euro(row.module.door==='oak'?row.product.oak??row.product.price:row.product.price)),194,y,{align:'right'});pdf.setFont('helvetica','normal');pdf.setFontSize(9);
  pdf.text(plain(`${row.product.name} / ${cm(row.product.width)} x 48 x ${cm(row.product.height)} cm`),16,y+6);
  pdf.text(plain(`Ripiani e struttura: ${colorLabel(row.module.frame)}`),16,y+12);
  if(row.product.doors)pdf.text(plain(`Ante: ${colorLabel(row.module.door)}`),16,y+18);
  y+=29;
 }
 if(y>205){pdf.addPage();heading('Fianchi e riepilogo');y=56;}
 pdf.setFontSize(10);pdf.setFont('helvetica','bold');pdf.text('FIANCHI / DA SINISTRA A DESTRA',16,y);y+=7;pdf.setFont('helvetica','normal');pdf.setFontSize(9);
 for(const [i,finish] of config.sides.entries()){if(y>262){pdf.addPage();y=22;}pdf.text(plain(`${i+1}${i>0&&i<config.modules.length?' (condiviso)':''}: ${colorLabel(finish)}`),16,y);y+=6;}
 if(y>230){pdf.addPage();y=22;}y+=10;pdf.text(plain(`Somma moduli: ${euro(t.subtotal)}`),16,y);pdf.text(plain(`Fianchi condivisi: -${euro(t.deduction)}`),16,y+7);pdf.setFont('helvetica','bold');pdf.setFontSize(16);pdf.text(plain(`Totale di listino: ${euro(t.price)}`),16,y+20);pdf.setFontSize(9);pdf.setFont('helvetica','normal');pdf.text('Prezzi di listino in EUR. IVA esclusa.',16,y+29);
 pdf.save('True-Linea-configurazione.pdf');
}
