import Dexie from 'dexie'
import {DEMO} from './demoData'
export const db=new Dexie('khataboli')
db.version(1).stores({customers:'id,name',entries:'id,customerId,createdAt'})
db.version(2).stores({customers:'id,name,deletedAt',entries:'id,customerId,createdAt,deletedAt'}).upgrade(async tx=>{
  await tx.table('customers').toCollection().modify(c=>{c.deletedAt=null})
  await tx.table('entries').toCollection().modify(e=>{e.deletedAt=null;delete e.rawTranscript})
})
const uid=()=>crypto.randomUUID()
export async function seed(force=false){
  if(force){await db.customers.clear();await db.entries.clear()}
  if(await db.customers.count())return
  const now=Date.now()
  for(const c of DEMO){
    const id=uid()
    await db.customers.add({id,name:c.name,aliases:c.aliases,phone:'',language:'hinglish',createdAt:now,deletedAt:null})
    await db.entries.bulkAdd(c.entries.map(([type,amount,d])=>({id:uid(),customerId:id,type,amount,source:'demo',createdAt:now-d*864e5,undone:false,deletedAt:null})))
  }
}
// Stores only the name, phone, language and the entry itself. The spoken sentence is never saved.
export async function addEntry(d,source='voice',lang='en'){
  let id=d.customer.id
  if(!id){id=uid();await db.customers.add({id,name:d.customer.name,aliases:[],phone:'',language:lang,createdAt:Date.now(),deletedAt:null})}
  await db.entries.add({id:uid(),customerId:id,type:d.intent==='PAYMENT'?'payment':'credit',amount:d.amount,source,createdAt:Date.now(),undone:false,deletedAt:null})
  return id
}
export async function undoLast(){
  const live=new Set((await db.customers.toArray()).filter(c=>!c.deletedAt).map(c=>c.id))
  const e=(await db.entries.orderBy('createdAt').reverse().toArray()).find(x=>!x.undone&&!x.deletedAt&&live.has(x.customerId))
  if(e)await db.entries.update(e.id,{undone:true})
}
export const softDeleteCustomer=id=>db.customers.update(id,{deletedAt:Date.now()})
export const restoreCustomer=id=>db.customers.update(id,{deletedAt:null})
export const renameCustomer=(id,name)=>db.customers.update(id,{name})
export const softDeleteEntry=id=>db.entries.update(id,{deletedAt:Date.now()})
export const restoreEntry=id=>db.entries.update(id,{deletedAt:null})
export async function deleteForever(id){await db.entries.where('customerId').equals(id).delete();await db.customers.delete(id)}
export async function purgeOld(){
  const old=(await db.customers.toArray()).filter(c=>c.deletedAt&&Date.now()-c.deletedAt>30*864e5)
  for(const c of old)await deleteForever(c.id)
}
export const balances=entries=>{const b={};for(const e of entries)if(!e.undone&&!e.deletedAt)b[e.customerId]=(b[e.customerId]||0)+(e.type==='credit'?e.amount:-e.amount);return b}
