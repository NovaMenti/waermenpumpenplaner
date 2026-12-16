import {inside,near,num} from './domain.js'
import {measure} from './data.js'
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
 if(view.area)for(const l of view.empty||[])path(l.rings,'#a37a3b','#f4dfb777')
 if(own)for(const l of data.lots)if(l.id===own.id)path(l.rings,'#087c60',null,2.5)
 if(view.area&&own&&r>0){
 const others=data.houses.filter(h=>h.owner?.id!==own.id&&near(view.c,h.rings).d<view.span*2+r)
 for(let x=0;x<w;x+=7)for(let y=0;y<H;y+=7){
 const pt=view.world(x,y)
 if(!inside(pt,own.rings))continue
 ctx.fillStyle=others.some(h=>near(pt,h.rings).d<r)?'#f59b7a99':'#39bb8888'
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
 const occupied=[]
 function reserve(x,y,width,height){
 const box=[x-width/2,y-height/2,x+width/2,y+height/2]
 if(box[0]<2||box[2]>w-2||box[1]<2||box[3]>H-2||occupied.some(b=>box[0]<b[2]&&box[2]>b[0]&&box[1]<b[3]&&box[3]>b[1]))return false
 occupied.push(box);return true
 }
 if(s.pt){const [x,y]=xy(s.pt);reserve(x,y,36,36)}
 for(const a of hits){const [x,y]=xy(s.pt.map((v,j)=>(v+a.q[j])/2));reserve(x,y,80,28)}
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
 path([a.edge],'#305ba1',null,6);ctx.setLineDash([6,4]);path([[s.pt,a.q]],'#233b45',null,2);ctx.setLineDash([])
 label(s.pt.map((v,j)=>(v+a.q[j])/2),a.d.toFixed(2).replace('.',',')+' m','#223c41',true)
 }
 const width=num(s.width),depth=num(s.depth),angle=num(s.angle||0)*Math.PI/180
 if(width>0&&depth>0&&Number.isFinite(angle))path([[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([a,b])=>[s.pt[0]+(a*width*Math.cos(angle)-b*depth*Math.sin(angle))/2,s.pt[1]+(a*width*Math.sin(angle)+b*depth*Math.cos(angle))/2])],'#b32c28','#fc8176aa',2)
 for(const [rad,c] of [[14,'#163c4677'],[11,'white'],[8,'#0c4451']]){ctx.beginPath();ctx.arc(x,y,rad,0,7);ctx.fillStyle=c;ctx.fill()}
 }else label(view.c,'+','#0c4451',true)
 const m=k>14?5:10
 ctx.fillStyle='#183d41';ctx.fillRect(w-22-m*k,H-65,m*k,3);ctx.textAlign='right';ctx.fillText(m+' m',w-22,H-70)
}
