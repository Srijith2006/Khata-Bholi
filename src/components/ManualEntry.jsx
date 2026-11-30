import {useState} from 'react'
import {t} from '../i18n'
import {localizedName} from '../utils/localizedName'
const KEYS=['1','2','3','4','5','6','7','8','9','C','0','⌫']
export default function ManualEntry({customers,onSave,onClose,initialId=''}){
  const [cid,setCid]=useState(initialId),[name,setName]=useState(''),[type,setType]=useState('CREDIT'),[amt,setAmt]=useState('')
  const press=k=>setAmt(k==='C'?'':k==='⌫'?amt.slice(0,-1):(amt+k).slice(0,7))
  const ok=+amt>0&&(cid||name.trim())
  return <div className="fixed inset-0 z-20 flex items-end bg-black/50 md:items-center md:justify-center">
    <div className="card max-h-full w-full max-w-md overflow-auto rounded-b-none md:rounded-b-2xl">
      <div className="mb-3 flex justify-between"><h2 className="text-xl font-bold">{t('manualTitle')}</h2><button className="bn" onClick={onClose}>{t('close')}</button></div>
      <select aria-label={t('selectCustomer')} className="mb-2 min-h-12 w-full rounded-xl border p-2 dark:bg-slate-800" value={cid} onChange={e=>setCid(e.target.value)}>
        <option value="">{t('selectCustomer')}</option>{customers.map(c=><option key={c.id} value={c.id}>{localizedName(c)}</option>)}</select>
      {!cid&&<input aria-label={t('newCustomerName')} placeholder={t('newCustomerName')} className="mb-2 min-h-12 w-full rounded-xl border p-2 dark:bg-slate-800" value={name} onChange={e=>setName(e.target.value)}/>}
      <div className="mb-2 grid grid-cols-2 gap-2"><button className={type==='CREDIT'?'bp':'bn'} onClick={()=>setType('CREDIT')}>{t('credit')}</button><button className={type==='PAYMENT'?'bp':'bn'} onClick={()=>setType('PAYMENT')}>{t('payment')}</button></div>
      <p className="my-2 text-center text-4xl font-bold">₹ {amt||0}</p>
      <div className="grid grid-cols-3 gap-2">{KEYS.map(k=><button key={k} className="bn text-2xl" onClick={()=>press(k)}>{k}</button>)}</div>
      <button disabled={!ok} className="bp mt-3 w-full disabled:opacity-40" onClick={()=>{onSave({customer:cid?customers.find(c=>c.id===cid):{name:name.trim()},intent:type,amount:+amt});onClose()}}>{t('save')}</button>
    </div></div>
}
