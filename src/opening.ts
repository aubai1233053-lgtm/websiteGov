import * as T from 'three'
import {masonry,gold,fire,halo,pi,seeded} from './stage'
import {bronze,bloom} from './palace'

// The opening court and the casting have their own lighting and ornament.
export function opening(){
 const root=new T.Group(),entry=new T.Group(),hall=new T.Group(),casting=new T.Group()
 const silk=new T.MeshStandardMaterial({color:0x163b49,metalness:.6,roughness:.31})
 const gilt=new T.MeshStandardMaterial({color:0xf1bc71,metalness:.81,roughness:.29})
 const glow=new T.MeshBasicMaterial({color:new T.Color(1.6,.72,.18)})
 function lanterns(frame:T.Group,x:number,z:number){
   const b=masonry()
   for(const side of [-1,1]){
     const u=x*side
     for(let i=0;i<5;i++)b.cylinder(i%2?gold:silk,u,.075+i*.058,z,.299-i*.034,.341-i*.034,.063,12)
     b.cylinder(glow,u,.685,z,.123,.127,.615,12)
     for(let k=0;k<12;k++){
       const a=k*pi/6
       b.cylinder(gilt,u+.152*Math.sin(a),.693,z+.152*Math.cos(a),.011,.014,.654,8)
       for(const s of [-1,1])b.add(new T.BoxGeometry(.009,.222,.011).rotateZ(s*.43).translate(0,0,.147).rotateY(a),gold,u,.69,z)
     }
     for(const h of [.361,.406,.538,.842,.989,1.04])b.cylinder(gold,u,h,z,.182,.186,.024,12)
     b.cylinder(silk,u,1.12,z,.04,.208,.153,12)
     b.add(new T.OctahedronGeometry(.063).scale(1,1.68,1),gilt,u,1.261,z)
     halo(frame,u,.713,z+.203,1.95,2.89,.66)
     halo(frame,u,.144,z+.367,2.4,.32,.32)
   }
   frame.add(b.finish())
 }
 lanterns(entry,5.33,14.06)
 lanterns(hall,4.27,.239)
 const trim=masonry(),relief=masonry(),rand=seeded(73)
 for(let s of [-1,1]){
   for(let j=0;j<7;j++){
     const x=s*(4.93+.161*j)
     trim.box(j%2?bronze:gold,x,3.21,-2.446,.048,5.41-j*.061,.051)
     trim.box(gilt,x,5.884-j*.031,-2.42,.123,.067,.112)
   }
   for(let j=0;j<5;j++)bloom(trim,5.38*s,1.11+j*1.024,-2.29,.288,12)
   for(let j=0;j<4;j++)trim.box(gold,0,.123+j*.127,-4.469-j*.48,9.88,.014,.031)
 }
 for(let j=-16;j<=16;j++){
   const x=j*.287
   trim.add(new T.BoxGeometry(.103,.103,.035).rotateZ(pi/4),j%4?bronze:gilt,x,6.581,-2.439)
 }
 hall.add(trim.finish())
 for(let i=0;i<580;i++){
   const x=(rand()-.5)*16,y=.49+rand()*7,z=-3.55-rand()*5
   if(Math.abs(x)>1.84)trimStar(x,y,z)
 }
 function trimStar(x:number,y:number,z:number){
   const r=rand()**3*.023+.005
   relief.add(new T.OctahedronGeometry(r).scale(1,1.48,1),rand()<.16?fire:gold,x,y,z)
 }
 for(const r of [2.73,2.79,3.124,3.18])relief.add(new T.TorusGeometry(r,.012,6,150),gold,0,2.826,-3.214)
 for(let j=0;j<120;j++){
   const a=j*pi/60
   relief.add(new T.BoxGeometry(.019,j%5?.126:.249,.025).translate(0,2.948,0).rotateZ(a),j%5?bronze:gilt,0,2.826,-3.165)
   if(j%10===0)relief.add(new T.OctahedronGeometry(.082).scale(.76,1.45,.66).translate(0,3.18,0).rotateZ(a),gilt,0,2.826,-3.145)
 }
 for(const r of [1.933,2.121,2.167])relief.add(new T.TorusGeometry(r,.01,6,128).rotateX(pi/2),gilt,0,.014,0)
 for(let j=0;j<96;j++)relief.add(new T.BoxGeometry(.036,.024,.112).translate(0,.013,2.028).rotateY(j*pi/48),gold,0,0,0)
 casting.add(relief.finish())
 halo(casting,0,3.37,-2.49,7,7,.35,0xffbe77)
 root.add(entry,hall,casting)
 return {root,set:(t:number)=>{
   entry.visible=t<.47;hall.visible=t>=.47;casting.visible=t>=1.105
 }}
}
