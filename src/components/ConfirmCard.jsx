import {buttons} from '../voice/dialogManager'
import {t} from '../i18n'
export default function ConfirmCard({dlg,msg,interim,listening,tick,left,onYes,onNo,onReplay}){
  if(!listening&&!msg&&!tick)return null
  return <div className="card mb-4 border-indigo-900" role="status" aria-live="polite">
    {tick&&<div className="text-center text-5xl text-emerald-600" aria-label={t('saved')}>✓</div>}
    {dlg.draft?.isNew&&<span className="mb-1 inline-block rounded bg-amber-300 px-2 text-sm font-semibold text-slate-900">{t('newTag')}</span>}
    {msg&&<p className="text-xl font-semibold">{msg} <button aria-label={t('replay')} className="text-base" onClick={onReplay}>🔊</button></p>}
    {listening&&<p className="animate-pulse text-lg">🎙️ {interim||t('listening')}</p>}
    {buttons(dlg)&&<div className="mt-3 grid grid-cols-2 gap-3"><button className="bd" onClick={onNo}>{t('no')}</button><button className="bp" onClick={onYes}>{t('yes')}</button></div>}
    {left!=null&&<p className="mt-2 text-sm opacity-70">⏱ {t('countdown',left)}</p>}
  </div>
}
