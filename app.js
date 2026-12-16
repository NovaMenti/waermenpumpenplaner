import {num,radius,limit,inside,near,assess} from './domain.js'
import {load,labels,measure,neighbours} from './data.js'
import {draw} from './map.js'
import {pdf} from './pdf.js'
const $=q=>document.querySelector(q),main=$('main'),dialog=$('dialog'),key='bern-plan-1'
const fresh=()=>({p:45,l:'50',d:'10',a:[],center:null,address:'',lot:null,pt:null,sort:'dBA_A2',compare:[]})
let s=JSON.parse(localStorage.getItem(key)||'null')||fresh(),models=await fetch('modelle.json').then(r=>r.json()).catch(()=>[]),data,own,hits=[],view={},seq=0,timer,search,route
const save=()=>localStorage.setItem(key,JSON.stringify(s)),esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),fmt=(v,n=2)=>Number.isFinite(v)?v.toFixed(n).replace('.',','):'–',floor=v=>fmt(Math.floor(v*100)/100),R=()=>radius(num(s.l),+s.p),D=()=>hits[0]?.d??NaN
const link=(id,t,cls='')=>`<a class="btn ${cls}" href="#${id}">${t}</a>`,btn=(id,t,c='')=>`<button data-act="${id}" class="${c}">${t}</button>`,input=(id,t,ph='',text=false)=>`<label>${t}<input data-field="${id}" ${text?'':'inputmode="decimal"'} placeholder="${ph}" value="${esc(s[id])}"></label>`
const aue='https://www.weu.be.ch/de/start/themen/klima-energie/energie/energiegesetzgebung/energievorschriften-beim-bauen/meldeverfahren/voraussetzungen.html'
const info=`<details><summary>Quellen und Annahmen</summary>Stand 16.12.2026 · Verfahren ab 01.01.2027. Unabhängige Planungshilfe, keine Baufreigabe. Amtliche Vermessung Kanton Bern (MOPUBE), Kommunale Nutzungsplanung © Gemeinden des Kantons Bern (NUPLA).<p><a href="${aue}" target="_blank">AUE · Voraussetzungen ↗</a> · <a href="https://www.fws.ch/schalldaten-verzeichnis/" target="_blank">FWS ↗</a> · <a href="https://www.agi.dij.be.ch/de/start/kataster/oereb-kataster.html" target="_blank">ÖREB ↗</a></p></details>`
const es=()=>`<label>Empfindlichkeitsstufe am Nachbarstandort<select data-field="p">${[45,50,55].map((p,i)=>`<option value="${p}" ${s.p==p?'selected':''}>ES ${['II','III','IV'][i]} · ${p} dB(A) nachts</option>`).join('')}</select></label><small>ES II ist eine Annahme. III und IV mit Nutzungsplan und Baureglement belegen. ES I und Mischfälle fachlich klären.</small>`
const manual=()=>input('l','Schallleistung A2 in dB(A)')+'<small>Im FWS-Verzeichnis den Wert bei 2 °C und Teillast nach EN 14825 verwenden. Der Flüstermodus ist ein anderer Wert.</small>'+es()
const paths=['M6 5H4V22H20V5H18M9 3H15V7H9ZM8 14L11 17L17 11','M2 6L8 3L16 6L22 3V19L16 22L8 19L2 22ZM8 3V19M16 6V22','M4 2H20V22H4ZM8 6H16V9H8ZM8 13H9M12 13H13M16 13H17M8 17H9M12 17H13M16 17H17']
const icon=i=>`<svg width="27" height="27" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[i]}"/></svg>`
const copy={de:[['orientierung','Brauche ich eine Baubewilligung?','Erfahren Sie, wann eine Meldung genügt und was Sie mit Ihrem Installationsbetrieb klären.','Ablauf ansehen'],['plan','Welche Wärmepumpe passt zu meinem Haus?','Wählen Sie Ihre Adresse, setzen Sie die Pumpe auf der Karte und prüfen Sie den Schallradius.','Standort planen'],['rechner','Wie gross ist der Schallradius?','Berechnen Sie den nötigen Abstand oder den maximalen Schallpegel ohne Adresse.','Schallradius berechnen']],fr:[]}
function home(){
 main.innerHTML=`<section class="hero"><img src="haus.svg" alt=""><div class="tag"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22S4 14 4 9a8 8 0 1 1 16 0Q20 14 12 22Z"/><circle cx="12" cy="9" r="3"/></svg>Kanton Bern</div><h1>Ihre Wärmepumpe<br>einfach planen</h1><p>Prüfen Sie die Voraussetzungen, finden Sie einen geeigneten Standort und berechnen Sie den Schallradius.</p></section>${localStorage.getItem(key)?'<div class="row">'+link(s.last||'plan','Planung fortsetzen')+btn('reset','Zurücksetzen')+'</div>':''}<div class="cards">${copy.de.map(([id,t,p,b],i)=>`<a class="card" href="#${id}"><span class="icon">${icon(i)}</span><h2>${t}</h2><p>${p}</p><b>${b} <span>→</span></b></a>`).join('')}</div><footer><span>ⓘ &nbsp; Unabhängige Planungshilfe für das Meldeverfahren ab 1. Januar 2027</span><a href="#quellen">Quellen und Hinweise ↗</a></footer>`
}
const model=id=>models.find(m=>m.id===id),mr=m=>radius(num(m.dBA_A2),+s.p)
const questions=['Liegt das Wohngebäude (SIA 380/1, Kategorie II) in der Bauzone und dient die Anlage überwiegend der Raumheizung oder dem Warmwasser?','Beträgt das Volumen des Aussengeräts höchstens 2 m³?','Ist der Strassenabstand bzw. die Strassenbaulinie eingehalten?','Sind ein K-Objekt und ein Kulturdenkmal nationaler Bedeutung ausgeschlossen?','Sind Hersteller, Typ und A2-Wert im aktuellen FWS-Verzeichnis bestätigt?','Hält der Kreis den Abstand zu allen fremden Gebäuden und massgebenden Baulinien unbebauter Baugrundstücke ein?','Haben Sie leisere Geräte und andere Standorte geprüft?','Hat eine Fachperson den Brandschutz gemäss VKF und SN EN 378 geprüft?','Ist der kleine kommunale Grenzabstand eingehalten?','Liegt die schriftliche Zustimmung der betroffenen Nachbarschaft vor?','Sind Umgebungsschutz, Ortsbild, Natur, Wald und Gewässerraum geklärt?','Geht es um eine aussen aufgestellte Luft/Luft- oder Luft/Wasser-Wärmepumpe?']
const topics=['Gebäude','Volumen','Abstände','Schutz','FWS-Verzeichnis','Schallradius','Vorsorge','Brandschutz'],groups=[[11,0],[1],[2,8,9],[3,10],[4],[5],[6],[7]],tasks=['Gemeinde nach Bauzone und Gebäudekategorie fragen. Andere Systeme separat klären.','Gerätevolumen im Datenblatt prüfen.','Gemeinde nach Grenz- und Strassenabständen fragen. Zustimmung ersetzt den Strassenabstand nicht.','Schutzinventare mit der Gemeinde prüfen.','Aktuellen Eintrag mit dem Installationsbetrieb abgleichen.','Gemeinde nach Baulinien und Bebaubarkeit fragen.','Alternativen mit dem Installationsbetrieb dokumentieren.','Datenblatt und Aufstellung mit der Brandschutzfachperson klären.']
function status(){
 const v=num(s.volume),a=s.a.slice()
 if(a[5]!=='Nein'&&((s.p!=45&&!s.proof)||data?.missing||s.changed||!s.confirmed||!Number.isFinite(D())||!(R()>0)))a[5]='Unklar'
 if(s.a[11]==='Nein')return {title:'Anderes System separat abklären',fail:[]}
 if(!s.cool||!s.class||!(num(s.kg)>0))a[7]='Unklar'
 if(!s.notes)a[6]='Unklar'
 if(s.a[8]!=='Ja'&&s.a[8]!=='Nein')a[9]='Unklar'
 return assess(a,v,s.confirmed&&D()<R())
}
function equipment(){return `<div class="grid">${input('cool','Kältemittel','',true)}${input('class','Sicherheitsklasse','',true)}${input('kg','Füllmenge in kg')}${input('volume','Volumen in m³')}</div>`}
async function init(){
 const token=++seq,geo=await load(s.center)
 try{await labels(s.center,geo)}catch{geo.noLabels=true}
 if(token!==seq)return
 data=geo;own=s.lot&&data.lot(s.lot)
 view={span:52,c:s.pt||s.center,empty:neighbours(data,own)}
 if(s.version&&s.version!==data.version)s.changed=true
 s.version=data.version
 if(!own||s.pt&&!valid(s.pt))s.pt=null;if(!own)s.confirmed=false
 update()
 render()
}
function valid(pt){return own&&data.lot(pt)?.id===own.id&&!data.houses.some(h=>inside(pt,h.rings))&&Math.max(...pt.map((v,j)=>Math.abs(v-s.center[j])))<90}
function update(){hits=s.pt&&own?measure(data,own,s.pt):[];if(s.pt&&D()>Math.min(...s.pt.map((v,j)=>160-Math.abs(v-s.center[j]))))hits=[]}
function paint(){if($('canvas'))draw($('canvas'),data,s,own,R(),hits,view)}
function move(i){if(!s.pt&&s.confirmed&&own){let best;for(let r=.25;r<80&&!best;r+=.5)for(let j=0;j<32;j++){const pt=[s.lot[0]+r*Math.cos(j*Math.PI/16),s.lot[1]+r*Math.sin(j*Math.PI/16)];if(valid(pt)){best=pt;break}}if(best){place(best);view.c=best;paint()}return}if(s.pt)place([s.pt[0]+[-.1,0,0,.1][i],s.pt[1]+[0,.1,-.1,0][i]])}
function zoom(f){view.span=Math.max(12,Math.min(180,view.span*f));paint()}
let options=[],request=0
function startSearch(){
 if(search)return
 search=new Worker('search.js')
 search.onmessage=({data})=>{
 if(data.id!==request||!$('#suggest'))return
 options=data.options||[]
 $('#suggest').innerHTML=data.error?'Adressverzeichnis nicht verfügbar. Bitte laden Sie die Seite neu.':options.length?options.map(([t],i)=>btn('hit:'+i,esc(t),'wide')).join(''):'Keine Treffer im Kanton Bern. Prüfen Sie Strasse, Hausnummer und Ort.'
 }
 search.postMessage({id:0,q:''})
}
function lookup(q){
 clearTimeout(timer);options=[];const id=++request
 $('#suggest').textContent=''
 if(q.trim().length<3)return
 $('#suggest').textContent='Adresse wird gesucht …'
 timer=setTimeout(()=>search.postMessage({id,q}),180)
}
// Retire only an unconfirmed legacy demonstration, never a chosen project.
if(s.example&&!s.confirmed){s.center=s.lot=s.pt=null;s.address=''}
delete s.example
delete s.saved
let editing=false,mode='',draft,quick={l:s.l,p:s.p,d:s.d,reverse:false},different=false,fitOnly=false
const checked=i=>groups[i].filter(j=>j!==9||s.a[8]==='Nein')
const complete=i=>checked(i).every(j=>s.a[j])
const count=()=>topics.filter((_,i)=>complete(i)).length
const ready=()=>s.confirmed&&s.pt&&own
const pump=()=>esc(model(s.id)?.model||'Manueller Schallwert')
const level=()=>({45:'II',50:'III',55:'IV'}[s.p])
const pencil=(id,name)=>`<button class="pen" data-act="${id}" aria-label="${name}" title="${name}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 16L16 4Q18 2 20 4T20 8L8 20L3 21Z M14 6L18 10"/></svg></button>`
function steps(active){
 return '<div class="steps">'+['Adresse','Standort & Modell','Vorprüfung','Unterlagen'].map((t,i)=>{
 const done=[s.center,s.confirmed&&s.pt,count()===8&&!topics.some((_,j)=>pending(j)),false][i]
 return `<button data-act="stage:${i}" class="${i===active?'current':done?'done':''}" ${i===active?'aria-current="step"':''}><span>${done&&i!==active?'✓':i+1}</span>${t}</button>`
 }).join('')+'</div>'
}
function orientation(){
 main.innerHTML=`<section class="paper guide"><div class="tag">Orientierung · Kanton Bern</div><h1>Brauche ich eine Baubewilligung?</h1>
 <p class="lead">Für eine Luftwärmepumpe im Freien kann ab 1. Januar 2027 eine Meldung genügen. Dafür müssen alle acht Voraussetzungen des Kantons erfüllt sein. Der Schall ist eine davon.</p>
 <h2>So gehen Sie vor</h2>
 <div class="guideRow"><span>1</span><div><h3>Sie wählen den Standort</h3><p>Geben Sie die Adresse ein und setzen Sie die Pumpe auf der Karte. Sie sehen, ob der Abstand zum nächsten Nachbarhaus für den Schallradius reicht.</p></div></div>
 <div class="guideRow"><span>2</span><div><h3>Sie klären die offenen Fragen gemeinsam</h3><p>Ihr Installationsbetrieb prüft Gerät, Schall und Brandschutz. Die Gemeinde hilft bei Bauzone, Abständen und Schutzvorschriften. Was Sie noch nicht wissen, lassen Sie offen.</p></div></div>
 <div class="guideRow"><span>3</span><div><h3>Sie nehmen die Unterlagen mit</h3><p>Das PDF enthält Ihre Angaben, offene Punkte und den Lageplan, sobald Sie einen Standort gesetzt haben. Die Gemeinde entscheidet über das Verfahren.</p></div></div>
 <div class="guideActions">${link('plan',s.center?'Zu meiner Karte →':'Mit der Adresse starten →','primary')}${link('check','Freiwillige Checkliste öffnen','plain')}</div>
 <small><a href="${aue}" target="_blank" rel="noopener">Alle acht Voraussetzungen beim Kanton Bern ↗</a></small></section>`
}
const toggle=(id,title,on)=>`<label class="toggle"><input type="checkbox" data-toggle="${id}" ${on?'checked':''}>${title}</label>`
const indoor=m=>/Innenaufstellung/i.test(m.model)
const choose=m=>indoor(m)?'<small>Nur innen</small>':s.id===m.id?'<span class="chosen">✓ Im Plan</span>':btn('model:'+m.id,'Auswählen')
function address(){
 main.innerHTML=steps(0)+`<section class="paper address"><div class="tag">Schritt 1 von 4</div><h1>Wo steht Ihr Haus?</h1><p>Wählen Sie eine Adresse. Im nächsten Schritt bestätigen Sie das Grundstück auf der Karte.</p>
 ${count()?'<p class="note">Ihre Vorprüfung bleibt gespeichert. '+count()+' von 8 Themen beantwortet.</p>':''}
 <label>Adresse im Kanton Bern<input id="address" autocomplete="off" placeholder="Strasse, Hausnummer, Ort"></label><div id="suggest" aria-live="polite"></div>

 ${s.center?'<div class="row">'+btn('resume','Zurück zu '+esc(s.address),'primary')+'</div>':''}
 </section>`
 startSearch()
 $('#address').oninput=e=>lookup(e.target.value)
}
function invalidate(...indices){for(const j of indices)if(s.a[j])s.a[j]='Unklar'}
function locate([address,x,y]){
 if(!Number.isFinite(x+y)){ $('#error').textContent='Bitte beide Koordinaten in Metern eingeben.';return }
 if(s.confirmed&&!confirm('Grundstück und Standort ersetzen? Angaben zum bisherigen Standort müssen Sie erneut prüfen.'))return
 if(s.confirmed){invalidate(0,2,3,5,6,7,8,9,10);s.proof=s.road=''}
 Object.assign(s,{address,center:[x,y],lot:[x,y],pt:null,confirmed:false,changed:false,version:null})
 editing=false;hits=[];own=null;data=null;dialog.close();save();render()
}
function plan(){
 main.innerHTML=steps(1)+`<div class="plan"><section class="panel side">
 <div class="split"><div><small>Ihr Gebäude</small><h3>${esc(s.address)}</h3><div id="lot"></div></div>${pencil('editAddress','Adresse oder Parzelle ändern')}</div>
 <hr>${!s.confirmed?`<h2>Stimmt das Grundstück?</h2><p>Die Karte schlägt das grün markierte Grundstück vor. Falls es nicht stimmt, tippen Sie auf die richtige Parzelle.</p>${btn('confirm','Parzelle bestätigen →','primary wide')}`:`
 <h2>Standort festlegen</h2><p>Tippen Sie im Freien auf Ihr Grundstück. Den Punkt können Sie jederzeit verschieben.</p>
 <div class="split device"><div><small>Ihre Wärmepumpe</small><h3>${pump()}</h3><span>${esc(s.l)} dB(A) · ES ${level()} · Radius ${fmt(R())} m</span></div>${pencil('editPump','Wärmepumpe bearbeiten')}</div>
 <div id="stats" aria-live="polite"></div>
 <div id="models"></div>`}
 <div id="layerNote" role="status"></div><div id="notice" role="status" class="error"></div><div id="missing"></div>
 ${s.confirmed?`<details class="help"><summary>Was muss die Gemeinde noch klären?</summary><p>Der Abstand zum nächsten Gebäude ist nur ein Teil der Prüfung. Fragen Sie die Gemeinde, wo auf leeren Grundstücken gebaut werden darf und welche Abstände zu Strassen und Grenzen gelten.</p>
 ${view.empty.length?'Grundstücke ohne erkanntes Gebäude in der Nähe: '+[...new Set(view.empty.map(l=>esc(l.nummer)))].join(', ')+'. ':''}
 ${data.lines.length?'Violette Linien zeigen mögliche Baugrenzen. ':''}Die Empfindlichkeitsstufe (ES) bestimmt den zulässigen Lärm. Prüfen Sie die Einstellung mit der Gemeinde.</details>
 <div class="next">${btn('next',count()===8?'Zu den Unterlagen →':'Zur freiwilligen Checkliste →','primary wide')}${count()<8?link('unterlagen','Direkt zu den Unterlagen','plain wide'):''}</div>`:''}</section>
 <div class="map"><canvas tabindex="0" aria-label="Standortkarte. Pfeiltasten verschieben die Pumpe."></canvas><div class="layers">${s.confirmed?'<details class="layerMenu"><summary>Kartenoptionen</summary>'+toggle('area','Flächensuche',view.area)+toggle('shadow','Abschirmung',view.shadow)+'</details>':''}</div><div class="tools">${btn('plus','+')}${btn('minus','−')}${btn('center','◎')}</div><div class="legend">↑ N &nbsp; ${s.confirmed?'<b style="color:#305ba1">━ Nächste Fassade</b> &nbsp; ◯ Schallradius · ':''}AV Bern · Gemeinden BE · © swisstopo</div></div></div>`
 const c=$('canvas')
 let drag
 c.onpointerdown=e=>{if($('.layerMenu'))$('.layerMenu').open=false;c.setPointerCapture(e.pointerId);drag=[e.offsetX,e.offsetY,view.c,s.pt&&Math.hypot(...view.world(e.offsetX,e.offsetY).map((v,i)=>v-s.pt[i]))<view.span*25/Math.min(c.clientWidth,c.clientHeight)]}
 c.onpointermove=e=>{if(!drag)return;const [x,y,o,p]=drag
 if(p&&s.confirmed)place(view.world(e.offsetX,e.offsetY))
 else{const k=view.span/Math.min(c.clientWidth,c.clientHeight);view.c=[o[0]+(x-e.offsetX)*k,o[1]+(e.offsetY-y)*k];paint()}}
 c.onpointerup=e=>{if(drag&&Math.hypot(e.offsetX-drag[0],e.offsetY-drag[1])<5)place(view.world(e.offsetX,e.offsetY));drag=null}
 c.onpointercancel=()=>drag=null
 c.onwheel=e=>{e.preventDefault();zoom(e.deltaY<0?.82:1.22)}
 c.onkeydown=e=>{const i=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].indexOf(e.key);if(i>=0){e.preventDefault();move(i)}}
 refresh()
}
function refresh(){
 update()
 $('#lot').innerHTML=own?'Parzelle '+esc(own.nummer)+(own.numbers?.size?'<br>Hausnummer'+(own.numbers.size>1?'n':'')+' '+esc([...own.numbers].sort((a,b)=>a.localeCompare(b,'de',{numeric:true})).join(', ')):''):'Keine Parzelle ausgewählt'
 $('#missing').innerHTML=data.missing||!own||s.changed?'<div class="warn">Kartendaten unvollständig oder geändert. Prüfen Sie die Adresse und die Grundstücksgrenzen. <a href="#rechner">Zum Rechner</a></div>':''
 if(data.noLabels)$('#missing').insertAdjacentHTML('beforeend','<small>Adressbeschriftung nicht verfügbar.</small>')
 if(!s.confirmed){$('[data-act=confirm]').disabled=!own;paint();return}
 const d=D(),r=R(),ok=d>=r
 $('#stats').innerHTML=!s.pt?'<p class="note">Setzen Sie den Punkt, um den Abstand zu messen.</p>':!Number.isFinite(d)?'<p class="warn">Keine zuverlässige Entfernung im Kartenausschnitt.</p>':`<div class="measurement ${ok?'':'short'}"><b>${ok?'Der Abstand reicht für den Schallradius.':'Der Abstand ist zu klein.'}</b><div class="metrics"><div><small>Nächste Fassade</small><strong>${fmt(d)} m</strong></div><div><small>${ok?'Reserve':'Es fehlen'}</small><strong>${fmt(Math.abs(d-r))} m</strong></div></div>Parzelle ${hits.map(h=>h.h.owner?.nummer||'unbekannt').join(', ')} · max. ${floor(limit(d,+s.p))} dB(A)${Math.abs(d-r)<.3?'<br>Grenzfall – Messung prüfen.':''}</div>`
 $('#models').innerHTML=models.length?btn('catalog',Number.isFinite(d)?models.filter(m=>!indoor(m)&&mr(m)<=d).length+' von '+models.length+' Modelle passen zum Abstand →':'Wärmepumpe auswählen →','plain wide'):''
 $('#layerNote').textContent=[view.area?'Grün zeigt mögliche Mittelpunkte, Orange zu wenig Abstand. Gepunktete Flächen bleiben zu prüfen.':'',view.shadow?'Grau zeigt den geometrischen Schatten. Der Schallradius bleibt gleich.':''].join(' ').trim()
 $('[data-act=next]').disabled=!s.pt
 paint()
}
function place(pt){
 $('#notice').textContent=''
 if(!s.confirmed){own=data.lot(pt);view.empty=neighbours(data,own);s.lot=pt;s.pt=null}
 else if(valid(pt)){if(s.pt)invalidate(2,5,6,7,8,9);s.pt=pt}
 else{$('#notice').textContent='Bitte innerhalb des Grundstücks im Freien wählen, höchstens 90 m vom Suchpunkt.';return}
 save();refresh()
}
function check(){
 const i=s.step||0,progress=count()
 main.innerHTML=(ready()?steps(2):'<div class="checkIntro"><a href="#orientierung">← Ablauf</a><a href="#plan">'+(s.center?'Zur Karte':'Mit der Adresse starten')+' →</a></div>')+`<div class="review"><aside class="paper"><div class="split"><h3>Vorprüfung</h3><b>${progress} / 8</b></div><progress max="8" value="${progress}"></progress><small class="openItems">${topics.filter((_,j)=>pending(j)).length} Themen noch zu klären</small>
 <div class="outline">${topics.map((t,j)=>btn('step:'+j,'<span>'+(complete(j)?pending(j)?'…':'✓':j+1)+'</span>'+t,i===j?'active':'')).join('')}</div></aside>
 <section class="paper sheet"><div class="tag">Thema ${i+1} von 8 · freiwillig</div><h1>${topics[i]}</h1>
 <p>${i===0?'Sie müssen die Fachfragen nicht selbst beantworten. Lassen Sie Unbekanntes offen und nehmen Sie die Checkliste zum Installationsbetrieb mit.':tasks[i]}</p>
 ${i===5?'<div class="note">'+(ready()?'Gemessener Abstand '+fmt(D())+' m · Radius '+fmt(R())+' m. Baulinien separat prüfen.':'Sie können zuerst den Standort auf der Karte prüfen. Ihre Antworten bleiben erhalten.')+' <a href="#plan">Zum Standort →</a></div>':''}
 ${i===4?'<p>'+pump()+' · '+esc(s.l)+' dB(A) · <a href="https://www.fws.ch/schalldaten-verzeichnis/" target="_blank">FWS öffnen ↗</a></p>':''}
 ${checked(i).map(j=>`<fieldset><legend>${questions[j]}</legend><div class="answers">${['Ja','Nein','Unklar'].map(t=>btn('answer:'+j+':'+t,t,s.a[j]===t?'selected':'')).join('')}</div></fieldset>`).join('')}
 ${i===1?input('volume','Volumen laut Datenblatt in m³'):i===7?equipment():i===6?input('notes','Welche Alternativen haben Sie geprüft?','Modell oder Standort und Begründung',true):''}
 <div id="feedback"></div>
 <div class="split foot">${btn('back',i?'← Zurück':ready()?'← Zur Karte':'← Zum Ablauf','plain')}${btn('advance',i===7?'Ergebnis ansehen →':'Weiter →','primary')}</div>
 <small>Fehlende Angaben bleiben offen. <a href="#unterlagen">Bisherige Antworten ansehen</a></small></section></div>`
 const nav=$('.outline'),item=$('.outline .active');nav.scrollLeft=item.offsetLeft-nav.offsetLeft-12
 feedback()
}
function feedback(){
 const a=status()
 $('#feedback').innerHTML=a.fail.length||s.a[11]==='Nein'?'<div class="warn">'+a.title+' · '+a.fail.join(', ')+' Bitte mit der Gemeinde klären.</div>':''
}
function report(){
 const a=status(),has=ready(),started=s.a.some(Boolean)
 main.innerHTML=(ready()?steps(3):'')+`<section class="paper report"><div class="tag">${ready()?'Schritt 4 von 4':'Vorprüfung'} · Entwurf</div><div class="split reportHead"><h1>Ihre Unterlagen</h1>${btn('document','PDF-Vorschau','primary')}</div>
 <div class="note"><h3>${started||a.fail.length?a.title:'Vorprüfung noch nicht ausgefüllt'}</h3>
 ${a.fail.length?'Grund: '+a.fail.join(', ')+'. Besprechen Sie das Baugesuch mit der Gemeinde.':!has?'Ergänzen Sie den Standort für einen massstäblichen Lageplan. Ihre Antworten bleiben gespeichert.':'Besprechen Sie offene Punkte mit Ihrer Gemeinde und dem Installationsbetrieb.'}</div>
 <div class="split"><h2>Standort und Wärmepumpe</h2>${link('plan',has?'Bearbeiten':'Standort ergänzen →',has?'plain':'primary')}</div>
 <p>${has?esc(s.address)+' · Parzelle '+own.nummer+'<br>'+pump()+' · '+esc(s.l)+' dB(A) · ES '+level()+'<br>Schallradius '+fmt(R())+' m · Abstand zur Fassade '+fmt(D())+' m':'Noch kein Lageplan vorhanden.'}</p>
 ${has?btn('details','Gerätemasse und Nachweise ergänzen','soft'):''}
 <hr><div class="split"><h2>Vorprüfung</h2><b>${count()} von 8 Themen beantwortet</b></div>
 ${topics.map((t,i)=>`<div class="reportLine"><div><b>${i+1}. ${t}</b>${checked(i).map(j=>'<div class="answerLine"><span>'+questions[j]+'</span><strong>'+(s.a[j]||'Offen')+'</strong></div>').join('')}${pending(i)?'<small>Zu klären · '+tasks[i]+'</small>':''}</div>${pencil('step:'+i,t+' bearbeiten')}</div>`).join('')}
 <div class="row">${btn('document','PDF-Vorschau','primary')}${link('check','Vorprüfung bearbeiten')}</div><small>Keine automatische Einreichung bei eBau. Die Gemeinde entscheidet über das Verfahren.</small>${info}</section>`
}
function pending(i){
 return checked(i).some(j=>s.a[j]!=='Ja'&&!(j===8&&s.a[8]==='Nein'&&s.a[9]==='Ja'))||[false,!(num(s.volume)<=2),false,false,false,!ready()||!Number.isFinite(D())||D()<R()||data?.missing||s.changed||s.p!=45&&!s.proof,!s.notes,!s.cool||!s.class||!(num(s.kg)>0)][i]
}
function modal(title,body,wide=false){
 dialog.className=wide?'large':''
 dialog.innerHTML=`<div class="split"><h2>${title}</h2><button aria-label="Schliessen" data-act="close" class="plain close">×</button></div>${body}<div id="error" role="alert" class="error"></div>`
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
function withState(state,fn){const original=s;try{s=state;return fn()}finally{s=original}}
function editor(details=false){
 draft={...s};mode='edit'
 modal(details?'Gerät und Nachweise':'Ihre Wärmepumpe',`
 ${details?'':`<div class="split device"><b>${pump()}</b>${models.length?btn('catalog','Modell auswählen'):'<a target="_blank" rel="noopener" href="https://www.fws.ch/schalldaten-verzeichnis/">FWS-Verzeichnis ↗</a>'}</div>${manual()}`}
 ${details?`<div class="grid">${input('width','Breite in m')}${input('depth','Tiefe in m')}${input('angle','Drehung ab Ost in °')}${input('road','Strassenabstand in m')}</div>${input('proof','Nachweis der Empfindlichkeitsstufe','',true)}${equipment()}`:''}
 <div class="row">${btn('close','Abbrechen')}${btn('apply','Speichern','primary')}</div>`)
}
const power=(m,k)=>Number.isFinite(num(m[k]))?fmt(num(m[k]))+' kW':'Unbekannt'
function catalog(){
 mode='catalog'
 const body=`<p>„Auswählen“ übernimmt ein Modell in Ihren Plan. Für den Vergleich markieren Sie zwei bis vier Geräte links.</p>
 <div class="searchRow">${input('q','Hersteller oder Modell','Modell suchen …',true)}</div>
 <details id="filters"><summary>Weitere Filter</summary><div class="grid">${input('kw','Min. kW A−7/W35')}${input('a2','Min. kW A2-Teillast')}${input('db','Max. A2 dB(A)')}${input('max','Max. Radius in m')}</div><label>Aufsteigend sortieren<select data-field="sort">${Object.entries({dBA_A2:'Schallleistung',kW_A2:'A2-Teillast',kW_max_Aminus7_W35:'Maximum A−7/W35'}).map(([k,t])=>`<option value="${k}" ${s.sort===k?'selected':''}>${t}</option>`).join('')}</select></label>${btn('clearFilters','Filter löschen','plain')}</details>
 <div id="bar"></div><div id="list"></div><small><a href="https://www.fws.ch/schalldaten-verzeichnis/" target="_blank" rel="noopener">FWS-Schalldatenverzeichnis ↗</a> · Stichprobe vom 16.12.2026 · Aufstellungsart und Heizleistung mit dem Betrieb prüfen.</small>`
 if(route==='katalog')dialog.close();if(route==='katalog')main.innerHTML='<section class="paper catalog"><h1>Wärmepumpen auswählen</h1>'+body+'</section>'
 else modal('Wärmepumpen auswählen',body,true)
 if(s.kw||s.a2||s.db||s.max)$('#filters').open=true
 list()
}
function list(){
 const d=D();if(!Number.isFinite(d))fitOnly=false
 const ms=models.filter(m=>(m.producer+' '+m.model).toLowerCase().includes((s.q||'').toLowerCase())&&(!s.kw||num(m.kW_max_Aminus7_W35)>=num(s.kw))&&(!s.a2||num(m.kW_A2)>=num(s.a2))&&(!s.db||num(m.dBA_A2)<=num(s.db))&&(!s.max||mr(m)<=num(s.max))&&(!fitOnly||!indoor(m)&&mr(m)<=d)).sort((a,b)=>(num(a[s.sort])||Infinity)-(num(b[s.sort])||Infinity))
 $('#bar').innerHTML=`<div class="split"><b>${ms.length} Modelle · ES ${level()}</b>${Number.isFinite(d)?toggle('fit','Nur passende Modelle',fitOnly):''}<button class="primary" data-act="compare" ${s.compare.length<2?'disabled':''}>Vergleichen (${s.compare.length}/4)</button></div>`
 $('#list').innerHTML=ms.length?`<table><thead><tr><th>Vergleich</th><th>Modell</th><th>A2</th><th>Radius</th><th>Max. A−7/W35</th><th></th></tr></thead><tbody>${ms.map(m=>`<tr><td><input type="checkbox" aria-label="${esc(m.model)} vergleichen" data-mark="${m.id}" ${s.compare.includes(m.id)?'checked':s.compare.length===4?'disabled':''}></td><td><b>${esc(m.model)}</b><small>${esc(m.producer)}</small></td><td>${esc(m.dBA_A2)} dB(A)${num(m.dBA_A2)<num(s.l)?'<small>↓ Leiser</small>':''}</td><td>${fmt(mr(m))} m${Number.isFinite(d)&&!indoor(m)?'<small>'+(mr(m)<=d?'Passt':'Zu gross')+'</small>':''}</td><td>${power(m,'kW_max_Aminus7_W35')}</td><td>${choose(m)}</td></tr>`).join('')}</tbody></table>`:'<p>Keine Treffer. Filter anpassen oder den A2-Wert manuell eingeben.</p>'
}
function comparison(){
 const ms=s.compare.map(model).filter(Boolean)
 const rows=[['Hersteller',m=>m.producer],['Schallleistung A2',m=>m.dBA_A2+' dB(A)'],['Schallradius',m=>fmt(mr(m))+' m'],['A2-Teillast',m=>power(m,'kW_A2')],['Maximum A−7/W35',m=>power(m,'kW_max_Aminus7_W35')],['ErP',m=>m.dBA_ErP?m.dBA_ErP+' dB(A)':'Unbekannt'],['Flüstermodus',m=>m.dBA_quiet?m.dBA_quiet+' dB(A)':'Unbekannt']]
 if(Number.isFinite(D()))rows.push(['Reserve am Standort',m=>fmt(D()-mr(m))+' m'])
 const values=rows.map(([name,get])=>[name,...ms.map(get)]).filter(row=>!different||new Set(row.slice(1)).size>1)
 modal('Modellvergleich',`<div class="split">${btn('catalog','← Zur Auswahl','plain')}${toggle('diff','Nur Unterschiede',different)}</div><div class="scroll"><table class="comparison" style="--cols:${ms.length}"><thead><tr><th>Eigenschaft</th>${ms.map(m=>'<th>'+esc(m.model)+'</th>').join('')}</tr></thead><tbody>${values.map(row=>'<tr>'+row.map(v=>'<td>'+esc(v)+'</td>').join('')+'</tr>').join('')}<tr><td>Für den Plan</td>${ms.map(m=>'<td>'+choose(m)+'</td>').join('')}</tr></tbody></table></div>${!values.length?'<p>Alle angezeigten Eigenschaften sind gleich.</p>':''}`,true)
}
function calculator(){
 main.innerHTML=`<div class="wrap panel"><h2>Schallradius berechnen</h2><p>Die Rechnung bleibt getrennt, bis Sie den Wert in Ihren Plan übernehmen.</p><div class="row">${btn('forward','Pegel → Radius',!s.reverse?'selected':'')}${btn('reverse','Radius → Pegel',s.reverse?'selected':'')}</div>${s.reverse?input('d','Verfügbare Distanz in m')+es():manual()}<div id="result" aria-live="polite"></div><div class="row">${btn('use','Im Planer verwenden','primary')}${models.length?link('katalog','Zum Katalog'):''}</div>${info}</div>`;calc()
}
function calc(){
 let n=s.reverse?num(s.d):num(s.l),value=s.reverse?limit(n,+s.p):R()
 $('#result').innerHTML=`<div class="result">${n>0&&Number.isFinite(value)?(s.reverse?'Maximale Schallleistung A2':'Erforderlicher Schallradius')+'<div class="big">'+(s.reverse?floor(value)+' dB(A)':fmt(value)+' m')+'</div>Formelrechnung · Bei knappen Abständen Messunsicherheit prüfen.':'Bitte einen positiven Wert eingeben.'}</div>`
}
function go(id){
 if(dialog.open)dialog.close()
 if(route===id){render();scrollTo(0,0)}else location.hash=id
}
function render(){
 if(!dialog.open)dialog.replaceChildren()
 request++;clearTimeout(timer);route=location.hash.slice(1)||'start'
 $('nav').className=''
 $('nav').innerHTML=[['start','Start'],['plan','Meine Planung'],['katalog','Modelle'],['rechner','Schallrechner']].map(([v,t])=>`<a class="${route===v||v==='plan'&&['check','unterlagen'].includes(route)?'active':''}" href="#${v}">${t}</a>`).join('')
 if(['plan','check','unterlagen'].includes(route)&&(s.center||s.a.some(Boolean)||s.id)){s.last=route;save()}
 if(!data&&s.center&&['plan','check','unterlagen','katalog'].includes(route)&&!(editing&&route==='plan')){main.innerHTML='Kartendaten werden geladen …';init();return}
 if(route==='plan'){if(editing||!s.center)address();else plan()}
 else if(route==='orientierung')orientation()
 else if(route==='check')check()
 else if(route==='unterlagen')report()
 else if(route==='rechner')withState(quick,calculator)
 else if(route==='katalog'){if(!models.length){main.innerHTML='<div class="paper wrap"><h2>Katalog nicht geladen</h2><p>Bitte laden Sie die Seite erneut oder geben Sie den Schallwert manuell ein.</p>'+link('rechner','Zum Schallrechner')+'</div>';return}fitOnly=false;catalog()}
 else if(route==='quellen')main.innerHTML='<div class="wrap panel"><h2>Quellen und Hinweise</h2>'+info.replace('<details>','<details open>')+'Eingaben bleiben in diesem Browser. Adresssuche, Hausnummern und Strassennamen basieren auf den amtlichen Gebäudeadress- und Strassenverzeichnissen von swisstopo. Die Suche läuft lokal. Der Katalog enthält eine Auswahl von 75 Modellen aus dem FWS-Schalldatenverzeichnis vom 16.12.2026. Prüfen Sie die aktuellen Herstellerangaben vor der Meldung.<p>Die Gemeinde prüft Meldungen über eBau. Keine automatische Übermittlung.</p>'+btn('reset','Alle Eingaben löschen')+'</div>'
 else home()
}
document.oninput=e=>{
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
 if(id){s.compare=e.target.checked?[...s.compare,id]:s.compare.filter(v=>v!==id);save();list();return}
 if(!k)return
 if(dialog.open&&mode==='edit'){draft[k]=e.target.value;if(k==='l')draft.id=null;return}
 if(route==='rechner'){quick[k]=e.target.value;withState(quick,calc);return}
 s[k]=e.target.value
 if($('#list'))list()
 if(route==='check')feedback()
 save()
}
function changePump(id,l,p){
 if(s.id!==id||s.l!==l){
 invalidate(1,4,5,6,7)
 for(const k of ['width','depth','angle','kg','cool','class','volume'])s[k]=''
 }
 if(+s.p!==+p){invalidate(5);s.proof=''}
 Object.assign(s,{id,l,p});save()
}
document.onclick=async e=>{
 const action=e.target.closest('[data-act]')?.dataset.act
 if(!action)return
 const [a,b,c]=action.split(':')
 if(a==='reset'){if(confirm('Alle lokal gespeicherten Eingaben löschen?')){localStorage.removeItem(key);history.replaceState(null,'',location.pathname);location.reload()}return}
 if(a==='close')return dialog.close()
 if(a==='stage'){editing=b==='0';return go(['plan','plan','check','unterlagen'][b])}
 if(a==='resume'){editing=false;return go('plan')}
 if(a==='editAddress')return modal('Grundstück bearbeiten',`<p>${esc(s.address)}</p><div class="row">${btn('newAddress','Andere Adresse suchen')}${btn('reselect','Parzelle neu wählen')}</div><small>Bei einer neuen Auswahl setzen Sie den Standort erneut.</small>`)
 if(a==='newAddress'){editing=true;return go('plan')}
 if(a==='reselect'){s.confirmed=false;s.pt=null;view.area=view.shadow=false;invalidate(0,2,3,5,6,7,8,9,10);s.road=s.proof='';update();save();return go('plan')}
 if(a==='hit'&&options[+b])return locate(options[+b])
 if(a==='plus'||a==='minus')return zoom(a==='plus'?.75:1.33)
 if(a==='center'){view.c=s.pt||s.center;view.span=52;return paint()}
 if(a==='confirm'&&own)s.confirmed=true
 if(a==='editPump'||a==='details')return editor(a==='details')
 if(a==='apply'){
 if(!(num(draft.l)>0)||!Number.isFinite(radius(num(draft.l),+draft.p))){$('#error').textContent='Bitte einen gültigen A2-Wert eingeben.';return}
 if(route==='plan')changePump(draft.id,draft.l,draft.p)
 else Object.assign(s,draft)
 dialog.close()
 }
 if(a==='catalog'){fitOnly=e.target.closest('#models')!==null&&Number.isFinite(D());return catalog()}
 if(a==='clearFilters'){for(const k of ['q','kw','a2','db','max'])s[k]='';fitOnly=false;save();return catalog()}
 if(a==='model'){changePump(b,model(b).dBA_A2,s.p);editing=false;return go('plan')}
 if(a==='compare'){different=false;return comparison()}
 if(a==='answer'){
 s.a[+b]=c;if(b==='8'&&c!=='Nein')s.a[9]=null
 save()
 if(b==='8')check()
 else{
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
 if(a==='document'){
 if(!data&&s.confirmed)await init()
 const url=pdf(s,data,own,hits,model(s.id),status(),questions,tasks,s.compare.map(model).filter(Boolean),topics,checked,pending)
 dialog.innerHTML=`<h2>Ihre Unterlagen</h2><p>Entwurf · Besprechen Sie den Plan mit Ihrem Installationsbetrieb. Bei 100 % drucken.</p><div class="row"><a class="btn primary" download="Waermepumpenplan.pdf" href="${url}">PDF herunterladen</a>${btn('close','Schliessen')}</div><iframe title="PDF-Vorschau" src="${url}"></iframe>`;dialog.onclose=()=>URL.revokeObjectURL(url);dialog.showModal();return
 }
 save();render()
}
$('#menu').onclick=()=>$('nav').classList.toggle('open')
window.onhashchange=()=>{dialog.close();if(location.hash!=='#plan')editing=false;render();scrollTo(0,0)}
window.onresize=paint
window.onkeydown=e=>{if(e.key==='Escape'){$('nav').className='';if($('.layerMenu'))$('.layerMenu').open=false}}
render()
