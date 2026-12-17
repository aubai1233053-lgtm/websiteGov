import {reflectionScale} from './device'
import {contact,calcite} from './finishes'
import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
import {masonry,gold,fire,flat,stone,seeded,halo,pi,worldVertex,finishColor} from './stage'

import type {Planter} from './botanical'
export function garden(noise:T.Texture,plant:Planter){
 const root=new T.Group(),rand=seeded(421),m=masonry()
 const night=new T.Mesh(new T.SphereGeometry(95,64,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,vertexShader:worldVertex,uniforms:{grain:{value:noise}},
  fragmentShader:`
   varying vec3 wp;
   uniform sampler2D grain;
   void main(){
    vec3 r=normalize(wp-cameraPosition);
    vec2 p=r.xy/max(.3,-r.z);
    float h=max(.0,r.y);
    float n=texture2D(grain,p*vec2(.36,1.55)).r-.5;
    float sun=exp(-2.8*abs(p.x+.19));
    vec3 col=mix(vec3(.006,.012,.034),vec3(.025,.082,.127),exp(-h*10.));
    col+=vec3(.24,.205,.162)*exp(-h*24.)+vec3(2.,.64,.14)*sun*exp(-h*31.);
    float cirrus=texture2D(grain,p*vec2(.55,6.)+n*.065).r;
    float warm=smoothstep(.12,.62,cirrus)*exp(-abs(h-.087)*21.);
    col+=vec3(.13,.049,.023)*warm*(.24+.76*sun);
    col*=1.+n*.36+cirrus*.13;
   vec2 moon=p-vec2(-.218,.366);
    float crescent=(1.-smoothstep(.014,.015,length(moon)))*smoothstep(.0137,.0148,length(moon-vec2(.005,.0038)));
    col+=vec3(1.,.76,.38)*(crescent*3.+.095*exp(-length(moon)*38.));
    `+finishColor
 }))
 root.add(night)
 const stars=[]
 for(let i=0;i<940;i++)stars.push((rand()-.5)*123,rand()*27+5,-62)
 root.add(new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(stars,3)),new T.PointsMaterial({color:0x8da4b7,size:.048})))
 const wall=flat(0x283342),quay=flat(0x182637),light=flat(0xf0ad59)
 for(let i=-44;i<=44;i++){
   let x=i*1.55,h=.95+rand()*2.4
   m.box(wall,x,h/2,-48,1.6,h,2)
   for(let j=0;j<5;j++)if(rand()<.45)m.box(light,x-.57+j*.29,h-.44,-46.95,.085,.177,.12)
   m.box(quay,x,rand()*.58,-41,1.57,1.28,1)
   if(rand()<.78)m.box(light,x,1,-40.46,.14,.08,.1)
 }
 const distant=flat(0x425064),shade=flat(0x1c2a39),glass=flat(0xb67843)
 const skyline=seeded(55)
 for(let i=-69;i<=69;i++){
   const x=i*1.16,h=1.35+skyline()**2*3.73
   m.box(distant,x,h/2,-58,1.2,h,1.67)
   m.box(distant,x+.18,h+.18,-58,.56,.51,1)
   if(i%3===0)m.cylinder(distant,x,h+.6,-58,.017,.037,1.37,5)
   const roof=.92+skyline()*.97
   m.box(shade,x,roof*.5,-43,1.2,roof,1)
   for(let k=-1;k<2;k++)if(skyline()<.59)m.box(glass,x+k*.29,roof-.35,-42.46,.078,.15,.1)
   if(i%3===0)halo(root,x,.95,-40.17,.92,.82,.57)
 }
 for(let x of [-24,-10.8,6.7,21]){
   const h=2.95+rand()*1.14
   m.cylinder(wall,x,h/2,-46,1.5,1.5,h)
   m.add(new T.SphereGeometry(1.42,24,12).scale(1,1.17,1),wall,x,h,-46)
   m.cylinder(shade,x,h-.27,-46,1.61,1.59,.21)
   for(let i=0;i<13;i++)m.box(i%3?shade:glass,x+Math.cos(pi*i/12)*1.474,h-.57,-46+Math.sin(pi*i/12)*1.474,.076,.264,.14)
   m.cylinder(wall,x,h+1.85,-46,.015,.072,.85)
   for(let side of [-1,1]){
     let u=x+side*2.12
     m.cylinder(wall,u,3,-45,.165,.29,6)
     m.cylinder(wall,u,6,-45,.35,.17,.42)
     m.cylinder(shade,u,4.99,-45,.315,.23,.14)
     m.cylinder(glass,u,5.11,-45,.197,.194,.068)
     m.cylinder(light,u,6.23,-45,.27,.27,.055)
     m.cylinder(wall,u,6.78,-45,.01,.19,1.07)
   }
 }
 m.box(quay,0,-2,-40.9,149,4.42,1)
 const tiles=new T.ShaderMaterial({uniforms:{grain:{value:noise}},vertexShader:worldVertex,fragmentShader:calcite+`
 varying vec3 wp;
 uniform sampler2D grain;
 void main(){
   float x=abs(wp.x),z=wp.z;
   float n=texture2D(grain,wp.xz*.39).r-.5;
   float a=texture2D(grain,wp.xz*vec2(.3,2.)).r-.5;
   float lamp=abs(mod(z-8.+1.74,3.48)-1.74);
   float tree=abs(mod(z-8.+2.8,5.6)-2.8);
   vec3 col=vec3(.014,.025,.041)*(.78+n+a*.5);
   col+=vec3(.021,.032,.057)*exp(-abs(x-4.6)*.65)*(.86+n);
   float lit=.48*exp(-length(vec2(x-2.55,lamp))*2.5)+.42*exp(-length(vec2(x-6.34,tree))*2.);
   col+=vec3(1.,.46,.134)*lit*(.86+n+a*.8);
   col+=vec3(.061,.064,.077)*veins(grain,wp.xz);
   col*=.39+.61*smoothstep(.55,1.35,length(vec2(x-6.64,tree)));
   vec2 joint=abs(fract(vec2(x,z)/vec2(1.5,1.74)+.5)-.5);
   col*=.6+.4*smoothstep(.0,.008,min(joint.x,joint.y));
   col+=vec3(.55,.26,.075)*(1.-smoothstep(.01,.024,abs(x-4.96)))*(.55+n);
   `+finishColor})
 const slate=stone(noise,0x101928)
 for(const s of [-1,1]){
   m.box(tiles,s*30.36,-.28,-15,56,.96,58)
   m.box(slate,s*10.6,.48,-15,.66,.57,58)
   m.box(gold,s*10.6,.772,-15,.74,.026,58)
   m.box(gold,s*2.36,.169,-12,.053,.062,50)
   m.box(slate,s*2.51,.205,-12,.42,.12,50,.026)
   m.box(gold,s*2.319,.25,-12,.025,.03,50)
   m.box(gold,s*3.03,.205,-12,.027,.014,50)
   for(let i=0;i<8;i++){
     const z=8-i*5.6,x=s*(6.44+rand()*.52),h=4.07+rand()*1.73
     contact(root,x,.201,z,1.13)
     plant(root,i+(s>0?9:0),x,.58,z,h-.49)
     m.cylinder(slate,x,.36,z,.85,1,.5)
     m.cylinder(gold,x,.6,z,.86,.86,.05)
     m.cylinder(slate,x,.224,z,1.04,1.08,.11)
     halo(root,x-s*.38,.7,z+.38,1.74,2.85,.5)
     if(i<4){
       const spot=new T.PointLight(0xffac59,5.7,5)
       spot.position.set(x-s*.65,.85,z+.3);root.add(spot)
     }
   }
   for(let i=0;i<13;i++){
     const x=s*2.54,z=8-i*3.48
     contact(root,x,.266,z,.236)
     m.box(slate,x,.38,z,.43,.32,.43,.025)
     for(let y of [.534,.975])m.box(gold,x,y,z,.39,.055,.39,.012)
     m.cylinder(fire,x,.74,z,.092,.092,.39,8)
     m.cylinder(gold,x,1.062,z,.03,.253,.17,8)
     m.cylinder(gold,x,1.166,z,.009,.032,.087,10)
     m.add(new T.SphereGeometry(.029,10,6),gold,x,1.19,z)
     for(let y of [.576,.627,.894,.942])m.cylinder(gold,x,y,z,.117,.117,.014,12)
     for(let j=0;j<8;j++){
       const t=j*pi/4
       m.cylinder(gold,x+.104*Math.sin(t),.757,z+.104*Math.cos(t),.007,.009,.37,6)
     }
     for(let dx of [-1,1])m.add(new T.BoxGeometry(.011,.176,.011).rotateZ(dx*.69),gold,x,.76,z+.112)
     m.box(gold,x,.28,z,.449,.032,.449)
     for(let a of [-.126,.126])for(let b of [-.126,.126])m.box(gold,x+a,.75,z+b,.022,.44,.022)
     halo(root,x,.74,z+.18,1.43,1.67,.45)
     halo(root,x,.276,z+.12,1.75,.23,.58)
   }
 }
 // A pierced crossing at the far end of the canal and low amber lanterns.
 for(let j=-8;j<=8;j++){
   const x=j*.46,y=.45+.56*Math.cos(j*pi/17)
   m.box(slate,x,y,-19,.475,.182,1.36)
   m.box(gold,x,y+.082,-18.305,.477,.038,.042)
   m.cylinder(gold,x,y+.283,-18.42,.031,.055,.463,10)
   m.box(gold,x,y+.513,-18.42,.476,.04,.058)
   if(j%4===0){
     m.cylinder(fire,x,y+.611,-18.42,.059,.071,.17,8)
     m.cylinder(gold,x,y+.742,-18.42,.013,.121,.11,8)
     halo(root,x,y+.61,-18.29,1.03,1.22,.69)
   }
 }
 for(const s of [-1,1])for(const j of [2,6]){
   m.cylinder(slate,s*j*.46,.382,-19,.136,.236,.77,16)
 }
 // Individually cupped water lilies, kept to the margins of the reflection.
 const lily=seeded(306),pad=stone(noise,0x235450)
 const pearl=new T.MeshStandardMaterial({color:0xffe4bb,emissive:0x9f5c29,roughness:.44})
 for(const s of [-1,1])for(let j=0;j<22;j++){
   const x=s*(1.14+.8*lily()),z=9.1-j*1.11+lily()*.36
   const radius=.133+.159*lily()
   m.add(new T.CylinderGeometry(radius,radius,.017,26,1,false,.43,5.83).rotateY(lily()*pi*2),pad,x,.016,z)
   if(j%3===1)continue
   for(let k=0;k<15;k++){
     const tilt=k<8?1.21:.709
     const petal=new T.SphereGeometry(1,8,8).scale(radius*.18,radius*.42,.017)
     petal.translate(0,radius*.37,0).rotateX(tilt).rotateY(k*pi/4)
     m.add(petal,k<8?pearl:gold,x,.046,z)
   }
   m.add(new T.SphereGeometry(.039,10,7),fire,x,.117,z)
   halo(root,x,.128,z,.57,.29,.62)
 }
 root.add(m.finish())
 const water=new Reflector(new T.PlaneGeometry(24,60),{textureWidth:1280*reflectionScale,textureHeight:512*reflectionScale,multisample:0,shader:{
   uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},stone:{value:null}},
   vertexShader:`uniform mat4 textureMatrix; varying vec4 st;`+worldVertex.replace('wp=','st=textureMatrix*vec4(position,1.);wp='),
   fragmentShader:`
    varying vec4 st;
    varying vec3 wp;
    uniform sampler2D tDiffuse,stone;
    void main(){
      vec2 p=wp.xz;
      float n=texture2D(stone,p*vec2(.24,1.55)).r-.5;
      float a=texture2D(stone,p*vec2(.087,.7)).r-.5;
      vec2 uv=st.xy/st.w+vec2(.014*n,.088*n+.042*a);
      float f=pow(1.-abs(normalize(cameraPosition-wp).y),3.);
      vec3 col=texture2D(tDiffuse,uv).rgb*vec3(.69,.81,.89)*(.45+.61*f+n*.38)+vec3(.005,.022,.029);
      float caustic=pow(max(0.,sin(91.*p.y+12.*a+5.*n)),8.);
      col+=vec3(.12,.071,.026)*caustic*exp(-abs(p.x)*2.)*(.7+n);
      col+=vec3(1.,.43,.095)*exp(-abs(abs(p.x)-2.3)*6.)*(.16+n*.18);
    `+finishColor
 }})
 ;(water.material as T.ShaderMaterial).uniforms.stone.value=noise
 water.rotation.x=-pi/2;water.position.z=-17
 root.add(water)
 return root
}
