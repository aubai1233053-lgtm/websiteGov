// An original quiet plucked-string study, synthesized locally. No recordings.
let ctx:AudioContext|undefined,music:GainNode,effects:GainNode,master:GainNode
export const mix={mute:true,music:28,effects:22}
function pluck(target:GainNode,hz:number,start:number,level:number,decay:number){
 const a=ctx!
 for(const [partial,gain] of [[1,1],[2,.28],[3,.16],[4,.05]]){
   const wave=a.createOscillator(),gainNode=a.createGain()
   wave.frequency.value=hz*partial
   gainNode.gain.setValueAtTime(0,start)
   gainNode.gain.linearRampToValueAtTime(level*gain,start+.031)
   gainNode.gain.exponentialRampToValueAtTime(.00001,start+decay)
   wave.connect(gainNode).connect(target)
   wave.start(start);wave.stop(start+decay+.1)
 }
}
function phrase(){
 if(!ctx||ctx.state!=='running'||mix.mute)return
 const now=ctx.currentTime
 for(const [time,key] of [[0,0],[1,7],[2.5,12],[3.3,13.5],[4,15],[6.25,12],[9,5],[10,12],[12,17],[13.25,15],[14,13.5],[15,12],[17,7]]){
   pluck(music,146.83*2**(key/12),now+.12+time,.113,4.8)
 }
}
export function arm(){
 if(ctx){if(ctx.state==='suspended')void ctx.resume().catch(()=>{});return}
 try{
   ctx=new AudioContext()
   music=ctx.createGain();effects=ctx.createGain();master=ctx.createGain()
   music.connect(master);effects.connect(master);master.connect(ctx.destination)
   master.gain.value=0
   setInterval(phrase,21000)
   ctx.onstatechange=()=>{if(ctx?.state==='running')phrase()}
   setSound({})
 }catch{ctx=undefined}
}
export function setSound(change:Partial<typeof mix>){
 const was=mix.mute
 Object.assign(mix,change)
 if(!ctx)return
 for(const [g,v] of [[music,mix.music/100],[effects,mix.effects/100],[master,mix.mute?0:1]] as const)
   g.gain.setTargetAtTime(v,ctx.currentTime,.24)
 if(was&&!mix.mute)phrase()
}
export function quiet(paused:boolean){
 if(!ctx)return
 master.gain.setTargetAtTime(paused||mix.mute?0:1,ctx.currentTime,.085)
}
export function accent(){
 if(!ctx||mix.mute)return
 pluck(effects,220,ctx.currentTime,.16,2.2)
 pluck(effects,330,ctx.currentTime+.13,.099,2.1)
}
export const audioReady=()=>ctx?.state==='running'
