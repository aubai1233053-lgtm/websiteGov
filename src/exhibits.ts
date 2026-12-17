import * as T from 'three'
import {masonry,gold,pi,fire} from './stage'
import {bronze,bloom} from './palace'
import {landmark} from './landmarks'

const metal=(color:number)=>new T.MeshStandardMaterial({color,roughness:.32,metalness:.63})
const jade=metal(0x167a7a),ivory=metal(0xe6bc77),ink=metal(0x112838)
const tau=pi*2

// A common scale and plinth keep the city models legible in the overhead pass.
export function exhibit(id:string){
 const shared:Record<string,number>={state:4,enterprise:1,youth:0,committees:5,workshops:2,ur:6}
 if(id in shared)return landmark(shared[id],jade,ivory,bronze,fire)
 const b=masonry()
 b.cylinder(bronze,0,.067,0,.508,.542,.132,64)
 b.cylinder(gold,0,.135,0,.518,.518,.04,64)
 b.cylinder(ink,0,.169,0,.489,.506,.048,64)
 function ring(radius:number,y:number,mat:T.Material=gold){
   b.add(new T.TorusGeometry(radius,.012,6,64).rotateX(pi/2),mat,0,y,0)
 }
 ring(.466,.198)
 function palm(x:number,z:number,h:number){
   b.cylinder(bronze,x,.19+h/2,z,.034,.056,h,12)
   for(let i=1;i<9;i++)b.cylinder(gold,x,.19+i*h/9,z,.052,.047,.018,12)
   for(let k=0;k<21;k++){
     const a=k*2.4,tier=Math.floor(k/7),length=h*(.691-tier*.105)
     const curve=new T.QuadraticBezierCurve3(new T.Vector3(),new T.Vector3(0,h*(.36+.118*tier),length*.53),new T.Vector3(0,h*(-.16+.232*tier),length))
     b.add(new T.TubeGeometry(curve,14,.008,5,false).rotateY(a),gold,x,.19+h,z)
     for(let j=1;j<12;j++){
       const t=j/12,p=curve.getPoint(t),w=length*(.065+.123*Math.sin(t*pi))
       for(const side of [-1,1]){
         const leaf=new T.OctahedronGeometry(1).scale(.014,w*.69,.009).translate(0,w*.56,0).rotateX(2.14).rotateY(side*.86)
         b.add(leaf.translate(p.x,p.y,p.z).rotateY(a),tier===2?ivory:jade,x,.19+h,z)
       }
     }
   }
 }
 if(id==='gateway-city'){
   b.cylinder(ink,0,.292,0,.433,.453,.227,48)
   ring(.443,.398,ivory)
   for(let k=0;k<24;k++){
     const a=k*tau/24
     b.add(new T.BoxGeometry(.076,.124,.076).translate(0,.421,.41).rotateY(a),gold,0,0,0)
     if(k%6===0)b.cylinder(bronze,.392*Math.sin(a),.361,.392*Math.cos(a),.065,.08,.384,12)
   }
   b.cylinder(ivory,0,.514,0,.216,.239,.278,12)
   ring(.226,.65)
   b.add(new T.SphereGeometry(.213,32,18).scale(1,1.21,1),jade,0,.668,0)
   b.cylinder(gold,0,.948,0,.006,.022,.134)
 }else if(id==='iraq'){
   palm(0,0,.635)
   for(const s of [-1,1])palm(s*.295,.155,.33)
 }else if(id==='region'){
   // Round towers on a stepped hill.
   for(let k=0;k<4;k++)b.cylinder(k===3?jade:bronze,0,.25+k*.107,0,.426-k*.023,.48-k*.023,.12,20)
   for(let k=0;k<16;k++){
     const a=k*tau/16,x=.341*Math.sin(a),z=.341*Math.cos(a)
     b.add(new T.BoxGeometry(.145,.176,.085).rotateY(a),ivory,x,.68,z)
     if(k%2===0)b.cylinder(gold,x,.742,z,.058,.072,.256,12)
     b.add(new T.BoxGeometry(.053,.053,.087).rotateY(a),ink,x,.711,z)
   }
   b.box(gold,0,.833,0,.326,.442,.27)
   for(let k=-2;k<=2;k++)b.box(ink,k*.061,.904,.137,.028,.098,.01)
   for(let k=0;k<9;k++)b.box(ivory,0,.606-.046*k,.40+.033*k,.165,.049,.05)
 }else if(id==='abroad'){
   b.add(new T.SphereGeometry(.383,48,32),jade,0,.696,0)
   for(let k=-3;k<=3;k++)ring(Math.sqrt(.385**2-(k*.1)**2),.696+k*.1,ivory)
   for(let k=0;k<6;k++)b.add(new T.TorusGeometry(.387,.009,6,64).rotateY(pi*k/6),gold,0,.696,0)
   b.add(new T.TorusGeometry(.493,.017,8,72).rotateX(1.19).rotateZ(.59),ivory,0,.696,0)
   b.add(new T.SphereGeometry(.045,16,12),fire,.408,.979,0)
   b.cylinder(gold,0,.266,0,.17,.237,.163)
 }else if(id==='field'){
   for(let k=0;k<8;k++){
     const h=.082+.078*k
     b.cylinder(k%2?gold:jade,0,.19+h,0,.233-k*.017,.243-k*.017,.084,12)
   }
   b.cylinder(gold,0,.858,0,.214,.204,.073)
   b.cylinder(fire,0,.976,0,.094,.094,.162)
   for(let i=0;i<8;i++)b.cylinder(bronze,.128*Math.sin(i*pi/4),.978,.128*Math.cos(i*pi/4),.012,.012,.21,8)
   b.cylinder(jade,0,1.16,0,.014,.192,.183)
   ring(.356,.215,ivory)
 }else if(id==='justice'){
   b.cylinder(gold,0,.686,0,.036,.061,.959)
   b.box(ivory,0,1.031,0,.974,.053,.066)
   for(const s of [-1,1]){
     b.cylinder(jade,s*.414,.601,0,.183,.079,.098,32)
     b.add(new T.TorusGeometry(.181,.014,6,40).rotateX(pi/2),ivory,s*.414,.651,0)
     for(const q of [-1,1])b.add(new T.CylinderGeometry(.009,.011,.418,8).rotateZ(q*.408),ivory,s*.414+q*.081,.841,0)
   }
   bloom(b,0,1.029,.046,.12,8)
 }else{
   b.add(new T.CylinderGeometry(.431,.439,.11,64).rotateX(pi/2),gold,0,.718,0)
   b.add(new T.CylinderGeometry(.39,.39,.12,64).rotateX(pi/2),jade,0,.718,0)
   bloom(b,0,.718,.085,.341,12,ivory)
   b.cylinder(bronze,0,.256,0,.194,.263,.144)
   for(let k=0;k<24;k++)b.add(new T.OctahedronGeometry(.023).translate(0,.355,.066).rotateZ(k*tau/24),gold,0,.718,0)
 }
 return b.finish()
}
