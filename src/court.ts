import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const pi=Math.PI
const stoneVertex=`
varying vec3 wp;
varying vec3 norm;
void main(){
 wp=(modelMatrix*vec4(position,1.)).xyz;
 norm=normalize(mat3(modelMatrix)*normal);
 gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
}`
const stoneFragment=`
varying vec3 wp;
varying vec3 norm;
uniform sampler2D tex;
uniform float gate,alloy,drama,sweep;
void main(){
 vec3 N=normalize(norm);
 vec3 V=normalize(cameraPosition-wp);
 vec3 p=wp;
 float x=abs(p.x),y=p.y;
 vec2 uv=vec2(p.x+p.z*.84,p.y+p.z*.46);
 float noise=texture2D(tex,uv*.24).r-.5;
 float grain=texture2D(tex,uv*1.4).r-.5;
 float cloud=texture2D(tex,uv*.062).r-.5;
 float painted=1.+noise*.63+grain*.31+cloud*.34;
 float facing=.2+.8*max(0.,dot(N,normalize(vec3(-.6,1.,.4))));
 float scale=gate>.5?1.:2.25;
 float h=y/scale;
 float lateral=p.x/scale;
 float radial=exp(-.063*lateral*lateral-.17*(h-3.95)*(h-3.95));
 float shaft=h*-.43+lateral+cloud*.4;
 float veil=.74+.26*smoothstep(.0,1.,sin(shaft*2.3)+.25)+.08*cos(shaft*7.);
 float well=pow(max(.0,1.-abs(lateral*.1)),4.)*smoothstep(1.,6.,h);
 vec3 base=vec3(.004,.009,.018)+vec3(.012,.032,.065)*radial*veil+vec3(.017,.034,.058)*well*veil;
 float sun=exp(-.6*pow(abs(lateral-sweep),2.)-.5*(h-2.4)*(h-2.4));
 base+=vec3(.07,.045,.021)*sun;
 if(gate>.5||p.z< -14.9){
    float glow=exp(-.65*pow(abs(abs(lateral)-4.22),2.)-h*1.5);
    base+=vec3(.28,.118,.034)*glow*(1.-.53*drama);
    painted=1.+noise*.18+grain*.18+cloud*.21;
    float diag=(lateral-h*.54);
    float rays=pow(max(0.,cos(diag*2.35)),8.)+.33*pow(max(0.,cos(diag*5.3)),3.);
    base+=vec3(.007,.015,.026)*rays*smoothstep(1.,6.,h)*radial;
    // Recessed pointed vault with a double inlaid border and lozenge tooling.
    float u=abs(lateral)*(gate>.5?.818:.73);
    float arc=length(vec2(u+1.44,max(0.,h-1.36)))-6.29;
    float aa=max(.002,fwidth(arc));
    float band=1.-smoothstep(.21,.24,abs(arc));
    float glyph=abs(fract((atan(h-1.36,u+1.44)*6.28)*2.45)-.5);
    float detail=abs(glyph+abs(arc)*1.95-.385);
    float edge=abs(abs(arc)-.211);
    float fillet=1.-smoothstep(.006,.011+aa,edge);
    float lace=1.-smoothstep(.018,.034+aa*2.,detail);
    float glint=.29+.52*pow(.5+.5*sin(h*2.3+u*.51),4.)+sun*.47;
    base*=1.-.5*smoothstep(.19,.69,arc);
    base+=vec3(.172,.089,.027)*(fillet+.23*band*lace)*glint*(1.-.74*drama);
    base+=vec3(.018,.023,.031)*band*(.6+.48*noise);
    if(gate>.5){
      float inset=abs(abs(arc)-.148);
      float facets=abs(fract(atan(h-1.36,u+1.44)*44.)-.5);
      float bevel=1.-smoothstep(.024,.045+aa*2.,abs(facets+abs(arc)*3.3-.404));
      base+=vec3(.41,.218,.064)*(.42*bevel*band+.46*(1.-smoothstep(.005,.009+aa,inset)))*glint;
    }
    base*=1.-.38*drama;
    base+=drama*vec3(.029,.07,.126)*exp(-.27*lateral*lateral-.24*(h-1.5)*(h-1.5));
 }else{
    float fac=gate<0.?1.:0.;
    float center=p.z< -5.?7.44:p.z<0.?5.64:4.95;
    float dz=mod(p.z-2.7+3.,6.)-3.;
    float graze=exp(-abs(x-center+.82)*2.6);
    float lamp=exp(-abs(x-center+.42)*2.7-max(0.,y-.29)*1.17);
    float castShadow=.42+.58*smoothstep(.55,1.6,abs(dz));
    float nearEdge=exp(-abs(x-center+.875)*23.);
    float cutLight=exp(-abs(y-.42)*1.3)*exp(-abs(x-center+.75)*5.);
    float sunBar=exp(-abs(h*2.25-3.9+(.55*p.x+.84*p.z-2.)*.27)*1.85);
    float belt=exp(-abs(y-1.12-.16*sin(p.z))*.9);
    float rim=pow(1.-abs(dot(V,N)),4.);
    float wash=.32+.68*max(0.,dot(N,normalize(vec3(-sign(p.x),.26,.21))));
    float slant=pow(max(0.,cos(y*1.15+x*.93+p.z*.54)),7.);
    base=vec3(.006,.014,.027)*(.52+facing*.83)+vec3(.016,.035,.061)*(slant*.35+rim*.55+graze*.21+sunBar*.65);
    base+=vec3(.28,.118,.032)*lamp*wash+vec3(.12,.056,.018)*cutLight;
    base*=castShadow;
    base+=vec3(.17,.079,.023)*nearEdge*(.2+sunBar+lamp);
    if(alloy>.0){
       vec3 light=normalize(vec3(-.58,.81,.44));
       float hot=pow(max(dot(reflect(-light,N),V),.0),19.);
       float cut=pow(max(dot(reflect(normalize(vec3(sign(p.x),.66,-.56)),N),V),.0),24.);
       float energy=(.034+facing*.077+rim*.08+lamp*1.35+hot*2.7+cut*.91+slant*.36+graze*.13+sunBar*.95+cutLight)*(.92+grain*.84+noise)*castShadow;
       base=vec3(.009,.008,.007)+vec3(1.,.496,.132)*energy*alloy;
       float brushed=texture2D(tex,uv*vec2(.23,4.7)).r-.5;
       base*=1.+brushed*.43;
       base+=vec3(.042,.081,.131)*rim*max(.0,N.y+.31)*alloy;
    }
    float depth=smoothstep(8.,24.,length(cameraPosition-wp));
    if(p.z< -2.&&x<4.9&&y<1.)base*=.43;
    if(p.z< -2.&&y>4.&&alloy>.5)base+=vec3(.5,.25,.07)*(.32+.68*slant);
    base=mix(base*(1.-drama*.74),vec3(.008,.018,.037),depth*.89);
    base*=.23+.77*smoothstep(.02,.37,y);
    base+=vec3(.014,.027,.045)*depth*exp(-abs(y-2.));
 }
 gl_FragColor=vec4(base*painted,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function court(tex:T.Texture){
 const root=new T.Group(), gate=new T.Group(),hall=new T.Group()
 root.add(gate,hall)
 const drama={value:0},sweep={value:-28}
 function surface(alloy:number,gate:number){
   return new T.ShaderMaterial({vertexShader:stoneVertex,fragmentShader:stoneFragment,
   uniforms:{tex:{value:tex},alloy:{value:alloy},gate:{value:gate},drama,sweep}})
 }
 const mats=[surface(0,0),surface(.39,0),surface(1.35,0)]
 const wall=(parent:T.Group,z:number,isGate:number)=>{
   const mesh=new T.Mesh(new T.PlaneGeometry(100,42),surface(0,isGate))
   mesh.position.set(0,19,z);parent.add(mesh)
 }
 wall(gate,12,1);wall(hall,-15,0)
 let parts:T.BufferGeometry[][]=[[],[],[]]
 function bake(){
   const g=new T.Group()
   parts.forEach((a,i)=>{
     if(a.length)g.add(new T.Mesh(mergeGeometries(a),mats[i]))
   })
   parts=[[],[],[]]
   return g
 }
 function block(x:number,y:number,z:number,w:number,h:number,d:number,m=0,b=.014,rot=0){
    const g=new RoundedBoxGeometry(w,h,d,1,Math.min(w*.45,h*.45,d*.45,b))
    parts[m].push(g.rotateZ(rot).translate(x,y,z))
 }
 // Pointed bronze date leaf. The raised keel catches light along the centre.
 function leaf(x:number,y:number,z:number,w:number,h:number,rot:number,m:number,bend=0){
   let v:number[]=[]
   for(let i=0;i<10;i++){
     function pt(t:number,j:number){
       const f=Math.pow(Math.sin(t*pi),.76)
       return [bend*t*t+j*w*f,t*h,(1-Math.abs(j))*.053*f]
     }
     const a=i*.1,b=a+.1
     for(let j=-1;j<1;j++)v.push(...pt(a,j),...pt(a,j+1),...pt(b,j),...pt(b,j),...pt(a,j+1),...pt(b,j+1))
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(v,3))
   g.computeVertexNormals()
   g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(v.length*2/3),2))
   parts[m].push(g.rotateZ(rot).translate(x,y,z))
 }
 function flower(x:number,y:number,z:number,r:number){
   for(let i=0;i<12;i++)leaf(x,y,z,r*.13,r,i*pi/6,1)
   for(const radius of [r*1.1,r*.2]){
     const g=new T.TorusGeometry(radius,.012,6,40).toNonIndexed()
     parts[2].push(g.translate(x,y,z+.023))
   }
 }
 // Recessed fluted jamb with rosettes, a feather relief and two courses of chevrons.
 for(let i=0;i<12;i++)block(0,.5+i*1.001,0,1.68,1,1.56,0,.022)
 for(let s of [-1,1]){
   for(let [u,w,d,m] of [[.74,.23,1.71,0],[.685,.018,1.76,2],[.58,.06,1.65,1],[.455,.11,1.64,0],[.376,.014,1.65,1],[.845,.016,1.56,1]])block(u*s,6,0,w,12,d,m)
   for(let i=0;i<5;i++)block(s*.855,6,i*.275-.56,.074,12,.066,i===2?1:0)
 }
 for(let [h,w,d,m] of [[.049,2.16,2.05,0],[.12,2.14,2,0],[.24,2.06,1.94,1],[.35,2,1.9,0],[.46,1.94,1.85,0],[.53,1.95,1.87,1],[1.45,1.88,1.83,1],[1.54,1.86,1.8,0],[5.65,1.95,1.86,1],[5.73,1.96,1.87,0]])block(0,h,0,w,.105,d,m)
 block(0,.96,0,1.87,.83,1.81)
 for(let j of [-1,0,1])flower(j*.592,.96,.912,.256)
 for(let y of [.63,1.3,1.65,5.5])block(0,y,0,1.86,.022,1.85,2)
 for(let i=0;i<3;i++){
   let y=1.76+i*1.22
   for(let j=-5;j<=5;j++)leaf(0,y,.793,.041,1.04-.085*Math.abs(j),j*.134,1,-j*.012)
   flower(0,y,.846,.085)
 }
 for(let i=0;i<11;i++)for(let j of [-1,1])block(-.75+i*.15+j*.037,1.395,.94,.024,.105,.024,1,.006,j*.82)
 const pier=bake()
 for(const s of [-1,1]){
   for(const z of [14.7,8.7,2.7,-3.3,-9.3]){
     const g=pier.clone()
     g.position.set(s*(z< -5?7.44:z<0?5.64:z>10?4.78:4.95),0,z)
     ;(z>10?gate:hall).add(g)
     const outer=pier.clone()
     outer.position.set(s*8.6,0,z-2.1);outer.scale.set(1.65,1.27,1.65)
     ;(z>10?gate:hall).add(outer)
   }
   for(let i=0;i<15;i++)block(s*(8.72+i*.48),5,-10.16,.465,10,1.6,0,.025)
   for(let i=0;i<8;i++)block(s*(7.05+i*.87),5,13,.86,10,1.2,0,.035)
 }
 // Fluted bronze reveals behind the first foreground piers.
 for(const s of [-1,1]){
   for(let j=0;j<4;j++){
     const y=.75+1.44*j
     for(let i=0;i<16;i++)leaf(s*4.25,y,12.449,.022,.143,i*pi/8,2)
     for(let k=0;k<9;k++)block(s*4.25,y+.254+k*.111,12.41,.048,.048,.045,k%2?2:1,.004,pi*.25)
   }
   for(let k=0;k<9;k++)block(s*(4.06+.048*k),3.5,12.36, .024,7,.06,k%4===0?2:1,.008)
   for(let k=0;k<4;k++)flower(s*4.25,1.2+k*1.44,12.41,.16)
 }
 gate.add(bake())
 // Stepped portal and deep inward returns
 for(let i=0;i<4;i++){
   let w=4.85-i*.36,y=5.63+i*.34
   for(let s of [-1,1]){
     block(s*(w-.18),y+2,-3.3,.38,4,1.52)
     block(s*(w-.18),y+.009,-3.3,.353,.027,1.57,2)
     block(s*(w-.35),y+.18,-3.3,.026,.335,1.57,2)
   }
 }
 block(0,8.99,-3.3,6.84,4,1.51)
 block(0,7.01,-3.3,6.84,.032,1.57,2)
 for(let i=0;i<5;i++){
   block(0,.065+i*.127,-9-i*.48,14,.13,9,0,.02)
   block(0,.12+i*.127,-4.5-i*.48,14,.012,.027,1)
 }
 hall.add(bake())
 return {root,gate,hall,drama,sweep}
}
