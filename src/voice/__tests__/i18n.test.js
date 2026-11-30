import {describe,it,expect} from 'vitest'
import en from '../../i18n/en'
import {allKeys,stringsFor} from '../../i18n'
describe('i18n',()=>{
  it('every key exists in every language',()=>{for(const l of ['en','hi','hinglish','ta'])for(const k of allKeys())expect(stringsFor(l)[k],`${l}.${k}`).toBeDefined()})
  it('english has no Hinglish',()=>{const s=JSON.stringify(Object.entries(en).filter(([k])=>!k.startsWith('reminder')).map(([,v])=>typeof v==='function'?v('a',1,2,3):v)).toLowerCase();for(const w of ['haan','nahi','baaki','udhaar','boliye','wapas','khojein','jama','karein'])expect(s.includes(w)||w==='kul'&&/\bkul\b/.test(s)).toBe(false)})
})
