import {norm} from './numberParser'
const lev=(a,b)=>{const m=[...Array(b.length+1).keys()];for(let i=1;i<=a.length;i++){let p=m[0];m[0]=i;for(let j=1;j<=b.length;j++){const t=m[j];m[j]=Math.min(m[j]+1,m[j-1]+1,p+(a[i-1]===b[j-1]?0:1));p=t}}return m[b.length]}
const skel=s=>s[0]+s.slice(1).replace(/[aeiouh]/g,'')
const sim=(a,b)=>Math.max(1-lev(a,b)/Math.max(a.length,b.length),skel(a)===skel(b)?0.9:0)
export const tokens=t=>norm(t).split(/\s+/).filter(Boolean)
export function matchCustomers(q,customers){
  if(!q.length)return []
  const sc=customers.map(c=>({c,s:Math.max(...[c.name,...(c.aliases||[])].map(v=>{const vt=tokens(v);return q.reduce((a,w)=>a+Math.max(...vt.map(x=>sim(w,x))),0)/q.length}))})).filter(x=>x.s>=0.78).sort((a,b)=>b.s-a.s)
  return sc.length?sc.filter(x=>x.s>=sc[0].s-0.05).map(x=>x.c):[]
}
