import {t,strings,LANG_IDS,LANG_LABELS} from '../i18n'
export default function Onboarding({onDone,lang,setLang}){
  return <div className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-6 text-center">
    <h1 className="mb-2 text-3xl font-bold text-indigo-900 dark:text-indigo-200">🎙️ {t('appName')}</h1>
    <select aria-label={t('language')} value={lang} onChange={e=>setLang(e.target.value)} className="mb-4 min-h-12 rounded-xl border p-2 dark:bg-slate-800">{LANG_IDS.map(l=><option key={l} value={l}>{LANG_LABELS[l]}</option>)}</select>
    <p className="mb-4 text-lg opacity-80">{t('onboardSubtitle')}</p>
    <div className="card mb-4 w-full text-left"><b>{t('onboardMicTitle')}</b><p className="mt-1 text-sm">{t('onboardMicDesc')}</p></div>
    <div className="card mb-4 w-full text-left"><b>{t('onboardTryTitle')}</b>{strings().hints.slice(0,3).map(h=><p key={h} className="mt-1 text-sm">“{h}”</p>)}<p className="mt-2 text-sm opacity-70">{t('onboardConfirmTip')}</p></div>
    <button className="bp w-full" onClick={onDone}>{t('tryDemo')}</button>
  </div>
}
