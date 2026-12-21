// Key by exact manufacturer and type, not by the transient catalogue index.
const entries=new Map()
function propane(producer,types,url){
 for(const [name,kg] of Object.entries(types))entries.set(producer+'|'+name,{cool:'R290',class:'A3',kg,url})
}
propane('alpha innotec  c/o ait-Schweiz AG',{'alpha innotec, Hybrox 11':'1,60','alpha innotec, Hybrox 16':'1,90'},'https://www.alpha-innotec.ch/fileadmin/content/documents/deutsch/03%20Luft-Wasser%20Aussen/07%20Betriebsanleitungen/83026300_DE_Hybrox_11_16.pdf')
propane('Lambda Schweiz GmbH',Object.fromEntries(['EU10L','EU13L','EU15L','EU20L','EU35L'].map((type,i)=>['Lambda Schweiz GmbH, Lambda Eureka, '+type,['1,4','1,4','1,5','2,2','4,9'][i]])),'https://www.lambda-wp.at/fileadmin/userdaten/docs/downloads/eu-l_serie/DE_20251210_TEC-Datenblatt_3.pdf#page=3')
propane('Vaillant GmbH',{'aroTHERM plus VWL 55/8.1':'0,60','aroTHERM plus VWL 75/8.1':'0,90','aroTHERM plus VWL 105/8.1':'1,30','aroTHERM plus VWL 125/8.1':'1,30'},'https://www.vaillant.ch/de/produkte/arotherm-plus-8-1/')
propane('alpha innotec  c/o ait-Schweiz AG',{
 'alpha innotec, Hybrox 5':'1,00','alpha innotec, Hybrox 8':'1,30','alpha innotec, Hybrox 21':'2,30',
 'alpha innotec, Hybrox SE 5':'0,50','alpha innotec, Hybrox SE 8':'0,80','alpha innotec, Hybrox SE 11':'1,10','alpha innotec, Hybrox SE 14':'1,60'
},'https://www.alpha-innotec.ch/fileadmin/content/marketing/alira/Fly_Hybrox-Serie_de_web.pdf#page=8')
propane('Nibe Wärmetechnik c/o ait-Schweiz AG',{
 'NIBE, Helox SE 5':'0,50','NIBE, Helox SE 8':'0,80','NIBE, Helox SE 11':'1,10','NIBE, Helox SE 14':'1,60'
},'https://www.nibe.eu/download/18.1eeb10f19c59bc954838f/1771840707758/FLY_Helox-SE_de_web.pdf#page=2')
entries.set('Nibe Wärmetechnik c/o ait-Schweiz AG|NIBE, LA 30',{cool:'R448A',class:'A1',kg:'10,00',url:'https://www.nibe.eu/download/18.6fb9297019a2f43e14ccc/1761811696065/FLY_NIBE_LA30_DE_web.pdf#page=2'})
export const technical=m=>m&&entries.get(m.producer+'|'+m.model)

export function extract(rows){
 const cool=new Set(),kg=new Set(),classes=new Set()
 let ambiguous=false
 for(const line of rows){
  if(/kältemittel|fluide frigorigène|réfrigérant|refrigerant/i.test(line))
   for(const m of line.matchAll(/\bR[ -]?(\d{2,4}[a-z]?)\b/gi))cool.add('R'+m[1].toUpperCase())
  if(/sicherheits(?:klasse|gruppe)|(?:classe|groupe) de sécurité|safety class/i.test(line))
   for(const m of line.matchAll(/\b[AB][123]L?\b/g))classes.add(m[0])
  if(/füllmenge|kältemittelmenge|quantité de remplissage|charge (?:de |en )?(?:fluide|réfrigérant|frigorigène)|refrigerant charge/i.test(line)&&/\bkg\b/i.test(line)){
   const values=line.replace(/\bR[ -]?\d+[a-z]?\b/gi,'').match(/\d+(?:[.,]\d+)?/g)||[]
   if(values.length>1)ambiguous=true
   if(values.length===1&&Number(values[0].replace(',','.'))>0)kg.add(values[0].replace('.',','))
  }
 }
 const out={}
 if(cool.size===1)out.cool=[...cool][0]
 if(classes.size===1)out.class=[...classes][0]
 if(out.cool==='R290'&&!classes.size)out.class='A3'
 if(!ambiguous&&kg.size===1&&cool.size<=1)out.kg=[...kg][0]
 return out
}
export async function readSheet(file){
 if(file.size>25000000)throw Error('size')
 const lib=await import('./pdf.min.mjs')
 lib.GlobalWorkerOptions.workerSrc=new URL('./pdf.worker.min.mjs',import.meta.url).href
 const pdf=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,useSystemFonts:true}).promise
 try{
  const rows=[]
  if(pdf.numPages>120)throw Error('pages')
  for(let n=1;n<=pdf.numPages;n++){
   const page=await pdf.getPage(n)
   const lines=new Map()
   for(const item of (await page.getTextContent()).items){
    if(!item.str?.trim())continue
    const y=Math.round(item.transform[5])
    const key=[...lines.keys()].find(v=>Math.abs(v-y)<3)??y
    if(!lines.has(key))lines.set(key,[])
    lines.get(key).push(item)
   }
   for(const items of lines.values())rows.push(items.sort((a,b)=>a.transform[4]-b.transform[4]).map(v=>v.str).join(' '))
  }
  return extract(rows)
 }finally{await pdf.destroy()}
}
