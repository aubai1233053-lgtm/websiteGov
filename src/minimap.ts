// The viewer and the independent operator use the same route and keyboard behaviour.
type Stop={id:string,chapter:string,text:string}
export function mountMap(host:HTMLElement,route:Stop[],jump:(i:number)=>void,wall=false,
 frame=(i:number)=>'/still/'+route[i].id+'.webp'){
 const number=(i:number)=>i.toLocaleString('ar-IQ',{minimumIntegerDigits:2})
 host.classList.add('map-host')
 if(wall)host.classList.add('map-wall')
 host.innerHTML=`
 <button type="button" class="map-toggle" aria-haspopup="dialog" aria-keyshortcuts="G" aria-label="خريطة العرض" title="خريطة العرض (G)">
 <svg viewBox="0 0 28 22" width="25" height="21" fill="none" stroke="currentColor" stroke-width="1.55"><path d="M6 16h14a5 5 0 0 0 0-10H8"/><circle cx="5" cy="6" r="3"/><circle cx="5" cy="16" r="3"/><circle cx="20" cy="11" r="1" fill="currentColor"/></svg>
 <span>خريطة العرض</span><kbd>G</kbd></button>
 <dialog class="cue-map" dir="rtl" aria-labelledby="map-title">
 <div class="map-top"><h2 id="map-title">خريطة العرض</h2><span class="map-count"></span>
 <button class="map-close" aria-label="إغلاق الخريطة" type="button">×</button></div>
 <div class="map-body"><div class="map-lines" role="navigation" aria-label="مشاهد العرض"></div>
 <div class="map-preview"><img alt="" width="480" height="270"><div><small></small><p></p></div></div></div>
 <div class="map-help"><span>اختر نقطة للانتقال إلى المشهد</span><span><i></i> المشهد الحالي</span></div>
 </dialog>`
 const get=<T extends HTMLElement>(selector:string)=>host.querySelector<T>(selector)!
 const panel=get<HTMLDialogElement>('dialog'),open=get<HTMLButtonElement>('.map-toggle')
 const lines=get('.map-lines'),image=get<HTMLImageElement>('img'),count=get('.map-count')
 const text=get('p'),label=get('small'),buttons:HTMLButtonElement[]=[]
 let current=-1,preview=-1,ready=false,hide=0
 function previewStop(i:number){
   if(i===preview)return
   if(preview>=0)buttons[preview].classList.remove('previewed')
   preview=i;buttons[i].classList.add('previewed')
   image.src=frame(i)
   text.textContent=route[i].text
   label.textContent='المشهد '+number(i+1)+'  ·  '+route[i].chapter
 }
 let row:HTMLElement
 route.forEach((c,i)=>{
   if(!i||route[i-1].chapter!==c.chapter){
     const group=document.createElement('div'),name=document.createElement('span')
     group.className='map-group'
     name.textContent=c.chapter
     row=document.createElement('div')
     row.className='map-track'
     group.append(name,row);lines.append(group)
   }
   const dot=document.createElement('button')
   dot.type='button';dot.className='map-dot';dot.value=String(i)
   dot.setAttribute('aria-label',number(i+1)+' · '+c.chapter+' · '+c.text)
   dot.addEventListener('pointerenter',()=>previewStop(i))
   dot.onfocus=()=>previewStop(i)
   dot.onclick=()=>{
     if(!ready)return
     panel.close()
     jump(i)
   }
   row.append(dot);buttons.push(dot)
 })
 function sync(i:number,canJump:boolean){
   ready=canJump
   open.disabled=!ready
   if(!ready&&panel.open)panel.close()
   if(!route[i]||i===current)return
   if(current>=0)buttons[current].removeAttribute('aria-current')
   current=i
   buttons[i].setAttribute('aria-current','step')
   count.textContent='المشهد الحالي  '+number(i+1)+' من '+number(route.length)
   if(panel.open)previewStop(i)
 }
 const focus=(i:number)=>{
   buttons[i].focus({preventScroll:true})
   buttons[i].scrollIntoView({block:'nearest',inline:'nearest'})
 }
 function toggle(){
   if(panel.open){panel.close();return}
   if(!ready||current<0||document.querySelector('dialog[open]'))return
   panel.showModal()
   previewStop(current);focus(current)
 }
 open.onclick=toggle
 get('.map-close').onclick=()=>panel.close()
 panel.onclose=()=>{
   host.classList.remove('map-awake')
   if(wall)open.blur()
 }
 panel.onclick=e=>{
   if(e.target!==panel)return
   const box=panel.getBoundingClientRect()
   if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)panel.close()
 }
 const key=(e:KeyboardEvent)=>{
   if(e.ctrlKey||e.altKey||e.metaKey||e.target instanceof HTMLInputElement||e.target instanceof HTMLSelectElement)return
   if(e.code==='KeyG'){
     if(!e.repeat)toggle()
     e.preventDefault();e.stopImmediatePropagation()
     return
   }
   if(!panel.open)return
   if(['KeyB','KeyS','KeyP','KeyM'].includes(e.code)){panel.close();return}
   if(['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(e.code)){
     const i=buttons.findIndex(b=>b===document.activeElement)
     let dest=i<0?current:i
     if(e.code==='Home')dest=0
     if(e.code==='End')dest=buttons.length-1
     if(e.code==='ArrowLeft')dest++
     if(e.code==='ArrowRight')dest--
     if(e.code==='ArrowUp'||e.code==='ArrowDown'){
       const p=buttons[dest].getBoundingClientRect(),s=e.code==='ArrowUp'?-1:1
       let best=Infinity
       buttons.forEach((b,j)=>{
         const q=b.getBoundingClientRect(),dy=(q.y-p.y)*s
         const score=dy*100+Math.abs(q.x-p.x)
         if(dy>2&&score<best){best=score;dest=j}
       })
     }
     focus(Math.min(buttons.length-1,Math.max(0,dest)));e.preventDefault()
   }
   e.stopImmediatePropagation()
 }
 function wake(){
   if(panel.open||!ready)return
   host.classList.add('map-awake')
   window.clearTimeout(hide)
   hide=window.setTimeout(()=>host.classList.remove('map-awake'),2800)
 }
 window.addEventListener('keydown',key,true)
 if(wall){
   window.addEventListener('pointermove',wake)
   window.addEventListener('pointerdown',wake)
 }
 return {sync,dispose(){
   window.clearTimeout(hide)
   window.removeEventListener('keydown',key,true)
   window.removeEventListener('pointermove',wake)
   window.removeEventListener('pointerdown',wake)
   host.replaceChildren()
 }}
}
