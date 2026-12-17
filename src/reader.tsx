import {useRef,useState} from 'react'
import cues from './cues.json'
import prose from './articles.json'
import chapters from './chapters.json'
import {state,command} from './control'
import {mix} from './sound'
const entries=Object.entries(chapters)
const local=(n:number)=>n.toLocaleString('ar-IQ')
const titles=(n:number)=>cues[n].lines||cues[1].lines!
export function Reader({jump}:{status:string,jump:(n:number)=>void}){
 const panel=useRef<HTMLDialogElement>(null)
 const [index,setIndex]=useState(false)
 const selected=state.to
 const start=entries.map(([id])=>cues.findIndex(c=>c.id===id))
 const chapter=start.filter(s=>s<=selected).length-1
 const show=(list:boolean)=>{setIndex(list);panel.current?.showModal()}
 function visit(n:number){jump(n);panel.current?.close()}
 return <div className="reader">
 {state.safe&&<div className="phone">
 <div><small>{selected===start[chapter]?titles(1)[0]:entries[chapter][1]}</small><h2>{selected===0?titles(0)[0]:selected===start[chapter]?entries[chapter][1]:titles(selected)[1]||titles(selected)[0]}</h2></div>
 <p>{prose[cues[selected].id as keyof typeof prose]}</p>
 </div>}
 <header><button onClick={()=>show(true)}><svg width="20" height="18" viewBox="0 0 24 20" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M1 3h22M7 10h16M1 17h22"/></svg> الفصول</button>
 <button onClick={()=>show(false)}>اقرأ التفاصيل</button></header>
 <footer>
 <button onClick={()=>command('PageUp')} disabled={!selected||(!state.ready&&!state.safe)}>→ السابق</button>
 <span>{local(selected+1)} ／ {local(cues.length)}</span>
 <button onClick={()=>command('PageDown')} disabled={selected===cues.length-1||(!state.ready&&!state.safe)}>التالي ←</button>
 <div className="tools">
 <button onClick={()=>command('KeyP')}>{state.paused?'استئناف':'إيقاف مؤقت'}</button>
 <button onClick={()=>command('KeyM')}>{mix.mute?'تشغيل الصوت':'كتم الصوت'}</button>
 {!state.failed&&<button onClick={()=>command('KeyS')}>{state.safe?'عرض حيّ':'صور ثابتة'}</button>}
 <button onClick={()=>command('KeyF')}>{document.body.classList.contains('immersive')?'إظهار الأدوات':'ملء الشاشة'}</button></div>
 </footer>
 <dialog ref={panel} aria-label="دليل العرض">
 <nav><button onClick={()=>setIndex(!index)}>{index?'قراءة':'الفصول'}</button><button onClick={()=>panel.current?.close()}>إغلاق ×</button></nav>
 {index?<ol>{entries.map(([id,label],i)=><li key={id}><button onClick={()=>visit(start[i])} aria-current={i===chapter?'true':undefined}>{local(i+1)}　{label}</button></li>)}</ol>:
 <article><small>{local(selected+1)} ／ {local(cues.length)}</small>
 <h2>{[cues[selected].year,...(selected===start[chapter]?[entries[chapter][1]]:titles(selected).slice(0,2))].filter(Boolean).join(' · ')}</h2>
 <p>{prose[cues[selected].id as keyof typeof prose]}</p>
 {cues.slice(start[chapter],start[chapter+1]).map((c,i)=>
 <button key={c.id} onClick={()=>visit(start[chapter]+i)} aria-current={c.id===cues[selected].id?'true':undefined}>{[c.year,...titles(start[chapter]+i).slice(1,3)].filter(Boolean).join(' · ')||titles(start[chapter]+i)[0]}</button>)}
 <a href="/read.html">قراءة الدليل كاملًا</a></article>}
 </dialog></div>
}
