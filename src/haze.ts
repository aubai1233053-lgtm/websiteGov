import * as T from 'three'

// Local light scattering volumes at the foot of each jamb, depth-tested against the masonry.
export function haze(){
 const root=new T.Group()
 const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 v;
   void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;
   void main(){
     float y=v.y*6.;
     float d=abs(v.x-.5)*5.;
     float lamp=exp(-d/(.096+.104*y)-1.14*y);
     float halo=exp(-4.7*length(vec2(d,y*.48)));
     float cone=exp(-pow(d/(.054+y*.10),2.))*.54*exp(-y*1.22);
     float spot=exp(-pow(d/.096,2.)-pow((y-.07)*19.,2.));
     gl_FragColor=vec4(vec3(1.,.61,.19)*(lamp*.68+halo*.41+cone)+vec3(1.,.84,.58)*spot,1.);
   }`
 })
 const geo=new T.PlaneGeometry(5,6)
 for(let s of [-1,1])for(let [x,z] of [[3.49,15.56],[3.66,3.53],[4.31,-2.44],[6.15,-8.45],[6.68,13.88],[6.68,1.88]]){
   const p=new T.Mesh(geo,material)
   p.position.set(x*s,3.01,z)
   root.add(p)
 }
 return root
}
