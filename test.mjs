// Run with node --test test.mjs. Tests isolate the pure math from the Desktop SDK.
import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
const source = readFileSync(new URL('./plugin.js',import.meta.url),'utf8')
const api = await import('data:text/javascript;charset=utf-8,'+encodeURIComponent(source.replace(/^import .*$/gm,'')))
const now=Date.UTC(2025,0,1,0,0)
const weekly={label:'Weekly',scope:'account',used_percent:30,resets_at:new Date(now+84*3600000).toISOString()}
const session={...weekly,label:'Session',used_percent:75,resets_at:new Date(now+9000000).toISOString()}
test('weekly-only account: do not invent a session',()=>{
 const rows=api.pace([weekly],now);assert.equal(rows.length,1);assert.equal(api.caption(rows[0]),'7д 30 / 50%');assert.equal(rows[0].delta,-20)
})
test('session first, actual versus plan and depletion time',()=>{
 const [s,w]=api.pace([weekly,session],now);assert.equal(s.short,'5ч');assert.equal(s.delta,25);assert.equal(s.plan,50);assert.equal(s.eta,now+3000000);assert.equal(w.eta,null)
})
test('expired, model-specific or invalid readings',()=>{
 for(const patch of [{scope:'model'},{used_percent:null},{used_percent:101},{resets_at:new Date(now).toISOString()},{label:'other'}]) assert.deepEqual(api.pace([{...weekly,...patch}],now),[])
 assert.equal(api.pace([{...weekly,resets_at:null}],now)[0].plan,null)
})
test('weekday plan pauses on weekends; session unaffected',()=>{
 const end=new Date(2026,11,28).getTime(), stamp=new Date(2026,11,26,10).getTime()
 const w={...weekly,resets_at:new Date(end).toISOString()}
 assert.equal(api.pace([w],stamp,true)[0].plan,100);assert.ok(api.pace([w],stamp,false)[0].plan<100)
 assert.equal(api.pace([session],now,true)[0].plan,50)
})
test('provider selection: pending, stale and mixed pools never turn into live gauges',()=>{
 const select=props=>api.select({providers:[{slug:'anthropic',usage:{windows:[session]}},{slug:'openai-codex',...props}]})
 assert.deepEqual(select({usage:{windows:[weekly]}}).windows,[weekly]);assert.equal(select({usage_pending:true}).pending,true)
 assert.deepEqual(select({usage:{last_known:{windows:[weekly]}}}).windows,[])
 assert.deepEqual(select({usage:{accounts:[{windows:[weekly]},{windows:[session]}]}}).windows,[])
})
test('the widest complete label fits; restore it when the bar expands',()=>{
 const widths=[235,132,72,9]
 assert.equal(typeof api.fitLabel,'function')
 assert.deepEqual([250,140,132,131,75,25,250].map(w=>api.fitLabel(w,widths)),[0,1,1,2,2,3,0])
})
test('plugin registers a right chip',()=>{
 let chip;api.default.register({register:c=>chip=c});assert.equal(chip.area,'statusBar.right');assert.equal(api.default.id,'codex-pace')
})
test('fully consumed window is flagged even if plan rounds to 100',()=>{
 const [r]=api.pace([{...session,used_percent:100,resets_at:new Date(now+10000).toISOString()}],now);assert.equal(r.full,true);assert.equal(r.eta,null)
})
