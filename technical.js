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
