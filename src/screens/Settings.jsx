import {useLiveQuery} from 'dexie-react-hooks'
import {db,restoreCustomer,deleteForever} from '../data/db'
import {dateStr} from '../utils/messages'
import {t,LANG_IDS,LANG_LABELS} from '../i18n'
import {localizedName} from '../utils/localizedName'
const dl=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
const Row=({label,desc,on,set})=><button role="switch" aria-checked={on} onClick={()=>set(!on)} className="bn mb-2 flex w-full items-center justify-between text-left"><span>{label}<br/><span className="text-sm font-normal opacity-70">{desc}</span></span><span>{on?'ON':'OFF'}</span></button>
export default function Settings({lang,setLang,rate,setRate,voiceOn,setVoiceOn,autoRemove,setAutoRemove,large,setLarge,onReset,onBack}){
  const deleted=useLiveQuery(()=>db.customers.filter(c=>!!c.deletedAt).toArray(),[],[])
  const exportCSV=async()=>{
    const cm={};(await db.customers.toArray()).forEach(c=>{cm[c.id]=c})
    const run={},rows=[['Customer','Date','Type','Amount','Running Balance']]
    for(const e of await db.entries.orderBy('createdAt').toArray()){
      if(e.undone||e.deletedAt||!cm[e.customerId]||cm[e.customerId].deletedAt)continue
      run[e.customerId]=(run[e.customerId]||0)+(e.type==='credit'?e.amount:-e.amount)
      rows.push([cm[e.customerId].name,dateStr(e.createdAt),e.type,e.amount,run[e.customerId]])}
    dl('khata-boli.csv',rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n'),'text/csv')
  }
  const exportJSON=async()=>dl('khata-boli-backup.json',JSON.stringify({customers:await db.customers.toArray(),entries:await db.entries.toArray()}),'application/json')
  const importJSON=async e=>{
    try{const d=JSON.parse(await e.target.files[0].text());if(Array.isArray(d.customers)&&Array.isArray(d.entries)){await db.customers.bulkPut(d.customers);await db.entries.bulkPut(d.entries)}}catch{}
    e.target.value=''}
  return <div className="card">
    <button className="bn mb-3 lg:hidden" onClick={onBack}>{t('back')}</button>
    <h2 className="mb-3 text-2xl font-bold">{t('settingsTitle')}</h2>
    <label className="mb-1 block text-sm font-semibold">{t('voiceLanguage')}</label>
    <div className="mb-3 grid grid-cols-2 gap-2">{LANG_IDS.map(l=><button key={l} className={lang===l?'bp':'bn'} onClick={()=>setLang(l)}>{LANG_LABELS[l]}</button>)}</div>
    <label className="mb-1 block text-sm font-semibold">{t('voiceSpeed')}</label>
    <div className="mb-3 grid grid-cols-3 gap-2">{[[0.8,'slow'],[1,'normal'],[1.2,'fast']].map(([r,k])=><button key={r} className={rate===r?'bp':'bn'} onClick={()=>setRate(r)}>{t(k)}</button>)}</div>
    <Row label={t('voiceReplies')} desc={t('voiceRepliesDesc')} on={voiceOn} set={setVoiceOn}/>
    <Row label={t('removeOnClear')} desc={t('removeOnClearDesc')} on={autoRemove} set={setAutoRemove}/>
    <Row label={t('largeText')} desc="" on={large} set={setLarge}/>
    <button className="bn mb-2 w-full" onClick={onReset}>{t('resetDemo')}</button>
    <button className="bn mb-2 w-full" onClick={exportCSV}>{t('exportCSV')}</button>
    <button className="bn mb-2 w-full" onClick={exportJSON}>{t('exportJSON')}</button>
    <label className="bn mb-3 flex w-full cursor-pointer items-center justify-center">{t('importJSON')}<input type="file" accept="application/json" className="hidden" onChange={importJSON}/></label>
    <h3 className="mb-1 font-bold">{t('recentlyDeleted')}</h3>
    {!deleted.length&&<p className="text-sm opacity-70">{t('deletedEmpty')}</p>}
    {deleted.map(c=><div key={c.id} className="flex items-center justify-between border-t py-2 dark:border-slate-700"><span>{localizedName(c,lang)}</span><span className="flex gap-2"><button className="bn" onClick={()=>restoreCustomer(c.id)}>{t('restore')}</button><button className="bd" onClick={()=>deleteForever(c.id)}>{t('deleteForever')}</button></span></div>)}
    <p className="mt-1 text-xs opacity-60">{t('purgeNote')}</p>
    <p className="mt-3 text-sm opacity-70">{t('privacyNote')}</p>
  </div>
}
