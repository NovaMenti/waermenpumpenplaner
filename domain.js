                                 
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
export function assess(a         ,volume       ,conflict        ){
 const reasons=['Gebäudenutzung oder Bauzone','Gerätevolumen','Strassenabstand','K-Objekt oder nationales Denkmal','FWS-Eintrag','Schallradius']
 const fail=reasons.filter((_,i)=>a[i]==='Nein'||i===1&&volume>2||i===5&&conflict)
 return {fail,title:fail.length?'Baubewilligung erforderlich':Array.from({length:12},(_,i)=>a[i]).every((v,i)=>v==='Ja'||i===9&&a[8]==='Ja')&&volume<=2?'Meldeverfahren kommt infrage':'Abklärung nötig'}
}
