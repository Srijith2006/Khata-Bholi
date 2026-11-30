import {parseUtterance,yesNo} from './intentParser'
import {parseNumber} from './numberParser'
import {matchCustomers,tokens} from './nameMatcher'
import {t} from '../i18n'
import {localizedName as ln} from '../utils/localizedName'
const cap=s=>s.replace(/(^|\s)\S/g,c=>c.toUpperCase())
const inr=n=>Number(n).toLocaleString('en-IN')
export const initial={step:'IDLE',draft:null,fails:0}
const BTN=['CONFIRM','HIGH_AMOUNT','DELETE_CONFIRM','DUP_CONFIRM']
export const awaiting=s=>BTN.includes(s.step)||s.step==='CLARIFY_NAME'||s.step==='CLARIFY_AMOUNT'
export const buttons=s=>BTN.includes(s.step)
const ask=(step,draft,say,x={})=>({state:{step,draft,fails:0,...x},say})
const wait=s=>({state:s,ignore:true,say:''})
const done=(say,x={})=>({state:initial,say,...x})

function advance(d,custs,bal){
  if(!d.customer){
    const m=matchCustomers(d.nameTokens,custs)
    if(m.length===1)d={...d,customer:m[0]}
    else if(m.length>1)return ask('CLARIFY_NAME',d,t('dlgClarifyName',m.slice(0,3).map(c=>ln(c)).join(' / ')),{cands:m})
    else if(d.intent==='DELETE')return done(t('dlgNameNotClear'))
    else if(d.nameTokens.length)d={...d,customer:{name:cap(d.nameTokens.join(' '))},isNew:true}
    else return ask('CLARIFY_NAME',d,t('dlgWhoCustomer'),{cands:custs})
  }
  const c=d.customer,b=c.id?bal(c.id):0
  if(d.intent==='DELETE')return ask('DELETE_CONFIRM',d,b>0?t('deleteWithBalance',ln(c),inr(b)):t('dlgDeleteConfirm',ln(c)))
  if(d.intent==='QUERY')return done(t('dlgQuery',ln(c),inr(b)))
  if(!d.amount)return ask('CLARIFY_AMOUNT',d,t('dlgClarifyAmount'))
  if(d.amount>1e7)return done(t('dlgAmountTooHigh'))
  const pay=d.intent==='PAYMENT',nb=b+(pay?-d.amount:d.amount)
  d={...d,newBal:nb}
  if(d.amount>50000&&!d.highConfirmed)return ask('HIGH_AMOUNT',d,t('dlgHighAmount',inr(d.amount)))
  const say=d.isNew?t('dlgNewCustomer',ln(c),inr(d.amount),d.intent)
    :pay?(nb<0?t('dlgPaymentExceedsBal',ln(c),inr(d.amount),inr(b),nb):t('dlgConfirmPayment',ln(c),inr(d.amount),inr(nb)))
    :t('dlgConfirmCredit',ln(c),inr(d.amount),inr(nb))
  return ask('CONFIRM',d,say)
}

// Returns {state,say,ignore?,save?,del?,action?,fail?}. Vague replies are ignored (never re-asked).
export function step(s,text,custs,bal,{conf=1,alts=[],recent=[]}={}){
  const x=text.trim(),y=yesNo(x),cancel=()=>done(t('dlgCancel'))
  if(s.step==='HIGH_AMOUNT')return y==='yes'?advance({...s.draft,highConfirmed:true},custs,bal):y==='no'?cancel():wait(s)
  if(s.step==='DELETE_CONFIRM')return y==='yes'?done(t('dlgDeleteDone',ln(s.draft.customer)),{del:s.draft.customer}):y==='no'?cancel():wait(s)
  if(s.step==='DUP_CONFIRM')return y==='yes'?done(t('dlgDone',ln(s.draft.customer),inr(s.draft.newBal)),{save:s.draft}):y==='no'?cancel():wait(s)
  if(s.step==='CONFIRM'){
    if(y==='no')return cancel()
    if(y!=='yes')return wait(s)
    const d=s.draft,type=d.intent==='PAYMENT'?'payment':'credit'
    const dup=!d.dupOk&&d.customer.id&&recent.some(e=>e.customerId===d.customer.id&&e.amount===d.amount&&e.type===type&&Date.now()-e.createdAt<30000)
    if(dup)return ask('DUP_CONFIRM',{...d,dupOk:true},t('duplicateWarning'))
    return done(t('dlgDone',ln(d.customer),inr(d.newBal)),{save:d})
  }
  if(s.step==='CLARIFY_NAME'){
    const m=matchCustomers(tokens(x),s.cands)
    if(m.length===1)return advance({...s.draft,customer:m[0]},custs,bal)
    const nt=parseUtterance(x).nameTokens
    if(!m.length&&nt.length&&s.draft.intent!=='DELETE'&&!s.draft.nameTokens.length)return advance({...s.draft,nameTokens:nt},custs,bal)
    return wait(s)
  }
  if(s.step==='CLARIFY_AMOUNT'){const a=parseNumber(x);return a?advance({...s.draft,amount:a},custs,bal):wait(s)}
  const p=parseUtterance(x)
  if(p.intent==='UNDO')return done(t('dlgUndone'),{action:'undo'})
  if(p.intent==='REMIND')return done(t('dlgReminders'),{action:'remind'})
  if(!p.intent&&!p.amount&&!p.nameTokens.length)return {...done(t('dlgNotUnderstood')),fail:true}
  const d={intent:p.intent||'CREDIT',amount:p.amount,nameTokens:p.nameTokens}
  const amts=[...new Set([x,...alts].map(parseNumber).filter(Boolean))]
  if((conf||1)<0.75&&amts.length>1&&d.intent!=='QUERY'&&d.intent!=='DELETE')return ask('CLARIFY_AMOUNT',{...d,amount:null},amts.slice(0,2).join(' / ')+'?')
  return advance(d,custs,bal)
}
