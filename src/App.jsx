import {useEffect,useRef,useState} from 'react'
import {useLiveQuery} from 'dexie-react-hooks'
import {db,seed,addEntry,undoLast,balances,softDeleteCustomer,restoreCustomer,softDeleteEntry,restoreEntry,purgeOld} from './data/db'
import {useSpeech} from './voice/useSpeechRecognition'
import {speak} from './voice/speak'
import {step,initial,awaiting} from './voice/dialogManager'
import {inr,dateStr} from './utils/messages'
import {t,strings,setLang as setI18n,SR_LANG,TTS_LANG,LANG_IDS,LANG_LABELS} from './i18n'
import {localizedName} from './utils/localizedName'
import ConfirmCard from './components/ConfirmCard'
import MicButton from './components/MicButton'
import ManualEntry from './components/ManualEntry'
import CustomerDetail from './screens/CustomerDetail'
import Reminders from './screens/Reminders'
import Onboarding from './screens/Onboarding'
import Settings from './screens/Settings'

const SK='khataboli_settings',OK='khataboli_onboarded',WAIT_MS=10000
const load=()=>{try{return JSON.parse(localStorage.getItem(SK))||{}}catch{return{}}}

export default function App(){
  const allC=useLiveQuery(()=>db.customers.toArray(),[],[])
  const allE=useLiveQuery(()=>db.entries.toArray(),[],[])
  const S=load()
  const [lang,setLang]=useState(S.lang||'en'),[rate,setRate]=useState(S.rate||1),[voiceOn,setVoiceOn]=useState(S.voiceOn!==false)
  const [autoRemove,setAutoRemove]=useState(S.autoRemove!==false),[large,setLarge]=useState(!!S.large),[sort,setSort]=useState('high')
  setI18n(lang)
  const customers=allC.filter(c=>!c.deletedAt),ids=new Set(customers.map(c=>c.id))
  const entries=allE.filter(e=>!e.deletedAt&&ids.has(e.customerId))
  const bal=balances(entries)
  const [view,setView]=useState('home'),[sel,setSel]=useState(null),[q,setQ]=useState('')
  const [dlg,setDlg]=useState(initial),[msg,setMsg]=useState(''),[tick,setTick]=useState(false),[manual,setManual]=useState(false)
  const [left,setLeft]=useState(null),[toast,setToast]=useState(null),[banner,setBanner]=useState(''),[noVoice,setNoVoice]=useState(false)
  const [online,setOnline]=useState(navigator.onLine),[onboarded,setOnboarded]=useState(()=>localStorage.getItem(OK)==='1')
  const ref=useRef({}),dl=useRef(0),fails=useRef(0),toastT=useRef(0)
  ref.current={dlg,customers,bal,entries,rate,lang,voiceOn,autoRemove}

  useEffect(()=>{localStorage.setItem(SK,JSON.stringify({lang,rate,voiceOn,autoRemove,large}))},[lang,rate,voiceOn,autoRemove,large])
  useEffect(()=>{document.documentElement.style.fontSize=large?'21px':'18px'},[large])
  useEffect(()=>{seed().then(purgeOld)},[])
  useEffect(()=>{const f=()=>setOnline(navigator.onLine);addEventListener('online',f);addEventListener('offline',f);return()=>{removeEventListener('online',f);removeEventListener('offline',f)}},[])
  useEffect(()=>{const id=setTimeout(()=>{try{const v=speechSynthesis.getVoices();setNoVoice(v.length>0&&!v.some(x=>x.lang.toLowerCase().startsWith(TTS_LANG[lang].slice(0,2))))}catch{}},700);return()=>clearTimeout(id)},[lang])
  useEffect(()=>{if(dlg.step==='IDLE'&&msg){const id=setTimeout(()=>setMsg(''),8000);return()=>clearTimeout(id)}},[dlg,msg])

  const show=(text,undo)=>{setToast({text,undo});clearTimeout(toastT.current);toastT.current=setTimeout(()=>setToast(null),8000)}
  const say=txt=>ref.current.voiceOn?speak(txt,ref.current.rate,ref.current.lang):Promise.resolve()
  const arm=()=>{dl.current=Date.now()+WAIT_MS;setLeft(10)}
  const disarm=()=>{dl.current=0;setLeft(null)}
  // 10 second window: no clear answer means the entry is discarded and nothing is saved
  const expire=()=>{disarm();stop();setDlg(initial);setMsg(t('dlgTimeout'));say(t('dlgTimeout'))}
  useEffect(()=>{
    if(left===null)return
    const iv=setInterval(()=>{const s=Math.ceil((dl.current-Date.now())/1000);if(s<=0){clearInterval(iv);expire()}else setLeft(s)},250)
    return()=>clearInterval(iv)
  },[left===null])

  const commit=async(d,source='voice')=>{
    const id=await addEntry(d,source,ref.current.lang)
    setTick(true);setTimeout(()=>setTick(false),1800)
    if(d.intent==='PAYMENT'&&d.newBal===0&&ref.current.autoRemove){await softDeleteCustomer(id);show(t('balanceClearedToast',localizedName(d.customer,ref.current.lang)),()=>restoreCustomer(id))}
  }
  const remove=async c=>{if(!c.id)return;await softDeleteCustomer(c.id);setView('home');show(t('undoToast',localizedName(c,lang)),()=>restoreCustomer(c.id))}

  const handle=async({text,confidence,alts})=>{
    const {dlg,customers,bal,entries}=ref.current
    const out=step(dlg,text,customers,id=>bal[id]||0,{conf:confidence,alts,recent:entries})
    if(out.ignore){if(dl.current>Date.now())listen();return}
    disarm()
    if(out.fail){if(++fails.current>=2){fails.current=0;setManual(true)}}else fails.current=0
    setMsg(out.say);setDlg(out.state)
    if(out.save)await commit(out.save)
    if(out.del)await remove(out.del)
    if(out.action==='undo')await undoLast()
    if(out.action==='remind')setView('reminders')
    await say(out.say)
    if(awaiting(out.state)){arm();listen()}
  }
  const onErr=e=>{
    if(e==='aborted')return
    if(e==='not-allowed'||e==='service-not-allowed'){setBanner(t('micDenied'));setManual(true);return}
    if(e==='unsupported'){setBanner(t('voiceUnsupported'));return}
    if(e==='network'){setBanner(t('voiceNeedsNet'));return}
    if(awaiting(ref.current.dlg)&&dl.current>Date.now()){setTimeout(listen,300);return}
    if(++fails.current>=2){fails.current=0;setManual(true)}
  }
  const {listening,interim,start:listen,stop}=useSpeech(SR_LANG[lang],handle,onErr)
  const tap=()=>{if(listening)return stop();if(typeof speechSynthesis!=='undefined')speechSynthesis.cancel();setBanner('');listen()}
  const sendText=txt=>handle({text:txt,confidence:1,alts:[]})

  const today=new Date().setHours(0,0,0,0)
  const given=entries.filter(e=>!e.undone&&e.type==='credit'&&e.createdAt>=today).reduce((a,e)=>a+e.amount,0)
  const got=entries.filter(e=>!e.undone&&e.type==='payment'&&e.createdAt>=today).reduce((a,e)=>a+e.amount,0)
  const total=Object.values(bal).filter(v=>v>0).reduce((a,b)=>a+b,0)
  const last={};entries.forEach(e=>{if(!e.undone&&(!last[e.customerId]||e.createdAt>last[e.customerId]))last[e.customerId]=e.createdAt})
  const cmp=sort==='name'?(a,b)=>localizedName(a,lang).localeCompare(localizedName(b,lang)):sort==='recent'?(a,b)=>(last[b.id]||0)-(last[a.id]||0):(a,b)=>(bal[b.id]||0)-(bal[a.id]||0)
  const list=customers.filter(c=>[localizedName(c,lang),...(c.aliases||[]),c.name].join(' ').toLowerCase().includes(q.toLowerCase())).sort(cmp)
  const cur=customers.find(c=>c.id===sel)
  const pick=l=>{setLang(l)}

  if(!onboarded)return <Onboarding lang={lang} setLang={pick} onDone={()=>{localStorage.setItem(OK,'1');setOnboarded(true)}}/>
  const sw='bn flex-1 text-base'
  return <div className="mx-auto max-w-md px-4 pb-44 md:max-w-2xl lg:max-w-5xl" style={{paddingTop:'max(0.75rem,env(safe-area-inset-top))'}}>
    <header className="flex items-center justify-between gap-2 py-3">
      <h1 className="text-2xl font-bold text-indigo-900 dark:text-indigo-200">{t('appName')}</h1>
      <div className="flex gap-2">
        <button className="bn" onClick={()=>setView(view==='settings'?'home':'settings')} aria-label={t('settings')}>⚙️</button>
        <select aria-label={t('language')} className="bn" value={lang} onChange={e=>pick(e.target.value)}>{LANG_IDS.map(l=><option key={l} value={l}>{LANG_LABELS[l]}</option>)}</select></div>
    </header>
    {(banner||noVoice||!online)&&<div role="alert" className="card mb-3 bg-amber-100 text-amber-950 dark:bg-amber-900 dark:text-amber-50">{banner||(noVoice?t('voiceNotAvailable'):t('offline'))}</div>}
    <ConfirmCard dlg={dlg} msg={msg} interim={interim} listening={listening} tick={tick} left={left} onYes={()=>sendText('yes')} onNo={()=>sendText('no')} onReplay={()=>say(msg)}/>
    <div className="lg:grid lg:grid-cols-2 lg:gap-6">
      <section className={view!=='home'?'hidden lg:block':''}>
        <div className="card mb-3"><p className="text-sm opacity-70">{t('totalPending')}</p><p className="text-4xl font-bold">₹ {inr(total)}</p>
          <p className="mt-1 text-sm opacity-70">{t('todayGiven')}: ₹ {inr(given)} · {t('todayReceived')}: ₹ {inr(got)}</p></div>
        <div className="mb-3 grid grid-cols-3 gap-2">
          <button className="bn" onClick={async()=>{await undoLast();setMsg(t('dlgUndone'))}}>{t('undo')}</button>
          <button className="bn" onClick={()=>setView('reminders')}>{t('remindAll')}</button>
          <button className="bn" onClick={()=>setManual(true)}>{t('manual')}</button></div>
        <input aria-label={t('searchPlaceholder')} placeholder={t('searchPlaceholder')} value={q} onChange={e=>setQ(e.target.value)} className="mb-2 min-h-12 w-full rounded-xl border p-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-900"/>
        <select aria-label="Sort" value={sort} onChange={e=>setSort(e.target.value)} className="mb-3 min-h-12 w-full rounded-xl border p-2 dark:bg-slate-900"><option value="high">{t('sortHighest')}</option><option value="recent">{t('sortRecent')}</option><option value="name">{t('sortName')}</option></select>
        {!list.length&&<p className="card text-center opacity-70">{t('emptyList')}</p>}
        <ul>{list.map(c=><li key={c.id}><button onClick={()=>{setSel(c.id);setView('customer')}} className={`flex min-h-14 w-full items-center justify-between border-b py-2 text-left focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 ${sel===c.id?'font-bold':''}`}>
          <span>{localizedName(c,lang)}<br/><span className="text-sm opacity-60">{last[c.id]?dateStr(last[c.id]):'—'}</span></span>
          <span className={`text-xl font-bold ${(bal[c.id]||0)>0?'text-rose-700 dark:text-rose-400':''}`}>₹ {inr(bal[c.id]||0)}</span></button></li>)}</ul>
        <div className="card mt-4"><p className="mb-2 font-semibold">{t('trySaying')}</p>
          {strings().hints.map(h=><button key={h} className="bn mb-2 block w-full text-left text-base" onClick={()=>sendText(h)}>“{h}”</button>)}
          <form onSubmit={e=>{e.preventDefault();const v=e.target.t.value.trim();if(v)sendText(v);e.target.reset()}} className="flex gap-2">
            <input name="t" aria-label={t('typeToTest')} placeholder={t('typeToTest')} className="min-h-12 min-w-0 flex-1 rounded-xl border p-2 dark:bg-slate-900"/><button className="bp">{t('send')}</button></form></div>
      </section>
      <section className={view==='home'?'hidden lg:block':''}>
        {view==='customer'&&cur&&<CustomerDetail c={cur} entries={entries} balance={bal[cur.id]||0} onBack={()=>setView('home')} onManual={()=>setManual(true)} onDelete={remove} onDelEntry={async e=>{await softDeleteEntry(e.id);show(t('entryDeletedToast'),()=>restoreEntry(e.id))}}/>}
        {view==='reminders'&&<Reminders customers={customers} bal={bal} onBack={()=>setView('home')}/>}
        {view==='settings'&&<Settings lang={lang} setLang={pick} rate={rate} setRate={setRate} voiceOn={voiceOn} setVoiceOn={setVoiceOn} autoRemove={autoRemove} setAutoRemove={setAutoRemove} large={large} setLarge={setLarge} onReset={()=>{seed(true);setView('home')}} onBack={()=>setView('home')}/>}
        {view==='home'&&<p className="card text-center opacity-60">{t('selectOrSpeak')}</p>}
      </section>
    </div>
    {toast&&<div role="status" className="card fixed inset-x-4 z-10 mx-auto flex max-w-md items-center justify-between" style={{bottom:'calc(7.5rem + env(safe-area-inset-bottom))'}}><span>{toast.text.replace(/\s*Undo$|\s*पूर्ववत$/,'')}</span>{toast.undo&&<button className="bp ml-2" onClick={()=>{toast.undo();setToast(null)}}>{t('undo').replace('↶ ','')}</button>}</div>}
    <MicButton listening={listening} onClick={tap}/>
    {manual&&<ManualEntry customers={customers} initialId={view==='customer'?sel||'':''} onClose={()=>setManual(false)} onSave={d=>commit({...d,newBal:(d.customer.id?bal[d.customer.id]||0:0)+(d.intent==='PAYMENT'?-d.amount:d.amount)},'manual')}/>}
  </div>
}
