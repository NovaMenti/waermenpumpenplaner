                                 
export const num=(v        )=>/^\d+(?:[.,]\d+)?$/.test(String(v).trim())?Number(String(v).trim().replace(',','.')):NaN
export const radius=(l       ,p=45)=>10**((l+10-p)/20)
export const limit=(d       ,p=45)=>d>0?20*Math.log10(d)+p-10:-Infinity
export function inside([x,y]      ,rings          ){
 let yes=false
 for(const ring of rings)for(let i=1;i<ring.length;i++){
 const [a,b]=ring[i-1],[c,d]=ring[i]
 if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)yes=!yes
 }
 return yes
}
export function near([x,y]      ,rings          ){
 let d=Infinity,q      =[0,0],edge        =[]
 for(const ring of rings)for(let i=1;i<ring.length;i++){
 const [a,b]=ring[i-1],u=ring[i][0]-a,v=ring[i][1]-b
 const t=Math.max(0,Math.min(1,((x-a)*u+(y-b)*v)/(u*u+v*v||1)))
 const X=a+t*u,Y=b+t*v,D=Math.hypot(x-X,y-Y)
 if(D<d){d=D;q=[X,Y];edge=[ring[i-1],ring[i]]}
 }
 return {d,q,edge}
}
export function assess(a         ,volume                 ,conflict        ){
 const reasons                  =[[10,'Heizsystem'],[0,'Gebäudenutzung'],[9,'Bauzone'],[1,'Gerätevolumen'],[8,'Grenzabstand oder Zustimmung'],[2,'Strassenabstand'],[3,'Art. 7 BewD'],[4,'FWS-Eintrag'],[5,'Schallradius'],[6,'Vorsorge'],[7,'Brandschutz']]
 const failed=reasons.filter(([i])=>(i===8?a[8]==='Nein'&&a[11]==='Nein':a[i]==='Nein')||i===1&&volume!==undefined&&volume>2||i===5&&conflict)
 const fail=failed.map(([,label])=>label)
 const complete=Array.from({length:11},(_,i)=>i===8&&a[8]==='Nein'?a[11]:a[i]).every(v=>v==='Ja')
 return {fail,failedQuestions:failed.map(([id])=>id),title:fail.length?'Baubewilligung erforderlich':complete&&(volume===undefined||volume<=2)?'Meldeverfahren kommt infrage':'Abklärung nötig'}
}
