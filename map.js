import {endLabel,footprint} from './distances.js'
import {inside,near} from './domain.js'
import {lang,tr} from './locale.js'
import {coverage} from './data.js'
export const northArrow=()=>`<svg class="north" viewBox="0 0 36 48" aria-label="${lang==='fr'?'Nord':'Norden'}" role="img"><text x="18" y="13" text-anchor="middle" font-size="13" font-weight="700" fill="#153d40">N</text><path d="M18 17 29 43 18 37 7 43Z" fill="white" stroke="#153d40" stroke-width="1.6"/><path d="M18 17V37L7 43Z" fill="#153d40"/></svg>`
export function lineLegend(view,hits,radius){
 const boundary=view.boundary&&view.distances.boundary
 const road=view.road&&view.distances.road
 const approximate=(boundary||road)?.provisional
 const style=approximate?'provisional':''
 const items=[
  hits.length&&['#305ba1',lang==='fr'?'Façade la plus proche (lieu d’immissions)':'Nächste Fassade (Immissionsort)','facade'],
  radius>0&&[hits[0]?.d<radius?'#bb3c35':'#096f60',tr('Schallradius'),'circle'],
  boundary&&['#62389a',lang==='fr'?'Limite de parcelle':'Parzellenlinie',style],
  road&&['#995000',lang==='fr'?'Route/chemin':'Strasse/Weg',style]
 ].filter(Boolean)
 const basis=approximate
  ?(lang==='fr'?'≈ Estimation depuis le centre de la pompe':'≈ Schätzung ab Pumpenmitte')
  :(lang==='fr'?'Distances calculées depuis le bord de l’appareil':'Abstände ab Gerätekante berechnet')
 return '<div class="lineKey">'+items.map(([color,name,cls])=>`<span><i class="${cls}" style="color:${color}"></i>${name}</span>`).join('')+'</div>'+
  (boundary||road?`<div class="distanceKey"><i class="${style}"></i>${basis}</div>`:'')
}

export function draw(canvas,data,s,own,r,hits,view){
 const ctx=canvas.getContext('2d'),w=canvas.clientWidth,H=canvas.clientHeight,k=Math.min(w,H)/view.span
 canvas.width=w*2;canvas.height=H*2
 ctx.scale(2,2)
 const xy=([x,y])=>[w/2+(x-view.c[0])*k,H/2-(y-view.c[1])*k]
 view.world=(x,y)=>[view.c[0]+(x-w/2)/k,view.c[1]-(y-H/2)/k]
 function path(rings,color,fill,width=1){
 ctx.beginPath()
 for(const ring of rings){ctx.moveTo(...xy(ring[0]));for(const q of ring.slice(1))ctx.lineTo(...xy(q))}
 if(fill){ctx.fillStyle=fill;ctx.fill('evenodd')}
 if(color){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
 }
 function label(pt,value,color='#526e62',bg=false){
 const [x,y]=xy(pt);ctx.font='600 13px Inter';ctx.textAlign='center'
 if(bg){const width=ctx.measureText(value).width+16;ctx.fillStyle='white';ctx.fillRect(x-width/2,y-15,width,23)}
 ctx.fillStyle=color;ctx.fillText(value,x,y+1)
 }
 for(const l of data.lots)path(l.rings,'#a4b7aa',l.id===own?.id?'#d1efde':'#f3f5ee')
 if(view.road)for(const rings of data.roadbeds||[])path(rings,'#c68639','#f6dbb577',1)
 // Include neighbouring lots that cross the viewport, even if all vertices lie outside it.
 function visible(rings){
  if(inside(view.c,rings))return true
  return rings.some(ring=>ring.some((pt,i)=>{
   const [x,y]=xy(pt),[u,v]=xy(ring[(i+1)%ring.length])
   if(x>=0&&x<=w&&y>=0&&y<=H)return true
   if(Math.max(x,u)<0||Math.min(x,u)>w||Math.max(y,v)<0||Math.min(y,v)>H)return false
   const crosses=(a,b,c,d,edge,max)=>{
    if(a===b)return false
    const t=(edge-a)/(b-a),q=c+t*(d-c)
    return t>=0&&t<=1&&q>=0&&q<=max
   }
   return crosses(x,u,y,v,0,H)||crosses(x,u,y,v,w,H)||crosses(y,v,x,u,0,w)||crosses(y,v,x,u,H,w)
  }))
 }
 let checkZone=false
 if(view.area)for(const l of view.empty||[])if(visible(l.rings)){
  checkZone=true
  path(l.rings,'#a37a3b','#e7be7788')
 }
 if(own)for(const l of data.lots)if(l.id===own.id)path(l.rings,'#087c60',null,2.5)
 if(view.area&&own&&r>0){
 const others=data.houses.filter(h=>h.owner?.id!==own.id&&near(view.c,h.rings).d<view.span*2+r)
 for(let x=0;x<w;x+=7)for(let y=0;y<H;y+=7){
 const pt=view.world(x,y)
 if(!inside(pt,own.rings)||coverage(data,pt)<0)continue
 const uncertain=data.missing||s.changed||r>coverage(data,pt)
 if(uncertain)checkZone=true
 ctx.fillStyle=uncertain?'#e7be7788':others.some(h=>near(pt,h.rings).d<r)?'#ea514e99':'#39bb8888'
 ctx.fillRect(x,y,7,7);ctx.fillStyle='#58412655';ctx.fillRect(x,y,2,2)
 }}
 if(view.shadow&&s.pt){
 ctx.beginPath()
 for(const h of data.houses)for(const ring of h.rings)for(let i=1;i<ring.length;i++){
 const a=ring[i-1],b=ring[i],far=q=>q.map((v,j)=>v+200*(v-s.pt[j]))
 const points=[a,b,far(b),far(a),a]
 if((a[0]-s.pt[0])*(b[1]-s.pt[1])<(a[1]-s.pt[1])*(b[0]-s.pt[0]))points.reverse()
 ctx.moveTo(...xy(a));for(const p of points.slice(1))ctx.lineTo(...xy(p))
 }
 ctx.fillStyle='#233b5533';ctx.fill()
 }
 for(const h of data.houses)path(h.rings,'#718887',h.owner?.id===own?.id?'#8aaba6':'#c9d4d4',1.3)
 const zone=canvas.parentElement.querySelector('.checkZone')
 if(zone)zone.hidden=!checkZone
 const m=[100,50,20,10,5,2,1].find(v=>v*k<=Math.min(98,w*.21))||1
 const right=w<500?10:16
 canvas.parentElement.style.setProperty('--north-right',(right+m*k/2)+'px')
 const occupied=[]
 function reserve(x,y,width,height){
 const box=[x-width/2,y-height/2,x+width/2,y+height/2]
 if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>H-2||occupied.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1]))return false
 occupied.push(box);return true
 }
 if(s.pt){const [x,y]=xy(s.pt);reserve(x,y,36,36)}
 // Keep a point near the lower edge visible and draggable under the legend.
 const legend=canvas.parentElement.querySelector('.legend')
 if(legend){
  legend.style.transform=''
  if(s.pt){
   const [px,py]=xy(s.pt)
   if(px+18>legend.offsetLeft&&px-18<legend.offsetLeft+legend.offsetWidth&&py+18>legend.offsetTop&&py-18<H)
    legend.style.transform='translateY('+Math.min(0,py-22-legend.offsetTop-legend.offsetHeight)+'px)'
  }
 }
 const canvasBox=canvas.getBoundingClientRect()
 for(const control of canvas.parentElement.querySelectorAll('.layers,.tools,.legend,.north,.mapTip')){
  const b=control.getBoundingClientRect()
  occupied.push([b.left-canvasBox.left-4,b.top-canvasBox.top-4,b.right-canvasBox.left+4,b.bottom-canvasBox.top+4])
 }
 occupied.push([w-right-m*k-6,H-40,w,H])
 const dimensions=hits.map(a=>({m:{...a,p:s.pt},color:'#305ba1',facade:true}))
 for(const key of ['boundary','road']){
  const m=view.distances?.[key]
  if(m&&view[key])dimensions.push({m,color:key==='boundary'?'#62389a':'#995000'})
 }
 for(const {m} of dimensions){
  const [X,Y]=xy(m.q)
  occupied.push([X-5,Y-5,X+5,Y+5])
 }
 ctx.font='600 13px Inter'
 for(const entry of dimensions){
  const {m}=entry
  entry.value=(m.provisional?'≈ ':'')+m.d.toFixed(2).replace('.',',')+' m'
  entry.pos=endLabel(xy(m.p),xy(m.q),ctx.measureText(entry.value).width+22,29,[4,4,w-4,H-4],reserve)
 }
 // Label the nearest visible portion of each actual road centreline.
 const names=new Set()
 for(const [name,segments] of data.roads||[]){
 if(names.has(name))continue
 ctx.font='600 13px Inter'
 const width=ctx.measureText(name).width+10
 const choices=segments.map(segment=>near(view.c,[segment])).sort((a,b)=>a.d-b.d)
 for(const {edge:[a,b],q} of choices){
 const [x,y]=xy(q)
 let angle=Math.atan2(a[1]-b[1],b[0]-a[0])
 if(angle>Math.PI/2)angle-=Math.PI
 if(angle< -Math.PI/2)angle+=Math.PI
 if(!reserve(x,y,Math.abs(Math.cos(angle))*width+14,Math.abs(Math.sin(angle))*width+14))continue
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.textAlign='center';ctx.lineJoin='round'
 ctx.strokeStyle='#ffffffed';ctx.lineWidth=4;ctx.strokeText(name,0,4)
 ctx.fillStyle='#42576b';ctx.fillText(name,0,4);ctx.restore()
 names.add(name);break
 }
 }
 for(const l of [own,...data.lots]){
 if(!l||!inside(l.mid,l.rings))continue
 const [x,y]=xy(l.mid),numbers=[...(l.numbers||[])].sort((a,b)=>a.localeCompare(b,'de',{numeric:true}))
 const house=numbers.length&&k>=4?'Nr. '+numbers.slice(0,3).join(', ')+(numbers.length>3?' …':''):''
 ctx.font='600 12px Inter'
 const width=Math.max(ctx.measureText(house).width,ctx.measureText(l.nummer).width)+10
 if(!reserve(x,y,width,house?36:19))continue
 ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#fafcf7ed'
 const line=(str,dy,color)=>{ctx.strokeText(str,x,y+dy);ctx.fillStyle=color;ctx.fillText(str,x,y+dy)}
 line(l.nummer,house?-3:4,'#475f57')
 if(house){ctx.font='600 11px Inter';line(house,12,'#28527b')}
 }

 ctx.setLineDash([6,5]);for(const l of data.lines)path(l.rings,'#84579e',null,2);ctx.setLineDash([])
 if(s.pt){
 const [x,y]=xy(s.pt),color=hits[0]?.d<r?'#bb3c35':'#096f60'
 if(Number.isFinite(r)&&r>0){ctx.beginPath();ctx.arc(x,y,r*k,0,7);ctx.fillStyle=color+'22';ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=2.6;ctx.stroke()}
 for(const a of hits){
 path([a.edge],'#305ba1',null,6);ctx.setLineDash([8,4,2,4]);path([[s.pt,a.q]],'#305ba1',null,2);ctx.setLineDash([])

 }
 for(const {m,color,facade} of dimensions){
  if(facade)continue
  if(m.provisional)ctx.setLineDash([7,5])
  path([[m.p,m.q]],'white',null,4)
  path([[m.p,m.q]],color,null,2)
  if(m.provisional)ctx.setLineDash([])
  const [x,y]=xy(m.q)
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,3.5,0,7);ctx.fill()
 }
 for(const {value,color,pos} of dimensions)if(pos)label(view.world(pos[0],pos[1]+3),value,color,true)
 const outline=footprint(s)
 if(outline.length)path([outline],'#b32c28','#fc8176aa',2)
 for(const [rad,c] of [[14,'#163c4677'],[11,'white'],[8,'#0c4451']]){ctx.beginPath();ctx.arc(x,y,rad,0,7);ctx.fillStyle=c;ctx.fill()}
 }
 const center=w-right-m*k/2
 ctx.fillStyle='#183d41';ctx.fillRect(w-right-m*k,H-15,m*k,3)
 ctx.font='600 12px Inter';ctx.textAlign='center';ctx.lineWidth=3;ctx.strokeStyle='#ffffffdc'
 ctx.strokeText(m+' m',center,H-21);ctx.fillText(m+' m',center,H-21)
}
