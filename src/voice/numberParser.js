const H='ek do teen chaar paanch chhah saat aath nau das gyarah barah terah chaudah pandrah solah satrah atharah unnis bees ikkis baais teis chaubis pachchis chhabbis sattais atthais unatis tees ikatis battis taintis chauntis paintis chhattis saintis adtis untalis chalis iktalis bayalis taintalis chauvalis paitalis chhiyalis saintalis adtalis unchas pachas ikyavan baavan tirpan chauvan pachpan chhappan sattavan atthavan unsath saath iksath baasath tirsath chaunsath painsath chhiyasath sadsath adsath unhattar sattar ikhattar bahattar tihattar chauhattar pachhattar chhihattar satahattar athhattar unasi assi ikyasi bayasi tirasi chaurasi pachasi chhiyasi sattasi atthasi nauasi nabbe ikyanve baanve tiranve chauranve pachanve chhiyanve sattanve atthanve ninyanve'.split(' ')
const W={panch:5,char:4,che:6,chhe:6,chah:6,pachis:25,
one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90,
'एक':1,'दो':2,'तीन':3,'चार':4,'पांच':5,'पाँच':5,'छह':6,'सात':7,'आठ':8,'नौ':9,'दस':10,'बीस':20,'तीस':30,'चालीस':40,'पचास':50,'साठ':60,'सत्तर':70,'अस्सी':80,'नब्बे':90,
'ஒரு':1,'ஒன்று':1,'இரண்டு':2,'மூன்று':3,'நான்கு':4,'ஐந்து':5,'ஆறு':6,'ஏழு':7,'எட்டு':8,'ஒன்பது':9,'பத்து':10,'இருபது':20,'முப்பது':30,'நாற்பது':40,'ஐம்பது':50,'அறுபது':60,'எழுபது':70,'எண்பது':80,'தொண்ணூறு':90,
'இருநூறு':200,'முந்நூறு':300,'நானூறு':400,'ஐநூறு':500,'அறுநூறு':600,'எழுநூறு':700,'எண்ணூறு':800,'தொள்ளாயிரம்':900}
H.forEach((w,i)=>{W[w]=i+1})
const F={sawa:1.25,dedh:1.5,dhai:2.5,'सवा':1.25,'डेढ़':1.5,'ढाई':2.5}
const M={sau:100,hundred:100,'सौ':100,'நூறு':100}
const T={hazaar:1000,hazar:1000,thousand:1000,'हज़ार':1000,'हजार':1000,lakh:100000,'लाख':100000,'ஆயிரம்':1000,'லட்சம்':100000}
const CUR=new Set(['rupaye','rupaiye','rupee','rupees','rs','रुपये','रुपए','ரூபாய்'])
const has=(o,w)=>Object.hasOwn(o,w)
export const norm=t=>t.toLowerCase().replace(/[०-९]/g,d=>'०१२३४५६७८९'.indexOf(d)).replace(/(\d),(\d)/g,'$1$2').replace(/[₹,!?।\-]/g,' ').replace(/(?<!\d)\.|\.(?!\d)/g,' ').trim()
export const isNumToken=w=>/^\d/.test(w)||[W,F,M,T].some(o=>has(o,w))
// "do" is also the Hindi verb "give": count it as the number 2 only in a numeric context
const asNumber=(ws,i)=>{const w=ws[i];if(w!=='do'&&w!=='दो')return true;const n=ws[i+1],p=ws[i-1];return ws.length===1||has(M,n)||has(T,n)||CUR.has(n)||has(M,p)||has(T,p)}
export function parseNumber(text){
  let total=0,cur=0,found=false
  const ws=norm(text).split(/\s+/).filter(Boolean)
  ws.forEach((w,i)=>{
    if(/^\d+(\.\d+)?$/.test(w)){cur+=parseFloat(w);found=true}
    else if(has(W,w)){if(asNumber(ws,i)){cur+=W[w];found=true}}
    else if(has(F,w)){cur=F[w];found=true}
    else if(has(M,w)){cur=(cur||1)*M[w];found=true}
    else if(has(T,w)){total+=(cur||1)*T[w];cur=0;found=true}
  })
  return found?Math.round(total+cur):null
}
