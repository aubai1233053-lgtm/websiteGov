import cues from './cues.json'
import highlights from './highlights.json'
import {arm,accent,mix,audioReady,quiet,setSound} from './sound'
import {end,keys,stops} from './journey'
export const live=location.pathname.replace(/\/$/,'')==='/show'&&!import.meta.env.VITE_PUBLIC
const mapId=(id:string)=>cues.findIndex(c=>c.id===id)
const saved=mapId(sessionStorage.getItem('cue')||'')
const start=mapId(location.hash.slice(1))
export const initial=start>=0?start:live&&saved>=0?saved:0
export const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
export const state={from:initial,to:initial,t:initial,elapsedMs:0,paused:false,black:false,safe:false,failed:false,ready:false,pulse:initial===0?0:3,short:false,alternate:false,cal:false}
const shortlist=highlights.map(mapId)
// A single map destination is revisited between branches. Remember the next
// branch separately so the hash, operator sheet and 96 plate IDs stay stable.
const gateway=stops[0]
const exits=stops.slice(1,5)
const savedExit=Number(sessionStorage.getItem('gateExit'))
let visit=live&&saved===gateway&&initial===gateway&&exits[savedExit]?savedExit:0
const historyList:{cue:number,visit:number}[]=[]
export const passage={door:0,progress:0,active:false,duration:0}
let render=()=>{},bus:BroadcastChannel|undefined
let nextKey='',prevKey=''
export function neighbor(by:number){
 let n=state.to===gateway?exits[visit]+(by<0?-1:0):state.to+by
 if(state.to===gateway&&visit===0&&by<0)n=gateway-1
 while(cues[n]&&state.short&&!shortlist.includes(n))n+=by
 if(state.to!==gateway&&exits.slice(1).some(x=>by>0?state.to<x&&n>=x:state.to>=x&&n<x))return gateway
 return n
}
function step(by:number){
 const n=neighbor(by)
 const nextVisit=n===gateway?exits.findIndex(x=>by>0?x>state.to:x===state.to):0
 go(n,false,true,Math.max(0,nextVisit),by>0)
}
function send(){
 bus?.postMessage({type:'status',ratio:innerWidth/innerHeight,to:state.to,next:neighbor(1),motion:state.from!==state.to,ready:state.ready||state.safe,
  paused:state.paused,black:state.black,safe:state.safe,failed:state.failed,short:state.short,alt:state.alternate,cal:state.cal,
  audio:audioReady(),...mix})
}
export function settle(){
 passage.active=false
 if(live&&state.to===gateway)sessionStorage.setItem('gateExit',String(visit))
 state.t=state.from=state.to;state.elapsedMs=0;state.paused=false
 if(live)sessionStorage.setItem('cue',cues[state.to].id)
 if(location.hash||!live)history.replaceState(null,'','#'+cues[state.to].id)
 render();send()
}
export function go(to:number,jump=false,save=true,nextVisit=0,forward=to>state.from){
 if(!Number.isInteger(to)||!cues[to]||(!jump&&(state.from!==state.to||state.paused||state.black||state.cal))||(!state.ready&&!state.safe))return
 if(save&&state.to!==to){historyList.push({cue:state.to,visit});if(historyList.length>120)historyList.shift()}
 if(to===gateway)visit=nextVisit
 const other=to===gateway?state.from:to
 passage.active=!jump&&(to===gateway||state.from===gateway)&&other>gateway
 passage.door=exits.filter(x=>other>=x).length
 passage.duration=to===gateway?2.55:passage.door===4?1.95:3.25
 passage.progress=to===gateway?1:0
 state.to=to;state.pulse=3
 if(state.safe||reduced||jump||(!passage.active&&Math.abs(to-state.from)!==1))settle()
 else if(forward&&!state.paused&&!state.black)accent()
 render();send()
}
export function command(code:string){
 switch(code){
   case 'Space':case 'PageDown':case 'ArrowDown':case 'ArrowLeft':step(1);break
   case 'PageUp':case 'ArrowUp':case 'ArrowRight':step(-1);break
   case 'KeyP':state.paused=!state.paused;break
   case 'KeyS':state.safe=state.failed||!state.safe;settle();break
   case 'Enter':settle();break
   case 'KeyB':state.black=!state.black;break
   case 'KeyC':state.cal=!state.cal;break
   case 'KeyH':state.short=!state.short;break
   case 'KeyL':state.alternate=!state.alternate;break
   case 'KeyM':setSound({mute:!mix.mute});break
   case 'KeyU':{const prev=historyList.pop();if(prev)go(prev.cue,true,false,prev.visit);break}
   case 'KeyF':
     if(!document.fullscreenEnabled)document.body.classList.toggle('immersive')
     else if(!document.fullscreenElement)void document.documentElement.requestFullscreen().catch(()=>document.body.classList.toggle('immersive'))
     else void document.exitFullscreen()
     break
   case 'Home':go(0,true);break
   case 'End':go(end,true);break
   default:
    if(/^Digit[1-9]$/.test(code))go(keys[+code.slice(-1)-1],true)
    else if(['KeyE','KeyR','KeyY','KeyJ','KeyT'].includes(code))go(stops[1+['KeyE','KeyR','KeyY','KeyJ','KeyT'].indexOf(code)],true)
    else return false
 }
 quiet(state.paused||state.black||state.cal)
 render();send();return true
}
export function install(paint:()=>void){
 render=paint
 const main=document.querySelector('main')!
 let lastWheel=-500,accum=0,touch=0,touchX=0,tracking=false
 const wheel=(e:WheelEvent)=>{
   if(e.ctrlKey||(e.target instanceof Element&&e.target.closest('.phone'))||document.querySelector('dialog[open]'))return
   e.preventDefault()
   if(performance.now()-lastWheel>270)accum=0
   lastWheel=performance.now()
   if(state.from!==state.to){accum=Infinity;return}
   accum+=Math.abs(e.deltaY)*(e.deltaMode===1?22:e.deltaMode?400:1)
   if(accum>=34&&accum<Infinity){step(Math.sign(e.deltaY));accum=Infinity}
 }
 const key=(e:KeyboardEvent)=>{
   if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return
   if((e.code==='Space'||e.code==='Enter')&&e.target instanceof HTMLButtonElement)return
   if(e.isTrusted)arm()
   if(command(e.code===nextKey?'PageDown':e.code===prevKey?'PageUp':e.code))e.preventDefault()
 }
 window.addEventListener('hashchange',()=>go(mapId(location.hash.slice(1)),true))
 window.addEventListener('keydown',key)
 window.addEventListener('pointerdown',arm,{once:true})
 window.addEventListener('wheel',wheel,{passive:false})
 main.addEventListener('touchstart',e=>{
   tracking=e.touches.length===1&&state.from===state.to&&!document.querySelector('dialog[open]')
   touch=e.touches[0].clientY;touchX=e.touches[0].clientX
 },{passive:true})
 main.addEventListener('touchcancel',()=>{tracking=false})
 main.addEventListener('touchend',e=>{
   if(!tracking||e.touches.length)return
   tracking=false
   const dy=touch-e.changedTouches[0].clientY,dx=e.changedTouches[0].clientX-touchX
   const d=Math.abs(dx)>Math.abs(dy)?dx:dy
   if(Math.abs(d)>50)step(Math.sign(d))
 })
 if(!live||!window.BroadcastChannel)return
 const connect=()=>{
   bus=new BroadcastChannel('iq-job-day-show')
   bus.onmessage=({data:b})=>{
     if(b.type==='query')send()
     if(b.type==='control')command(b.code)
     if(b.type==='jump')go(b.index,true)
     if(b.type==='mix'){
       setSound({music:Math.min(100,Math.max(0,b.music)),effects:Math.min(100,Math.max(0,b.effects))})
       quiet(state.paused||state.black||state.cal);send()
     }
     if(b.type==='layout'){
       const f=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,Number(v)||0))
       const w=f(b.w,15,100),h=f(b.h,15,100)
       main.style.width=w+'%';main.style.height=h+'%'
       main.style.left='calc('+((100-w)*(b.side==='left'?1:b.side==='right'?0:.5))+'% + '+f(b.x,-innerWidth*.6,innerWidth*.6)+'px)'
       main.style.top='calc('+(100-h)/2+'% + '+f(b.y,-innerHeight*.6,innerHeight*.6)+'px)'
       main.style.setProperty('--inset',f(b.margin,0,22)+'%')
       main.style.setProperty('--scale',String(Math.min(1,(100-2*f(b.margin,0,22))/84)))
       nextKey=b.forward;prevKey=b.back
       window.dispatchEvent(new Event('resize'));send()
     }
   }
   setInterval(send,900);send()
 }
 if(navigator.locks)void navigator.locks.request('iq-show-output',()=>new Promise<void>(done=>{
   connect();window.addEventListener('pagehide',()=>{bus?.close();done()},{once:true})
 }))
 else connect()
}
