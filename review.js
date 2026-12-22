import {parcelData,coverage,labels,measure} from './data.js'
import {roadbeds,distancesFor} from './distances.js'
import {draw,northArrow} from './map.js'
import {num} from './domain.js'
import {measures,selections,tr,lang} from './locale.js'
const fields=['address','parcel','make','type','l','p','proof','width','depth','angle','boundary','road','cool','class','kg','version','point','facade','radius','date','fws','origin','basis']
const prefix='pruefung=v1.'
const bi=(de,fr)=>lang==='fr'?fr:de

export function reviewLink(s,metrics){
 const values={...s,...metrics}
 const data=Object.fromEntries(fields.map(k=>[k,String(values[k]??'')]))
 data.a=s.a.slice(0,12)
 data.center=s.center
 data.lot=s.lot
 data.confirmed=!!s.confirmed
 data.manualDistances=['boundary','road'].map(key=>Number.isFinite(num(s[key])))
 for(const g of measures())for(const {key} of g.options)if(s[key])data[key]=true
 const bytes=new TextEncoder().encode(JSON.stringify(data))
 if(bytes.length>12000)return null
 const token=btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
 return location.origin+location.pathname+'#'+prefix+token
}

export function reviewPage(main,hash,questions,topics,groups,esc){
 let data
 try{
  if(!hash.startsWith(prefix)||hash.length>16100)throw Error()
  const raw=atob(hash.slice(prefix.length).replaceAll('-','+').replaceAll('_','/'))
  data=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(raw,c=>c.charCodeAt(0))))
  if(!fields.every(k=>typeof data[k]==='string')||!Array.isArray(data.a)||data.a.length>12||!data.a.every(v=>[null,'Ja','Nein','Unklar'].includes(v)))throw Error()
 }catch{
  main.textContent=bi('Der Prüf-Link ist ungültig oder unvollständig. Bitte einen neuen Link anfordern.','Le lien est incomplet ou incorrect. Demandez un nouveau lien.')
  return
 }
 const item=(name,v)=>`<div class="answerLine"><span>${esc(name)}</span><strong>${esc(v||tr('Offen'))}</strong></div>`
 const labels=[tr('Adresse'),tr('Parzelle'),tr('Hersteller'),tr('Modell'),tr('Schallleistungspegel LWA2°C bei A2 (Teillast nach EN 14825) in dB(A)'),bi('Planungswert nachts (dB)','Valeur de nuit (dB)'),tr('Nachweis der Empfindlichkeitsstufe'),tr('Breite in m'),tr('Tiefe in m'),tr('Drehung ab Ost in °'),tr('Abstand zur nächsten Parzelle in m'),tr('Abstand zur nächsten Strasse in m'),tr('Kältemittel'),tr('Sicherheitsklasse'),tr('Füllmenge in kg'),bi('Geodaten','Géodonnées'),'LV95',tr('Abstand zur nächsten Fassade')+' (m)',tr('Schallradius')+' (m)',bi('Stand','État'),tr('FWS-Verzeichnis'),bi('Abstände · Eingabe / Karte','Distances · saisie / carte'),bi('Messbezug','Référence de mesure')]
 main.innerHTML=`<section class="paper report reviewSnapshot"><h1>${bi('Geteilte Planung','Planification partagée')}</h1>
 ${data.point?'<div class="mapPreview" role="status">'+tr('Kartendaten werden geladen …')+'</div>':''}
 <div class="sharedActions">
 <a class="btn primary" href="#check">${bi('Im Formular öffnen','Ouvrir dans le formulaire')}</a>
 <a class="btn" href="#plan">${bi('Zur Planung','Voir le plan')}</a>
 <a class="btn" href="#unterlagen">${tr('Unterlagen')}</a>
 </div>
 <p class="sharedHint">${bi('Sie sehen den Stand beim Teilen. Im Formular arbeiten Sie mit einer eigenen Kopie. Änderungen bleiben in diesem Tab und verändern den Link nicht.','Vous consultez la version partagée. Le formulaire ouvre une copie dans cet onglet. Vos modifications ne changent pas le lien.')}</p>
 <small>${bi('Die Angaben sind ungeprüft. Der Link reicht keine Meldung ein.','Les données ne sont pas vérifiées. Ce lien ne transmet aucune annonce.')}</small>
 <h2>${tr('Standort und Wärmepumpe')}</h2>
 ${fields.map((k,i)=>item(labels[i],data[k])).join('')}
 ${topics.map((topic,i)=>`<h2>${i+1}. ${topic}</h2>${(i===2&&data.a[8]==='Nein'?[8,11,2]:groups[i]).map(j=>item(questions[j],tr(data.a[j]||'Offen'))).join('')}${i===6?selections(data).map(t=>'<p>'+esc(t)+'</p>').join(''):''}`).join('')}
 </section>`
 const preview=main.querySelector('.mapPreview')
 if(preview)showMap(preview,data).catch(()=>{
  preview.textContent=bi('Karte nicht verfügbar. Bitte die Koordinaten unten prüfen.','Carte indisponible. Vérifiez les coordonnées ci-dessous.')
 })
 return copyProject(data)
}

function validPoint(pt){
 return Array.isArray(pt)&&pt.length===2&&pt.every(Number.isFinite)&&pt[0]>=2400000&&pt[0]<=2900000&&pt[1]>=1000000&&pt[1]<=1400000
}
function sharedPoint(data){
 const pt=data.point.split('/').map(num)
 return validPoint(pt)?pt:null
}
function copyProject(data){
 const copy={a:data.a.slice(),p:[45,50,55].includes(+data.p)?+data.p:45}
 for(const key of ['address','make','type','proof','width','depth','angle','cool','class','kg','version'])copy[key]=data[key]
 for(const group of measures())for(const {key} of group.options)if(data[key]===true)copy[key]=true
 const origin=data.origin.split(' / ')
 for(const [i,key] of ['boundary','road'].entries()){
  const manual=Array.isArray(data.manualDistances)?data.manualDistances[i]===true:['Eingabe','Saisie'].includes(origin[i])
  if(manual&&Number.isFinite(num(data[key])))copy[key]=data[key]
 }
 if(num(data.l)>0&&num(data.l)<150){copy.l=data.l;copy.manualA2=true}
 const pt=sharedPoint(data)
 const center=validPoint(data.center)?data.center:pt
 if(center){
  copy.center=center
  copy.lot=validPoint(data.lot)?data.lot:pt||center
  copy.pt=pt
  copy.confirmed=!!pt||data.confirmed===true
 }
 return copy
}

async function showMap(root,shared){
 const pt=sharedPoint(shared)
 if(!pt)throw Error('LV95')
 const geo=await parcelData(pt)
 const lot=geo.lot(pt)
 if(!lot||geo.missing||shared.parcel&&String(lot.nummer)!==shared.parcel)throw Error('parcel')
 await Promise.all([labels(geo.center,geo).catch(()=>{}),roadbeds(geo.center,geo.extent).then(rows=>geo.roadbeds=rows).catch(()=>{})])
 if(!root.isConnected)return
 const changed=!!shared.version&&shared.version!==geo.version
 const state={pt,center:pt,changed,width:shared.width,depth:shared.depth,angle:shared.angle}
 const radius=num(shared.radius)
 const hits=changed?[]:measure(geo,lot,pt).filter(h=>h.d<=coverage(geo,pt))
 const distances=distancesFor(state,geo,lot)
 const reach=Math.max(17,radius||0,hits[0]?.d||0,...Object.values(distances).map(m=>m.d))
 const view={span:Math.min(geo.extent*2,reach*2.9),c:pt,boundary:true,road:true,distances}
 const key=[
  radius>0&&[hits[0]?.d<radius?'#bb3c35':'#096f60',tr('Schallradius'),'circle'],
  hits.length&&['#305ba1',bi('Nächste Fassade (Immissionsort)','Façade la plus proche (lieu d’immissions)'),'facade'],
  distances.boundary&&['#62389a',bi('Parzellenlinie','Limite de parcelle')],
  distances.road&&['#995000',bi('Strasse/Weg','Route/chemin')]
 ].filter(Boolean)
 root.innerHTML=`<div class="map reviewMap">
 <canvas role="img" aria-label="${bi('Situationsplan mit Standort und Abständen','Plan de situation avec emplacement et distances')}"></canvas>
 ${northArrow()}
 <div class="legend"><div class="lineKey">${key.map(([color,name,cls])=>`<span><i class="${cls||''}" style="color:${color}"></i>${name}</span>`).join('')}</div></div></div>
 <div class="mapCredit">${tr('AV Bern · Gemeinden BE · © swisstopo')}</div>
 ${changed?'<p class="warn">'+bi('Die Kartendaten haben sich seit dem Teilen geändert. Bitte mit dem Situationsplan abgleichen.','Les données cartographiques ont changé depuis le partage. Comparez avec le plan de situation.')+'</p>':''}`
 const canvas=root.querySelector('canvas')
 const observer=new ResizeObserver(()=>{
  if(!canvas.isConnected){observer.disconnect();return}
  if(canvas.clientWidth&&canvas.clientHeight)draw(canvas,geo,state,lot,radius,hits,view)
 })
 observer.observe(canvas)
}
