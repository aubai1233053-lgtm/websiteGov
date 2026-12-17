import {handheld} from './device'
import React,{useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Canvas,useThree,useFrame} from '@react-three/fiber'
import * as T from 'three'
import {assemble,ease} from './shots'
import {end,stageTime,threshold,stops,keys} from './journey'
import cues from './cues.json'
import './style.css'
import './minimap.css'
import {mountMap} from './minimap'
import chapters from './chapters.json'
import {initial,state,passage,live,install,go,settle,reduced} from './control'
import {protocolFile} from './protocol'
import {Reader} from './reader'
import {mix} from './sound'
import {quiet} from './sound'
let redraw=()=>{}
let changeStill=(_index:number)=>{}
let refresh=()=>{}
function RenderSet(){
 const {gl,scene,camera,invalidate}=useThree()
 const shot=useRef<Awaited<ReturnType<typeof assemble>>|null>(null)
 useEffect(()=>{
   redraw=invalidate
   const lost=(e:Event)=>{e.preventDefault();safety()}
   gl.domElement.addEventListener('webglcontextlost',lost)
   assemble(scene,camera as T.PerspectiveCamera).then(async pose=>{
     if(handheld)scene.traverse(object=>{
       if('getRenderTarget' in object&&typeof object.getRenderTarget==='function'){
         object.getRenderTarget().texture.type=T.UnsignedByteType
       }
     })
     for(const t of handheld?[initial]:[1.68,...keys.slice(3,6),...stops]){
       pose(t,16/9,25)
       await gl.compileAsync(scene,camera)
     }
     shot.current=pose
     invalidate()
   }).catch(e=>{console.error(e);safety()})
   return ()=>gl.domElement.removeEventListener('webglcontextlost',lost)
 },[])
 useFrame(({size})=>{
   if(!shot.current)return
   shot.current(stageTime(state.t),size.width/size.height,-10+20*ease(state.pulse,0,2.6),passage.active?passage:undefined)
   if(!state.ready){
     state.ready=true
     requestAnimationFrame(()=>{document.body.classList.add('ready');paint()})
   }
 })
 return null
}
class Protection extends React.Component<{children:React.ReactNode}>{
 state={fault:false}
 static getDerivedStateFromError(){return {fault:true}}
 componentDidCatch(){safety()}
 render(){return this.state.fault?null:this.props.children}
}
function Ornament(){
 const paintId=React.useId()
 return <div className="ornament" aria-hidden="true"><i/><svg viewBox="-60 -60 120 120">
 <defs><linearGradient id={paintId} x2=".8" y2="1"><stop stopColor="#fff4c5"/><stop offset=".6" stopColor="#dbac5a"/><stop offset="1" stopColor="#96622b"/></linearGradient></defs>
 <g fill={'url(#'+paintId+')'}>{Array.from({length:12},(_,i)=><g key={i} transform={'rotate('+30*i+')'}>
 <path d="M0 -12 Q-15 -28 0 -49 Q15 -28 0 -12 M0 -16 Q6 -29 0 -43Z" fillRule="evenodd"/>
 <path transform="rotate(15)" d="M0 -32 L-2.1 -46 L0 -53 L2.1 -46Z"/>
 </g>)}
 <circle r="8.3"/><circle r="11.8" fill="none" stroke="#c79651" strokeWidth="1.3"/></g></svg><i/></div>
}
function Titles({id}:{id:number}){
 const lines=cues[id].lines||cues[1].lines!
 return <section className={'text '+(cues[id].room?'chapter '+cues[id].room+' '+cues[id].id+(lines[1].length>25?' long':'')+(lines[0].length>30?' compact':''):'cue'+(id===end?3:id))} aria-hidden="true">
 {id===0&&protocolFile('emblem')&&<img className="insignia" src={protocolFile('emblem')} alt=""/>}
 {(id===0||id===end)&&protocolFile('identity')?<img className="insignia" src={protocolFile('identity')} alt=""/>:id!==2&&<Ornament/>}
 <h1>{cues[id].year&&<span className="spoken">{cues[id].year}</span>}{lines.map((line,i)=><span key={line} className={'line l'+i}>{line}</span>)}</h1>
 {id===0&&<div className="seal" aria-hidden="true"><i/><b/><i/></div>}
 </section>
}
function safety(){state.failed=true;state.safe=true;settle()}
const adminIndex=cues.findIndex(c=>c.id==='admin')
function paint(){
 const t=stageTime(state.t)
 const still=state.safe||state.failed
 refresh()
 changeStill(state.to)
 const body=document.body
 body.dataset.room=cues[Math.round(t)].room||''
 body.style.setProperty('--admin',String(1-ease(Math.abs(t-adminIndex),0,.5)))
 body.dataset.cue=cues[state.to].id
 body.dataset.motion=state.to===state.from?'hold':'move'
 body.classList.toggle('safe',still)
 body.classList.toggle('black',state.black)
 body.classList.toggle('calibrating',state.cal)
 body.classList.toggle('alternate',state.alternate&&state.to===end)
 quiet(state.paused||state.black||state.cal)
 const portrait=1-ease(t,.005,.18)
 body.style.setProperty('--portrait',String(portrait))
 body.classList.toggle('offstage',portrait===0)
 let curtain=ease(t,.28,.47)-ease(t,.47,.69)+ease(t,1,1.105)-ease(t,1.105,1.19)
 const p=passage.progress
 if(passage.active)curtain=ease(p,.602,.7)-ease(p,.71,.844)
 body.style.setProperty('--shade',String(curtain+threshold(t)))
 body.style.setProperty('--gate-light',String(passage.active&&passage.door<4?ease(p,.46,.665)*(1-ease(p,.68,.84)):0))
 document.querySelectorAll<HTMLElement>('.text').forEach((el,i)=>{
   const active=i===0?t<.29:i===1?t>.48&&t<1.16:i===end?t>end-.47:i>=3&&Math.abs(i-t)<.5
   el.style.visibility=active?'visible':'hidden'
   el.setAttribute('aria-hidden',String(state.to!==i))
   if(!active)return
   el.querySelectorAll<HTMLElement>('.ornament,.line,.seal,.insignia').forEach((line,j)=>{
     const o=passage.active?(i===stops[0]?1-ease(p,.015,.169):ease(p,.78+j*.021,.926+j*.018)):i===0?1-ease(t,.02,.24):i===1?ease(t,.52+j*.064,.73+j*.064)*(1-ease(t,1,1.10)):i===end?ease(t,end-.163+j*.015,end-.072+j*.015):1-ease(Math.abs(i-t),.035,.42-j*.035)
     line.style.opacity=String(o)
     line.style.transform='translateY('+((1-o)*1.6)+'vh)'
   })
 })
 if(!still)redraw()
}
let section=''
const route=cues.map((cue)=>{
 section=chapters[cue.id as keyof typeof chapters]||section
 return {id:cue.id,chapter:section,text:[cue.year,...(cue.lines||cues[1].lines!)].filter(Boolean).join(' · ')}
})
function App(){
 const mapHost=useRef<HTMLDivElement>(null)
 const [still,setStill]=useState(initial)
 const [status,update]=useState('')
 useEffect(()=>{
   const map=mountMap(mapHost.current!,route,i=>go(i,true),live)
   changeStill=setStill
   refresh=()=>{
     map.sync(state.to,(state.ready||state.safe)&&!state.cal&&!state.black)
     update([document.body.classList.contains('immersive'),state.ready,state.to,state.safe,state.paused,state.alternate,state.black,mix.mute,state.from].join('/'))
   }
   install(paint)
   let then=performance.now(),id:number
   function tick(now:number){
     const dtMs=T.MathUtils.clamp(now-then,0,180);then=now
     if(!state.paused&&!state.black&&state.ready&&!state.safe){
       if(state.from!==state.to){
         state.elapsedMs+=dtMs
         const durationMs=1000*(passage.active?passage.duration:cues[Math.max(state.from,state.to)].duration)
         const p=Math.min(1,state.elapsedMs/durationMs)
         if(passage.active){
           passage.progress=state.to===stops[0]?1-p:p
           state.t=passage.progress<.704?stops[0]:state.from===stops[0]?state.to:state.from
         }else state.t=state.from+(state.to-state.from)*p
         if(p===1)settle();else paint()
       }else if(state.pulse<3&&!reduced){state.pulse+=dtMs/1000;paint()}
     }
     id=requestAnimationFrame(tick)
   }
   paint();id=requestAnimationFrame(tick)
   return ()=>{map.dispose();cancelAnimationFrame(id)}
 },[])
 return <><main>
 {!live&&!state.ready&&!state.safe&&<div className="preparing" role="status">جارٍ تجهيز العرض…</div>}
 <div id="film"><Protection><Canvas frameloop="demand" dpr={handheld?Math.min(devicePixelRatio,1.6,Math.sqrt(820000/(innerWidth*innerHeight))):Math.min(1.5,Math.sqrt((Number(sessionStorage.getItem('budget'))||4200000)/(innerWidth*innerHeight)))} gl={{antialias:true,alpha:false,powerPreference:'high-performance',toneMapping:T.ACESFilmicToneMapping}} camera={{near:.05,far:120}}>
 <RenderSet/></Canvas></Protection></div>
 {!import.meta.env.VITE_PUBLIC&&<img className="portrait" src={cues[0].portrait} alt={cues[0].alt} width="2880" height="1920"
   fetchPriority="high" onLoad={()=>document.body.classList.add('hasPortrait')}
   onError={()=>document.body.classList.remove('hasPortrait')}/>} 
 <div className="grade"/><div className="shade"/>
 {cues.map((c,i)=>(!handheld||state.safe)&&Math.abs(i-still)<2&&<picture key={c.id} className={i===still?'on':''}><source media="(min-aspect-ratio: 22/9)" srcSet={'/still/wide-'+c.id+'.webp'}/><img alt={[c.year,...(c.lines||cues[1].lines!)].filter(Boolean).join(' ')} src={'/still/'+c.id+'.webp'}/></picture>)}
 <div className="copy" aria-live="polite"><span className="spoken">{still===2?cues[2].lines![0]:null}</span>{cues.map((c,i)=><Titles key={c.id} id={i}/>)}</div>
 <div className="alternate-line">{cues.find(c=>c.id==='call')!.lines![1]}</div>
 <aside id="calibration"><div className="border"/>
 <div className="bars">{['#e00','#0c0','#00e','#fff','#ccc','#888','#444','#222','#111','#080808','#000'].map(color=><span key={color} style={{backgroundColor:color}}/>)}</div>
 <div className="sample">{cues[1].lines![2]} · {cues[1].lines![1]}</div>
 <div className="strokes">{[1,2,3,4,6,8].map(w=><span key={w} style={{height:w}}/>)}</div>
 </aside>
 </main>{!live&&<Reader status={status} jump={i=>go(i,true)}/>}<div className="map-screen" ref={mapHost}/></>
}
createRoot(document.getElementById('root')!).render(<App/>)
