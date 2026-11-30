import {stringsFor} from '../i18n'
export const SHOP='Hamari Dukaan'
export const inr=n=>Number(n).toLocaleString('en-IN')
export const dateStr=t=>new Date(t).toLocaleDateString('en-IN',{day:'numeric',month:'short'})
export const reminderText=(lang,{name,amount,shop=SHOP})=>{
  const L=['en','hi','hinglish','ta'].includes(lang)?lang:'hinglish'
  return stringsFor(L)[L==='en'?'reminderEn':L==='ta'?'reminderTa':'reminderHi'](name,inr(amount),shop)
}
export const waLink=(phone,text)=>`https://wa.me/${(phone||'').replace(/\D/g,'')}?text=${encodeURIComponent(text)}`
