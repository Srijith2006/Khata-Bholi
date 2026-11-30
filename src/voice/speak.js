import {TTS_LANG} from '../i18n'
export const speak=(text,rate=1,lang='en')=>new Promise(res=>{
  if(!text||typeof speechSynthesis==='undefined')return res()
  speechSynthesis.cancel()
  const code=TTS_LANG[lang]||'en-IN',u=new SpeechSynthesisUtterance(text)
  u.lang=code;u.rate=rate
  const v=speechSynthesis.getVoices().find(x=>x.lang.replace('_','-').toLowerCase().startsWith(code.toLowerCase()))||speechSynthesis.getVoices().find(x=>x.lang.toLowerCase().startsWith(code.slice(0,2)))
  if(v)u.voice=v
  u.onend=u.onerror=()=>res()
  speechSynthesis.speak(u)
})
