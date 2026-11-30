import {t} from '../i18n'
export default function MicButton({listening,onClick}){
  return <button onClick={onClick} aria-label={listening?t('stopListening'):t('startSpeaking')}
    style={{bottom:'calc(1.25rem + env(safe-area-inset-bottom))'}}
    className={`fixed left-1/2 z-10 h-20 w-20 -translate-x-1/2 rounded-full text-4xl shadow-lg focus:outline-none focus:ring-4 focus:ring-indigo-500 active:scale-95 ${listening?'animate-pulse bg-rose-600':'bg-amber-400'}`}>{listening?'■':'🎙️'}</button>
}
