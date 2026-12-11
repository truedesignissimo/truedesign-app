/** Random order chosen once, then repeated without consecutive duplicates. */
export function createExampleCycle<T>(items:readonly T[],current:T|null,random:()=>number=Math.random){
 if(!items.length)throw new Error('Nessun esempio disponibile');
 const rest=items.filter(value=>value!==current);
 for(let i=rest.length-1;i>0;i--){const j=Math.min(i,Math.floor(random()*(i+1)));[rest[i],rest[j]]=[rest[j],rest[i]];}
 const order=current!==null&&items.includes(current)?[...rest,current]:rest;
 let index=0;
 return (visible:T|null=null)=>{
  const visibleIndex=visible===null?-1:order.indexOf(visible);
  if(visibleIndex!==-1)index=(visibleIndex+1)%order.length;
  const value=order[index];
  index=(index+1)%order.length;
  return value;
 };
}
