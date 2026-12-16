// Load the cantonal address directory once, away from the map's rendering thread.
const normalize=text=>text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss').replace(/[^a-z0-9]+/g,' ').trim()
let index
async function load(){
 const r=await fetch('labels/search.gz')
 if(!r.ok)throw Error()
 const bytes=new Uint8Array(await r.arrayBuffer())
 const rows=await new Response(bytes[0]===31?new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')):bytes).json()
 return rows.map(([name,x,y,municipality])=>[name,x,y,normalize(name+' '+municipality)])
}
onmessage=async({data:{id,q}})=>{
 try{
 const rows=await (index??=load())
 if(!q)return
 const terms=normalize(q).split(' ').filter(Boolean)
 const options=[]
 for(const row of rows){
 const label=row[3]
 if(!terms.length||!terms.every(t=>/^\d/.test(t)?(' '+label+' ').includes(' '+t+' '):label.includes(t)))continue
 options.push(row.slice(0,3))
 if(options.length===10)break
 }
 postMessage({id,options})
 }catch{index=null;postMessage({id,error:true})}
}
