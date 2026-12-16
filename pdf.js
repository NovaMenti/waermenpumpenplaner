import {num,radius,near} from './domain.js'
export function pdf(s,data,own,hits,m,status,questions,tasks,comparison,topics,checked,pending){
 const r=radius(num(s.l),+s.p),plan=s.confirmed&&s.pt&&own&&r>0&&r<2000
 const size=plan?Math.max(210,Math.ceil(4*r+40)):210
 const doc=new window.jspdf.jsPDF({unit:'mm',format:[size,size+87],precision:5})
 const f=v=>Number.isFinite(v)?v.toFixed(2).replace('.',','):'offen'
 const text=(t,x,y,n=10)=>doc.setFontSize(n).setTextColor('#173f40').text(String(t),x,y)
 const source='Amtliche Vermessung Kanton Bern · Kommunale Nutzungsplanung © Gemeinden des Kantons Bern'
 const title=(t)=>{text('WÄRMENPUMPENPLANER   /   KANTON BERN                                       ENTWURF',14,15);text(t,14,27,17)}
 let boundary
 if(plan){
 title('Situationsplan   /   1:500')
 text(s.address+'  ·  Parzelle '+own.nummer+'  ·  '+(own.egrid||''),14,35)
 const x=size/2,y=42+(size-28)/2,xy=([a,b])=>[x+2*(a-s.pt[0]),y-2*(b-s.pt[1])]
 doc.saveGraphicsState();doc.rect(14,42,size-28,size-28,null).clip().discardPath()
 function line(ring,color,w=.2,fill){
 doc.setDrawColor(color).setLineWidth(w)
 if(fill)doc.setFillColor(fill)
 doc.moveTo(...xy(ring[0]));for(const q of ring.slice(1))doc.lineTo(...xy(q))
 if(fill)doc.fillStroke();else doc.stroke()
 }
 for(const l of data.lots)for(const ring of l.rings)line(ring,l.id===own.id?'#166451':'#83918b',l.id===own.id?.5:.18)
 for(const h of data.houses)for(const ring of h.rings)line(ring,'#677578',.2,'#e1e6e6')
 for(const l of data.lots)text(l.nummer,...xy(l.mid),8)
 for(const a of hits){line(a.edge,'#305ba1',.8);line([s.pt,a.q],'#304552');text(f(a.d)+' m',...xy(a.q),8)}
 doc.setDrawColor('#c02929').setLineWidth(.45).circle(x,y,2*r)
 const w=num(s.width),h=num(s.depth),angle=num(s.angle||0)*Math.PI/180
 if(w>0&&h>0&&Number.isFinite(angle)){
 const corners=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([u,v])=>[s.pt[0]+(u*w*Math.cos(angle)-v*h*Math.sin(angle))/2,s.pt[1]+(u*w*Math.sin(angle)+v*h*Math.cos(angle))/2])
 line(corners,'#ca2828',.35,'#ff7878')
 boundary=Math.min(...corners.map(p=>near(p,own.rings).d),...own.rings.flat().map(p=>near(p,[corners]).d))
 }
 doc.setFillColor('#a11619').circle(x,y,.6,'F');doc.restoreGraphicsState()
 text('N',size-12,46);doc.setDrawColor('#173f40').line(size-11,49,size-11,60).line(size-11,49,size-13,54).line(size-11,49,size-9,54)
 let b=size+21
 doc.setLineWidth(.5).line(14,b,34,b).line(14,b-1,14,b+1).line(34,b-1,34,b+1)
 text('10 m    /    100 %, tatsächliche Grösse',37,b+1)
 text((m?.model||'Manuelle Eingabe')+'   ·   '+s.l+' dB(A)   ·   ES '+({45:'II',50:'III',55:'IV'}[s.p])+'   ·   Radius '+f(r)+' m',14,b+10)
 text('LV95 '+s.pt.map(v=>f(v)).join(' / ')+'   ·   Grenzabstand ca. '+f(boundary)+' m   ·   Strasse '+(s.road||'offen')+' m',14,b+17)
 text('Vor Ort prüfen. Fehlende Gerätemasse, Baulinien und Nachweise ergänzen.',14,b+24)
 text(source,14,b+35,9);text('Stand 16.12.2026   /   '+data.version,14,b+42,9)
 doc.addPage('a4')
 }
 title('Vorprüfung zum Meldeverfahren')
 const bold=(t,x,y,n=11)=>{doc.setFont('helvetica','bold');text(t,x,y,n);doc.setFont('helvetica','normal')}
 const band=(y,h)=>doc.setFillColor('#e9f4ef').roundedRect(14,y,182,h,2,2,'F')
 band(34,22)
 bold(s.a.some(Boolean)||status.fail.length?status.title:'Vorprüfung noch nicht ausgefüllt',19,43,12)
 text(status.fail.length?status.fail.join(', '):'Die Gemeinde entscheidet über das Verfahren. Offene Angaben bitte ergänzen.',19,50,9)
 let y=66
 topics.forEach((name,i)=>{
 bold((i+1)+'. '+name,14,y)
 text(pending(i)?'Zu klären':'Beantwortet',166,y,9)
 y+=5
 for(const j of checked(i)){
 const lines=doc.setFontSize(9).splitTextToSize(questions[j],145)
 for(const [k,line] of lines.entries()){text(line,14,y+k*4,9)}
 bold(s.a[j]||'Offen',166,y,9)
 y+=lines.length*4+2
 }
 doc.setDrawColor('#cbdcd5').setLineWidth(.2).line(14,y,196,y)
 y+=8
 })
 text('AUE Kanton Bern   /   Stand 16.12.2026                                     Keine automatische Einreichung',14,286,9)
 doc.addPage('a4');title('Projektangaben und nächste Schritte')
 y=40
 function para(t,b=false){
 doc.setFont('helvetica',b?'bold':'normal');doc.setFontSize(10)
 for(const l of doc.splitTextToSize(t,180)){if(y>277){doc.addPage('a4');y=20}text(l,14,y);y+=5}
 doc.setFont('helvetica','normal');y+=3
 }
 para('Standort und Gerät',true)
 para(plan?s.address+' / Parzelle '+own.nummer+' / Abstand '+f(hits[0]?.d)+' m':'Kein Lageplan. Adresse und Standort im Planer ergänzen.')
 para((m?.model||'Manueller Wert')+' / A2 '+s.l+' dB(A) / Radius '+f(r)+' m / ES-Nachweis '+(s.proof||'offen'))
 para('Gerät '+(s.width||'?')+' × '+(s.depth||'?')+' m / Drehung '+(s.angle||0)+' Grad / Volumen '+(s.volume||'?')+' m³')
 para('Kältemittel '+(s.cool||'?')+' / Klasse '+(s.class||'?')+' / Füllmenge '+(s.kg||'?')+' kg')
 para('Geprüfte Alternativen',true)
 para(s.notes||'Begründung ergänzen.')
 comparison.forEach(m=>para(m.model+' / '+m.dBA_A2+' dB(A)'))
 para('Offene Aufgaben',true)
 tasks.forEach((t,i)=>{if(pending(i))para((i+1)+'. '+t)})
 para('Belege für die Gemeinde',true)
 para('Datenblatt und FWS-Eintrag beilegen. Bei ES III/IV Nutzungsplan und Baureglement ergänzen. Bei unterschrittenem Grenzabstand schriftliche Zustimmung einholen.')
 return URL.createObjectURL(doc.output('blob'))
}
