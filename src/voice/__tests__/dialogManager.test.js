import {describe,it,expect,vi} from 'vitest'
import {step,initial,awaiting} from '../dialogManager'
import {parseUtterance} from '../intentParser'
import {parseNumber} from '../numberParser'
import {setLang} from '../../i18n'
const C=[{id:'1',name:'Suresh Kumar',aliases:['सुरेश कुमार']},{id:'2',name:'Suresh Patel',aliases:[]},{id:'3',name:'Ramesh',aliases:['रमेश']}]
const bal=id=>({1:1200,2:450,3:800}[id]||0)
const run=(s,t,o)=>step(s,t,C,bal,o)
setLang('en')
describe('name cleaning',()=>{
  for(const t of ['Mukesh Rupaya Dena Chaahiye 500','Mukesh has to give 500','Mukesh owes me 500 rupees','Mukesh ko 500 rupaye dene hain','मुकेश को 500 रुपये देना है','முகேஷ் 500 ரூபாய் தர வேண்டும்'])
    it(t,()=>{const p=parseUtterance(t);expect(p.nameTokens.length).toBe(1);expect(p.amount).toBe(500);expect(p.intent||'CREDIT').toBe('CREDIT')})
  it('new customer is ONE confirmation',()=>{const r=run(initial,'Mukesh has to give 500');expect(r.state.step).toBe('CONFIRM');expect(r.state.draft.isNew).toBe(true);expect(r.state.draft.customer.name).toBe('Mukesh')
    const s=run(r.state,'yes');expect(s.save.amount).toBe(500)})
})
describe('numbers',()=>{
  it.each([['do sau pachpan',255],['teen sau chalis',340],['dedh sau',150],['2 hazaar 500',2500],['மூன்று நூறு நாற்பது',340],['ஐநூறு',500],['twenty-five hundred',2500],['paanch sau do',502],['do',2]])('%s',(t,n)=>expect(parseNumber(t)).toBe(n))
  it('hata do is not 2',()=>{const p=parseUtterance('Ramesh ko hata do');expect(p.intent).toBe('DELETE');expect(p.amount).toBeNull()})
})
describe('flow',()=>{
  it('ambiguous Suresh asks which',()=>{expect(run(initial,'Suresh ne do sau udhaar liya').state.step).toBe('CLARIFY_NAME')})
  it('payment confirm saves',()=>{const r=run(initial,'Ramesh ne paanch sau diye');expect(r.state.draft.newBal).toBe(300);expect(run(r.state,'haan').save.amount).toBe(500)})
  it('vague reply is ignored, not re-asked',()=>{const r=run(initial,'Ramesh ne paanch sau diye');const v=run(r.state,'hmm maybe');expect(v.ignore).toBe(true);expect(v.state.step).toBe('CONFIRM')})
  it('no cancels',()=>{expect(run(run(initial,'Ramesh 100').state,'nahi').save).toBeUndefined()})
  it('delete by voice asks once then deletes',()=>{const r=run(initial,'delete Ramesh from the list');expect(r.state.step).toBe('DELETE_CONFIRM');expect(run(r.state,'yes').del.id).toBe('3')})
  it('Tamil/Hindi yes',()=>{const r=run(initial,'Ramesh 100');expect(run(r.state,'ஆம்').save).toBeTruthy();expect(run(r.state,'हाँ').save).toBeTruthy()})
  it('duplicate within 30s asks again',()=>{const r=run(initial,'Ramesh 100');const d=run(r.state,'yes',{recent:[{customerId:'3',amount:100,type:'credit',createdAt:Date.now()}]});expect(d.state.step).toBe('DUP_CONFIRM')})
  it('over 50000 needs extra confirm',()=>{expect(run(initial,'Ramesh 60000').state.step).toBe('HIGH_AMOUNT')})
  it('unknown speech fails',()=>{expect(run(initial,'???').fail).toBe(true)})
  it('awaiting states',()=>{expect(awaiting(run(initial,'Ramesh 100').state)).toBe(true)})
})
