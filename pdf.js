import {lang,tr} from './locale.js'
import {distancesFor,endLabel} from './distances.js'
import {num,radius} from './domain.js'
export function pdf(s,data,own,hits,m,status,questions,tasks,topics,checked,pending,reviewURL,localOnly){
 const r=radius(num(s.l),+s.p),plan=s.confirmed&&s.pt&&own&&r>0&&r<2000
 const measured=distancesFor(s,data,own)
 const reach=Math.max(r,...Object.values(measured).flatMap(m=>m.q.map((v,i)=>Math.abs(v-s.pt[i]))))
 const size=plan?Math.max(210,Math.ceil(4*reach+40)):210
 const doc=new window.jspdf.jsPDF({unit:'mm',format:[size,size+87],precision:5})
 if(reviewURL){
  const caption=(lang==='fr'?'Ouvrir la planification partagée':'Geteilte Planung öffnen')+(localOnly?(lang==='fr'?' (local)':' (lokal)'):'')
  doc.setFontSize(10).setTextColor('#005780').textWithLink(caption,14,9,{url:reviewURL})
  doc.setDrawColor('#005780').line(14,10,14+doc.getTextWidth(caption),10)
 }
 const f=v=>Number.isFinite(v)?v.toFixed(2).replace('.',','):tr('offen')
 const text=(t,x,y,n=10)=>doc.setFontSize(n).setTextColor('#173f40').text(String(t),x,y)
 const source=tr("Amtliche Vermessung Kanton Bern · Kommunale Nutzungsplanung © Gemeinden des Kantons Bern")
 const title=t=>{
   text(tr("WÄRMEPUMPENPLANER · ENTWURF"),14,15,8)
   doc.setFontSize(17)
   text(t,14,27,doc.getNumberOfPages()===1?Math.min(17,17*(size-119)/doc.getTextWidth(t)):17)
 }
 // The first page may be the site plan or the questionnaire.
 const portal='www.portal.ebau.apps.be.ch'
 const left=size-98
 doc.setFillColor('#fff2d6').roundedRect(left,6,84,25,2,2,'F')
 doc.setFont('helvetica','bold')
 text(lang==='fr'?'Ce PDF ne constitue pas une annonce.':'Dieses PDF ist nicht die Meldung!',left+4,13,11)
 doc.setFont('helvetica','normal')
 text(lang==='fr'?'Portail du canton de Berne':'Portal des Kantons Bern',left+4,19,10)
 doc.setTextColor('#005780').setFontSize(10)
 doc.textWithLink(portal,left+4,25.5,{url:'https://'+portal+'/'})
 doc.setDrawColor('#005780').setLineWidth(.2).line(left+4,26.3,left+4+doc.getTextWidth(portal),26.3)
 if(plan){
 title(tr("Situationsplan   /   1:500"))
 text(s.address+'  '+tr("·  Parzelle")+' '+own.nummer+'  ·  '+(own.egrid||''),14,35)
 const x=size/2,y=42+(size-28)/2,xy=([a,b])=>[x+2*(a-s.pt[0]),y-2*(b-s.pt[1])]
 doc.saveGraphicsState();doc.rect(14,42,size-28,size-28,null).clip().discardPath()
 function line(ring,color,w=.2,fill){
 doc.setDrawColor(color).setLineWidth(w)
 if(fill)doc.setFillColor(fill)
 doc.moveTo(...xy(ring[0]));for(const q of ring.slice(1))doc.lineTo(...xy(q))
 if(fill)doc.fillStroke();else doc.stroke()
 }
 for(const l of data.lots)for(const ring of l.rings)line(ring,l.id===own.id?'#166451':'#83918b',l.id===own.id?.5:.18)
 if(measured.road)for(const rings of data.roadbeds||[])for(const ring of rings)line(ring,'#d59757',.25)
 for(const h of data.houses)for(const ring of h.rings)line(ring,'#677578',.2,'#e1e6e6')
 for(const l of data.lots)text(l.nummer,...xy(l.mid),8)
 doc.setDrawColor('#c02929').setLineWidth(.45).circle(x,y,2*r)
 const w=num(s.width),h=num(s.depth),angle=num(s.angle||0)*Math.PI/180
 if(w>0&&h>0&&Number.isFinite(angle)){
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([u,v])=>[s.pt[0]+(u*w*Math.cos(angle)-v*h*Math.sin(angle))/2,s.pt[1]+(u*w*Math.sin(angle)+v*h*Math.cos(angle))/2])
 line(corners,'#ca2828',.35,'#ff7878')
 }
 // 1:500 corresponds to 2 mm per metre. Keep the label legible for small circles.
 const radiusMM=2*r, tip=x+radiusMM, arrow=Math.min(2,radiusMM/3)
 doc.setDrawColor('#a11619').setLineWidth(.4).line(x,y,tip,y)
 doc.setFillColor('#a11619').triangle(tip,y,tip-arrow,y-arrow*.45,tip-arrow,y+arrow*.45,'F')
 const label='R = '+f(r)+' m'
 doc.setFont('helvetica','bold').setFontSize(8)
 const width=doc.getTextWidth(label)+2
 const cx=radiusMM>width+3?x+radiusMM/2:x
 const above=Object.values(measured).filter(hit=>xy(hit.q)[1]<y).length
 const below=Object.values(measured).filter(hit=>xy(hit.q)[1]>y).length
 const gap=radiusMM>width/2+3?1.6:radiusMM+2
 const baseline=above>=below?y+gap+2:y-gap
 const boxes=[[cx-width/2,baseline-3,cx+width/2,baseline+1],[x-2,y-1,tip+1,y+1]]
 function reserve(x,y,w,h){
  const b=[x-w/2,y-h/2,x+w/2,y+h/2]
  if(boxes.some(t=>b[0]<t[2]&&b[2]>t[0]&&b[1]<t[3]&&b[3]>t[1]))return false
  boxes.push(b);return true
 }
 const captions=[]
 for(const [key,color] of [['boundary','#62389a'],['road','#995000']]){
  const hit=measured[key]
  if(!hit)continue
  const from=xy(hit.p),to=xy(hit.q)
  doc.setDrawColor(color).setLineWidth(.45).line(...from,...to)
  doc.setFillColor(color).circle(...to,.75,'F')
  boxes.push([to[0]-1,to[1]-1,to[0]+1,to[1]+1])
  captions.push({from,to,color,value:f(hit.d)+' m'})
 }
 doc.setFillColor('#ffffff').roundedRect(cx-width/2,baseline-3,width,4,1,1,'F')
 doc.setTextColor('#a11619').text(label,cx,baseline,{align:'center'})
 for(const {from,to,color,value} of captions){
  const w=doc.getTextWidth(value)+3
  const pos=endLabel(from,to,w,6,[15,43,size-15,size+13],reserve)
  if(!pos)continue
  const [px,py]=pos
  doc.setFillColor('#ffffff').roundedRect(px-w/2,py-2.5,w,5,1,1,'F')
  doc.setTextColor(color).text(value,px,py+1,{align:'center'})
 }
 doc.setFont('helvetica','normal')
 doc.setFillColor('#a11619').circle(x,y,.6,'F');doc.restoreGraphicsState()
 text('N',size-12,46);doc.setDrawColor('#173f40').line(size-11,49,size-11,60).line(size-11,49,size-13,54).line(size-11,49,size-9,54)
 let b=size+21
 doc.setLineWidth(.5).line(14,b,34,b).line(14,b-1,14,b+1).line(34,b-1,34,b+1)
 text(tr("10 m    /    100 %, tatsächliche Grösse"),37,b+1)
 let legendX=106
 for(const [color,name] of [['#c02929',tr('Schallradius')],['#62389a',lang==='fr'?'Limite':'Grenze'],['#995000',lang==='fr'?'Route/chemin':'Strasse/Weg']]){
  doc.setDrawColor(color).setLineWidth(.65).line(legendX,b,legendX+5,b)
  text(name,legendX+7,b+1,8)
  legendX+=doc.getTextWidth(name)+12
 }
 const deviceName=(m?m.producer+' '+m.model:[s.make,s.type].filter(Boolean).join(' '))||tr('Manuelle Eingabe')
 const lines=doc.setFontSize(10).splitTextToSize(deviceName,size-30)
 // Keep the plan at 1:500. The project details repeat the full name for long free-text entries.
 if(lines.length>2)lines[1]=lines[1].slice(0,-4)+'...'
 lines.slice(0,2).forEach((line,i)=>text(line,14,b+8+i*4.5))
 if(lines.length>1)b+=4.5
 text(s.l+' dB(A)   ·   '+tr('ES')+' '+({45:'II',50:'III',55:'IV'}[s.p])+'   '+tr('·   Radius')+' '+f(r)+' m',14,b+13,9)
 text('LV95 '+s.pt.map(v=>f(v)).join(' / '),14,b+19)
 text(tr('Abstand zur nächsten Fassade')+'  '+(Number.isFinite(hits[0]?.d)?f(hits[0].d)+' m':tr('offen')),90,b+19)
 // Keep one full line for handwritten measurements on the printed plan.
 function distanceField(left,label,value){
   text(label,left,b+29)
   const start=left+44
   doc.setDrawColor('#526666').setLineWidth(.25).line(start,b+30,start+32,b+30)
   if(Number.isFinite(value))text(f(value),start+2,b+29)
   text('m',start+34,b+29)
 }
 distanceField(14,lang==='fr'?'Distance à la limite':'Grenzabstand',Number.isFinite(num(s.boundary))?num(s.boundary):measured.boundary?.d)
 distanceField(107,lang==='fr'?'Distance à la route':'Strassenabstand',Number.isFinite(num(s.road))?num(s.road):measured.road?.d)
 text(lang==='fr'?'Mesures indicatives · Bord de route ou chemin · À vérifier par la commune.':'Richtwerte · Rand der Strassen- oder Wegfläche · Von der Gemeinde zu prüfen.',14,b+35,8)
 text(num(s.width)>0&&num(s.depth)>0?(lang==='fr'?'Bord de l’appareil':'Geräterand'):(lang==='fr'?'Centre de la pompe':'Pumpenmitte'),158,b+35,8)
 text(tr("Vor Ort prüfen. Fehlende Gerätemasse, Baulinien und Nachweise ergänzen."),14,b+42,9)
 text(source,14,b+49,8);text(tr("Stand 16.12.2026   /")+'   '+data.version,14,b+54,8)
 doc.addPage('a4')
 }
 title(tr("Vorprüfung zum Meldeverfahren"))
 const bold=(t,x,y,n=11)=>{doc.setFont('helvetica','bold');text(t,x,y,n);doc.setFont('helvetica','normal')}
 const band=(y,h)=>doc.setFillColor('#e9f4ef').roundedRect(14,y,182,h,2,2,'F')
 band(34,22)
 bold(s.a.some(Boolean)||status.fail.length?status.title:tr("Vorprüfung noch nicht ausgefüllt"),19,43,12)
 text(status.fail.length?doc.setFontSize(8).splitTextToSize(status.fail.join(', '),170):tr("Die Gemeinde entscheidet über das Verfahren. Offene Angaben bitte ergänzen."),19,50,9)
 let y=66
 topics.forEach((name,i)=>{
 if(y+16+(i===6?10:0)+checked(i).reduce((h,j)=>h+doc.setFontSize(9).splitTextToSize(questions[j],145).length*4+2,0)>279){doc.addPage('a4');y=22}
 bold((i+1)+'. '+name,14,y)
 text(pending(i)?tr("Zu klären"):tr("Beantwortet"),166,y,9)
 y+=5
 for(const j of checked(i)){
 const lines=doc.setFontSize(9).splitTextToSize(questions[j],145)
 for(const [k,line] of lines.entries()){text(line,14,y+k*4,9)}
 bold(tr(s.a[j]||"Offen"),166,y,9)
 y+=lines.length*4+2
 }
 if(i===6){
 const detail=tr("Kältemittel")+' '+(s.cool||'?')+' '+' / '+tr('Sicherheitsklasse')+' '+(s.class||'?')+' '+tr("/ Füllmenge")+' '+(s.kg||'?')+' kg'
 for(const line of doc.setFontSize(9).splitTextToSize(detail,177)){
 if(y>272){doc.addPage('a4');y=20}
 text(line,14,y,9);y+=5
 }
 }
 doc.setDrawColor('#cbdcd5').setLineWidth(.2).line(14,y,196,y)
 y+=8
 })
 text(tr("Stand 16.12.2026 · Keine automatische Einreichung"),14,286,9)
 doc.addPage('a4');title(tr("Projektangaben und nächste Schritte"))
 y=40
 function para(t,b=false){
 doc.setFont('helvetica',b?'bold':'normal');doc.setFontSize(10)
 for(const l of doc.splitTextToSize(t,180)){if(y>277){doc.addPage('a4');y=20}text(l,14,y);y+=5}
 doc.setFont('helvetica','normal');y+=3
 }
 para(tr("Standort und Gerät"),true)
 para(plan?s.address+' '+tr("/ Parzelle")+' '+own.nummer+' '+tr("/ Abstand")+' '+f(hits[0]?.d)+' m':tr("Kein Lageplan. Adresse und Standort im Planer ergänzen."))
 para(((m ? m.producer+' '+m.model : [s.make,s.type].filter(Boolean).join(' '))||tr("Manueller Wert"))+' / A2 '+s.l+' dB(A) / '+tr('Radius')+' '+f(r)+' '+tr("m / ES-Nachweis")+' '+(s.proof||tr('offen')))
 para(''+tr("Gerät")+' '+(s.width||'?')+' × '+(s.depth||'?')+' '+tr("m / Drehung")+' '+(s.angle||0)+'°')
 para(''+tr("Kältemittel")+' '+(s.cool||'?')+' '+' / '+tr('Sicherheitsklasse')+' '+(s.class||'?')+' '+tr("/ Füllmenge")+' '+(s.kg||'?')+' kg')
 para(tr("Offene Aufgaben"),true)
 tasks.forEach((t,i)=>{if(pending(i))para((i+1)+'. '+t)})
 if(s.a[8]==='Nein'&&s.a[11]==='Ja')para(lang==='fr'?'Joindre impérativement l’accord écrit des propriétaires concernés.':'Schriftliche Zustimmung der betroffenen Eigentümer beilegen.',true)
 para(tr("Belege für die Gemeinde"),true)
 para(tr("Datenblatt und FWS-Eintrag beilegen. Bei ES III/IV Nutzungsplan und Baureglement ergänzen. Bei unterschrittenem Grenzabstand schriftliche Zustimmung einholen."))
 return URL.createObjectURL(doc.output('blob'))
}
