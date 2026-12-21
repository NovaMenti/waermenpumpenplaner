import {measures,selections,tr,lang} from './locale.js'
const fields=['address','parcel','make','type','l','p','proof','width','depth','angle','boundary','road','cool','class','kg','version','point','facade','radius','date','fws','origin','basis']
const prefix='pruefung=v1.'
const bi=(de,fr)=>lang==='fr'?fr:de

export function reviewLink(s,metrics){
 const values={...s,...metrics}
 const data=Object.fromEntries(fields.map(k=>[k,String(values[k]??'')]))
 data.a=s.a.slice(0,12)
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
 const labels=[tr('Adresse'),tr('Parzelle'),tr('Hersteller'),tr('Modell'),tr('Schallleistung A2 in dB(A)'),bi('Planungswert nachts (dB)','Valeur de nuit (dB)'),tr('Nachweis der Empfindlichkeitsstufe'),tr('Breite in m'),tr('Tiefe in m'),tr('Drehung ab Ost in °'),tr('Grenzabstand in m'),tr('Strassenabstand in m'),tr('Kältemittel'),tr('Sicherheitsklasse'),tr('Füllmenge in kg'),bi('Geodaten','Géodonnées'),'LV95',tr('Abstand zur nächsten Fassade')+' (m)',tr('Schallradius')+' (m)',bi('Stand','État'),tr('FWS-Verzeichnis'),bi('Abstände · Eingabe / Karte','Distances · saisie / carte'),bi('Messbezug','Référence de mesure')]
 main.innerHTML=`<section class="paper report reviewSnapshot"><h1>${bi('Prüfung durch die Gemeinde','Vérification par la commune')}</h1>
 <p class="note">${bi('Geteilter Stand zur Prüfung. Die Angaben sind nicht verifiziert. Mit dem PDF und den Belegen abgleichen. Dieser Link reicht keine Meldung ein.','Copie à vérifier. Comparez ces données non vérifiées avec le PDF et les pièces justificatives. Ce lien ne transmet aucune annonce.')}</p>
 <h2>${tr('Standort und Wärmepumpe')}</h2>
 ${fields.map((k,i)=>item(labels[i],data[k])).join('')}
 ${topics.map((topic,i)=>`<h2>${i+1}. ${topic}</h2>${(i===2&&data.a[8]==='Nein'?[8,11,2]:groups[i]).map(j=>item(questions[j],tr(data.a[j]||'Offen'))).join('')}${i===6?selections(data).map(t=>'<p>'+esc(t)+'</p>').join(''):''}`).join('')}
 </section>`
}
