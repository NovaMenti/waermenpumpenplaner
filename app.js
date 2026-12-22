import {technical} from './technical.js'
import {reviewLink,reviewPage} from './review.js'
import {roadbeds,distancesFor} from "./distances.js"
import {lang,setLanguage,tr,row,measures,selections,missingMeasures} from './locale.js'
import {num,radius,limit,inside,near,assess} from './domain.js'
import {parcelData,coverage,labels,measure,neighbours} from './data.js'
import {draw,northArrow} from './map.js'
import {pdf} from './pdf.js'
const $=q=>document.querySelector(q),main=$('main'),dialog=$('dialog')
const fresh=()=>({p:45,l:'50',d:'10',a:[],center:null,address:'',lot:null,pt:null,sort:'dBA_A2',compare:[]})
const models=await fetch('modelle.json',{cache:'no-cache'}).then(r=>r.json()).catch(()=>[])
const bi=(de,fr)=>lang==='fr'?fr:de
function start(s=fresh(),restored=null){
let sharedCopy,data,own,hits=[],view={},seq=0,timer,search,route
const save=()=>{s.started=true},esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),fmt=(v,n=2)=>Number.isFinite(v)?v.toFixed(n).replace('.',','):'–',floor=v=>fmt(Math.floor(v*100)/100),R=()=>radius(num(s.l),+s.p),D=()=>hits[0]?.d??NaN
const link=(id,t,cls='')=>`<a class="btn ${cls}" href="#${id}">${t}</a>`,btn=(id,t,c='')=>`<button data-act="${id}" class="${c}">${t}</button>`,input=(id,t,ph='',text=false)=>`<label>${t}<input data-field="${id}" ${text?'':'inputmode="decimal"'} placeholder="${ph}" value="${esc(s[id])}"></label>`
const aue='https://www.weu.be.ch/de/start/themen/klima-energie/energie/energiegesetzgebung/energievorschriften-beim-bauen/meldeverfahren/voraussetzungen.html'
const info=`<details><summary>${tr("Quellen und Annahmen")}</summary>${tr("Stand 16.12.2026 · Verfahren ab 01.01.2027. Unabhängige Planungshilfe, keine Baufreigabe. Amtliche Vermessung Kanton Bern (MOPUBE), Kommunale Nutzungsplanung © Gemeinden des Kantons Bern (NUPLA).")}<p><a href="${aue}" target="_blank">${tr("AUE · Voraussetzungen ↗")}</a> · <a href="https://www.fws.ch/schalldaten-verzeichnis/" target="_blank">${tr("FWS ↗")}</a> · <a href="https://www.agi.dij.be.ch/de/start/kataster/oereb-kataster.html" target="_blank">${tr("ÖREB ↗")}</a></p></details>`
const es=()=>`<label>${tr("Lärmempfindlichkeitsstufe am Immissionsort")}<select data-field="p">${[45,50,55].map((p,i)=>`<option value="${p}" ${s.p==p?'selected':''}>${tr('ES')} ${['II','III','IV'][i]} · ${p} dB(A) ${lang==='fr'?'de nuit':'nachts'}</option>`).join('')}</select></label><small>${tr("Standardmässig wird die Lärmempfindlichkeitsstufe ES II angewendet. Für ES III oder ES IV ist ein Nachweis erforderlich.")}</small>`
const manual=()=>input('l',tr("Schallleistungspegel LWA2°C bei A2 (Teillast nach EN 14825) in dB(A)"))+'<small>'+tr("Im FWS-Verzeichnis den Wert bei 2 °C und Teillast nach EN 14825 verwenden. Der Flüstermodus ist ein anderer Wert.")+'</small>'+es()
const paths=['M6 5H4V22H20V5H18M9 3H15V7H9ZM8 14L11 17L17 11','M2 6L8 3L16 6L22 3V19L16 22L8 19L2 22ZM8 3V19M16 6V22','M4 2H20V22H4ZM8 6H16V9H8ZM8 13H9M12 13H13M16 13H17M8 17H9M12 17H13M16 17H17']
const icon=i=>`<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[i]}"/></svg>`
const cards=[['orientierung',tr("Wie bereite ich die Meldung der Luftwärmepumpe vor?"),tr("Erfahren Sie, wie Sie die Meldung vorbereiten können und welche Voraussetzungen erfüllt werden müssen."),tr("Ablauf ansehen")],['plan',tr("Wie führe ich die Planung durch?"),tr("Finden Sie den geeigneten Standort der Luftwärmepumpe und prüfen Sie, ob der Schallradius eingehalten ist."),tr("Standort planen")],['rechner',tr("Wie gross ist der Schallradius?"),tr("Berechnen Sie mit dem Schallrechner den notwendigen Abstand zum nächsten Immissionsort (Fassade) oder den maximal zulässigen Schallleistungspegel für einen bekannten Abstand."),tr("Schallradius berechnen")]]
$('footer.siteFooter').innerHTML=`<a class="footerCredit" href="https://novamenti.ai/" target="_blank" rel="noopener noreferrer">${bi('Entwickelt von','Développé par')} <img src="novamenti-wordmark.png" alt="NovaMenti" width="88" height="18"></a><div><a href="#quellen">${tr('Quellen und Hinweise')}</a><a href="#impressum">${bi('Impressum','Mentions légales')}</a></div>`
function imprint(){
 main.innerHTML=`<article class="wrap paper legal">
 <h1>${bi('Impressum','Mentions légales')}</h1>
 <h2>${bi('Entwicklung und Kontakt','Développement et contact')}</h2>
 <address>NovaMenti AI Product Lab<br>
 <a href="https://novamenti.ai/" target="_blank" rel="noopener noreferrer">novamenti.ai ↗</a> · <a href="https://novamenti.ai/#contact" target="_blank" rel="noopener noreferrer">${bi('Kontaktformular','Formulaire de contact')} ↗</a></address>
 <h2>${bi('Zum Wärmepumpenplaner','À propos du planificateur')}</h2>
 <p>${bi('Der Wärmepumpenplaner ist eine unabhängige Planungshilfe für den Kanton Bern. Die Checkliste ersetzt keinen Entscheid der zuständigen Behörde. Bei Fragen zum Verfahren wenden Sie sich an Ihre Gemeinde.','Ce planificateur est une aide indépendante pour le canton de Berne. La liste de contrôle ne remplace pas une décision des autorités compétentes. Pour toute question sur la procédure, adressez-vous à votre commune.')}</p>
 <h2>${bi('Daten und Privatsphäre','Données et confidentialité')}</h2>
 <p>${bi('Ihre Eingaben werden im Browser verarbeitet. Die App speichert Ihre Sprachwahl auf diesem Gerät. Wenn Sie eine Planung teilen, enthält der Link die Projektangaben und Antworten. Wer den Link oder das PDF mit diesem Link erhält, kann diese Angaben lesen und weitergeben.','Vos données sont traitées dans le navigateur. L’application mémorise votre langue sur cet appareil. Le lien de partage contient les données du projet et les réponses. Toute personne disposant du lien ou du PDF qui le contient peut les consulter et les transmettre.')}</p>
 <a href="#quellen">${tr('Quellen und Hinweise')} →</a></article>`
}
function home(){
 main.innerHTML=`<section class="hero"><img src="haus.svg" alt=""><div class="tag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22S4 14 4 9a8 8 0 1 1 16 0Q20 14 12 22Z"/><circle cx="12" cy="9" r="3"/></svg>${bi('Planungshilfe','Aide à la planification')}</div><h1>${bi("Ihre Luftwärmepumpe einfach planen","Planifiez facilement votre pompe à chaleur à air")}</h1><p>${tr("Ab dem 1. Januar 2027 können im Kanton Bern aussen aufgestellte Luftwärmepumpen unter bestimmten Voraussetzungen ohne Baubewilligung installiert werden. In diesem Fall müssen Sie die Anlage spätestens 30 Arbeitstage vor Baubeginn über eBau melden.")}</p><p>${tr("Mit diesem Tool können Sie die Voraussetzungen prüfen, den optimalen Standort auswählen und den Schallradius berechnen. Anschliessend können Sie den Situationsplan erstellen und für die Meldung in eBau verwenden.")}</p></section>${s.started?'<div class="row">'+link(s.last||'plan',tr("Planung fortsetzen"))+btn('reset',tr("Zurücksetzen"))+'</div>':''}<div class="cards">${cards.map(([id,t,p,b],i)=>`<a class="card" href="#${id}"><span class="icon">${icon(i)}</span><h2>${t}</h2><p>${p}</p><b>${b}<svg aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18m-7-7 7 7-7 7"/></svg></b></a>`).join('')}</div><small class="independent">${tr("ⓘ &nbsp; Unabhängige Planungshilfe für das Meldeverfahren ab 1. Januar 2027")}</small>`
}
const model=id=>models.find(m=>m.id===id),mr=m=>radius(num(m.dBA_A2),+s.p)
const questions=[11,13,16,18,20,24,26,38,14,12,10].map(row)
questions[8]=bi('Ist der kleine Grenzabstand gemäss kommunalem Baureglement eingehalten?','La distance minimale à la limite fixée par le règlement communal est-elle respectée ?')
questions[11]=bi('Liegt die schriftliche Zustimmung aller betroffenen Grundeigentümer vor?','Avez-vous obtenu l’accord écrit de tous les propriétaires concernés ?')
const agreed=()=>s.a[8]==='Nein'&&s.a[11]==='Ja'
const issue=j=>s.a[j]==='Nein'&&j!==8
function nextSteps(failed){
 return `<section class="nextSteps"><h2>${bi('Wie weiter?','Et maintenant ?')}</h2>
 <ol><li>${failed?bi('Klären Sie mit der Bauverwaltung Ihrer Gemeinde, welche Unterlagen Sie für das Baugesuch benötigen.','Demandez au service des constructions de votre commune les pièces requises pour la demande de permis.'):tr("Klären Sie offene Punkte mit der Gemeinde und dem Fachunternehmen.")}</li>
 <li>${tr("Falls erforderlich, ergänzen Sie den Situationsplan und die verlangten Nachweise.")}</li>
 ${failed?'<li>'+bi('Eröffnen Sie das Baugesuch in eBau und folgen Sie den dortigen Anweisungen.','Créez la demande de permis dans eBau et suivez les instructions du portail.')+'</li>':''}</ol>
 <a class="btn primary" href="https://www.portal.ebau.apps.be.ch/" target="_blank" rel="noopener noreferrer">${bi('eBau öffnen ↗','Ouvrir eBau ↗')}</a></section>`
}
const language=document.querySelector('#language')
for(const b of language.children)b.setAttribute('aria-pressed',String(b.lang===lang))
language.onclick=e=>{
 if(e.target.tagName!=='BUTTON'||e.target.lang===lang)return
 dialog.close()
 const state={quick,address:document.querySelector('#address')?.value,editing}
 clearTimeout(timer);search?.terminate();seq++
 setLanguage(e.target.lang)
 start(s,state)
}
document.querySelector('#menu').ariaLabel=tr('Menü')
document.title=bi('Wärmepumpenplaner','Pompes à chaleur')
document.querySelector('.brand').lastChild.textContent=document.title
function prevention(){
 return `<p>${tr('Bitte mindestens eine Option pro Gruppe auswählen.')}</p>`+
 measures().map(group=>{
 const {id,label,options}=group
 return `<fieldset class="prevention">
 <legend>${label.replace(/\s*:$/,'')}<small class="required">${tr('Pflichtfeld')}</small></legend>
 ${options.map(({key,text})=>`<label class="measure"><input type="checkbox" data-measure="${key}" ${s[key]?'checked':''}><span>${text}</span></label>`).join('')}
 </fieldset>`
 }).join('')
}
function pumpFields(){
 const m=model(s.id)
 return `<h3>${row(22)}</h3><p class="lines">${row(23)}</p>`+(m?`<p>${esc(m.producer)} · ${pump()} · ${esc(s.l)} dB(A)</p>`:input('make',tr('Hersteller'),'',true)+input('type',tr('Modell/Typ'),'',true)+input('l',tr("Schallleistungspegel LWA2°C bei A2 (Teillast nach EN 14825) in dB(A)")))+btn('pickFromCheck',tr('Modell auswählen'))
}
const topics=[
 tr("Gebäudekategorie II"),
 tr("Maximales Volumen"),
 tr("Grenz- bzw. Strassenabstände"),
 tr("Schutzbestimmungen"),
 tr("Wärmepumpe im Schall-Datenverzeichnis der FWS"),
 tr("Schallradius"),
 tr("Lärmschutzvorsorge"),
 tr("Brandschutzvorschriften")
],groups=[[10,0,9],[1],[8,2],[3],[4],[5],[6],[7]],tasks=[tr("Gemeinde nach Bauzone und Gebäudekategorie fragen. Andere Systeme separat klären."),tr("Gerätevolumen im Datenblatt prüfen."),tr("Die Gemeinde legt den kleinen Grenzabstand im Baureglement fest. Ab dem Fahrbahnrand gelten in der Regel 5 m bei Kantonsstrassen und 3,60 m bei Gemeindestrassen. Fragen Sie die Gemeinde nach abweichenden Vorschriften und Baulinien. Die Karte unterscheidet Strassen und Wege nicht."),tr("Schutzinventare mit der Gemeinde prüfen."),tr("Aktuellen Eintrag mit dem Installationsbetrieb abgleichen."),tr("Gemeinde nach Baulinien und Bebaubarkeit fragen."),tr("Angaben zu den Vorsorgemassnahmen vervollständigen."),tr("Datenblatt und Aufstellung mit der Brandschutzfachperson klären.")]
function status(){
 const a=s.a.slice()
 if(a[5]!=='Nein'&&((s.p!=45&&!s.proof)||data?.missing||s.changed||!s.confirmed||!Number.isFinite(D())||!(R()>0)))a[5]='Unklar'
 if(a[7]!=='Nein'&&(!s.cool||!s.class||!(num(s.kg)>0)))a[7]='Unklar'
 if(a[6]!=='Nein'&&missingMeasures(s).length>0)a[6]='Unklar'
 if(a[4]!=='Nein'&&(!(num(s.l)>0)||(!model(s.id)&&(!s.make?.trim()||!s.type?.trim()))))a[4]='Unklar'

 const result=assess(a,undefined,s.confirmed&&D()<R())
 return {title:tr(result.title),fail:result.fail.map(tr),failedQuestions:result.failedQuestions}
}
function dimensions(){return `<div class="dimensions grid">${input('width',tr("Breite in m"))}${input('depth',tr("Tiefe in m"))}${input('angle',tr("Drehung ab Ost in °"),"0")}</div>`}
function distances(plan=false){
 const measured=distancesFor(s,data,own)
 return `<div class="distances">${plan?`<h3>${tr('Abstände')}</h3><details class="deviceSize"><summary>${bi('Gerätemasse und Ausrichtung','Dimensions et orientation')}</summary>${dimensions()}</details>`:''}<div class="grid setbackValues">${input('boundary',tr("Abstand zur nächsten Parzelle in m"),fmt(measured.boundary?.d))}${input('road',tr("Abstand zur nächsten Strasse in m"),fmt(measured.road?.d))}</div><small>${bi('Messen Sie ab der Gerätekante. Für Schätzungen auf der Karte geben Sie Breite, Tiefe und Ausrichtung an. Die Gemeinde prüft die Abstände.','Mesurez depuis le bord de l’appareil. Pour une estimation sur la carte, indiquez la largeur, la profondeur et l’orientation. La commune vérifie les distances.')}</small></div>`
}
function sheetFields(){
 const source=technical(model(s.id))
 return `<section class="sheetFields"><h3>${bi('Kältemittel und Sicherheit','Fluide frigorigène et sécurité')}</h3>
 <p>${row(31)}</p>
 ${source?`<a href="${source.url}" target="_blank" rel="noopener noreferrer">${bi('Herstellerangaben prüfen','Vérifier les données du fabricant')} ↗</a>`:''}
 ${equipment()}
</section>`
}
function equipment(){return `<div class="grid">${input('cool',tr("Kältemittel"),'',true)}${input('class',tr("Sicherheitsklasse"),'',true)}${input('kg',tr("Füllmenge in kg"))}</div>`}
async function init(){
 const token=++seq,geo=await parcelData(s.lot||s.center)
 await Promise.all([labels(geo.center,geo).catch(()=>{geo.noLabels=true}),roadbeds(geo.center,geo.extent).then(rows=>geo.roadbeds=rows).catch(()=>{geo.roadbeds=null})])
 if(token!==seq)return
 data=geo;own=s.lot&&data.lot(s.lot);data.loadedLot=own?.id
 view={area:!!(s.confirmed&&!s.pt&&hasPump()),boundary:true,road:true,span:52,c:s.pt||s.center,empty:neighbours(data,own)}
 if(s.version&&s.version!==data.version)s.changed=true
 s.version=data.version
 if(!own||s.pt&&!valid(s.pt))s.pt=null;if(!own)s.confirmed=false
 update()
 render()
}
function valid(pt){return own&&data.lot(pt)?.id===own.id&&!data.houses.some(h=>inside(pt,h.rings))&&coverage(data,pt)>=0}
function update(){
 view.distances=distancesFor(s,data,own)
 hits=s.pt&&own?measure(data,own,s.pt):[];if(s.pt&&D()>coverage(data,s.pt))hits=[]
 const canCheck=s.pt&&(model(s.id)||s.manualA2)&&!data.missing&&!s.changed&&Number.isFinite(D())&&R()>0&&D()>R()&&(s.p==45||s.proof)&&!view.empty.some(l=>near(s.pt,l.rings).d<=R())&&!data.lines.some(l=>near(s.pt,l.rings).d<=R())
 if(s.autoSound&&!canCheck){s.a[5]='Unklar';s.autoSound=false}
 if(canCheck&&!s.sharedSnapshot&&(s.autoSound||!s.a[5]||s.recheck?.includes(5))&&!issue(5)){
  s.a[5]='Ja';s.autoSound=true;s.recheck=s.recheck?.filter(j=>j!==5)
 }
}
function paint(){
 const canvas=$('.plan canvas')
 if(!canvas)return
 draw(canvas,data,s,own,hasPump()?R():NaN,hits,view)
}
function move(i){if(!s.pt&&s.confirmed&&own){let best;for(let r=.25;r<80&&!best;r+=.5)for(let j=0;j<32;j++){const pt=[s.lot[0]+r*Math.cos(j*Math.PI/16),s.lot[1]+r*Math.sin(j*Math.PI/16)];if(valid(pt)){best=pt;break}}if(best){place(best);view.c=best;paint()}return}if(s.pt)place([s.pt[0]+[-.1,0,0,.1][i],s.pt[1]+[0,.1,-.1,0][i]])}
function zoom(f){
 const maxSpan=Math.max(180,(data.extent-160)*2.4)
 view.span=Math.max(12,Math.min(maxSpan,view.span*f))
 if(f>1&&view.span===maxSpan&&data.extent>160&&own?.id===data.loadedLot)view.c=own.mid
 paint()
}
let options=[],request=0
function startSearch(){
 if(search)return
 search=new Worker('search.js')
 search.onmessage=({data})=>{
 if(data.id!==request||!$('#suggest'))return
 options=data.options||[]
 $('#suggest').innerHTML=data.error?tr("Adressverzeichnis nicht verfügbar. Bitte laden Sie die Seite neu."):options.length?options.map(([t],i)=>btn('hit:'+i,esc(t),'wide')).join(''):tr("Keine Treffer im Kanton Bern. Prüfen Sie Strasse, Hausnummer und Ort.")
 }
 search.postMessage({id:0,q:''})
}
function lookup(q){
 clearTimeout(timer);options=[];const id=++request
 $('#suggest').textContent=''
 if(q.trim().length<3)return
 $('#suggest').textContent=tr("Adresse wird gesucht …")
 timer=setTimeout(()=>search.postMessage({id,q}),180)
}
// Retire only an unconfirmed legacy demonstration, never a chosen project.
if(s.example&&!s.confirmed){s.center=s.lot=s.pt=null;s.address=''}
delete s.example
delete s.saved
let editing=false,mode='',draft,quick={l:s.l,p:s.p,d:s.d,reverse:false},different=false,fitOnly=false
if(restored){quick=restored.quick;editing=restored.editing}
const checked=i=>i===2&&s.a[8]==='Nein'?[8,11,2]:groups[i]
const complete=i=>checked(i).every(j=>s.a[j])
const count=()=>topics.filter((_,i)=>complete(i)).length
const ready=()=>s.confirmed&&s.pt&&own&&hasPump()
const pump=()=>esc(model(s.id)?.model||[s.make,s.type].filter(Boolean).join(' ')||tr("Manueller Schallwert"))
const level=()=>({45:'II',50:'III',55:'IV'}[s.p])
const pencil=(id,name)=>`<button class="pen" data-act="${id}" aria-label="${name}" title="${name}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 16L16 4Q18 2 20 4T20 8L8 20L3 21Z M14 6L18 10"/></svg></button>`
function steps(active){
 return '<div class="steps">'+['Adresse',tr("Standort & Modell"),tr("Checkliste"),tr("Unterlagen")].map((t,i)=>{
 const done=[s.center,s.confirmed&&s.pt,count()===8&&!topics.some((_,j)=>pending(j)),false][i]
 return `<button data-act="stage:${i}" class="${i===active?'current':done?'done':''}" ${i===active?'aria-current="step"':''}><span>${done&&i!==active?'✓':i+1}</span>${t}</button>`
 }).join('')+'</div>'
}
function orientation(){
 main.innerHTML=`<section class="paper guide"><div class="tag">${bi('Orientierung','Guide')}</div><h1>${tr("Wie bereite ich die Meldung der Luftwärmepumpe vor?")}</h1>
 <p class="lead">${tr("Für eine aussen aufgestellte Luftwärmepumpe genügt ab dem 1. Januar 2027 eine Meldung, wenn Sie alle acht Voraussetzungen des Kantons Bern erfüllen.")}</p>
 <h2>${tr("So gehen Sie vor")}</h2>
 <div class="guideRow"><span>1</span><div><h3>${tr("Sie wählen den Standort")}</h3><p>${tr("Geben Sie die Adresse ein und legen Sie den Standort der Luftwärmepumpe fest. Sie sehen, ob der Abstand zum nächsten Immissionsort ausreichend ist.")}</p></div></div>
 <div class="guideRow"><span>2</span><div><h3>${tr("Sie klären die offenen Fragen")}</h3><p>${tr("Gemeinsam mit Ihrem Fachunternehmen klären Sie die Fragen in der Checkliste. Die Gemeinde erteilt Auskunft über die erforderlichen Grenz- und Strassenabstände sowie zu den Schutzbestimmungen.")}</p></div></div>
 <div class="guideRow"><span>3</span><div><h3>${tr("Sie erstellen die Unterlagen für die Meldung")}</h3><p>${tr("Das PDF enthält den Situationsplan und alle Angaben, die Sie in der Checkliste erfasst haben.")}</p></div></div>
 <div class="guideActions">${link('plan',tr("Zu meiner Planung →"),'primary')}${link('check',tr("Freiwillige Checkliste öffnen"),'plain')}</div>
 <small><a href="${aue}" target="_blank" rel="noopener">${tr("Alle acht Voraussetzungen beim Kanton Bern ↗")}</a></small></section>`
}
const toggle=(id,title,on)=>`<label class="toggle"><input type="checkbox" data-toggle="${id}" ${on?'checked':''}>${title}</label>`
const indoor=m=>/Innenaufstellung|\(Innen\)/i.test(m.model)
const choose=m=>!m.dBA_A2?'<small>'+bi('A2-Wert fehlt','Valeur A2 manquante')+'</small>':indoor(m)?'<small>'+tr("Nur innen")+'</small>':s.id===m.id?'<span class="chosen">'+tr("✓ Im Plan")+'</span>':btn('model:'+m.id,tr("Auswählen"))
function address(){
 main.innerHTML=steps(0)+`<section class="paper address"><div class="tag">${tr("Schritt 1 von 4")}</div><h1>${tr("Wo steht Ihr Haus?")}</h1><p>${tr("Wählen Sie eine Adresse. Im nächsten Schritt bestätigen Sie das Grundstück auf der Karte.")}</p>
 ${count()?'<p class="note">'+bi('Checkliste in diesem Tab.','Liste de contrôle dans cet onglet.')+' '+count()+' '+tr("von 8 Themen beantwortet.")+'</p>':''}
 <label>${tr("Adresse im Kanton Bern")}<input id="address" autocomplete="off" placeholder="${tr('Strasse, Hausnummer, Ort')}"></label><div id="suggest" aria-live="polite"></div>

 ${s.center?'<div class="row">'+btn('resume',''+tr("Zurück zu")+' '+esc(s.address),'primary')+'</div>':''}
 </section>`
 startSearch()
 if(restored?.address){$('#address').value=restored.address;lookup(restored.address);delete restored.address}
 $('#address').oninput=e=>lookup(e.target.value)
}
function invalidate(...indices){
 if(indices.includes(5))delete s.sharedSnapshot
 for(const j of indices)if(s.a[j]){
  if(s.a[j]!=='Unklar')s.recheck=[...new Set([...(s.recheck||[]),j])]
  s.a[j]='Unklar'
 }
 if(indices.includes(8))s.a[11]=null
 if(indices.includes(5))s.autoSound=false
}
function changes(){
 const names=topics.filter((_,i)=>checked(i).some(j=>s.recheck?.includes(j)))
 return names.length?'<p class="note">'+bi('Nach der Änderung von Standort oder Gerät erneut prüfen: ','Après modification du site ou de l’appareil, revérifiez : ')+names.join(', ')+'</p>':''
}
function locate([address,x,y]){
 if(!Number.isFinite(x+y)){ $('#error').textContent=tr("Bitte beide Koordinaten in Metern eingeben.");return }
 if(s.confirmed&&!confirm(tr("Grundstück und Standort ersetzen? Angaben zum bisherigen Standort müssen Sie erneut prüfen.")))return
 if(s.confirmed){invalidate(0,2,3,5,6,7,8,9);s.proof=s.boundary=s.road=''}
 Object.assign(s,{address,center:[x,y],lot:[x,y],pt:null,confirmed:false,changed:false,version:null})
 editing=false;hits=[];own=null;data=null;dialog.close();save();render()
}
const hasPump=()=>!!model(s.id)||!!s.manualA2
function planningChoice(){
 const choice=(id,icon,title,description)=>`<button class="pathChoice" data-act="${id}"><span class="pathIcon">${icon}</span><span><strong>${title}</strong><span>${description}</span></span><span aria-hidden="true">→</span></button>`
 const pin='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="3"/></svg>'
 const device='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="2" y="4" width="20" height="15" rx="2"/><circle cx="10" cy="11.5" r="4.5"/><path d="M17 9h3m-3 3h3M6 19v2m12-2v2"/></svg>'
 return `<h2>${bi('Womit möchten Sie beginnen?','Par quoi souhaitez-vous commencer ?')}</h2>
 ${choice('siteFirst',pin,bi('Standort auf der Karte wählen','Choisir le site sur la carte'),bi('Danach sehen Sie passende Wärmepumpen.','Consultez ensuite les pompes compatibles.'))}
 <div class="choiceOr">${bi('oder','ou')}</div>
 ${choice('catalog',device,bi('Wärmepumpe auswählen','Choisir une pompe à chaleur'),bi('Danach zeigt die Karte mögliche Standorte.','La carte indiquera les sites possibles.'))}`

}
function plan(){
 main.innerHTML=steps(1)+`<div class="plan"><section class="panel side">
 <div class="split"><div><h3>${esc(s.address)}</h3><div id="lot"></div></div>${pencil('editAddress',tr("Adresse oder Parzelle ändern"))}</div>
 <hr>${!s.confirmed?`<h2>${tr("Stimmt das Grundstück?")}</h2><p>${tr("Die Karte schlägt das grün markierte Grundstück vor. Falls es nicht stimmt, tippen Sie auf die richtige Parzelle.")}</p>${btn('confirm',tr("Parzelle bestätigen →"),'primary wide')}`:`
 <div id="planningChoice"></div>
 <div id="siteGuide" aria-live="polite"></div>
 <div class="device"><div class="split"><div><small>${tr("Ihre Wärmepumpe")}</small><h3>${pump()}</h3><span>${esc(s.l)} dB(A) · ${tr('ES')} ${level()} ${tr("· Radius")} ${fmt(R())} m</span></div>${pencil('editPump',tr("Wärmepumpe bearbeiten"))}</div><div id="models"></div></div>
 <div id="stats" aria-live="polite"></div>
 ${distances(true)}`}
 <div id="changeNote"></div><div id="layerNote" role="status"></div><div id="notice" role="status" class="error"></div><div id="missing"></div>
 ${s.confirmed?`<details class="help"><summary>${tr("Bei der Gemeinde abzuklären")}</summary><p>${tr("Der Abstand zum nächsten Gebäude ist nur ein Teil der Prüfung. Fragen Sie Ihre Gemeinde, welche Abstände zu Strassen und benachbarten Parzellen (kleiner Grenzabstand) gelten. Bei unbebauten Nachbarparzellen fragen Sie nach der geltenden Baulinie. Diese gilt in diesem Fall als Immissionsort.")}</p>
 <p>${tasks[2]}</p>
 ${view.empty.length?''+tr("Grundstücke ohne erkanntes Gebäude in der Nähe:")+' '+[...new Set(view.empty.map(l=>esc(l.nummer)))].join(', ')+'. ':''}
 ${data.lines.length?''+tr("Violette Linien zeigen mögliche Baugrenzen.")+' ':''}${tr("Die Empfindlichkeitsstufe (ES) bestimmt den zulässigen Lärm. Prüfen Sie die Einstellung mit der Gemeinde.")}</details>
 <div class="next">${btn('next',count()===8?tr("Zu den Unterlagen →"):tr("Zur freiwilligen Checkliste →"),'primary wide')}${count()<8?link('unterlagen',tr("Direkt zu den Unterlagen"),'plain wide'):''}</div>`:''}</section>
 <div class="mapFrame"><div class="map"><canvas tabindex="0" aria-label="${tr('Standortkarte. Pfeiltasten verschieben die Pumpe.')}"></canvas><div class="layers">${s.confirmed?'<details class="layerMenu"><summary>'+tr("Kartenoptionen")+'</summary>'+toggle('boundary',bi('Abstand zur Parzellenlinie','Distance à la limite de parcelle'),view.boundary)+toggle('road',bi('Strasse / Weg','Route / chemin'),view.road)+toggle('area',tr("Flächensuche"),view.area)+toggle('shadow',bi('Schall-Abschirmung','Écran acoustique'),view.shadow)+'</details>':''}</div><div class="tools">${btn('plus','+')}${btn('minus','−')}${btn('center','◎')}</div>${northArrow()}
 ${s.confirmed?`<div class="mapTip" hidden>${bi('Verschieben Sie den Punkt, um weitere Standorte zu prüfen.','Déplacez le point pour vérifier d’autres sites.')}</div><div class="legend"></div>`:''}</div>
 <div class="mapCredit">${tr('AV Bern · Gemeinden BE · © swisstopo')}</div></div></div>`
 const c=$('canvas')
 let drag
 const onPoint=e=>s.confirmed&&s.pt&&Math.hypot(...view.world(e.offsetX,e.offsetY).map((v,i)=>v-s.pt[i]))<view.span*25/Math.min(c.clientWidth,c.clientHeight)
 const cursor=e=>{c.style.cursor=drag?.[3]?'grabbing':!drag&&onPoint(e)?'grab':''}
 c.onpointerdown=e=>{
  if($('.layerMenu'))$('.layerMenu').open=false
  c.setPointerCapture(e.pointerId)
  drag=[e.offsetX,e.offsetY,view.c,onPoint(e)]
  cursor(e)
 }
 c.onpointermove=e=>{if(!drag)return cursor(e);const [x,y,o,p]=drag
 if(p&&s.confirmed)place(view.world(e.offsetX,e.offsetY))
 else{const k=view.span/Math.min(c.clientWidth,c.clientHeight);view.c=[o[0]+(x-e.offsetX)*k,o[1]+(e.offsetY-y)*k];paint()}}
 c.onpointerup=e=>{if(drag&&Math.hypot(e.offsetX-drag[0],e.offsetY-drag[1])<5)place(view.world(e.offsetX,e.offsetY));drag=null;cursor(e)}
 c.onpointercancel=()=>{drag=null;c.style.cursor=''}
 c.onpointerleave=()=>{if(!drag)c.style.cursor=''}
 c.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?.82:1.22)}
 c.onkeydown=e=>{const i=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key);if(i>=0){e.preventDefault();move(i)}}
 refresh()
}
function refresh(){
 update()
 $('#lot').textContent=own?tr('Parzelle')+' '+own.nummer:tr('Keine Parzelle ausgewählt')
 $('#missing').innerHTML=data.missing||!own||s.changed?'<div class="warn">'+tr("Kartendaten unvollständig oder geändert. Prüfen Sie die Adresse und die Grundstücksgrenzen.")+' <a href="#rechner">'+tr("Zum Rechner")+'</a></div>':''
 if(data.noLabels)$('#missing').insertAdjacentHTML('beforeend','<small>'+tr("Adressbeschriftung nicht verfügbar.")+'</small>')
 if(!s.confirmed){$('[data-act=confirm]').disabled=!own;paint();return}
 for(const el of document.querySelectorAll('.setbackValues input'))el.placeholder=fmt(view.distances[el.dataset.field]?.d)
 const selected=hasPump(),initial=!s.pt&&!selected&&!view.siteFirst
 $('#planningChoice').hidden=!initial
 if(initial!==!!$("#planningChoice").childElementCount)$("#planningChoice").innerHTML=initial?planningChoice():""
 const done=!!s.pt&&selected
 const d=D(),r=R(),ok=d>=r
 const countFits=s.pt&&Number.isFinite(d)?models.filter(m=>!indoor(m)&&mr(m)<=d).length:0
 const canFilter=Number.isFinite(d)&&!data.missing&&!s.changed&&models.length
 const matches=countFits===1?bi('1 Modell passt zum Schallabstand.','1 modèle respecte la distance acoustique.'):bi(countFits+' Modelle passen zum Schallabstand.',countFits+' modèles respectent la distance acoustique.')
 $('.side').classList.toggle('beforePoint',!done)
 $('.device').hidden=!done
 $('.layers').hidden=!done
 $('#changeNote').hidden=!done
 $('.mapTip').hidden=!done
 $('#siteGuide').innerHTML=initial||done?'':
  s.pt?`<h2>${bi('Wärmepumpe für diesen Standort wählen','Choisir une pompe pour ce site')}</h2>
  <p>${canFilter?'<strong>'+matches+'</strong> ':bi('Der Schallabstand lässt sich hier nicht zuverlässig prüfen. ','La distance acoustique ne peut pas être vérifiée ici. ')}${bi('Verschieben Sie den Punkt, um einen anderen Standort zu prüfen.','Déplacez le point pour vérifier un autre site.')}</p>
  ${models.length?btn('siteModels',canFilter&&countFits?bi('Passende Wärmepumpe wählen','Choisir une pompe compatible'):bi('Alle Modelle anzeigen','Voir tous les modèles'),'primary wide'):''}
  ${btn('editPump',tr("Schallleistungspegel selbst eingeben"),'plain wide')}`:
  `<h2>${bi('Standort auf der Karte wählen','Choisir le site sur la carte')}</h2>
  ${selected?'<p><b>'+pump()+'</b></p>':''}
  <p>${selected&&view.area?bi('Tippen Sie auf eine grüne Fläche Ihres Grundstücks. Die Farben berücksichtigen nur den Schallabstand.','Touchez une zone verte de votre parcelle. Les couleurs indiquent uniquement la distance acoustique.'):bi('Tippen Sie auf eine freie Stelle Ihres Grundstücks. Die Karte zeigt Ihnen die Abstände.','Touchez un espace libre de votre parcelle. La carte vous indiquera les distances.')}</p>
  ${selected?btn('catalog',bi('Anderes Modell wählen','Changer de modèle'),'plain wide'):btn('chooseAgain',bi('← Zurück zur Auswahl','← Retour au choix'),'plain')}`
 const extra=[]
 if(selected&&view.area){
  extra.push(['#168456',bi('Abstand reicht','Distance suffisante')],['#ce423e',bi('Zu nah','Trop près')])
  extra.push(['#bc8937',bi('Zu prüfen','À vérifier'),'checkZone'])
 }
 if(done&&view.shadow)extra.push(['#526276',bi('Schallschatten','Ombre acoustique')])
 const legend=$('.legend')
 legend.hidden=!s.pt&&!extra.length
 legend.innerHTML=(extra.length?`<div class="zoneKey">${extra.map(([color,name,cls])=>`<span class="${cls||''}"><i style="background:${color}"></i>${name}</span>`).join('')}</div>`:'')+(s.pt?'<div class="lineKey">'+[
  ['#305ba1',bi('Nächste Fassade (Immissionsort)','Façade la plus proche (lieu d’immissions)'),'facade'],
  done&&[d<r?'#bb3c35':'#096f60',tr('Schallradius'),'circle'],
  view.boundary&&view.distances.boundary&&['#62389a',bi('Parzellenlinie','Limite de parcelle')],
  view.road&&view.distances.road&&['#995000',bi('Strasse/Weg','Route/chemin')]
 ].filter(Boolean).map(([color,name,style])=>`<span><i class="${style||''}" style="color:${color}"></i>${name}</span>`).join('')+'</div>':'')
 $('#stats').innerHTML=!done?'':!Number.isFinite(d)?'<p class="warn">'+tr("Keine zuverlässige Entfernung im Kartenausschnitt.")+'</p>':`<div class="measurement ${ok?'':'short'}"><div class="soundTitle"><svg viewBox="0 0 24 24" width="20" height="20" role="img" aria-label="${ok?bi('Abstand ausreichend','Distance suffisante'):bi('Achtung','Attention')}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="${ok?'M7 12l3 3 7-7':'M12 7v6m0 4v.1'}"/></svg><b>${bi('Abstand für den Schallradius','Distance pour le rayon acoustique')}</b></div><div class="metrics"><div><small>${tr("Nächster Immissionsort")}</small><strong>${fmt(d)} m</strong></div><div><small>${ok?tr("Reserve"):tr("Es fehlen")}</small><strong>${fmt(Math.abs(d-r))} m</strong></div></div><small>${tr("Maximaler Schallleistungspegel LWA2°C bei A2 (Teillast nach EN 14825) in dB(A)")} <b>${floor(limit(d,+s.p))}</b></small>${Math.abs(d-r)<.3?'<br>'+tr("Grenzfall – Messung prüfen."):''}${!ok?'<strong class="soundError">'+bi('Abstand reicht nicht aus','Distance insuffisante')+'</strong>':''}</div>`
 $('#models').innerHTML=done&&models.length?btn('catalog',Number.isFinite(d)?bi(countFits+' von '+models.length.toLocaleString('de-CH')+' Modellen passen zum Abstand →',countFits+' modèles compatibles sur '+models.length.toLocaleString('fr-CH')+' →'):tr("Wärmepumpe auswählen →"),'plain'):''
 $('#changeNote').innerHTML=changes()
 $('#layerNote').textContent=done&&view.shadow?tr("Grau zeigt den geometrischen Schatten. Der Schallradius bleibt gleich."):''
 $('[data-act=next]').disabled=!s.pt
 paint()
}
function place(pt){
 $('#notice').textContent=''
 if(!s.confirmed){own=data.lot(pt);view.empty=neighbours(data,own);s.lot=pt;s.pt=null}
 else if(valid(pt)){if(s.pt&&pt.some((v,i)=>v!==s.pt[i])){
 invalidate(2,5,6,7,8)
 s.road=s.boundary=''
 document.querySelectorAll('.setbackValues input').forEach(el=>{el.value='';el.setCustomValidity('')})
 }
 s.pt=pt}
 else{
  $('#notice').textContent=data.lot(pt)?.id!==own?.id?bi('Bitte wählen Sie einen Punkt innerhalb der bestätigten Parzelle.','Choisissez un point dans la parcelle confirmée.'):
   data.houses.some(h=>inside(pt,h.rings))?bi('Hier steht ein Gebäude. Wählen Sie eine freie Stelle auf der Parzelle.','Un bâtiment occupe cet emplacement. Choisissez un espace libre sur la parcelle.'):
   bi('Für diesen Punkt fehlen Kartendaten.','Les données cartographiques manquent pour ce point.')
  return
 }
 save();refresh()
}
function check(){
 const i=s.step||0,progress=count(),assessment=status()
 const outline=topics.map((topic,j)=>{
  const permit=groups[j].some(id=>assessment.failedQuestions.includes(id))
  const bubble=permit?'!':complete(j)?pending(j)?'…':'✓':j+1
  const label=permit?`<b>${topic}<small>${assessment.title}</small></b>`:topic
  return btn('step:'+j,`<span>${bubble}</span>${label}`,[i===j?'active':'',permit?'permitRequired':''].join(' ').trim())
 }).join('')
 main.innerHTML=(ready()?steps(2):'<div class="checkIntro"><a href="#orientierung">'+tr("← Ablauf")+'</a><a href="#plan">'+(s.center?tr("Zur Karte"):tr("Mit der Adresse starten"))+' →</a></div>')+`<div class="review"><aside class="paper"><div class="split"><h3>${tr("Checkliste")}</h3><b>${progress} / 8</b></div><progress max="8" value="${progress}"></progress><small class="openItems">${topics.filter((_,j)=>pending(j)).length} ${tr("Themen noch zu klären")}</small>
 ${changes()}<div class="outline">${outline}</div></aside>
 <section class="paper sheet"><div class="tag">${tr("Thema")} ${i+1} ${tr("von 8 · freiwillig")}</div><h1>${topics[i]}</h1>
 <p>${i===0?tr("Klären Sie die Fragen der Checkliste mit Ihrem Fachunternehmen."):tasks[i]}</p>
 ${i===5?'<div class="note">'+(ready()?tr("Gemessener Abstand zum nächsten Immissionsort")+' '+fmt(D())+' '+tr("m. Der Schallradius beträgt")+' '+fmt(R())+' '+tr("m. Baulinien separat prüfen."):tr("Sie können zuerst den Standort auf der Karte prüfen. Ihre Antworten bleiben erhalten."))+' <a href="#plan">'+tr("Zum Standort →")+'</a></div>':''}
 ${i===4?pumpFields()+'<p><a href="https://www.fws.ch/schalldaten-verzeichnis/" target="_blank">'+tr("FWS öffnen ↗")+'</a></p>':''}
 ${checked(i).map(j=>`<fieldset><legend>${questions[j]}</legend>${j===11?'<small>'+bi('Zustimmung schriftlich einholen und dem Dossier beilegen. Bis dahin «Unklar» wählen.','Obtenez l’accord écrit et joignez-le au dossier. En attendant, choisissez «À clarifier».')+'</small>':''}${[8,2,4].includes(j)?'<small>'+row(({8:15,2:17,4:21})[j])+'</small>':''}<div class="answers">${['Ja','Nein','Unklar'].map(t=>btn('answer:'+j+':'+t,tr(t),s.a[j]===t?'selected':'')).join('')}</div></fieldset>`).join('')}
 ${i===2?distances():i===7?sheetFields():i===6?prevention():''}
 ${i===5&&s.autoSound?'<small>'+bi('Automatisch anhand der verfügbaren Geometrien geprüft. Bitte vor Ort bestätigen.','Vérification automatique selon les géométries disponibles. À confirmer sur place.')+'</small>':''}
 ${i===7?'<small>'+bi('Kältemittel, Sicherheitsklasse und Füllmenge stehen im Gerätedatenblatt. Das FWS-Schallverzeichnis enthält diese Werte nicht.','Consultez la fiche technique pour le fluide, la classe et la charge. Ces valeurs ne figurent pas dans le répertoire acoustique du GSP.')+'</small>':''}
 <div id="feedback" role="status" aria-live="polite"></div>
 <div class="split foot">${btn('back',i?tr("← Zurück"):ready()?tr("← Zur Karte"):tr("← Zum Ablauf"),'plain')}${btn('advance',i===7?tr("Ergebnis ansehen →"):tr("Weiter →"),'primary')}</div>
 <small>${tr("Fehlende Angaben bleiben offen.")} <a href="#unterlagen">${tr("Bisherige Antworten ansehen")}</a></small></section></div>`
 const nav=$('.outline'),item=$('.outline .active');nav.scrollLeft=item.offsetLeft-nav.offsetLeft-12
 feedback()
}
function feedback(){
 const a=status()
 const box=$('#feedback')
 if(!a.fail.length){box.replaceChildren();return}
 const first=checked(s.step||0).find(issue)
 if(first!==undefined)$('[data-act="answer:'+first+':Nein"]').closest('fieldset').after(box)
 box.innerHTML=`<div class="warn permitAdvice">
 <h3>${a.title}</h3>
 <div>${tr('Grund:')} ${a.fail.map(esc).join(', ')}</div>
 <p>${bi('Nach Ihren Angaben reicht eine Meldung nicht aus. Klären Sie mit der Gemeinde, welche Nachweise Sie für das Baugesuch in eBau benötigen.','Selon vos réponses, une annonce ne suffit pas. Demandez à votre commune quels justificatifs joindre à votre demande de permis dans eBau.')}</p>
 <p>${bi('Sie können die Checkliste fortsetzen oder direkt zu den Unterlagen wechseln. Ihre bisherigen Antworten bleiben erhalten.','Vous pouvez poursuivre la liste de contrôle ou accéder directement aux documents. Vos réponses sont conservées.')}</p>
 ${link('unterlagen',bi('Zu den Unterlagen →','Accéder aux documents →'))}
 </div>`
}
const localOnly=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
function snapshot(){
 const device=model(s.id),d=distancesFor(s,data,own)
 const val=n=>Number.isFinite(n)?fmt(n):''
 const manual=k=>Number.isFinite(num(s[k]))
 return reviewLink(s,{
  make:device?.producer||s.make,type:device?.model||s.type,l:hasPump()?s.l:'',
  parcel:own?.nummer,point:s.pt?.map(n=>n.toFixed(3)).join(' / '),
  boundary:manual('boundary')?s.boundary:val(d.boundary?.d),road:manual('road')?s.road:val(d.road?.d),
  origin:['boundary','road'].map(k=>manual(k)?bi('Eingabe','Saisie'):d[k]?bi('Karte','Carte'):'–').join(' / '),
  basis:bi('Gerätekante','Bord de l’appareil'),
  date:new Date().toLocaleDateString('de-CH'),facade:val(D()),radius:hasPump()?val(R()):'',fws:device?.asof||(device?'16.12.2026':'')
 })
}
function sharing(){
 const url=snapshot()
 if(!url)return modal(bi('Teilen','Partager'),bi('Eingaben zu lang. Bitte Freitexte kürzen.','Données trop longues. Veuillez raccourcir les textes.'))
 modal(bi('Planung teilen','Partager la planification'),`<p>${bi('Der Link enthält Adresse, Standort, Geräteangaben und Antworten. Wer ihn hat, kann die Daten lesen und weitergeben. Nur mit berechtigten Personen teilen.','Le lien contient l’adresse, le site, les données techniques et les réponses. Toute personne disposant du lien peut les lire et les transmettre. Partagez-le uniquement avec les personnes autorisées.')}</p>
 ${localOnly?'<p class="warn">'+bi('Lokale Vorschau – der Link funktioniert nur auf diesem Rechner.','Aperçu local – le lien fonctionne uniquement sur cet ordinateur.')+'</p>':''}
 <input readonly id="reviewURL" aria-label="URL" value="${esc(url)}"><div class="row">${btn('copyReview',bi('Link kopieren','Copier le lien'),'primary')}<a class="btn" target="_blank" rel="noopener noreferrer" href="${esc(url)}">${bi('Geteilte Planung öffnen ↗','Ouvrir la planification partagée ↗')}</a></div><p id="copied" role="status"></p>`)
}
function report(){
 const a=status(),has=ready(),started=s.a.some(Boolean)
 const rejected=groups.findIndex((_,i)=>checked(i).some(issue))
 main.innerHTML=(ready()?steps(3):'')+`<section class="paper report"><div class="tag">${ready()?tr("Schritt 4 von 4"):tr("Checkliste")} ${tr("· Entwurf")}</div><div class="split reportHead"><h1>${tr("Ihre Unterlagen")}</h1><div class="row">${btn('share',bi('Teilen','Partager'))}${btn('document',tr("PDF-Vorschau"),'primary')}</div></div>
 <div class="${rejected>=0?'warn':'note'}"><h3>${started||a.fail.length?a.title:tr("Checkliste noch nicht ausgefüllt")}</h3>
 ${rejected>=0?`${tr('Grund:')} ${a.fail.join(', ')}<p>${tr('Reichen Sie ein Baugesuch ein. Die Gemeinde hilft Ihnen bei den nächsten Schritten.')}</p>${btn('step:'+rejected,tr('Antwort ändern'))}`:a.fail.length?tr("Grund:")+' '+a.fail.join(', ')+tr(". Besprechen Sie das Baugesuch mit der Gemeinde.")+'':!has?bi('Standort für einen massstäblichen Plan ergänzen.','Ajoutez le site pour obtenir un plan à l’échelle.'):tr("Besprechen Sie offene Punkte mit Ihrer Gemeinde und dem Fachunternehmen.")}</div>
 ${changes()}${nextSteps(a.fail.length>0)}
 ${agreed()?'<p class="note">'+bi('Schriftliche Zustimmung der Nachbarschaft dem Dossier beilegen.','Joignez l’accord écrit des voisins au dossier.')+'</p>':''}
 <div class="split"><h2>${tr("Standort und Wärmepumpe")}</h2>${link('plan',has?tr("Bearbeiten"):tr("Standort ergänzen →"),has?'plain':'primary')}</div>
 <p>${has?esc(s.address)+' '+tr("· Parzelle")+' '+own.nummer+'<br>'+pump()+' · '+esc(s.l)+' dB(A) · '+tr('ES')+' '+level()+'<br>'+tr("Schallradius")+' '+fmt(R())+' '+tr("m · Abstand zur Fassade")+' '+fmt(D())+' m':tr("Noch kein Lageplan vorhanden.")}</p>
 ${has?btn('details',tr("Gerätemasse und Nachweise ergänzen"),'soft'):''}
 <h3>${row(45)}</h3><ul><li>${row(46)}</li><li>${row(47)}</li></ul>
 <hr><div class="split"><h2>${tr("Checkliste")}</h2><b>${count()} ${bi('von 8 bearbeitet','sur 8 traités')+' · '+topics.filter((_,i)=>pending(i)).length+' '+bi('offen','à clarifier')}</b></div>
 ${topics.map((t,i)=>`<div class="reportLine"><div><b>${i+1}. ${t}</b>${checked(i).map(j=>'<div class="answerLine"><span>'+questions[j]+'</span><strong>'+tr(s.a[j]||'Offen')+'</strong></div>').join('')}${i===6?selections(s).map(v=>'<p>'+esc(v)+'</p>').join(''):''}${pending(i)?'<small>'+tr("Zu klären ·")+' '+tasks[i]+'</small>':''}</div>${pencil('step:'+i,lang==='fr'?'Modifier '+t:t+' bearbeiten')}</div>`).join('')}
 <p><small>${bi('Das PDF enthält einen Link zur geteilten Planung. Teilen Sie es nur mit berechtigten Personen.','Le PDF contient un lien avec les données du projet. Réservez-le aux personnes autorisées.')}</small></p>
 <div class="row">${btn('document',tr("PDF-Vorschau"),'primary')}${link('check',tr("Checkliste bearbeiten"))}</div><small>${tr("Keine automatische Einreichung bei eBau. Die Gemeinde entscheidet über das Verfahren.")}</small>${info}</section>`
}
function pending(i){
 return checked(i).some(j=>s.a[j]!=='Ja'&&!(j===8&&agreed()))||[false,false,false,false,!(num(s.l)>0)||(!model(s.id)&&(!s.make?.trim()||!s.type?.trim())),!ready()||!Number.isFinite(D())||D()<R()||data?.missing||s.changed||s.p!=45&&!s.proof,missingMeasures(s).length>0,!s.cool||!s.class||!(num(s.kg)>0)][i]
}
function modal(title,body,wide=false){
 dialog.className=wide?'large':''
 dialog.innerHTML=`<div class="split"><h2>${title}</h2><button aria-label="${bi('Schliessen','Fermer')}" data-act="close" class="plain close">×</button></div>${body}<div id="error" role="alert" class="error"></div>`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function withState(state,fn){const original=s;try{s=state;return fn()}finally{s=original}}
function editor(details=false){
 draft={...s};mode='edit'
 modal(details?tr("Gerät und Nachweise"):tr("Ihre Wärmepumpe"),`
 ${details?'':`<div class="split device"><b>${s.id?pump():tr("Schallleistungspegel selber auswählen")}</b>${models.length?btn('catalog',tr("Modell auswählen")):'<a target="_blank" rel="noopener" href="https://www.fws.ch/schalldaten-verzeichnis/">'+tr("FWS-Verzeichnis ↗")+'</a>'}</div>${manual()}`}
 ${details?`${dimensions()}${distances()}${input('proof',tr("Nachweis der Empfindlichkeitsstufe"),'',true)}${equipment()}`:''}
 <div class="row">${btn('close',tr("Abbrechen"))}${btn('apply',tr("Speichern"),'primary')}</div>`)
}
const power=(m,k)=>Number.isFinite(num(m[k]))?fmt(num(m[k]))+' kW':tr("Unbekannt")
function siteModels(){
 fitOnly=Number.isFinite(D())&&!data?.missing&&!s.changed&&models.some(m=>!indoor(m)&&mr(m)<=D())
 for(const k of ['q','kw','a2','db','max'])s[k]=''
 catalog()
}
function catalog(){
 mode='catalog'
 const body=`<p>${tr("„Auswählen“ übernimmt ein Modell in Ihren Plan. Für den Vergleich markieren Sie zwei bis vier Geräte links.")}</p>
 <div class="searchRow">${input('q',tr("Hersteller oder Modell"),tr("Modell suchen …"),true)}</div>
 <details id="filters"><summary>${tr("Weitere Filter")}</summary><div class="grid">${input('kw',tr("Maximale Heizleistung A−7/W35 (min. kW)"))}${input('a2',tr("Heizleistung bei A2 (Teillast nach EN 14825, min. kW)"))}${input('db',tr("Schallleistungspegel LWA2°C bei A2 (Teillast nach EN 14825, max. dB(A))"))}${input('max',tr("Max. Radius in m"))}</div><label>${tr("Aufsteigend sortieren")}<select data-field="sort">${Object.entries({dBA_A2:tr("Schallleistung"),kW_A2:tr("A2-Teillast"),kW_max_Aminus7_W35:'Maximum A−7/W35'}).map(([k,t])=>`<option value="${k}" ${s.sort===k?'selected':''}>${t}</option>`).join('')}</select></label>${btn('clearFilters',tr("Filter löschen"),'plain')}</details>
 <div id="bar"></div><div id="list"></div><small><a href="https://www.fws.ch/schalldaten-verzeichnis/" target="_blank" rel="noopener">${tr("FWS-Schalldatenverzeichnis ↗")}</a> ${esc(catalogInfo)}</small>`
 if(route==='katalog')dialog.close();if(route==='katalog')main.innerHTML='<section class="paper catalog"><h1>'+tr("Wärmepumpen auswählen")+'</h1>'+body+'</section>'
 else {
 const matching=fitOnly&&Number.isFinite(D())
 const title=matching?bi('Folgende Wärmepumpen passen zu diesem Standort','Pompes à chaleur compatibles avec ce site'):tr('Wärmepumpen auswählen')
 const hint=matching?tr("Gefiltert nach Schallleistungspegel."):s.pt&&!hasPump()?bi('Keine sichere Abstandsmessung möglich. Alle Modelle werden angezeigt.','Distance incertaine. Tous les modèles sont affichés.'):''
 const manual=hasPump()?'':btn('editPump',tr("Schallleistungspegel selbst eingeben"),'plain')
 modal(title,(hint?'<p>'+hint+'</p>':'')+manual+body,true)
 }
 if(s.kw||s.a2||s.db||s.max)$('#filters').open=true
 list()
}
let catalogPage=0
function list(page=0,keepScroll=false){
 const query=(s.q||'').trim().toLowerCase().split(/\s+/)
 const perPage=60
 if(!keepScroll)$('#list').scrollTop=0
 const d=D();if(!Number.isFinite(d))fitOnly=false
 const ms=models.filter(m=>query.every(word=>(m.producer+' '+m.model).toLowerCase().includes(word))&&(!s.kw||num(m.kW_max_Aminus7_W35)>=num(s.kw))&&(!s.a2||num(m.kW_A2)>=num(s.a2))&&(!s.db||num(m.dBA_A2)<=num(s.db))&&(!s.max||mr(m)<=num(s.max))&&(!fitOnly||!indoor(m)&&mr(m)<=d)).sort((a,b)=>(num(a[s.sort])||Infinity)-(num(b[s.sort])||Infinity))
 catalogPage=Math.max(0,Math.min(page,Math.ceil(ms.length/perPage)-1))
 const offset=catalogPage*perPage
 const slice=ms.slice(offset,offset+perPage)
 const pager=ms.length>perPage?`<div class="catalogPages">
 <button data-act="catalogPage:${catalogPage-1}" ${offset?'':'disabled'} aria-label="${bi('Vorherige Seite','Page précédente')}">←</button>
 <span aria-live="polite">${offset+1}–${offset+slice.length} / ${ms.length}</span>
 <button data-act="catalogPage:${catalogPage+1}" ${offset+slice.length<ms.length?'':'disabled'} aria-label="${bi('Nächste Seite','Page suivante')}">→</button></div>`:''
 $('#bar').innerHTML=`<div class="split"><b>${ms.length} ${tr("Modelle · ES")} ${level()}</b>${Number.isFinite(d)?toggle('fit',tr("Nur passende Modelle"),fitOnly):''}<button class="primary" data-act="compare" ${s.compare.length<2?'disabled':''}>${tr("Vergleichen (")}${s.compare.length}/4)</button></div>${pager}`
 $('#list').innerHTML=ms.length?`<table><thead><tr><th>${tr("Vergleich")}</th><th>${tr("Modell")}</th><th>A2</th><th>${tr("Radius")}</th><th>Max. A−7/W35</th><th></th></tr></thead><tbody>${slice.map(m=>`<tr><td><input type="checkbox" aria-label="${esc(m.model)} ${tr("vergleichen")}" data-mark="${m.id}" ${s.compare.includes(m.id)?'checked':s.compare.length===4?'disabled':''}></td><td><b>${esc(m.model)}</b><small>${esc(m.producer)}</small></td><td>${m.dBA_A2?esc(m.dBA_A2)+' dB(A)':'–'}${hasPump()&&num(m.dBA_A2)<num(s.l)?'<small>'+tr("↓ Leiser")+'</small>':''}</td><td>${m.dBA_A2?fmt(mr(m))+' m':'–'}${m.dBA_A2&&Number.isFinite(d)&&!indoor(m)?'<small>'+(mr(m)<=d?tr("Passt"):tr("Zu gross"))+'</small>':''}</td><td>${power(m,'kW_max_Aminus7_W35')}</td><td>${choose(m)}</td></tr>`).join('')}</tbody></table>`:'<p>'+tr("Keine Treffer. Filter anpassen oder den A2-Wert manuell eingeben.")+'</p>'
}
function comparison(){
 const ms=s.compare.map(model).filter(Boolean)
 const rows=[[tr("Hersteller"),m=>m.producer],[tr("Schallleistung A2"),m=>m.dBA_A2?m.dBA_A2+' dB(A)':'–'],[tr("Schallradius"),m=>m.dBA_A2?fmt(mr(m))+' m':'–'],[tr("A2-Teillast"),m=>power(m,'kW_A2')],['Maximum A−7/W35',m=>power(m,'kW_max_Aminus7_W35')],['ErP',m=>m.dBA_ErP?m.dBA_ErP+' dB(A)':tr("Unbekannt")],[tr("Flüstermodus"),m=>m.dBA_quiet?m.dBA_quiet+' dB(A)':tr("Unbekannt")]]
 if(Number.isFinite(D()))rows.push([tr("Reserve am Standort"),m=>m.dBA_A2?fmt(D()-mr(m))+' m':'–'])
 const values=rows.map(([name,get])=>[name,...ms.map(get)]).filter(row=>!different||new Set(row.slice(1)).size>1)
 modal(tr("Modellvergleich"),`<div class="split">${btn('catalog',tr("← Zur Auswahl"),'plain')}${toggle('diff',tr("Nur Unterschiede"),different)}</div><div class="scroll"><table class="comparison" style="--cols:${ms.length}"><thead><tr><th>${tr("Eigenschaft")}</th>${ms.map(m=>'<th>'+esc(m.model)+'</th>').join('')}</tr></thead><tbody>${values.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')}<tr><td>${tr("Für den Plan")}</td>${ms.map(m=>'<td>'+choose(m)+'</td>').join('')}</tr></tbody></table></div>${!values.length?'<p>'+tr("Alle angezeigten Eigenschaften sind gleich.")+'</p>':''}`,true)
}
const privacy=bi('Projektangaben bleiben nur bis zum Neuladen in diesem Tab. Die App setzt keine Cookies. Nur Ihre Sprachwahl wird lokal gespeichert.','Les données du projet restent dans cet onglet jusqu’au rechargement. Aucun cookie. Seul le choix de la langue est conservé localement.')
const catalogInfo=bi('Modelle','Modèles')+' · '+models.length+' · '+(models[0]?.asof||bi('Stichprobe 16.12.2026','Échantillon du 16.12.2026'))
const formula=`<details class="formula"><summary>${bi('Wie wird der Schallradius berechnet?','Comment calculer le rayon acoustique ?')}</summary>
<p>${bi('Massgebend ist der FWS-Schallleistungspegel bei 2 °C und Teillast. Das Verfahren rechnet mit dem nächtlichen Planungswert am Immissionsort. Flüstermodus und kürzere Betriebszeiten verringern den Radius nicht.','Utilisez la puissance acoustique du GSP à 2 °C en charge partielle. La valeur de planification nocturne au lieu d’immission est déterminante. Le mode silencieux et une durée réduite ne diminuent pas le rayon.')}</p>
<b>r = 10<sup>(L<sub>WA2</sub> + 10 − PW<sub>n</sub>) / 20</sup> m</b>
<p>${bi('Bereits enthalten','Déjà inclus')} · K1 ${bi('Nacht','nuit')} +10 dB · K2 ${bi('Tongehalt','tonalité')} +2 dB · K3 ${bi('Impulshaltigkeit','impulsivité')} 0 dB · Dc ${bi('Richtwirkung','directivité')} +9 dB</p>
<a href="https://www.weu.be.ch/content/dam/weu/dokumente/aue/de/energievorschriften-bauen/AUE%20Merkblatt%20Schallradius%20bestimmen.pdf" target="_blank" rel="noopener">${bi('Merkblatt Schallradius (PDF)','Fiche sur le rayon acoustique (PDF, allemand)')} ↗</a></details>`
function calculator(){
 main.innerHTML=`<div class="wrap panel"><h2>${tr("Schallradius berechnen")}</h2><p>${tr("Geben Sie den Schallleistungspegel ein oder berechnen Sie den maximal möglichen Schallleistungspegel aus dem notwendigen Abstand zum nächsten Immissionsort (Fassade).")}</p><div class="row">${btn('forward',tr("Pegel → Radius"),!s.reverse?'selected':'')}${btn('reverse',tr("Radius → Pegel"),s.reverse?'selected':'')}</div>${s.reverse?input('d',tr("Verfügbare Distanz in m"))+es():manual()}<div id="result" aria-live="polite"></div><div class="row">${btn('use',tr("Im Planer verwenden"),'primary')}${models.length?link('katalog',tr("Zum Katalog")):''}</div>${formula}${info}</div>`;calc()
}
function calc(){
 let n=s.reverse?num(s.d):num(s.l),value=s.reverse?limit(n,+s.p):R()
 $('#result').innerHTML=`<div class="result">${n>0&&Number.isFinite(value)?(s.reverse?tr("Maximale Schallleistung A2"):tr("Erforderlicher Schallradius"))+'<div class="big">'+(s.reverse?floor(value)+' dB(A)':fmt(value)+' m')+'</div>'+tr("Formelrechnung · Bei knappen Abständen Messunsicherheit prüfen.")+'':tr("Bitte einen positiven Wert eingeben.")}</div>`
}
function go(id){
 if(dialog.open)dialog.close()
 if(route===id){render();scrollTo(0,0)}else location.hash=id
}
function render(){
 if(!dialog.open)dialog.replaceChildren()
 request++;clearTimeout(timer);route=location.hash.slice(1)||'start'
 if(route!=='katalog')s.returnToCheck=false
 $('nav').className=''
 $('nav').innerHTML=[['start',tr("Start")],['plan',tr("Meine Planung")],['katalog',tr("Modelle")],['rechner',tr("Schallrechner")]].map(([v,t])=>`<a class="${route===v||v==='plan'&&['check','unterlagen'].includes(route)?'active':''}" href="#${v}">${t}</a>`).join('')
 if(route.startsWith('pruefung=')){
  sharedCopy=reviewPage(main,route,questions,topics,groups,esc)
  return
 }
 if(sharedCopy){
  const copy={...fresh(),...sharedCopy,started:true,sharedSnapshot:true}
  const device=models.find(m=>m.producer===copy.make&&m.model===copy.type&&num(m.dBA_A2)===num(copy.l))
  if(device&&copy.manualA2){copy.id=device.id;copy.manualA2=false}
  sharedCopy=null
  seq++;search?.terminate()
  return start(copy)
 }
 if(['plan','check','unterlagen'].includes(route)&&(s.center||s.a.some(Boolean)||s.id)){s.last=route;save()}
 if(!data&&s.center&&['plan','check','unterlagen','katalog'].includes(route)&&!(editing&&route==='plan')){main.innerHTML=tr("Kartendaten werden geladen …");init();return}
 if(route==='plan'){if(editing||!s.center)address();else plan()}
 else if(route==='orientierung')orientation()
 else if(route==='check')check()
 else if(route==='unterlagen')report()
 else if(route==='rechner')withState(quick,calculator)
 else if(route==='katalog'){if(!models.length){main.innerHTML='<div class="paper wrap"><h2>'+tr("Katalog nicht geladen")+'</h2><p>'+tr("Bitte laden Sie die Seite erneut oder geben Sie den Schallwert manuell ein.")+'</p>'+link('rechner',tr("Zum Schallrechner"))+'</div>';return}fitOnly=false;catalog()}
 else if(route==='impressum')imprint()
 else if(route==='quellen')main.innerHTML='<div class="wrap panel"><h2>'+tr("Quellen und Hinweise")+'</h2>'+info.replace('<details>','<details open>')+privacy+' '+esc(catalogInfo)+' · '+bi('Adress- und Strassenverzeichnisse von swisstopo. Modellwerte vor der Meldung prüfen.','Répertoires des adresses et des rues de swisstopo. Vérifiez les valeurs avant l’annonce.')+'<p>'+tr("Die Gemeinde prüft Meldungen über eBau. Keine automatische Übermittlung.")+'</p>'+btn('reset',''+tr("Alle Eingaben löschen"))+'</div>'
 else home()
}
document.oninput=e=>{
 const measure=e.target.dataset.measure
 if(measure){
 if(measure.startsWith('measure3_')&&e.target.checked){
 for(const el of document.querySelectorAll('[data-measure^="measure3_"]'))if(el!==e.target){el.checked=false;s[el.dataset.measure]=false}
 }
 s[measure]=e.target.checked;save()
 const y=scrollY
 check()
 window.scrollTo(0,y)
 document.querySelector('[data-measure="'+measure+'"]').focus({preventScroll:true})
 return
 }
 const flag=e.target.dataset.toggle
 if(flag){
 const on=e.target.checked
 if(flag==='fit'){fitOnly=on;list()}
 else if(flag==='diff'){different=on;comparison()}
 else{view[flag]=on;refresh();return}
 $('[data-toggle='+flag+']')?.focus({preventScroll:true})
 return
 }
 const k=e.target.dataset.field,id=e.target.dataset.mark
 if(id){s.compare=e.target.checked?[...s.compare,id]:s.compare.filter(v=>v!==id);save();list(catalogPage,true);return}
 if(!k)return
 if(k==='road'||k==='boundary'){
 const invalid=e.target.value.trim()&&!Number.isFinite(num(e.target.value))
 e.target.setCustomValidity(invalid?tr('Bitte einen Abstand in Metern eingeben.'):'')
 if(invalid)e.target.reportValidity()
 if(!dialog.open)invalidate(k==='road'?2:8)
 }
 const sizeField=['width','depth','angle'].includes(k)
 if(dialog.open&&mode==='edit'){
  draft[k]=e.target.value
  if(k==='l')draft.id=null
  if(sizeField){
   const values=distancesFor(draft,data,own)
   for(const el of dialog.querySelectorAll('.setbackValues input'))el.placeholder=fmt(values[el.dataset.field]?.d)
  }
  return
 }
 if(sizeField&&route==='plan'){
  s[k]=e.target.value
  invalidate(8,2)
  save();refresh();return
 }
 if(route==='rechner'){quick[k]=e.target.value;withState(quick,calc);return}
 if(route==='check'&&['make','type','l'].includes(k))invalidate(4,5)
 if(['kg','cool','class'].includes(k)&&s.a[7]==='Ja'){invalidate(7);document.querySelector('[data-act="answer:7:Ja"]')?.classList.remove('selected')}
 if(k==='l')s.manualA2=true
 s[k]=e.target.value
 if(k==='l'&&data&&s.pt)update()
 if($('#list'))list()
 if(route==='check')feedback()
 save()
}
function changePump(id,l,p){
 const changedDevice=s.id!==id||s.l!==l
 if(changedDevice){
 if(s.id!==id){s.make=s.type='';s.road=s.boundary='';invalidate(8,2)}
 invalidate(1,4,5,6,7)
 for(const k of ['width','depth','angle','kg','cool','class'])s[k]=''
 }
 if(+s.p!==+p){invalidate(5);s.proof=''}
 Object.assign(s,{id,l,p,manualA2:!id})
 if(s.confirmed&&!s.pt)view.area=true
 if(model(id)){s.a[4]='Ja';s.recheck=s.recheck?.filter(j=>j!==4)}
 if(data&&s.pt)update()
 save()
}
document.onclick=async e=>{
 const action=e.target.closest('[data-act]')?.dataset.act
 if(!action)return
 const [a,b,c]=action.split(':')
 if(a==='reset'){if(confirm(bi('Projekt zurücksetzen?','Réinitialiser le projet ?'))){history.replaceState(null,'',location.pathname);location.reload()}return}
 if(a==='close')return dialog.close()
 if(a==='stage'){editing=b==='0';return go(['plan','plan','check','unterlagen'][b])}
 if(a==='resume'){editing=false;return go('plan')}
 if(a==='editAddress')return modal(tr("Grundstück bearbeiten"),`<p>${esc(s.address)}</p><div class="row">${btn('newAddress',tr("Andere Adresse suchen"))}${btn('reselect',tr("Parzelle neu wählen"))}</div><small>${tr("Bei einer neuen Auswahl setzen Sie den Standort erneut.")}</small>`)
 if(a==='newAddress'){editing=true;return go('plan')}
 if(a==='reselect'){view.siteFirst=false;s.confirmed=false;s.pt=null;view.area=view.shadow=false;invalidate(0,2,3,5,6,7,8,9);s.boundary=s.road=s.proof='';update();save();return go('plan')}
 if(a==='hit'&&options[+b])return locate(options[+b])
 if(a==='plus'||a==='minus')return zoom(a==='plus'?.75:1.33)
 if(a==='center'){view.c=s.pt||s.center;view.span=52;return paint()}
 if(a==='confirm'&&own){s.confirmed=true;view.siteFirst=false;view.area=hasPump();view.shadow=false
  if(own.id!==data.loadedLot){main.textContent=tr('Kartendaten werden geladen …');return init()}
 }
 if(a==='siteFirst'||a==='chooseAgain'){
  view.siteFirst=a==='siteFirst';refresh()
  if(view.siteFirst){
   $('canvas').focus({preventScroll:true})
   $('.mapFrame').scrollIntoView({block:'nearest'})
  }
  return
 }
 if(a==='editPump'||a==='details')return editor(a==='details')
 if(a==='apply'){
 for(const el of dialog.querySelectorAll('.setbackValues input'))if(!el.reportValidity())return
 
 if(!(num(draft.l)>0)||!Number.isFinite(radius(num(draft.l),+draft.p))){$('#error').textContent=tr("Bitte einen gültigen A2-Wert eingeben.");return}
 if(route==='plan')changePump(draft.id,draft.l,draft.p)
 else {
 if(['kg','cool','class'].some(k=>draft[k]!==s[k]))invalidate(7)
 if(['width','depth','angle'].some(k=>draft[k]!==s[k]))invalidate(8,2)
 if(draft.road!==s.road)invalidate(2)
 if(draft.boundary!==s.boundary)invalidate(8)
 Object.assign(s,draft)
 if(data&&s.pt)update()
 }
 dialog.close()
 }
 if(a==='siteModels')return siteModels()
 if(a==='pickFromCheck'){s.returnToCheck=true;return go('katalog')}
 if(a==='catalog'){if(!models.length)return editor();fitOnly=e.target.closest('#models')!==null&&Number.isFinite(D());return catalog()}
 if(a==='clearFilters'){for(const k of ['q','kw','a2','db','max'])s[k]='';fitOnly=false;save();return catalog()}
 if(a==='catalogPage'){
 const previousPage=catalogPage
 list(+b)
 const buttons=$('.catalogPages')?.querySelectorAll('button')
 const direction=+b>previousPage?1:0
 if(buttons)buttons[buttons[direction].disabled?1-direction:direction].focus({preventScroll:true})
 return
 }
 if(a==='model'){
 const m=model(b)
 if(!m?.dBA_A2||indoor(m))return
 changePump(b,m.dBA_A2,s.p)
 editing=false
 return go(s.returnToCheck?'check':'plan')
 }
 if(a==='compare'){different=false;return comparison()}
 if(a==='answer'){
 s.recheck=s.recheck?.filter(j=>j!==+b);s.a[+b]=c
 if(b==='8')s.a[11]=null
 if(b==='5')s.autoSound=false
 save()
 {
 const y=scrollY;check();window.scrollTo(0,y);document.querySelector('[data-act="'+action+'"]').focus({preventScroll:true})}
 return
 }
 if(a==='step'){s.step=+b;save();return go('check')}
 if(a==='back'&&!(s.step||0))return go(ready()?'plan':'orientierung')
 if(a==='advance'&&s.step===7)return go('unterlagen')
 if(a==='advance'||a==='back'){s.step=(s.step||0)+(a==='advance'?1:-1);scrollTo(0,0)}
 if(a==='next'){if(count()===8)return go('unterlagen');s.step=Math.max(0,topics.findIndex((_,i)=>!complete(i)));save();return go('check')}
 if(a==='forward'||a==='reverse'){quick.reverse=a==='reverse';return render()}
 if(a==='use'){const l=quick.reverse?floor(limit(num(quick.d),+quick.p)):quick.l;if(!(num(l)>0))return;changePump(null,l,quick.p);editing=false;return go('plan')}
 if(a==='share')return sharing()
 if(a==='copyReview'){
  const field=$('#reviewURL')
  field.select()
  try{await navigator.clipboard.writeText(field.value);$('#copied').textContent=bi('Link kopiert.','Lien copié.')}
  catch{$('#copied').textContent=bi('Markierten Link mit Strg+C kopieren.','Copiez le lien avec Ctrl+C.')}
  return
 }
 if(a==='document'){
 if(!data&&s.confirmed)await init()
 const url=pdf(hasPump()?s:{...s,l:'',confirmed:false},data,own,hits,model(s.id),status(),questions,tasks,topics,checked,pending,snapshot(),localOnly)
 dialog.innerHTML=`<h2>${tr("Ihre Unterlagen")}</h2><p>${tr("Entwurf · Besprechen Sie den Plan mit Ihrem Installationsbetrieb. Bei 100 % drucken.")}</p><div class="row"><a class="btn primary" download="Waermepumpenplan.pdf" href="${url}">${tr("PDF herunterladen")}</a>${btn('close',tr("Schliessen"))}</div><iframe title="${tr('PDF-Vorschau')}" src="${url}"></iframe>`;dialog.onclose=()=>URL.revokeObjectURL(url);dialog.showModal();return
 }
 save();render()
}
$('#menu').onclick=()=>$('nav').classList.toggle('open')
window.onhashchange=()=>{dialog.close();if(location.hash!=='#plan')editing=false;render();scrollTo(0,0)}
window.onresize=paint
window.onkeydown=e=>{if(e.key==='Escape'){$('nav').className='';if($('.layerMenu'))$('.layerMenu').open=false}}
render()

}
start()
