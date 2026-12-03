import type {Configuration} from './domain';
export async function exportModel(config:Configuration){
 const response=await fetch('/apps/configuratore-3d/export-3dm',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(config)});
 if(!response.ok)throw Error('CAD export failed');
 const url=URL.createObjectURL(await response.blob()),a=document.createElement('a');a.href=url;a.download='True-Linea-composizione.3dm';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
