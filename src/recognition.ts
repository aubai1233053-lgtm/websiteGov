import {contact,brush} from './finishes'
import * as T from 'three'
import {masonry,stone,gold,fire,halo,pi,seeded} from './stage'
import {bloom,bronze,spot} from './palace'
import {Font,type FontData} from 'three/addons/loaders/FontLoader.js'
import {TextGeometry} from 'three/addons/geometries/TextGeometry.js'
import numerals from './numerals.json'
import cues from './cues.json'

const digits=new Font(numerals as unknown as FontData)
const tau=pi*2
const metal=(color:number)=>new T.MeshStandardMaterial({color,roughness:.26,metalness:.79})
const bright=metal(0xf4c46e)

// Reuse the cast foliage from the ranking hall, leaving the trophy mesh intact.
export function closingCourt(noise:T.Texture){
 const root=new T.Group(),arch=new T.Group(),b=masonry(),base=masonry()
 const ink=stone(noise,0x101e31)
 const x=-.596,y=2.694,z=-2.706
 const arc=(r:number,w:number,mat:T.Material,d:number)=>{
   b.add(new T.TorusGeometry(r,w,8,144,pi),mat,x,y,z+d)
   for(const side of [-1,1])b.cylinder(mat,x+side*r,y*.5,z+d,w,w,y,12)
 }
 for(const r of [2.65,2.732,3.078,3.152])arc(r,.018,bright,.026)
 arc(2.899,.16,ink,-.127)
 for(let k=0;k<=96;k++){
   const a=k*pi/96-pi/2
   b.add(new T.BoxGeometry(.029,k%4?.123:.249,.05).translate(0,2.902,0).rotateZ(a),k%4?gold:bright,x,y,z+.045)
   if(k%8===0)b.add(new T.OctahedronGeometry(.087).scale(.74,1.29,.62).translate(0,3.158,0).rotateZ(a),bright,x,y,z+.066)
 }
 for(const s of [-1,1]){
   for(let k=0;k<16;k++)b.add(new T.BoxGeometry(.16,.16,.036).rotateZ(pi/4),k%3?bronze:gold,x+s*2.903,.093+k*.165,z+.069)
   for(let k=0;k<12;k++){
     const height=1.82+.92*Math.sin(k*.231)
     plume(b,k%2?gold:bronze,x+s*1.56,.042,z+.25+k*.017,s*(.21-k*.076),height,.098,s*.19)
   }
   bloom(b,x+s*1.56,.238,z+.77,.242,12,bright)
   halo(arch,x+2.905*s,.39,z+.176,1.8,5,.79)
 }
 stars(arch,390,20,6.98,-3.34)
 arch.add(b.finish())
 halo(arch,x,3.4,z+.14,6.8,7,.42,0xffb24c)
 for(const radius of [1.915,2.114,2.176])base.add(new T.TorusGeometry(radius,.013,6,144).rotateX(pi/2),bright,0,.016,0)
 for(let k=0;k<128;k++){
   const a=k*tau/128
   base.add(new T.BoxGeometry(.021,.014,k%4?.081:.147).translate(0,.018,2.018).rotateY(a),bright,0,0,0)
   base.add(new T.OctahedronGeometry(.028).translate(0,.195,1.67).rotateY(a),k%4?gold:bright,0,0,0)
 }
 const warm=spot(-2.57,1.8,-1.44,18,5),cool=spot(1.41,4.2,-1.89,12,5,0xffe2a8)
 root.add(arch,base.finish(),warm,cool)
 return {root,pose:(t:number)=>{
   arch.position.y=-6.1*(1-t)
   warm.intensity=18*t;cool.intensity=12*t
 }}
}
type Batch=ReturnType<typeof masonry>

// Folded metal leaf with a raised spine and two curved faces.
function plume(b:Batch,mat:T.Material,x:number,y:number,z:number,angle:number,height:number,width:number,sweep:number){
 const g=new T.PlaneGeometry(1,1,8,20),p=g.attributes.position
 for(let n=0;n<p.count;n++){
   const t=p.getY(n)+.5,u=p.getX(n)*2
   const w=width*Math.pow(Math.sin(pi*t),.79)*(.69+.54*t)
   p.setXYZ(n,u*w+sweep*t*t,height*t,w*(.54-.86*Math.abs(u))+.15*t*t)
 }
 g.computeVertexNormals()
 b.add(g.rotateZ(angle),mat,x,y,z)
 const vein=new T.QuadraticBezierCurve3(new T.Vector3(0,0,.01),new T.Vector3(0,height/2,width+.02),new T.Vector3(sweep,height,.157))
 b.add(new T.TubeGeometry(vein,16,.008,5,false).rotateZ(angle),bright,x,y,z)
}
function stars(parent:T.Group,count:number,w:number,h:number,z:number){
 const rng=seeded(2026),b=masonry()
 for(let k=0;k<count;k++){
   const x=(rng()-.5)*w,y=.35+rng()*h,d=z-rng()*2,r=.005+.022*rng()**3
   b.add(new T.OctahedronGeometry(r).scale(1,1.32,1),k%6?gold:fire,x,y,d)
 }
 parent.add(b.finish())
}

export function terraces(noise:T.Texture){
 const root=new T.Group(),m=masonry(),stonework=stone(noise,0x1a2b42),lights:T.Sprite[]=[]
 const metals=[bright,metal(0xd9ecff),metal(0xde8450)]
 for(const mat of metals)brush(mat,noise)
 contact(root,0,0,0,4.64)
 const enamel=[0x08675c,0x164e83,0x872e26].map(color=>new T.MeshStandardMaterial({color,metalness:.39,roughness:.26}))
 const faces:T.Group[]=[],bands:T.MeshStandardMaterial[]=[]
 const ranks=cues.filter(c=>c.room==='terrace')
 const placement=new Intl.NumberFormat('ar-IQ',{numberingSystem:'arab'})
 for(let j=0;j<3;j++){
   let y=(2-j)*.47,r=2.3+j*1.14
   const finish=metals[j],b=masonry()
   const disk=(mat:T.Material,radius:number,z:number,h:number)=>b.add(new T.CylinderGeometry(radius,radius,h,96).rotateX(pi/2),mat,0,0,z)
   disk(bronze,1.045,0,.184)
   disk(finish,1.02,.073,.079)
   disk(enamel[j],.94,.11,.056)
   for(const radius of [.784,.822,.942,1.025])b.add(new T.TorusGeometry(radius,.014,7,112),finish,0,0,.142)
   for(let n=0;n<96;n++){
     const a=n*tau/96
     b.add(new T.BoxGeometry(.018,.064,.02).translate(0,.982,.117).rotateZ(a),bronze,0,0,0)
     if(n%2===0)b.add(new T.OctahedronGeometry(.038).scale(.71,1.13,.67).translate(0,.88,.147).rotateZ(a),finish,0,0,0)
   }
   const digit=new TextGeometry(placement.format(j+1),{font:digits,size:1,depth:.093,curveSegments:12,bevelEnabled:true,bevelSize:.018,bevelThickness:.019,bevelSegments:4})
   digit.computeBoundingBox()
   const size=digit.boundingBox!.getSize(new T.Vector3()),scale=1.12/Math.max(size.x,size.y)
   const numeral=finish.clone()
   numeral.emissive.copy(finish.color);numeral.emissiveIntensity=.68
   b.add(digit.center().scale(scale,scale,1),numeral,0,0,.211)
   for(let n=0;n<72;n++){
     const a=n*tau/72
     b.add(new T.BoxGeometry(.008,n%3?.084:.158,.015).translate(0,.688,.14).rotateZ(a),finish,0,0,0)
   }
   const face=b.finish()
   face.position.set(0,2.56,.47);root.add(face);faces.push(face)
   // One inlaid light for each recognised story, read from the cue's leading count.
   const count=Number(ranks[j].lines![2].split(' ')[0].replace(/[٠-٩]/g,n=>String(n.charCodeAt(0)-1632)))
   const glass=finish.clone();glass.emissive.copy(glass.color);bands.push(glass)
   for(let n=0;n<count;n++){
     const a=((n+.5)/count-.5)*2.36
     const radius=[.084,.046,.032][j]
     m.add(new T.OctahedronGeometry(radius).scale(1,1.42,.68).translate(0,0,r+.049).rotateY(a),glass,0,y+.229,0)
   }
   if(y>0)contact(root,0,y,0,r+.06)
   m.cylinder(stonework,0,y+.235,0,r,r+.072,.47,112)
   for(let u of [.049,.104,.353,.417])m.cylinder(u>.4?finish:gold,0,y+u,0,r+.065,r+.065,.025,128)
   for(let u of [.083,.153])m.add(new T.TorusGeometry(r-u,.011,5,144).rotateX(pi/2),finish,0,y+.47,0)
   for(let s of [-1,1]){
     const x=s*(1.39+j*1.39)
     // Each pedestal supports a spray of folded, cast date leaves.
     for(let k=0;k<4;k++)m.cylinder(k%2?gold:stonework,x,y+.51+k*.057,.3,.368-k*.045,.409-k*.045,.061,32)
     for(let q=0;q<11;q++){
       const h=(1.87-j*.16)*(1-.007*(q-3)**2)
       plume(m,q%2?finish:bronze,x,y+.668,.29+q*.013,s*(.24-q*.116),h,.102,s*.247)
     }
     bloom(m,x,y+.782,.544,.233,12,finish)
     lights.push(halo(root,x,y+1.2,.55,2.4,3.6,.4))
   }
 }
 for(const [y,r,mat] of [[1.432,.684,bronze],[1.466,.603,bright],[1.505,.526,stonework],[1.54,.427,gold]] as const)
   m.cylinder(mat,0,y,.47,r-.034,r,.04,64)
 for(let j=0;j<48;j++){
   const a=(j-23.5)*.068,x=10.8*Math.sin(a),z=-10.8*Math.cos(a)
   m.cylinder(stonework,x,7,z,.31,.36,14,12)
   for(const h of [1.18,1.29,6.93,7.04,8.49])m.cylinder(bronze,x,h,z,.369,.369,.055,16)
   m.cylinder(gold,x,1,z,.372,.39,.064,12)
   if(j%3===1){
     halo(root,x,1,z+.44,1.6,4,.47)
     halo(root,x,2.2,z+.47,1,9,.31)
     m.cylinder(gold,x*.963,3.1,z*.963,.019,.019,4.2,8)
     bloom(m,x*.96,5.42,z*.96,.22)
   }
 }
 stars(root,380,29,9,-4)
 for(let s of [-1,1])for(let j=0;j<6;j++){
   const x=s*(7.4+1.65*j)
   m.cylinder(stonework,x,6,-4.3,.54,.59,12,20)
   for(const y of [.22,.41,5.2,5.35,8.3])m.cylinder(gold,x,y,-4.3,.61,.61,.052,24)
   m.cylinder(gold,x,2.7,-3.69,.021,.021,4.32,8)
   bloom(m,x,4.51,-3.68,.291)
   halo(root,x,1,-3.52,2.8,6,.53)
 }
 const l=spot(-2,2,1,18,7),r=spot(2,2,1,18,7)
 root.add(m.finish(),l,r,spot(-.84,4.92,3.8,32,8,0xffe5bf),spot(0,5.4,-3,47,13,0x78b8fb))
 halo(root,0,2.76,-8.9,14,8,.28,0x518ac8)
 return {root,set:(i:number,c:T.PerspectiveCamera)=>{
   const k=i-4
   faces.forEach((face,j)=>{
     face.visible=j===Math.round(k)
     face.rotation.y=(k-j)*pi
     bands[j].emissiveIntensity=.04+2.3*Math.max(0,1-Math.abs(k-j))
   })
   l.position.set(-1.48-k*1.39,3.32-k*.47,1.83);r.position.set(-l.position.x,l.position.y,1.83)
   lights.forEach((s,j)=>s.material.opacity=.08+.43*Math.max(0,1-Math.abs(k-Math.floor(j/2))))
   c.position.set(Math.sin(k*pi)*.68,2.88+k*.21,14.6+k*.26)
   c.lookAt(0,3.31,0);c.fov=36
 }}
}
