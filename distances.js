import {inside,near,num} from './domain.js'

// MOPUBE groups roads and paths together. These are measured distances, not setbacks.
export async function roadbeds([x,y],extent=160){
 const jobs=[],reach=extent-70
 // A tile includes a 200 m margin. Beyond its core use the local tile for measurements.
 for(let i=Math.floor((x-reach)/2000);i<=Math.floor((x+reach)/2000);i++)
 for(let j=Math.floor((y-reach)/2000);j<=Math.floor((y+reach)/2000);j++){
  const tile=i+'-'+j
  jobs.push(fetch('roadbeds/'+tile+'.gz').then(async response=>{
   if(!response.ok)throw Error('roadbeds')
   const bytes=new Uint8Array(await response.arrayBuffer())
   const polygons=await new Response(bytes[0]===31?new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')):bytes).json()
   const range=reach+120
   return polygons.filter(rings=>{
    const keep=inside([x,y],rings)||near([x,y],rings).d<=range*Math.SQRT2
    if(keep)rings.tile=tile
    return keep
   })
  }))
 }
 return (await Promise.all(jobs)).flat()
}

export function footprint(s){
 const w=num(s.width),h=num(s.depth),a=num(s.angle||0)*Math.PI/180
 if(!s.pt||!(w>0&&h>0&&Number.isFinite(w)&&Number.isFinite(h)&&Number.isFinite(a)))return []
 return [[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([u,v])=>[s.pt[0]+(u*w*Math.cos(a)-v*h*Math.sin(a))/2,s.pt[1]+(u*w*Math.sin(a)+v*h*Math.cos(a))/2])
}

function closest(shape,rings){
 let best={d:Infinity}
 for(const p of shape){
  const {q,d}=near(p,rings)
  if(d<best.d)best={p,q,d}
 }
 for(const ring of rings)for(let i=1;i<ring.length;i++){
  const q=ring[i],a=ring[i-1]
  const {q:p,d}=near(q,[shape])
  if(d<best.d)best={p,q,d}
  for(let j=1;j<shape.length;j++){
   const b=shape[j-1],c=shape[j]
   const u=q[0]-a[0],v=q[1]-a[1],w=c[0]-b[0],h=c[1]-b[1],det=u*h-v*w
   if(!det)continue
   const t=((b[0]-a[0])*h-(b[1]-a[1])*w)/det
   const r=((b[0]-a[0])*v-(b[1]-a[1])*u)/det
   if(t>=0&&t<=1&&r>=0&&r<=1){
    const hit=[a[0]+t*u,a[1]+t*v]
    return {p:hit,q:hit,d:0}
   }
  }
 }
 return best
}
// Only the map may use provisional centre measurements. PDF and shared
// form values use distancesFor, which requires a complete footprint.
export const distancesFor=(s,data,own)=>measureSetbacks(s,data,own,false)
export const mapDistances=(s,data,own)=>measureSetbacks(s,data,own,true)

function measureSetbacks(s,data,own,allowEstimate){
 const result={}
 if(!s.pt||!own||data?.missing||s.changed)return result
 const shape=footprint(s)
 if(!shape.length&&!allowEstimate)return result
 const measure=rings=>shape.length?closest(shape,rings):{p:s.pt,...near(s.pt,rings)}
 if(!own.clip)result.boundary=measure(own.rings)
 const tile=s.pt.map(v=>Math.floor(v/2000)).join('-')
 for(const rings of data.roadbeds||[]){
  if(rings.tile&&rings.tile!==tile)continue
  const hit=inside(s.pt,rings)?{p:s.pt,q:s.pt,d:0}:measure(rings)
  if(hit.d<=100&&hit.d<(result.road?.d??Infinity))result.road=hit
 }
 if(!shape.length)for(const hit of Object.values(result))hit.provisional=true
 return result
}

// Anchor the label beyond the measured endpoint. Try neighbouring directions
// before moving farther away, keeping all labels inside the drawing area.
export function endLabel([x,y],[X,Y],width,height,bounds,reserve){
 const [left,top,right,bottom]=bounds
 const angle=Math.atan2(Y-y,X-x)
 for(let row=0;row<6;row++)for(const turn of [0,1,-1,2,-2,3,-3,4,-4,5,-5,6]){
  const a=angle+turn*Math.PI/6,u=Math.cos(a),v=Math.sin(a)
  const r=Math.min(width/2/Math.abs(u),height/2/Math.abs(v))+height*(.36+row)
  const cx=Math.max(left+width/2,Math.min(right-width/2,X+r*u))
  const cy=Math.max(top+height/2,Math.min(bottom-height/2,Y+r*v))
  if(reserve(cx,cy,width,height))return [cx,cy]
 }
}
