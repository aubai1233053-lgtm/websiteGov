import * as T from 'three'

// Floating point studio panorama, with long softboxes for the convex casting.
export function studio(){
 const w=512,h=256, data=new Float32Array(w*h*4)
 const panels=[
  [-.83,.57,.78,.44,.68,5,4.1,3.1],
  [1.08,.24,.48,.12,.8,3.9,4.6,6.2],
  [-.92,.15,-.5,.18,.92,9,5.2,2],
  [.4,.93,-.8,.6,.14,12,10,8],
  [0,1,.2,.6,.5,1.8,2,2.7],
  [.12,-.8,.7,.59,.2,1.5,.86,.46],
  [.14,.2,1,.06,.5,.8,.64,.54]
 ]
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const theta=(i/w-.5)*Math.PI*2,p=(j/h-.5)*Math.PI
   let col=[.042,.064,.12,1]
   for(let [x,y,z,width,height,r,g,b] of panels){
     const a=theta-Math.atan2(z,x)
     const angle=Math.atan2(Math.sin(a),Math.cos(a))
     const k=Math.exp(-Math.pow(angle/width,6)-Math.pow((p-Math.atan2(y,Math.hypot(x,z)))/height,4))
     col[0]+=k*r;col[1]+=k*g;col[2]+=k*b
   }
   // Low warm bounce from the floor and a cool strip of clerestory light.
   const bounce=Math.exp(-((p+.48)**2)*8)*(.57+.43*Math.cos(theta*4))
   const clerestory=Math.exp(-((p-.44)**2)*84)*Math.max(0,Math.cos(theta*8))**6
   col[0]+=.29*bounce+.36*clerestory
   col[1]+=.17*bounce+.61*clerestory
   col[2]+=.083*bounce+.83*clerestory
   data.set(col,4*(i+j*w))
 }
 const map=new T.DataTexture(data,w,h,T.RGBAFormat,T.FloatType)
 map.mapping=T.EquirectangularReflectionMapping
 map.needsUpdate=true
 return map
}
export function lights(scene:T.Scene){
 const key=new T.DirectionalLight(0xffe3bc,1.65)
 key.position.set(-4,7,4)
 const edge=new T.DirectionalLight(0xabcfff,1.8)
 edge.position.set(4,5,-6)
 const back=new T.SpotLight(0xffce88,95,16,.54,.91)
 back.position.set(-1,6,-2)
 const fill=new T.PointLight(0xffdfa2,4,6)
 fill.position.set(1,2,3)
 scene.add(key,edge,back,back.target,fill,new T.HemisphereLight(0xcadfff,0x837065,.46))
 scene.environment=studio()
 scene.environmentIntensity=1
 return {key,back,fill,edge}
}
