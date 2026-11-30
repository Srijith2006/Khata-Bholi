import {useRef,useState} from 'react'
const SR=typeof window!=='undefined'?window.SpeechRecognition||window.webkitSpeechRecognition:null
export function useSpeech(lang,onFinal,onError){
  const [listening,setL]=useState(false),[interim,setI]=useState(''),rec=useRef(null),cb=useRef({})
  cb.current={onFinal,onError}
  const start=()=>{
    if(!SR)return cb.current.onError('unsupported')
    rec.current?.abort()
    const r=new SR();let done=false
    r.lang=lang;r.interimResults=true;r.maxAlternatives=3
    r.onstart=()=>setL(true)
    r.onresult=e=>{
      const x=e.results[e.results.length-1];setI(x[0].transcript)
      if(x.isFinal&&!done){done=true;cb.current.onFinal({text:x[0].transcript,confidence:x[0].confidence,alts:Array.from(x).map(a=>a.transcript)})}
    }
    r.onerror=e=>{if(!done){done=true;cb.current.onError(e.error)}}
    r.onend=()=>{setL(false);setI('');if(!done){done=true;cb.current.onError('no-speech')}}
    rec.current=r;r.start()
  }
  return {listening,interim,start,stop:()=>rec.current?.stop()}
}
