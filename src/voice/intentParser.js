import {norm,parseNumber,isNumToken} from './numberParser'
const KW={
UNDO:['undo','pichla hatao','cancel last','पिछला हटाओ','अनडू'],
REMIND:['reminder','remind','रिमाइंडर','நினைவூட்டல்'],
DELETE:['delete','remove','hata','hatao','hatado','hatana','हटाओ','हटा','हटाना','நீக்கு','அழி'],
QUERY:['kitna','balance','कितना','बैलेंस','எவ்வளவு'],
PAYMENT:['diye','diya','jama','paid','return','returned','gave','received','दिए','दिये','दिया','जमा','वापस','கொடுத்தார்','செலுத்தினார்','கட்டினார்'],
CREDIT:['udhaar','udhar','baaki','baki','liya','credit','owes','owe','उधार','बाकी','लिया','लिखो','கடன்','பாக்கி']}
const YES=['haan','han','ha','yes','yeah','yep','ok','okay','theek','sahi','हाँ','हां','हा','ठीक','सही','ஆம்','ஆமாம்','சரி']
const NO=['nahi','nahin','no','nope','galat','cancel','नहीं','नही','गलत','இல்லை','வேண்டாம்']
const FILL=('ne ka ki ke ko se mein me hai hain hoga ji bhaiya bhai sahab saab aunty uncle didi rupaye rupaiye rupee rupees rupaya rs saman saaman samaan khata aur liye sabko bhejo batao total dena dene chahiye chaahiye chahie chahiye has have to give me must should needs need pay from the list pending due is are will please for of and a an his her sir madam '
+'ने का की के को से में है हैं जी भैया भाई साहब आंटी अंकल दीदी रुपये रुपए रुपया सामान खाता और देना देने चाहिए चाहिये होगा '
+'ரூபாய் ரூபாய்க்கு தர வேண்டும் கொடுக்க வேண்டியது ஐயா அண்ணா').split(' ')
const STOP=new Set([...Object.values(KW).flat().flatMap(x=>x.split(' ')),...YES,...NO,...FILL])
const hit=(low,toks,list)=>list.some(k=>k.includes(' ')?low.includes(k):toks.includes(k))
export function parseUtterance(t){
  const low=norm(t),toks=low.split(/\s+/).filter(Boolean)
  const intent=['UNDO','REMIND','DELETE','QUERY','PAYMENT','CREDIT'].find(k=>hit(low,toks,KW[k]))||null
  const nameTokens=toks.filter(w=>!STOP.has(w)&&!isNumToken(w))
  return {intent,amount:parseNumber(low),nameTokens:nameTokens.length>3?[]:nameTokens}
}
export const yesNo=t=>{const w=norm(t).split(/\s+/);return w.some(x=>NO.includes(x))?'no':w.some(x=>YES.includes(x))?'yes':null}
