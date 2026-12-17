import * as T from 'three'
import {gold} from './stage'

// Only approved, correctly oriented exports are installed in this build-time directory.
const files=import.meta.glob<string>('./approved/*.png',{eager:true,query:'?url',import:'default'})
export const protocolFile=(id:string)=>files['./approved/'+id+'.png']
export async function protocol(scene:T.Scene){
 const textures=new T.TextureLoader()
 const group=new T.Group()
 scene.add(group)
 const flag=protocolFile('flag'),relief=protocolFile('relief')
 let fabric:T.Mesh<T.PlaneGeometry,T.MeshStandardMaterial>|undefined
 if(flag){
   const map=await textures.loadAsync(flag)
   map.colorSpace=T.SRGBColorSpace
   const w=2.72,h=w*map.image.height/map.image.width
   const g=new T.PlaneGeometry(w,h,60,28)
   fabric=new T.Mesh(g,new T.MeshStandardMaterial({map,roughness:.79,side:T.FrontSide}))
   fabric.position.set(w/2,4.1,0)
   const post=new T.Mesh(new T.CylinderGeometry(.037,.051,6.3,20),gold)
   post.position.y=3.15
   group.add(post,fabric)
 }
 let terrain:T.Mesh<T.PlaneGeometry,T.MeshStandardMaterial>|undefined
 if(relief){
   const map=await textures.loadAsync(relief)
   map.colorSpace=T.SRGBColorSpace
   const material=new T.MeshStandardMaterial({color:0xfcd89b,map,transparent:true,metalness:.72,roughness:.36,alphaTest:.08,
    displacementMap:map,displacementScale:.138,bumpMap:map,bumpScale:.04})
   terrain=new T.Mesh(new T.PlaneGeometry(8.1*map.image.width/map.image.height,8.1,192,192),material)
   terrain.rotation.x=-Math.PI/2;terrain.position.set(0,.012,-2.15)
   scene.add(terrain)
 }
 return (t:number,phase:number,rise:number)=>{
   group.visible=!!fabric&&(t<.33||t>2.74)
   if(group.visible&&fabric){
     group.position.set(t<1?-7.3:3.9,0,t<1?10.2:-3.4)
     const g=fabric.geometry,uv=g.attributes.uv,p=g.attributes.position
     for(let j=0;j<p.count;j++){
       const x=uv.getX(j),y=uv.getY(j)
       p.setY(j,(y-.5)*g.parameters.height-.25*x+.046*x*Math.sin(x*8+phase))
       p.setZ(j,x*(.154*Math.sin(x*10+phase+y*1.8)+.067*Math.cos(x*19+y*3)))
     }
     p.needsUpdate=true;g.computeVertexNormals()
   }
   if(terrain){
     terrain.visible=rise>.06
     terrain.material.opacity=T.MathUtils.smoothstep(rise,.06,.73)
   }
 }
}
