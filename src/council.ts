import {contact} from './finishes'
import * as T from 'three'
import cues from './cues.json'
import {masonry,stone,gold,fire,halo,pi} from './stage'
import {bloom,bronze,spot} from './palace'

type Batch=ReturnType<typeof masonry>
type XYZ=[number,number,number]
const tau=2*pi
// Typeset directly from the editable cue sheet. The print follows the page mesh.
function manuscript(page:'left'|'right'|'scroll'){
 const canvas=document.createElement('canvas'),w=canvas.width=1024,h=canvas.height=page==='scroll'?1024:1424
 const ctx=canvas.getContext('2d')!
 const paper=ctx.createLinearGradient(0,0,w,0)
 paper.addColorStop(0,'#d3a86a');paper.addColorStop(.18,'#ffedbf')
 paper.addColorStop(.7,'#fff1ce');paper.addColorStop(1,'#e4c187')
 ctx.fillStyle=paper;ctx.fillRect(0,0,w,h)
 const ink='#123742',gilt='#ae7225',red='#803329'
 function rosette(x:number,y:number,r:number,n:number){
   ctx.save();ctx.translate(x,y)
   for(let i=0;i<n;i++){
     ctx.rotate(tau/n);ctx.fillStyle=i%2?gilt:ink
     ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-r*.115,r*.45);ctx.lineTo(0,r);ctx.lineTo(r*.115,r*.45);ctx.fill()
   }
   ctx.beginPath();ctx.arc(0,0,r*.147,0,tau);ctx.fillStyle=red;ctx.fill()
   ctx.restore()
 }
 for(const d of [35,49,87,96]){
   ctx.lineWidth=d===49?8:3;ctx.strokeStyle=d===49?ink:gilt
   ctx.strokeRect(d,d,w-2*d,h-2*d)
 }
 for(let k=0;k<2;k++){
   for(let x=124;x<w-110;x+=37)rosette(x,k?h-68:68,13,8)
   for(let y=124;y<h-110;y+=37)rosette(k?w-68:68,y,13,8)
   for(const x of [90,w-90])rosette(x,k?h-90:90,57,12)
 }
 const lines=cues.find(c=>c.id===(page==='scroll'?'paper':'rules'))!.lines!
 ctx.direction='rtl';ctx.textAlign='center';ctx.textBaseline='middle'
 const label=(str:string,y:number,size:number,color:string)=>{
   ctx.fillStyle=color;ctx.font='500 '+size+'px "Markazi Text"'
   ctx.fillText(str,w/2,y,742)
 }
 if(page==='scroll'){
   rosette(512,218,93,16)
   label(lines[1],421,139,ink)
   for(let i=0;i<4;i++){ctx.fillStyle=gilt;ctx.fillRect(204,547+i*62,616,5)}
 }else if(page==='right'){
   rosette(512,388,203,16)
   label(lines[1],754,151,ink)
   for(const side of [-1,1]){ctx.fillStyle=gilt;ctx.fillRect(512+side*193-129,911,258,6)}
   rosette(512,914,56,12);rosette(512,1139,97,16)
 }else{
   rosette(512,302,120,16)
   label(lines[0],565,95,red)
   label(lines[2],759,83,ink)
   for(let j=0;j<3;j++)rosette(512+(j-1)*149,1077,j===1?107:48,12)
 }
 const map=new T.CanvasTexture(canvas)
 map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 return new T.MeshStandardMaterial({map,roughness:.76,emissiveMap:map,emissive:0x443526})
}
function wire(b:Batch,m:T.Material,r:number,...points:XYZ[]){
 const path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 b.add(new T.TubeGeometry(path,points.length*6,r,8,false),m,0,0,0)
}
function disk(b:Batch,m:T.Material,x:number,y:number,z:number,r:number,h:number){
 b.add(new T.CylinderGeometry(r,r,h,64).rotateX(pi/2),m,x,y,z)
}
function ring(b:Batch,m:T.Material,x:number,y:number,z:number,r:number,w:number){
 b.add(new T.TorusGeometry(r,w,8,96),m,x,y,z)
}
function panel(b:Batch,m:T.Material,z:number,d:number,...points:[number,number][]){
 const path=new T.Shape(points.map(p=>new T.Vector2(...p)))
 b.add(new T.ExtrudeGeometry(path,{depth:d,bevelEnabled:true,bevelSize:.009,bevelThickness:.009,bevelSegments:2}),m,0,0,z)
}
export function council(noise:T.Texture){
 const root=new T.Group(),m=masonry(),slate=stone(noise,0x142237),well=stone(noise,0x060d1a)
 const finish=(color:number,metalness:number,roughness:number)=>new T.MeshStandardMaterial({color,metalness,roughness,bumpMap:noise,bumpScale:.004})
 const brass=finish(0xe7b361,.8,.29),jade=finish(0x0b6566,.46,.29),ink=finish(0x133449,.35,.31)
 const wax=finish(0x9d1722,.24,.34),vellum=finish(0xecd39c,.05,.76),edge=finish(0xbb8c4b,.38,.51)
 const top=1.48
 contact(root,0,0,0,2.34)
 // Turned stone and chased brass below a recessed celestial dial.
 m.box(well,0,4,-4.3,56,16,.45)
 for(let k=-26;k<=26;k++){
   m.box(slate,k*.94,4,-4,.896,15,.27,.042)
   m.box(bronze,k*.94+.466,4,-3.96,.016,15,.038)
 }
 for(const s of [-1,1])for(let j=0;j<4;j++){
   const x=s*(3.66+j*3.48),z=-2.82
   contact(root,x,0,z,.49)
   m.cylinder(slate,x,4,z,.33,.42,8,32)
   for(let k=0;k<20;k++)m.cylinder(k%5?well:bronze,x+.374*Math.sin(k*pi/10),4,z+.374*Math.cos(k*pi/10),.039,.052,8,8)
   for(const y of [.36,.5,1.17,1.27,4.85,4.96,5.54])m.cylinder(gold,x,y,z,.46,.46,.055,40)
   for(let k=-1;k<=1;k++)m.cylinder(k?bronze:fire,x+k*.095,3,z+.449,.012,.012,2.48-.43*Math.abs(k),8)
   for(const y of [1.58,4.42])bloom(m,x,y,z+.46,.17,8)
   halo(root,x,3,z+.48,.88,5.8,.45)
 }
 disk(m,well,0,2.58,-3.53,3.29,.24)
 for(const r of [2.57,2.64,2.97,3.03,3.24])ring(m,bronze,0,2.58,-3.386,r,.018)
 for(let k=0;k<120;k++){
   const a=k*tau/120
   m.add(new T.BoxGeometry(.022,k%5?.119:.238,.024).translate(0,2.798,0).rotateZ(a),k%5?bronze:gold,0,2.58,-3.37)
   if(k%5===0)m.add(new T.OctahedronGeometry(1).scale(.066,.119,.038).translate(0,3.136,0).rotateZ(a),gold,0,2.58,-3.37)
 }
 halo(root,0,2.93,-2.31,7,5.6,.39,0x4284be)
 for(const [y,h,r,mat] of [[.56,1.12,2.33,slate],[1.1,.08,2.41,bronze],[1.17,.08,2.38,gold],[1.27,.14,2.26,well],[1.355,.03,2.29,brass],[1.425,.11,2.25,slate]] as const)
   m.cylinder(mat,0,y,0,r,r,h,128)
 for(const r of [1.7,1.76,2.04,2.16])m.add(new T.TorusGeometry(r,.013,6,128).rotateX(pi/2),gold,0,top,0)
 for(let j=0;j<144;j++){
   const a=j*tau/144
   m.add(new T.BoxGeometry(.028,.019,j%6?.084:.21).translate(0,0,1.896).rotateY(a),j%6?bronze:brass,0,top,0)
   m.add(new T.BoxGeometry(.045,.68,.049).translate(0,.69,2.332).rotateY(a),j%6?well:bronze,0,0,0)
 }
 const pieces:{pivot:T.Group,cut:{value:number},direction:{value:number}}[]=[]
 function stand(b:Batch,width:number){
   b.box(bronze,0,.047,0,width,.092,.78,.042)
   b.box(ink,0,.114,0,width*.968,.078,.717,.032)
   b.box(brass,0,.163,0,width*.95,.028,.692,.012)
   for(const side of [-1,1]){
     b.box(gold,side*width*.36,.219,.29,.118,.141,.086,.021)
     b.add(new T.BoxGeometry(.107,.89,.088).rotateX(.19),bronze,side*width*.36,.521,-.358)
   }
 }
 function exhibit(b:Batch,tilt=0,attachment?:T.Group){
   const pivot=new T.Group(),model=b.finish()
   model.rotation.x=tilt
   if(tilt){
     const base=masonry()
     stand(base,[2.66,2.27,1.78,0,1.42][pieces.length])
     pivot.add(base.finish())
     model.position.y=.166
   }
   pivot.add(model)
   if(attachment)pivot.add(attachment)
   // Both objects meet at the same world-space plane. Keep the reveal
   // independent of frame rate, including a reversed or interrupted cue.
   const cut={value:0},direction={value:1}
   const finishes=new Map<T.Material,T.Material>()
   pivot.traverse(mesh=>{
     if(!(mesh instanceof T.Mesh))return
     const original=mesh.material as T.Material
     let mat=finishes.get(original)
     if(!mat){
       mat=original.clone()
       mat.onBeforeCompile=shader=>{
         shader.uniforms.cut=cut;shader.uniforms.sideOfCut=direction
         shader.vertexShader='varying float sweepX;\n'+shader.vertexShader.replace('#include <begin_vertex>',
           '#include <begin_vertex>\nsweepX=(modelMatrix*vec4(transformed,1.)).x;')
         shader.fragmentShader='varying float sweepX; uniform float cut,sideOfCut;\n'+shader.fragmentShader
           .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfloat seam=(sweepX-cut)*sideOfCut;if(seam<0.)discard;')
           .replace('#include <opaque_fragment>','outgoingLight+=vec3(3.4,1.45,.32)*exp(-22.*seam);\n#include <opaque_fragment>')
       }
       finishes.set(original,mat)
     }
     mesh.material=mat
   })
   pieces.push({pivot,cut,direction});root.add(pivot)
 }
 // Rules — curved leaves, sewn cover, gilt edges and a silk marker.
 {
   const b=masonry()
   for(const s of [-1,1]){
     b.box(ink,.82*s,1.13,-.115,1.68,2.26,.19,.077)
     b.box(brass,.82*s,1.13,-.006,1.62,2.21,.035,.016)
     for(let layer=0;layer<8;layer++){
       const page=new T.BoxGeometry(1.526,2.09,.032,38,2,1),p=page.attributes.position
       for(let k=0;k<p.count;k++){
         const t=.5+s*p.getX(k)/1.526
         p.setX(k,s*(.023+t*(1.565-.009*layer)))
         p.setZ(k,p.getZ(k)+(.08+.012*layer)*Math.sin(pi*t)+.048*t)
       }
       page.computeVertexNormals()
       b.add(page,layer===7?vellum:layer%2?edge:brass,0,1.14,.021+layer*.031)
     }
     const sheet=new T.PlaneGeometry(1.502,2.09,38,1),vertices=sheet.attributes.position
     for(let k=0;k<vertices.count;k++){
       const t=.5+s*vertices.getX(k)/1.502
       vertices.setZ(k,.26+.164*Math.sin(pi*t)+.048*t)
     }
     sheet.computeVertexNormals()
     b.add(sheet,manuscript(s<0?'left':'right'),s*.774,1.14,0)
     for(let k=0;k<4;k++)b.box(gold,1.594*s,.35+k*.53,.036,.076,.09,.088,.012)
   }
   panel(b,wax,.319,.016,[-.069,2.205],[-.069,.32],[0,.402],[.069,.32],[.069,2.205])
   for(const s of [-1,1])b.box(brass,s*.054,1.305,.34,.006,1.773,.008)
   bloom(b,0,.546,.343,.053,8,brass)
   exhibit(b,-.32)
 }
 // Paper — rolled parchment, cord, stamped wax and a split gold nib.
 {
   const b=masonry()
   b.box(vellum,-.24,1.276,0,1.96,2.25,.11,.049)
   for(const y of [.187,2.377]){
     b.add(new T.CylinderGeometry(.16,.16,2.17,48).rotateZ(pi/2),vellum,-.24,y,.036)
     for(const s of [-1,1]){
       b.add(new T.CylinderGeometry(.174,.174,.085,32).rotateZ(pi/2),gold,-.24+s*1.104,y,.036)
       b.add(new T.SphereGeometry(.091,20,12),brass,-.24+s*1.18,y,.036)
     }
   }
   b.add(new T.PlaneGeometry(1.952,1.971),manuscript('scroll'),-.24,1.28,.059)
   for(const s of [-1,1])b.add(new T.BoxGeometry(.142,.44,.032).rotateZ(s*.32),wax,-.56+s*.121,.448,.227)
   disk(b,wax,-.56,.73,.157,.302,.137)
   ring(b,wax,-.56,.73,.234,.245,.026)
   bloom(b,-.56,.73,.246,.211,12,brass)
   const pen=(g:T.BufferGeometry,mat:T.Material,y:number)=>b.add(g.translate(0,y,0).rotateZ(-.397),mat,.29,.376,.389)
   pen(new T.CylinderGeometry(.108,.077,1.97,32),ink,1.29)
   for(const y of [.322,.415,1.537,2.15,2.24])pen(new T.CylinderGeometry(.117,.117,.043,32),brass,y)
   pen(new T.CylinderGeometry(.092,.012,.317,8),brass,.16)
   pen(new T.BoxGeometry(.01,.174,.013).rotateX(.245).translate(0,0,.034),well,.091)
   pen(new T.SphereGeometry(.022,16,12).translate(0,0,.058),ink,.177)
   for(let k=0;k<12;k++)pen(new T.CylinderGeometry(.091,.091,.012,32),gold,.467+k*.024)
   pen(new T.BoxGeometry(.035,.613,.078).translate(0,0,.094),brass,1.9)
   exhibit(b,-.245)
 }
 // Online — hinged notebook and a submitted folio with a raised enamel seal.
 {
   const b=masonry(),lid=masonry()
   const graphite=finish(0x263649,.73,.33),keys=finish(0x0a1220,.26,.43)
   const champagne=finish(0xe1be85,.71,.28)
   b.box(graphite,0,.066,0,3.44,.126,2.01,.059)
   b.box(champagne,0,.119,0,3.43,.024,2.006,.011)
   b.box(graphite,0,.139,0,3.415,.026,1.987,.012)
   b.box(well,0,.152,-.282,2.868,.012,1.01,.005)
   for(let row=0;row<6;row++){
     const pitch=.198,depth=row===0?.098:.135
     for(let k=0;k<14;k++){
       if(row===5&&k>3&&k<10)continue
       const space=row===5&&k===3
       const x=space?0:(k-6.5)*pitch,z=-.69+row*.163
       b.box(keys,x,.177,z,space?1.36:.179,.047,depth,.014)
       if(!space)b.box(edge,x,.201,z,.039,.002,.008)
     }
   }
   for(const s of [-1,1]){
     for(let j=0;j<16;j++)b.box(well,s*1.555,.154,-.71+j*.058,.119,.004,.018)
     b.add(new T.CylinderGeometry(.068,.068,.513,32).rotateZ(pi/2),champagne,s*1.16,.177,-.904)
   }
   b.box(champagne,0,.155,.614,1.176,.008,.564,.004)
   b.box(graphite,0,.159,.614,1.156,.009,.544,.004)
   b.box(well,0,.114,.999,.551,.032,.017,.007)
   lid.box(graphite,0,1.119,0,3.416,2.25,.119,.058)
   lid.box(champagne,0,1.119,.049,3.401,2.233,.043,.021)
   lid.box(keys,0,1.119,.068,3.354,2.191,.032,.015)
   // Guilloché lines on the display are generated locally, with no text or external imagery.
   const canvas=document.createElement('canvas')
   canvas.width=1536;canvas.height=960
   const ctx=canvas.getContext('2d')!
   const field=ctx.createRadialGradient(721,411,80,768,480,927)
   field.addColorStop(0,'#248a98');field.addColorStop(.55,'#123856');field.addColorStop(1,'#040e21')
   ctx.fillStyle=field;ctx.fillRect(0,0,1536,960)
   for(let j=0;j<44;j++){
     ctx.beginPath()
     ctx.moveTo(-10,290+j*13)
     ctx.bezierCurveTo(561,1220-j*13,900,100+j*23,1546,220+j*8)
     ctx.strokeStyle=j%7===0?'#ffd188a8':'#80e6f452'
     ctx.lineWidth=j%7===0?2.1:1.23
     ctx.stroke()
   }
   for(let j=0;j<72;j++){
     const a=j*tau/72
     ctx.fillStyle=j%6?'#7ad1df60':'#ffe09bcc'
     ctx.beginPath();ctx.arc(768+401*Math.cos(a),480+401*Math.sin(a),j%6?2:5,0,tau);ctx.fill()
   }
   const display=new T.CanvasTexture(canvas)
   display.colorSpace=T.SRGBColorSpace;display.anisotropy=4
   lid.add(new T.PlaneGeometry(3.218,2.011),new T.MeshBasicMaterial({map:display,toneMapped:false}),0,1.12,.086)
   disk(lid,ink,0,2.171,.085,.021,.009)
   disk(lid,brass,0,2.171,.091,.009,.004)
   // A dimensional ivory sheet, folded corner and gold border.
   const ivory=finish(0xffe9ba,.09,.49)
   ivory.emissive.setHex(0x604830)
   const outline:[number,number][]=[[-.611,.389],[.405,.389],[.405,1.575],[.15,1.833],[-.611,1.833]]
   panel(lid,brass,.12,.059,...outline)
   panel(lid,ivory,.188,.026,...outline.map(([x,y]):[number,number]=>[x*.954,(y-1.11)*.967+1.11]))
   panel(lid,champagne,.222,.027,[.132,1.553],[.367,1.553],[.132,1.795])
   bloom(lid,-.327,1.535,.226,.167,10,bronze)
   for(let k=0;k<5;k++){
     const width=[.734,.734,.603,.466,.377][k]
     lid.box(ink,-.468+width/2,1.252-k*.139,.222,width,.033,.012,.005)
   }
   const enamel=finish(0x00857b,.32,.237)
   enamel.emissive.setHex(0x00332f)
   disk(lid,brass,.399,.697,.287,.422,.122)
   disk(lid,enamel,.399,.697,.355,.376,.034)
   ring(lid,champagne,.399,.697,.372,.383,.018)
   panel(lid,ivory,.382,.039,[.158,.695],[.216,.753],[.342,.626],[.59,.875],[.651,.814],[.342,.508])
   const screen=lid.finish()
   screen.position.set(0,.177,-.903);screen.rotation.x=-.193
   exhibit(b,0,screen)
 }
 // Teams — three sweeping figures lifting one eight-point star.
 {
   const b=masonry()
   for(const [y,r,h,m] of [[.066,1.337,.132,bronze],[.15,1.294,.046,brass],[.223,1.239,.116,ink],[.295,1.25,.031,brass],[.345,1.153,.072,jade]] as const)
     b.cylinder(m,0,y,0,r-.032,r,h,96)
   for(let k=0;k<64;k++)b.add(new T.OctahedronGeometry(.034).translate(0,.229,1.224).rotateY(k*tau/64),brass,0,0,0)
   const sculpt=(path:T.Shape,material:T.Material,z:number,thickness:number)=>{
     b.add(new T.ExtrudeGeometry(path,{depth:thickness,curveSegments:32,bevelSegments:4,bevelSize:.031,bevelThickness:.032}),material,0,0,z)
   }
   for(const s of [-1,1]){
     const arm=new T.Shape()
     arm.moveTo(.058*s,.394)
     arm.bezierCurveTo(.987*s,.767,.441*s,1.58,1.635*s,1.955)
     arm.bezierCurveTo(1.103*s,1.533,1.289*s,.863,.735*s,.394)
     arm.closePath()
     sculpt(arm,jade,.038,.223)
     wire(b,brass,.024,[s*.27,.397,.296],[s*.61,.733,.296],[s*.906,1.264,.296],[s*1.2,1.673,.296],[s*1.569,1.913,.296])
     b.add(new T.SphereGeometry(.211,36,24),brass,s*1.044,1.947,.14)
   }
   const center=new T.Shape()
   center.moveTo(-.29,.39)
   center.bezierCurveTo(-.064,1.23,-.928,1.942,-.589,2.68)
   center.bezierCurveTo(-.434,1.548,.434,1.548,.589,2.68)
   center.bezierCurveTo(.928,1.942,.064,1.23,.29,.39)
   center.closePath()
   sculpt(center,brass,-.286,.286)
   b.add(new T.SphereGeometry(.241,36,24),gold,0,2.189,-.119)
   for(const s of [-1,1])wire(b,gold,.021,[s*.132,.407,.034],[s*.178,1.023,.034],[s*.493,1.946,.034],[s*.593,2.455,.034])
   bloom(b,0,2.837,-.133,.399,8,brass)
   disk(b,fire,0,2.837,-.071,.057,.026)
   exhibit(b)
 }
 // Nomination — two hand-set laurel sprays around a chased medallion.
 {
   const b=masonry()
   for(const s of [-1,1]){
     panel(b,wax,-.082,.063,[s*.042,.954],[s*.143,.012],[s*.402,.218],[s*.761,.103],[s*.534,1.02])
     for(const [x,y] of [[.19,.11],[.695,.184]])wire(b,brass,.012,[s*x,y,0],[s*(x*.8+.041),.493,0],[s*x*.71,.874,0])
     const curve=(t:number):XYZ=>[s*1.39*Math.sin(t),1.533-1.29*Math.cos(t),.051]
     wire(b,gold,.03,...Array.from({length:12},(_,j)=>curve(.098+j*.216)))
     for(let j=0;j<11;j++)for(const q of [-1,1]){
       const a=.235+j*.205
       const rot=s*(a-pi/2+q*.654)
       const leaf=new T.SphereGeometry(1,18,12),p=leaf.attributes.position
       for(let k=0;k<p.count;k++){
         const x=p.getX(k),y=p.getY(k),z=p.getZ(k)
         p.setXYZ(k,.092*x*(1-.64*Math.abs(y)),.209*y+.146,.039*z-.026*Math.abs(x)+.035*y*y)
       }
       leaf.computeVertexNormals()
       b.add(leaf.rotateZ(rot),q===1?brass:gold,...curve(a))
       b.add(new T.CylinderGeometry(.002,.008,.302,6).translate(0,.151,.041).rotateZ(rot),bronze,...curve(a))
     }
   }
   disk(b,gold,0,1.556,0,1.015,.192)
   disk(b,jade,0,1.556,.103,.945,.039)
   disk(b,ink,0,1.556,.132,.745,.031)
   for(const r of [.742,.794,.909,.996])ring(b,brass,0,1.556,.15,r,.018)
   for(let j=0;j<96;j++){
     const a=j*tau/96
     b.add(new T.BoxGeometry(.019,.048,.024).translate(0,.955,0).rotateZ(a),brass,0,1.556,.108)
     b.add(new T.BoxGeometry(.011,.483,.017).translate(0,.485,0).rotateZ(a),j%3?bronze:gold,0,1.556,.154)
     if(j%2===0)b.add(new T.OctahedronGeometry(.045).translate(0,.852,0).rotateZ(a),brass,0,1.556,.14)
   }
   for(const angle of [0,pi/4]){
     b.add(new T.BoxGeometry(.878,.878,.066).rotateZ(angle),gold,0,1.556,.197+.006*angle)
     b.add(new T.BoxGeometry(.799,.799,.047).rotateZ(angle),jade,0,1.556,.242+.006*angle)
   }
   bloom(b,0,1.556,.298,.568,8,brass)
   ring(b,brass,0,1.556,.341,.124,.018)
   b.add(new T.IcosahedronGeometry(.116,1),jade,0,1.556,.349)
   exhibit(b,-.124)
 }
 // Sorting — stepped document bays, with leather piping, index tabs and brass pulls.
 {
   const b=masonry()
   b.box(ink,0,.264,0,3.224,.497,1.604,.064)
   for(const y of [.063,.471])b.box(gold,0,y,0,3.247,.047,1.622,.018)
   for(let j=0;j<3;j++){
     const h=.997+.513*j,z=.621-.511*j,mat=[ink,jade,wax][j]
     b.box(mat,0,h*.5+.32,z-.303,2.95,h-.201,.072,.033)
     for(let k=0;k<6;k++){
       const y=h+.227+.023*k
       b.box(k%2?edge:vellum,0,(y+.47)/2,z-.078-k*.034,2.719-k*.014,y-.47,.033,.011)
     }
     const tab=(j-1)*.878
     for(let k=0;k<2;k++){
       b.box(edge,0,h+.099+k*.068,z-.058,2.386,.014,.007)
     }
     b.box(gold,0,(h+.456)*.5,z,2.971,h-.438,.079,.036)
     b.box(mat,0,(h+.428)*.5,z+.034,2.914,h-.473,.074,.034)
     b.box(brass,tab,h+.109,z+.022,.764,.265,.087,.042)
     b.box(mat,tab,h+.102,z+.069,.71,.232,.046,.022)
     for(let n=0;n<=j;n++)b.box(brass,tab+.102*(n-j*.5),h+.119,z+.094,.046,.106,.016,.007)
     for(let k=0;k<42;k++)b.box(edge,-1.381+k*.067,h-.074,z+.073,.039,.008,.006)
     for(const s of [-1,1]){
       disk(b,brass,s*1.36,h-.148,z+.081,.041,.022)
       disk(b,bronze,s*1.36,h-.148,z+.095,.017,.009)
     }
     const x=(j-1)*1.038
     b.box(bronze,x,.269,.811,.897,.301,.053,.025)
     b.box(well,x,.269,.841,.813,.231,.032,.014)
     wire(b,brass,.033,[x-.254,.28,.841],[x-.222,.28,.967],[x,.28,.993],[x+.222,.28,.967],[x+.254,.28,.841])
     for(const s of [-1,1])disk(b,brass,x+s*.342,.27,.859,.031,.015)
   }
   for(let s=-1;s<=1;s++)bloom(b,.293*s,.713,.711,s?.101:.163,12,brass)
   for(const s of [-1,1])b.box(brass,s*.845,.713,.702,.676,.012,.01)
   exhibit(b)
 }
 // Judging — turned brass spindle, pierced beam, linked chains and equal pans.
 {
   const b=masonry()
   for(const [y,r,h,mat] of [[.07,.82,.14,bronze],[.166,.756,.064,brass],[.283,.687,.17,ink],[.394,.591,.056,gold],[.456,.378,.085,brass]] as const)
     b.cylinder(mat,0,y,0,r*.963,r,h,72)
   b.cylinder(jade,0,1.465,0,.105,.181,2.01,36)
   for(let j=0;j<12;j++){
     const a=j*tau/12
     b.add(new T.CylinderGeometry(.014,.023,1.443,8).rotateX(-.038).translate(0,1.402,.146).rotateY(a),brass,0,0,0)
   }
   for(let j=0;j<40;j++)b.add(new T.OctahedronGeometry(.047).translate(0,.283,.677).rotateY(j*tau/40),brass,0,0,0)
   for(const y of [.747,2.054])b.cylinder(gold,0,y,0,.165,.186,.046,48)
   for(const y of [.58,.685,2.112,2.209,2.571])b.cylinder(brass,0,y,0,.186,.186,.067,36)
   b.add(new T.OctahedronGeometry(1).scale(.128,.264,.128),brass,0,2.807,0)
   for(const s of [-1,1]){
     const x=1.217*s
     wire(b,gold,.023,[s*.13,2.535,0],[s*.386,2.558,0],[s*.776,2.346,0],[s*.981,2.342,0],[s*1.092,2.455,0],[s*.984,2.527,0],[s*.927,2.426,0])
     disk(b,jade,s*.987,2.436,0,.048,.09)
     for(let k=0;k<4;k++)b.add(new T.SphereGeometry(.028,12,8),brass,s*(.336+.086*k),2.249-k*.013,0)
     wire(b,brass,.061,[0,2.416,0],[s*.426,2.328,0],[s*.947,2.227,0],[x,2.302,0])
     wire(b,gold,.028,[0,2.205,0],[s*.428,2.148,0],[s*.817,2.194,0],[x,2.302,0])
     ring(b,brass,x,2.233,0,.084,.024)
     for(let k=0;k<3;k++){
       const a=k*tau/3+pi/6
       const end=new T.Vector3(.489*Math.sin(a),-1.238,.489*Math.cos(a))
       const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),end.clone().normalize())
       for(let n=0;n<22;n++){
         const p=end.clone().multiplyScalar((n+.5)/22)
         b.add(new T.TorusGeometry(.024,.007,5,12).scale(1,1.894,1).rotateY(n%2?1.19:0).applyQuaternion(q),brass,x+p.x,2.155+p.y,p.z)
       }
     }
     const pan=[[0,.714],[.222,.733],[.372,.784],[.512,.89],[.523,.92],[.491,.912],[.361,.818],[.214,.77],[0,.751]]
     b.add(new T.LatheGeometry(pan.map(([r,y])=>new T.Vector2(r,y)),64),jade,x,0,0)
     for(const [r,y] of [[.242,.733],[.375,.786],[.475,.854]])b.add(new T.TorusGeometry(r,.012,6,64).rotateX(pi/2),brass,x,y,0)
     b.cylinder(brass,x,.708,0,.174,.077,.058,32)
     b.add(new T.OctahedronGeometry(.066).scale(1,1.45,1),gold,x,.635,0)
     b.add(new T.TorusGeometry(.514,.024,8,64).rotateX(pi/2),brass,x,.91,0)
   }
   disk(b,jade,0,2.365,.101,.217,.115)
   ring(b,brass,0,2.365,.16,.203,.021)
   bloom(b,0,2.365,.175,.173,10,brass)
   exhibit(b)
 }
 const key=spot(-2.68,5.73,2.9,32,8),rim=spot(2.24,4.91,-1.63,27,7,0x91daff)
 const shadow=new T.Mesh(new T.PlaneGeometry(4.3,2.34),new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.001,.003,.006,.91*(1.-smoothstep(.34,1.,length(v))));}'
 }))
 shadow.rotation.x=-pi/2;shadow.position.y=top+.004
 root.add(shadow,spot(2.8,3.62,3.12,12,7,0xffe6c0))
 const sweep=halo(root,0,top+1.34,1.14,.85,7.5,.35)
 root.add(m.finish(),key,rim,spot(0,2.55,-2.41,3,4,0x4c9aeb))
 const facing=[-.092,.013,.155,.014,-.092,.114,-.092]
 return {root,set:(i:number,c:T.PerspectiveCamera,aspect:number)=>{
   const travel=Math.sin(pi*i)**2
   const boundary=3.94*(T.MathUtils.smoothstep(i%1,0,1)-.5)
   pieces.forEach(({pivot,cut,direction},j)=>{
     const delta=i-j
     pivot.visible=Math.abs(delta)<1
     cut.value=boundary;direction.value=delta>=0?1:-1
     pivot.rotation.y=facing[j]+delta*.28
     pivot.position.y=top
   })
   sweep.position.x=boundary
   sweep.material.opacity=travel*.77
   const notebook=1-T.MathUtils.smoothstep(Math.abs(i-2),0,1)
   const yaw=.129*Math.cos(i*1.57),range=8.27+.34*travel
   c.position.set(range*Math.sin(yaw),4.21+1.045*notebook+.32*Math.sin(i*1.47)+.59*travel,range*Math.cos(yaw))
   c.lookAt(0,2.686-.196*notebook,0)
   c.fov=aspect<1.1?Math.max(47,2*Math.atan(.284/aspect)*180/pi):33*Math.max(1,1.54/aspect)
   c.setViewOffset(aspect,1,aspect<1.1?0:Math.min(.385,aspect*.218),aspect<1.1?-.18:0,aspect,1)
 }}
}
