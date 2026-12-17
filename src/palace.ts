import {reflectionScale} from './device'
import {contact,calcite} from './finishes'
import * as T from 'three'
import {exhibit} from './exhibits'
import cues from './cues.json'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {masonry,stone,halo,fire,gold,pi,worldVertex,finishColor} from './stage'
type Builder=ReturnType<typeof masonry>
export const bronze=new T.MeshStandardMaterial({color:0x955028,metalness:.76,roughness:.37})
const glaze=new T.MeshStandardMaterial({color:0x174557,metalness:.35,roughness:.41})
export function spot(x:number,y:number,z:number,strength=20,range=7,color=0xffbf6e){
 const l=new T.PointLight(color,strength,range);l.position.set(x,y,z);return l
}
export function stoneFloor(noise:T.Texture){
 const plane=new Reflector(new T.PlaneGeometry(110,110),{textureWidth:1536*reflectionScale,textureHeight:768*reflectionScale,multisample:0,shader:{
   uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},stone:{value:null},pool:{value:0}},
   vertexShader:'uniform mat4 textureMatrix; varying vec4 st;'+worldVertex.replace('wp=','st=textureMatrix*vec4(position,1.);wp='),
   fragmentShader:calcite+`
    varying vec4 st;
    varying vec3 wp;
    uniform sampler2D tDiffuse,stone;
    uniform float pool;
    void main(){
      vec2 p=wp.xz;
      float n=texture2D(stone,p*vec2(.24,1.55)).r-.5;
      float a=texture2D(stone,p*.23).r-.5;
      float fresnel=1.-abs(normalize(cameraPosition-wp).y);
      float sheen=pow(fresnel,4.);
      vec2 distort=mix(vec2(.005*a,.019*(n+a)),vec2(.013*a,.12*n+.067*a),pool);
      vec2 uv=st.xy/st.w+distort;
      float lod=mix(1.52+abs(a)*3.-sheen,.84+abs(n)*2.,pool);
      vec3 mirror=textureLod(tDiffuse,uv,lod).rgb;
      vec3 col=mirror*(.21+.34*sheen+.29*pool+n*.13)+vec3(.008,.016,.029)*(1.+a);
      col+=(1.-pool)*vec3(.045,.06,.079)*veins(stone,p);
      col+=vec3(.023,.012,.004)*exp(-abs(p.x)*.42)*(.6+a);
      col+=vec3(.014,.042,.073)*sheen*(1.+n)*(.2+pool);
      vec2 joint=abs(fract(p/vec2(2.3,1.4)+.5)-.5);
      col*=mix(.6+.4*smoothstep(.0,.006,min(joint.x,joint.y)),1.,pool);
      `+finishColor
 }})
 const u=(plane.material as T.ShaderMaterial).uniforms;u.stone.value=noise
 plane.rotation.x=-pi/2
 const tex=plane.getRenderTarget().texture;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter
 return {plane,pool:u.pool}
}
export function bloom(m:Builder,x:number,y:number,z:number,r:number,count=12,material:T.Material=gold){
 for(let j=0;j<count;j++){
   m.add(new T.OctahedronGeometry(1).scale(.126*r,.42*r,.09*r).translate(0,r*.52,0).rotateZ(2*pi*j/count),material,x,y,z)
 }
 m.add(new T.SphereGeometry(.12*r,12,6),gold,x,y,z)
}
function strip(m:Builder,mat:T.Material,points:T.Vector2[],x:number,z:number,d:number){
 const shape=new T.Shape(points)
 m.add(new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}),mat,x,0,z)
}
function pillar(m:Builder,x:number,z:number,h:number,slate:T.Material){
 // Chased collars, alternating cabochons and fine turned ridges.
 for(const y of [.88,h-.88]){
   for(const dy of [-.089,-.061,.061,.089])m.add(new T.TorusGeometry(.44,.009,5,48).rotateX(pi/2),gold,x,y+dy,z)
   for(let j=0;j<24;j++)m.add(new T.OctahedronGeometry(.05).scale(.82,1.18,.44).translate(0,0,.442).rotateY(j*pi/12),j%2?glaze:gold,x,y,z)
 }
 m.cylinder(slate,x,h/2,z,.32,.416,h,32)
 for(let j=0;j<24;j++){
   let a=pi*j/12
   m.cylinder(j%6===0?gold:slate,x+.357*Math.sin(a),h/2,z+.357*Math.cos(a),.05,.07,h-.77,8)
 }
 for(let s of [-1,1])for(let [y,r,t,b] of [[.075,.74,.15,0],[.19,.69,.085,1],[.29,.57,.12,0],[.393,.53,.08,1],[.54,.46,.19,0],[.66,.465,.04,1],[.73,.443,.025,1]]){
   m.cylinder(b?gold:slate,x,s===1?y:h-y,z,r,r,t,32)
 }
}
export function portal(noise:T.Texture){
 const root=new T.Group(),m=masonry(),slate=stone(noise,0x101d30),lapis=stone(noise,0x142a3e)
 const V=T.Vector2
 // Successive stone and bronze reveals run the full height of each opening.
 for(let x of [-4.6,0,4.6]){
   contact(root,x,0,-.35,1.87,1.53)
   const accent=x<0?0x40cdca:x>0?0x7bbcff:0xffb653
   const miniature=exhibit(x<0?'iraq':x>0?'state':'gateway-city')
   miniature.rotation.y=x>0?-.209:x<0?.19:-.12
   miniature.scale.setScalar(x===0?1.59:1.46)
   miniature.position.set(x*1.068,.49,-1.01)
   root.add(miniature,spot(x,2.1,.51,6,3.8,0xffdeb2))
   for(const y of [.422,.477])m.cylinder(gold,x*1.068,y,-1.01,.86,.907,.043,48)
   halo(root,x*1.11,1.26,-1.94,4.38,4.65,.78,accent)
   for(const s of [-1,1])for(let j=0;j<9;j++){
     const y=.65+.294*j
     m.add(new T.OctahedronGeometry(.073).scale(.76,1.65,.78),j%3?gold:fire,x+s*1.72,y,.154)
   }
   for(let s of [-1,1]){
     const u=x+s*1.625
     bloom(m,u,5.61,.127,.264,12)
     for(const r of [.285,.316])m.add(new T.TorusGeometry(r,.01,6,40),bronze,u,5.61,.124)
     for(let j=0;j<8;j++)m.add(new T.BoxGeometry(.056,.056,.02).translate(0,.375,0).rotateZ(j*pi/4),gold,u,5.61,.12)
     const edge=(w:number,t:number)=>new V(s*w*(1-t*t),3.57+2.04*t+.74*(w-1.52))
     const arc=(w:number)=>Array.from({length:33},(_,j)=>edge(w,j/32))
     strip(m,slate,[new V(s*2.31,0),new V(s*2.31,11),new V(0,11),...arc(1.55).reverse(),new V(s*1.55,0)],x,-.86,.83)
     for(const [w,thick,z,mat] of [[1.49,.046,.125,fire],[1.54,.064,.157,gold],[1.61,.235,.06,glaze],[1.86,.048,.17,gold],[1.925,.033,.15,bronze],[2.02,.022,.082,gold]] as const){
       strip(m,mat,[new V(s*w,0),...arc(w),...arc(w+thick).reverse(),new V(s*(w+thick),0)],x,-.035,z)
     }
     for(let j=0;j<16;j++){
       const a=edge(1.628,j/16),b=edge(1.835,(j+.5)/16)
       strip(m,j%2?bronze:gold,[a,b,edge(1.628,(j+1)/16)],x,.032,.025)
     }
     for(let j=0;j<16;j++)m.add(new T.BoxGeometry(.124,.124,.059).rotateZ(pi/4),gold,x+1.73*s,.32+j*.208,.052)
     for(let j=0;j<3;j++){
       let u=x+s*(1.37-j*.116)
       m.box(lapis,u,1.84,-.56-j*.65,.21,3.68,.38,.036)
       m.box(gold,u,1.84,-.33-j*.65,.029,3.67,.03)
     }
     for(let w of [.74,.802])m.box(gold,x+s*w,.007,7,.025,.014,17)
     halo(root,x+s*1.48,1.1,.32,.78,3.6,.56)
   }
   // Each arch opens onto its own deep, illuminated colonnade.
   m.box(lapis,x,4,-14,4.58,11,.31)
   for(const s of [-1,1])m.box(slate,x+s*2.18,3,-8,.19,8,12)
   for(let j=0;j<8;j++){
     const z=-2.42-1.41*j
     for(const s of [-1,1]){
       m.box(lapis,x+1.57*s,1.74,z,.36,3.48,.42,.025)
       m.box(j%2?bronze:gold,x+1.384*s,1.74,z,.022,3.48,.07)
       const arc=(r:number)=>Array.from({length:22},(_,k)=>new V(s*r*(1-(k/21)**2),3.45+1.66*k/21+.65*(r-1.4)))
       strip(m,lapis,[...arc(1.39),...arc(1.79).reverse()],x,z-.21,.42)
       strip(m,gold,[...arc(1.39),...arc(1.425).reverse()],x,z+.215,.018)
       m.add(new T.OctahedronGeometry(.051),fire,x+s*1.36,3.45,z)
       halo(root,x+s*1.36,3.45,z,.72,.97,.56)
     }
   }
   bloom(m,x,2.9,-13.53,.72,16)
   halo(root,x,2.9,-12.85,6.72,7.83,.93,accent)
   halo(root,x,2.9,-12.72,2.14,2.14,1)
   bloom(m,x,4.43,.14,.34,12)
   for(let j=0;j<3;j++){
     const r=.407+j*.035
     m.add(new T.TorusGeometry(r,.008,6,44),j===1?gold:bronze,x,4.43,.145)
   }
   for(let j=0;j<4;j++){
     m.box(gold,x,.091+j*.094,.342-j*.32,3.18,.017,.019)
   }
   halo(root,x,1.37,-.94,2.2,5,.36,x<0?0x57c5ec:0xffb452)
   for(let j=0;j<4;j++)m.box(j===3?bronze:slate,x,.048+j*.094,-.72-j*.32,3.19,.096,2.12,.016)
   root.add(spot(x,4.9,1.12,10,3.9),spot(x,.5,-2.6,13,4.5,[0x4eabc0,0xffac4c,0xffc061][x===0?1:x>0?2:0]))
   halo(root,x,.45,-.06,3.43,.64,.65)
 }
 for(let s of [-1,1]){
   m.box(slate,s*14,5,-.67,14.24,12,1.15)
   for(let j=0;j<6;j++){
     let x=s*(7.15+j*2.38)
     contact(root,x,0,.07,.79)
     pillar(m,x,.07,8.78,lapis)
     for(let y of [1.87,3.54,5.21]){
       bloom(m,x+1.18*s,y,.058,.394,12,bronze)
       m.add(new T.TorusGeometry(.429,.017,6,48),gold,x+1.18*s,y,.059)
     }
     m.box(gold,x+1.18*s,3.55,.005,.028,7.1,.034)
     halo(root,x,.52,.78,1.32,2.62,.77)
   }
   for(let x of [2.3,6.9]){
     for(let j=-2;j<=2;j++)m.box(j%2?bronze:gold,x*s+j*.08,3.14,.128,.048,6.3,.18)
     for(let j=0;j<4;j++)m.box(j===1?gold:lapis,x*s,.09+j*.145,.08,1.02-j*.12,.15,1.04-j*.11,.026)
     root.add(spot(x*s,.83,.78,8,4))
     halo(root,x*s,.54,.69,1.82,1.63,.97)
     bloom(m,x*s,5.49,.26,.5,16)
   }
 }
 for(let y of [6.38,6.45,8.28,8.4])m.box(bronze,0,y,.083,38,.035,.19)
 root.add(m.finish())
 return root
}

function inscription(title:string){
 const canvas=document.createElement('canvas')
 canvas.width=768;canvas.height=840
 const pen=canvas.getContext('2d')!
 pen.direction='rtl';pen.textAlign='center'
 const words=title.split(' ')
 pen.font='500 232px "Markazi Text"'
 const size=Math.min(words.length===3?203:232,232*714/Math.max(...words.map(word=>pen.measureText(word).width)))
 pen.font='500 '+size+'px "Markazi Text"'
 const fill=pen.createLinearGradient(0,0,690,750)
 fill.addColorStop(0,'#d6a652');fill.addColorStop(.42,'#fff3cc');fill.addColorStop(.74,'#f5d18d');fill.addColorStop(1,'#bb893d')
 pen.shadowBlur=9;pen.shadowOffsetY=6;pen.shadowColor='#000'
 words.forEach((word,k)=>{
   const bounds=pen.measureText(word)
   const y=420+(k-(words.length-1)*.5)*size*1.12+(bounds.actualBoundingBoxAscent-bounds.actualBoundingBoxDescent)*.5
   pen.fillStyle='#825125';pen.fillText(word,384,y+4)
   pen.fillStyle=fill;pen.fillText(word,384,y)
 })
 const ink=new T.CanvasTexture(canvas)
 ink.colorSpace=T.SRGBColorSpace;ink.anisotropy=8
 return new T.Mesh(new T.PlaneGeometry(1.043,1.141),new T.MeshBasicMaterial({map:ink,transparent:true,depthWrite:false,toneMapped:false}))
}

export function civic(noise:T.Texture){
 const root=new T.Group(),m=masonry(),slate=stone(noise,0x263948),black=stone(noise,0x09111e)
 const bay=masonry(),motifs=masonry()
 for(let x of [-3,6.63]){
   pillar(bay,x,0,6.91,slate)
   for(let y of [1.25,5.71,5.83])bay.cylinder(bronze,x,y,0,.422,.422,.05,32)
   for(let k=-4;k<=4;k++)bay.add(new T.BoxGeometry(.038,.76,.056).translate(0,.382,0).rotateZ(k*.165),gold,x,5.82,.418)
   bay.box(black,x,7.01,0,1.53,.29,1.48,.065)
   bay.box(gold,x,6.92,0,1.56,.042,1.5)
   bay.box(slate,x+Math.sign(x)*2.76,4,0,1.2,10,4.26)
   for(let j=0;j<3;j++)bay.box(j===1?bronze:black,x+Math.sign(x)*1.56,.084+j*.148,0,2.28-j*.31,.156,4.24)
 }
 // Continuous soffit, coffered between each pair of columns.
 bay.box(black,1.8,7.86,0,12,.18,4.24)
 for(let dx of [-2.99,1.83,6.64])bay.box(bronze,dx,7.728,0,.065,.1,4.24)
 for(let x of [-3,6.63]){
   const side=Math.sign(x)
   for(let y of [.84,6.01,6.18])bay.box(gold,x+side*2.1,y,0,.14,.033,4.22)
   for(let k=-4;k<=4;k++)bay.box(k%2?bronze:black,x+side*2.054,3.43,k*.403,.14,4.83,.063)
 }
 bay.box(black,1,7.45,0,12.4,.62,1.14)
 for(let z of [-.43,.43])bay.box(gold,1,7.14,z,12.4,.031,.036)
 for(let x of [-1.8,5.48])bay.box(gold,x,.006,0,.042,.012,4.24)
 const unit=bay.finish()
 for(const x of [-3,6.63])contact(unit,x,0,0,.8)
 for(let j=-2;j<17;j++){
   const b=unit.clone();b.position.z=-j*4.24;root.add(b)
   if(j>=0&&j<=10){
     bloom(motifs,-3,4.14,-j*4.24+.49,.305,8+2*j)
     for(let k of [3.77,4.52])motifs.cylinder(gold,-3,k,-j*4.24,.443,.443,.038,32)
     halo(root,-2.61,.67,-j*4.24+.61,1.3,2.4,.43)
     for(let x of [-2.64,6.29]){
       halo(root,x,1.14,-j*4.24+.55,1.14,3.54,.54)
       motifs.cylinder(fire,x,.57,-j*4.24+.53,.044,.079,.116,10)
     }
   }
 }
 // Five recessed tablets, with individual bronze carvings.
 for(let j=0;j<5;j++){
   const x=-1.91+j*1.36,z=-4.24
   for(const [y,w,h,d,mat] of [[.065,1.34,.13,.72,slate],[.149,1.31,.038,.68,gold],[.39,1.16,.45,.48,black],[.63,1.25,.052,.52,bronze],[.664,1.29,.022,.53,gold]] as const)
     m.box(mat,x,y,z,w,h,d,.009)
   for(let u=-3;u<=3;u++)m.box(bronze,x+.14*u,.391,z+.241,.012,.367,.024)
   m.box(black,x,2.39,z,1.28,3.46,.36,.05)
   for(let s of [-1,1]){
     m.box(gold,x+s*.54,2.42,z+.2,.02,3.16,.042)
     m.box(gold,x,2.42+s*1.58,z+.2,1.09,.024,.04)
   }
   bloom(m,x,3.38,z+.22,.369,7+j*2)
   for(let k=-2;k<=2;k++)m.box(bronze,x+k*.116,1.361,z+.2,.047,.564-.117*Math.abs(k),.072)
   for(const y of [1.766,2.952])m.box(gold,x,y,z+.202,.66,.012,.022)
 }
 const tablets=m.finish()
 for(let j=0;j<5;j++)contact(tablets,-1.91+j*1.36,0,-4.24,.82,.4)
 const labels=cues.filter(c=>c.room==='civic'&&c.station===1&&c.detail!>0).map(c=>{
   const label=inscription(c.lines![1])
   label.position.set(3.53-(c.detail!-1)*1.36,2.356,-4.025)
   tablets.add(label)
   return label
 })
 root.add(tablets,motifs.finish())
 const light=spot(0,0,0,42,6),edge=spot(0,0,0,35,8,0x95dafa),tablet=spot(0,0,0,3,2.6)
 root.add(light,edge,tablet)
 const beam=halo(root,-2,4,0,3,9,.48)
 return {root,set:(i:number,d:number,aspect:number,c:T.PerspectiveCamera)=>{
   const focus=T.MathUtils.smoothstep(d,0,1)*(1-T.MathUtils.smoothstep(i,1,2))
   tablets.visible=i<2
   tablets.position.y=-4.42*(1-T.MathUtils.smoothstep(i,.2,1)+T.MathUtils.smoothstep(i,1,1.58))
   const overview=T.MathUtils.smoothstep(i,0,1)*(1-T.MathUtils.smoothstep(i,1,2))*(1-focus)
   labels.forEach((label,j)=>label.material.opacity=1-.82*focus*T.MathUtils.smoothstep(Math.abs(d-j-1),.12,.95))
   const z=-4.24*i,px=T.MathUtils.lerp(-2.35,3.53-(d-1)*1.36,focus)
   const close=focus+.08*Math.min(1,d)*(1-focus)
   c.position.set(px+4.57-2.22*focus+.43*Math.sin(i*.86)*(1-focus),2.22+.56*focus+.08*d+.24*Math.cos(i*.93)*(1-focus),z+10.61-5.73*close)
   c.position.x=T.MathUtils.lerp(c.position.x,.81,overview)
   c.position.z-=overview*.78
   c.lookAt(T.MathUtils.lerp(px+(aspect<1.1?0:2.18-1.18*focus),.81,overview),3.41-.91*focus+.12*overview,z)
   c.fov=aspect<1.1?Math.max(56,2*Math.atan((.336+.066*overview)/aspect)*180/pi):36
   light.position.set(-2.34,5.21,z+1.23);edge.position.set(4.1,4.61,z-5.2)
   beam.position.set(-2.4,4.3,z+.7);beam.material.opacity=.6-focus*.39
   tablet.position.set(T.MathUtils.lerp(px-.43,.81,overview),3.68,z+1.22+overview*1.15);tablet.intensity=focus*7+overview*26
 }}
}
