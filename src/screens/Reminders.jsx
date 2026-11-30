import {inr,reminderText,waLink} from '../utils/messages'
import {t,getLang} from '../i18n'
import {localizedName} from '../utils/localizedName'
export default function Reminders({customers,bal,onBack}){
  const list=customers.filter(c=>(bal[c.id]||0)>0)
  return <div className="card">
    <button className="bn mb-3 lg:hidden" onClick={onBack}>{t('back')}</button>
    <h2 className="mb-3 text-2xl font-bold">{t('remindersTitle')}</h2>
    {!list.length&&<p>{t('noPending')}</p>}
    {list.map(c=>{const text=reminderText(getLang(),{name:localizedName(c),amount:bal[c.id]})
      return <div key={c.id} className="border-t py-3 dark:border-slate-700">
        <div className="flex items-center justify-between"><b>{localizedName(c)}</b><b>₹ {inr(bal[c.id])}</b></div>
        <p className="my-2 text-sm opacity-70">{text}</p>
        <a className="bp flex items-center justify-center" target="_blank" rel="noreferrer" href={waLink(c.phone,text)}>{t('sendWA')}</a></div>})}
  </div>
}