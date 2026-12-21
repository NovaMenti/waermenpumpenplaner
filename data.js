import {inside,near} from './domain.js'
export function coverage(geo,pt){
 return geo.extent-Math.max(Math.abs(pt[0]-geo.center[0]),Math.abs(pt[1]-geo.center[1]))
}

// Keep the address as the search point, but load enough surroundings for the whole lot.
export async function parcelData(point){
 const initial=await load(point)
 const lot=initial.lot(point)
 if(!lot||lot.rings[0].every(pt=>coverage(initial,pt)>=70))return initial
 const half=lot.rings[0].reduce((max,[x,y])=>Math.max(max,Math.abs(x-lot.mid[0]),Math.abs(y-lot.mid[1])),0)
 return load(lot.mid,Math.ceil(half)+160)
}

export async function load(center,extent=160){
 let features=[],missing=false,version='Stichprobe'
 try{
 const index=await (await fetch('tiles/index.json')).json()
 version=index.version
 const keys=new Set(index.keys),jobs=[]
 for(let x=Math.floor((center[0]-extent)/500);x<=Math.floor((center[0]+extent)/500);x++)
 for(let y=Math.floor((center[1]-extent)/500);y<=Math.floor((center[1]+extent)/500);y++){
 const k=x+'-'+y
 if(!keys.has(k)){missing=true;continue}
 jobs.push(fetch('tiles/'+version+'/'+k+'.gz').then(async r=>{
 if(!r.ok)throw Error()
 const bytes=new Uint8Array(await r.arrayBuffer())
 return new Response(bytes[0]===31?new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')):bytes).json()
 }))
 }
 features=(await Promise.all(jobs)).flat()
 }catch{missing=true}
 const seen=new Set(),all=[]
 for(const [p,g] of features){
 const id=p.layer+p.objectid
 if(p.objectid&&!p.clip&&seen.has(id))continue
 seen.add(id)
 for(const rings of g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:g.type==='LineString'?[[g.coordinates]]:g.type==='MultiLineString'?[g.coordinates]:[]){
 let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity
 for(const [x,y] of rings[0]){left=Math.min(left,x);right=Math.max(right,x);top=Math.max(top,y);bottom=Math.min(bottom,y)}
 if(left>center[0]+extent||right<center[0]-extent||bottom>center[1]+extent||top<center[1]-extent)continue
 all.push({...p,rings,id:p.egrid||p.objectid||p.nummer,mid:[(left+right)/2,(top+bottom)/2]})
 }}
 const layer=name=>all.filter(f=>f.layer===name),lots=layer('Parzelle'),houses=layer('Gebäude'),lot=pt=>lots.find(f=>inside(pt,f.rings))
 for(const h of houses)h.owner=lot(h.inside||h.mid)
 return {center,extent,version,missing,lots,houses,lot,zones:layer('Zone'),es:layer('ES'),lines:layer('Linie').filter(l=>l.nkantart_bez_de==='Baulinie')}
}
// Extend the visual highlight along the same facade, keeping the exact projection.
function facade(h,edge){
 const ring=h.rings.find(r=>r.includes(edge[0]))
 if(!ring)return edge
 let a=ring.indexOf(edge[0]),b=a+1
 const [x,y]=edge[0],u=edge[1][0]-x,v=edge[1][1]-y
 const aligned=([X,Y])=>Math.abs((X-x)*v-(Y-y)*u)<.012*Math.hypot(u,v)
 while(a>0&&aligned(ring[a-1]))a--
 while(b+1<ring.length&&aligned(ring[b+1]))b++
 return ring.slice(a,b+1)
}
export function measure(data,own,pt){
 const hits=data.houses.filter(h=>h.owner?.id!==own.id).map(h=>({...near(pt,h.rings),h})).sort((a,b)=>a.d-b.d)
 return hits.filter(a=>a.d<=hits[0].d+.000001).map(a=>({...a,edge:facade(a.h,a.edge)}))
}

// Shared boundary or a very narrow gap, not a legal classification.
export function neighbours(data,own){
 if(!own)return []
 const occupied=new Set(data.houses.map(h=>h.owner?.id))
 const candidates=data.lots.filter(l=>l.id!==own.id&&!occupied.has(l.id))
 return candidates.filter(l=>l.rings[0].some(p=>near(p,own.rings).d<.02)||own.rings[0].some(p=>near(p,l.rings).d<.02))
}

export async function labels([east,north],data){
 const {extent}=data
 const index=await (await fetch('labels/index.json')).json()
 const jobs=[]
 for(let x=Math.floor((east-extent)/1000);x<=Math.floor((east+extent)/1000);x++)
 for(let y=Math.floor((north-extent)/1000);y<=Math.floor((north+extent)/1000);y++){
 const key=x+'-'+y
 if(!index.keys.includes(key))continue
 jobs.push(fetch('labels/'+key+'.gz').then(async r=>{
 const bytes=new Uint8Array(await r.arrayBuffer())
 return new Response(bytes[0]===31?new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')):bytes).json()
 }))
 }
 const nearby=([x,y])=>Math.abs(x-east)<extent&&Math.abs(y-north)<extent
 const roads=[]
 for(const [addresses,lines] of await Promise.all(jobs)){
 for(const p of addresses){
 if(!nearby(p))continue
 const parcel=data.lot(p)
 if(parcel)(parcel.numbers??=new Set()).add(p[2])
 }
 for(const [name,segments] of lines){
 const visible=segments.filter(([a,b])=>nearby(a)||nearby(b)||near([east,north],[[a,b]]).d<extent)
 if(visible.length)roads.push([name,visible])
 }
 }
 data.roads=roads
}
