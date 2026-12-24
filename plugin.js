// Codex Pace • no credentials, no direct network access
function workTime(start,end) {
  let t=start, sum=0
  while(t<end){
    const d=new Date(t), day=d.getDay(), next=Math.min(end,d.setHours(24,0,0,0))
    if(day>0 && day<6) sum+=next-t
    t=next
  }
  return sum
}
export function pace(windows,now,weekdays=false) {
  const result=[]
  for(const [label,short,title,duration] of [['Session','5ч','5 часов',18000000],['Weekly','7д','Неделя',604800000]]) {
    const w=windows.find(x=>x?.label===label && (!x.scope || x.scope==='account'))
    const pct=w?.used_percent
    if(!Number.isFinite(pct)||pct<0||pct>100) continue
    const end=Date.parse(w.resets_at), start=end-duration, used=Math.round(pct)
    if(end<=now) continue
    const known=Number.isFinite(end)&&now>=start
    const elapsed=now-start
    const share=weekdays && label==='Weekly' && known ? workTime(start,now)/workTime(start,end) : elapsed/duration
    const plan=known?Math.round(100*share):null
    const enough=known && elapsed>=duration*.05 && pct>0
    const eta=enough && pct<100 && elapsed*100<pct*duration ? Math.round(start+elapsed*100/pct) : null
    result.push({short,title,used,plan,delta:known?used-plan:null,end:known?end:null,eta,enough,full:pct>=100})
  }
  return result
}

import { host, useValue, useQuery, Popover, PopoverTrigger, PopoverContent } from '@hermes/plugin-sdk'
import { createElement as h, useLayoutEffect, useRef, useState } from 'react'

export function select(data){
  const row=data?.providers?.find(p=>p.slug==='openai-codex' && !p.is_user_defined && p.authenticated!==false)
  const usage=row?.usage
  const empty=message=>({windows:[],message})
  if(!row) return empty('В этом профиле Codex не подключён.')
  if(usage?.accounts?.length) return empty('Несколько аккаунтов: общую квоту не считаем.')
  if(usage?.last_known) return empty('Данные устарели. Ждём ответа Codex.')
  if(row.usage_pending) return {...empty('Hermes обновляет данные Codex…'),pending:true}
  if(!Array.isArray(usage?.windows)||!usage.windows.length) return empty('Codex не передал данные о лимитах.')
  return {windows:usage.windows.map(({label,scope,used_percent,resets_at})=>({label,scope,used_percent,resets_at}))}
}
export function caption(r){return `${r.short} ${r.used} / ${r.plan??'—'}%`}
const muted='var(--ui-text-secondary)', rule='1px solid var(--ui-stroke-secondary)'
const flex={display:'flex',alignItems:'center',justifyContent:'space-between',gap:8}
const color=r=>r.full?'var(--ui-red)':r.delta==null?muted:r.delta>5?'var(--ui-red)':r.delta>0?'var(--ui-status-warning)':'var(--ui-green)'
const stamp=t=>new Date(t).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
function detail(r){
  const text=r.full?'Лимит исчерпан':r.delta==null?'План недоступен':r.delta===0?'По плану':`${r.delta>0?'Перерасход':'Запас'} ${Math.abs(r.delta)} п.п.`
  return h('section',{key:r.short,style:{padding:'13px 0',borderTop:rule}},
    h('div',{style:flex},h('strong',null,r.title),h('span',{style:{fontWeight:600,color:color(r)}},text)),
    h('div',{style:{...flex,marginTop:8}},h('span',null,`Израсходовано ${r.used}%`),h('span',{style:{color:muted}},`План ${r.plan==null?'—':r.plan+'%'}`)),
    h('div',{style:{height:7,position:'relative',borderRadius:5,background:'var(--ui-stroke-secondary)',margin:'9px 1px 11px'}},
      h('div',{style:{height:'100%',borderRadius:5,width:r.used+'%',background:color(r)}}),
      r.plan!=null&&h('div',{title:'План',style:{position:'absolute',top:-3,height:13,width:2,borderRadius:2,background:'currentColor',left:`calc(${r.plan}% - 1px)`}})),
    h('div',{style:{...flex,color:muted}},h('span',null,`Осталось ${100-r.used}%`),h('span',null,r.end?'Сброс '+stamp(r.end):'Сброс неизвестен')),
    !r.full&&r.end&&h('div',{style:{marginTop:6}},r.eta?'Хватит примерно до '+stamp(r.eta):r.enough?'По прогнозу хватит до сброса':'Для прогноза пока мало данных'))
}
// Measure actual font metrics instead of guessing the space from the window width.
export function fitLabel(available,widths){
  const index=widths.findIndex(width=>width<=available)
  return index<0?widths.length-1:index
}

// In the Portal shell the drag wrapper is the flex item, not the trigger.
// Only our own wrapper may shrink. Leave the host and other chips untouched.
const chipCSS=`[data-slot="portal-status-bar-items"] > [data-slot="portal-status-bar-chip"]:has(> button[data-codex-pace]) {
  flex: 0 1000 auto !important; min-width: 22px;
}`
function StatusLabel({rows,waiting}){
  const ref=useRef(null)
  const [mode,setMode]=useState(0)
  useLayoutEffect(()=>{
    const box=ref.current
    const variants=Array.from(box.children)
    const measure=()=>setMode(fitLabel(box.getBoundingClientRect().width,
      variants.map(el=>el.getBoundingClientRect().width)))
    measure()
    const observer=new ResizeObserver(measure)
    observer.observe(box)
    variants.forEach(el=>observer.observe(el))
    return ()=>observer.disconnect()
  },[])

  const variant=(index,style,...children)=>h('span',{style:{gridArea:'1 / 1',
    justifySelf:'center',display:'flex',alignItems:'center',width:'max-content',
    visibility:mode===index?'visible':'hidden',...style}},...children)
  const values=compact=>rows.map(r=>h('span',{key:r.short,style:{color:color(r)}},
    compact?caption(r).replace(' / ','/'):'● '+caption(r)))
  const status=waiting?'…':'—'
  const worst=rows.find(r=>r.full||r.delta>5)??rows.find(r=>r.delta>0)??rows[0]
  // All variants share one grid cell. Hiding a label never changes the preferred
  // width, so resizing the bar cannot oscillate between two labels.
  return h('span',{ref,'aria-hidden':true,style:{display:'grid',gridTemplateColumns:'minmax(0,1fr)',
    alignItems:'center',overflow:'hidden',minWidth:0,fontWeight:600}},
    variant(0,{gap:8},'Codex',rows.length?values(false):status),
    variant(1,{gap:6,fontSize:11.5},rows.length?values(true):'Codex'),
    variant(2,{flexDirection:'column',fontSize:10,lineHeight:'10px'},rows.length?values(true):'Codex'),
    variant(3,{color:worst?color(worst):muted},rows.length?'C':status))
}

function Chip({ctx}){
  const connection=useValue(host.state.connectionId), profile=useValue(host.state.focusedSessionProfile), online=useValue(host.state.gateway)==='open'
  const [weekdays,setDays]=useState(()=>ctx.storage.get('weekdays',false)===true)
  const q=useQuery({queryKey:['codex-pace',connection,profile],enabled:online,retry:1,retryDelay:4000,staleTime:20000,gcTime:120000,
    queryFn:async()=>{
      if(connection!==host.state.connectionId.get()||profile!==host.state.focusedSessionProfile.get()) throw Error('Profile changed')
      const data=select(await host.request('model.options',profile?{profile}:{},15000))
      return {...data,wait:data.pending?Date.now():null}
    },
    refetchInterval:query=>query.state.data?.pending && query.state.dataUpdateCount%6<4 ? 5000 : 60000,
    refetchOnWindowFocus:true})
  const rows=online&&!q.isError?pace(q.data?.windows||[],Date.now(),weekdays):[]
  const msg=!online?'Нет подключения к Hermes':q.isError?'Не удалось получить данные Hermes':q.data?.message||(q.isFetching?'Получаем лимиты…':'Нет актуальных лимитов')
  const label=rows.length?rows.map(caption).join(' · '):msg
  return h(Popover,null,
    h('style',null,chipCSS),
    h(PopoverTrigger,{asChild:true},h('button',{type:'button',title:'Codex · расход / план\n'+label,'aria-label':'Codex · расход / план: '+label,
      'data-codex-pace':'',style:{display:'grid',gridTemplateColumns:'minmax(0,1fr)',alignItems:'center',flex:'0 1000 auto',minWidth:22,maxWidth:'100%',whiteSpace:'nowrap',fontSize:12,fontVariantNumeric:'tabular-nums',lineHeight:'19px',padding:'0 5px',borderRadius:5,cursor:'pointer',background:'var(--ui-stroke-secondary)'}},
      h(StatusLabel,{rows,waiting:q.isFetching||q.data?.pending}))),
    h(PopoverContent,{side:'top',align:'end',sideOffset:10,'aria-label':'Лимиты Codex',style:{width:'min(334px, 92vw)',padding:'14px 16px',fontSize:13,lineHeight:1.45,fontVariantNumeric:'tabular-nums'}},
      h('div',{style:{...flex,marginBottom:11}},h('strong',{style:{fontSize:15}},'Лимиты Codex'),h('button',{type:'button',style:{cursor:'pointer',color:muted},disabled:!online||q.isFetching,onClick:()=>q.refetch()},q.isFetching?'Обновление…':'↻ Обновить')),
      rows.length?rows.map(detail):h('div',{style:{padding:'10px 0'}},msg),
      rows.some(r=>r.short==='7д')&&h('label',{style:{display:'flex',alignItems:'center',gap:7,paddingTop:10,borderTop:rule,cursor:'pointer'}},h('input',{type:'checkbox',checked:weekdays,onChange:e=>{const v=e.target.checked;setDays(v);ctx.storage.set('weekdays',v)}}),'План недели только по будням'),
      rows.length>0&&h('div',{style:{color:muted,fontSize:11.5,marginTop:8}},'Черта — план на сейчас. Прогноз — по среднему расходу с начала периода, включая выходные.',h('div',null,'Данные Hermes · проверка в '+new Date(q.dataUpdatedAt).toLocaleTimeString('ru-RU')))))
}
export default {id:'codex-pace',name:'Codex Pace',description:'Расход Codex относительно плана',register(ctx){ctx.register({id:'limits',area:'statusBar.right',order:10,render:()=>h(Chip,{ctx})})}}

