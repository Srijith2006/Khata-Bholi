import {db,renameCustomer} from '../data/db'
import {inr,dateStr,reminderText,waLink} from '../utils/messages'
import {t,getLang,LANG_IDS,LANG_LABELS} from '../i18n'
import {localizedName} from '../utils/localizedName'
export default function CustomerDetail({c,entries,balance,onBack,onManual,onDelete,onDelEntry}){
  let run=0
  const hist=entries.filter(e=>e.customerId===c.id&&!e.undone).sort((a,b)=>a.createdAt-b.createdAt).map(e=>({...e,run:(run+=e.type==='credit'?e.amount:-e.amount)})).reverse()
  const rename=()=>{const n=prompt(t('renamePrompt'),c.name);if(n&&n.trim())renameCustomer(c.id,n.trim())}
  const del=()=>{if(confirm(balance>0?t('deleteWithBalance',localizedName(c),inr(balance)):t('deleteConfirm',localizedName(c))))onDelete(c)}
  return <div className="card">
    <button className="bn mb-3 lg:hidden" onClick={onBack}>{t('back')}</button>
    <div className="flex items-center justify-between"><h2 className="text-2xl font-bold">{localizedName(c)}</h2><button className="bn" onClick={rename}>{t('rename')}</button></div>
    <p className="my-2 text-4xl font-bold">₹ {inr(balance)} <span className="text-base font-normal">{t('pending')}</span></p>
    <input aria-label={t('phonePlaceholder')} placeholder={t('phonePlaceholder')} inputMode="tel" defaultValue={c.phone} onBlur={e=>db.customers.update(c.id,{phone:e.target.value})} className="mb-2 min-h-12 w-full rounded-xl border p-2 dark:bg-slate-800"/>
    <select aria-label={t('language')} value={c.language} onChange={e=>db.customers.update(c.id,{language:e.target.value})} className="mb-3 min-h-12 w-full rounded-xl border p-2 dark:bg-slate-800">{LANG_IDS.map(l=><option key={l} value={l}>{LANG_LABELS[l]}</option>)}</select>
    <div className="mb-3 grid grid-cols-2 gap-2">
      <a className="bp flex items-center justify-center text-center" target="_blank" rel="noreferrer" href={waLink(c.phone,reminderText(getLang(),{name:localizedName(c),amount:balance}))}>{t('waReminder')}</a>
      <button className="bn" onClick={onManual}>{t('addEntry')}</button></div>
    <button className="bd mb-4 w-full" onClick={del}>{t('deleteCustomer')}</button>
    <ul>{hist.map(e=><li key={e.id} className="flex items-center justify-between border-t py-2 dark:border-slate-700">
      <span>{dateStr(e.createdAt)} · {e.type==='credit'?t('credit'):t('payment')}</span>
      <span><b className={e.type==='credit'?'text-rose-700':'text-emerald-700'}>{e.type==='credit'?'+':'−'}{inr(e.amount)}</b> <span className="text-sm opacity-60">= {inr(e.run)}</span>
      <button aria-label={t('delete')} className="ml-2 min-h-12 px-2" onClick={()=>{if(confirm(t('deleteSingleEntry')))onDelEntry(e)}}>🗑</button></span></li>)}</ul>
  </div>
}