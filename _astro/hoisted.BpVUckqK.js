import"./hoisted.B6_noy1l.js";import"./hoisted.BdsckKfI.js";import"./hoisted.DKddXA9q.js";const x=`#version 300 es
uniform vec2 angle;
out vec3 normal;
out vec2 uv;
out float depth;
const float tau=6.2831853;
vec3 knot(float t){
  return vec3(sin(t)+2.*sin(2.*t),cos(t)-2.*cos(2.*t),-1.13*sin(3.*t));
}
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  int i=gl_VertexID;
  uv=vec2(float(i/2)/320.,float(gl_InstanceID+i%2)/72.);
  float t=uv.x*tau, v=uv.y*tau;
  vec3 c=knot(t);
  vec3 tangent=normalize(knot(t+.001)-knot(t-.001));
  vec3 a=normalize(cross(tangent,vec3(0,0,1))), b=cross(tangent,a);
  mat2 spin=turn(2.*t+0.4);
  mat2x3 frame=mat2x3(a,b)*spin;
  vec2 radii=vec2(.84,.54);
  vec3 p=c+frame*(radii*vec2(cos(v),sin(v)));
  normal=frame*(vec2(cos(v),sin(v))/radii);
  p.yz=turn(angle.x)*p.yz;
  normal.yz=turn(angle.x)*normal.yz;
  p.xz=turn(angle.y)*p.xz;
  normal.xz=turn(angle.y)*normal.xz;
  p.xy=turn(-.38)*p.xy;
  normal.xy=turn(-.38)*normal.xy;
  depth=p.z;
  // Keep the silhouette in frame even when the widest lobe faces the camera.
  float centered = smoothstep(0.,.35,length(angle-vec2(.35,-.32)));
  gl_Position=vec4(p.xy*.253+vec2(-.061,.035)*(1.-centered),-p.z*.15,1.);
}`,b=`#version 300 es
precision highp float;
in vec3 normal;
in vec2 uv;
in float depth;
out vec4 color;
void main(){
  vec3 n=normalize(normal);
  float strand=uv.y*56.;
  float band=cos(strand*6.2831853);
  float detail=1.-smoothstep(.18,.56,fwidth(strand));
  float shine=pow(max(0.,dot(n,normalize(vec3(-.5,.7,1.)))),5.);
  float rim=pow(1.-abs(n.z),2.);
  float light=clamp(.5+.4*n.y-.16*n.x+.19*depth,0.,1.);
  vec3 base=mix(vec3(.067,.019,.21),vec3(.39,.17,.98),light);
  base=mix(base,vec3(.55,.59,1.),smoothstep(.3,1.,n.x*.6+n.y*.4+depth*.36));
  base+=vec3(.55,.48,.39)*shine+vec3(.27,.24,.43)*rim;
  base+=vec3(.24,.14,.08)*max(0.,sin(uv.x*18.849+uv.y*6.283)) * light;
  float threads=.83+detail*(.30*band+.06*cos(2.*strand*6.283));
  vec3 highlight=vec3(.29,.25,.31)*pow(max(0.,band),4.)*detail;
  color=vec4(base*threads+highlight*(.36+light+shine),1.);
}`;function y(r){const e=r.getContext("webgl2",{alpha:!0,antialias:!0});if(!e)return;const o=e.createProgram();for(const[i,a]of[[e.VERTEX_SHADER,x],[e.FRAGMENT_SHADER,b]]){const t=e.createShader(i);e.shaderSource(t,a),e.compileShader(t),e.attachShader(o,t)}if(e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))return;e.useProgram(o),e.enable(e.DEPTH_TEST);const s=e.getUniformLocation(o,"angle");return(i,a)=>{const t=Math.min(1200,Math.round(r.clientWidth*Math.min(devicePixelRatio,2)));r.width!==t&&(r.width=r.height=t,e.viewport(0,0,t,t)),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.uniform2f(s,i,a),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,642,72)}}function z(r){const e=r.querySelector("canvas"),o=r.querySelector("button"),s=r.querySelector(".object"),i=y(e);if(!i){s.classList.add("fallback");return}let a=.35,t=-.32,m=a,l=t,d=0,h=0;const g=matchMedia("(prefers-reduced-motion: reduce)");function u(n){const p=g.matches?1:1-Math.exp(-Math.min(n-h,50)/75);h=n,a+=(m-a)*p,t+=(l-t)*p,i(a,t),d=Math.abs(m-a)+Math.abs(l-t)>.001?requestAnimationFrame(u):0}function v(){d||(d=requestAnimationFrame(u))}e.hidden=o.hidden=!1,i(a,t);const f=new ResizeObserver(v);f.observe(e),e.addEventListener("webglcontextlost",()=>{cancelAnimationFrame(d),e.hidden=o.hidden=!0,f.disconnect(),s.classList.add("fallback")});let c;e.addEventListener("pointerdown",n=>{!n.isPrimary||n.button!==0||(e.setPointerCapture(n.pointerId),c={id:n.pointerId,x:n.clientX,y:n.clientY})}),e.addEventListener("pointermove",n=>{c?.id===n.pointerId&&(m+=(n.clientY-c.y)*5/e.clientWidth,l-=(n.clientX-c.x)*5/e.clientWidth,c.x=n.clientX,c.y=n.clientY,v())}),e.addEventListener("lostpointercapture",()=>{c=void 0}),o.addEventListener("click",()=>{l-=Math.PI/4,v()})}const E=document.querySelector(".studio");z(E);
