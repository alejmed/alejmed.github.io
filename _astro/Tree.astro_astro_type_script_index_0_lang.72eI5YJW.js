var e=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],t=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],n=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],r=e=>t(e,1/(Math.hypot(...e)||1)),i=(n,r,i)=>e(t(n,1-i),r,i),a=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],o=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},s=Math.PI*2,c=(e,t,n,r=10)=>Array.from({length:r+1},(a,o)=>{let s=o/r;return i(i(e,t,s),i(t,n,s),s)}),l=[3,3,3,2],u=[4,4,4,4,2],d=`#version 300 es
uniform vec2 angle;
uniform float time,grow;
uniform vec4 touch;
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 spin(vec3 p){p.xz=turn(angle.y)*p.xz;p.yz=turn(angle.x)*p.yz;return p;}
// The higher a point is, the more the breeze moves it. Leaves use their base, so they stay attached.
vec3 breeze(vec3 p){
  float h=max(p.y+.5,0.),k=h*h*.022;
  return p+k*vec3(sin(time*.9+p.y*1.4)+.4*sin(time*1.7+p.x*2.),0.,.7*cos(time*.75+p.x));
}
// A passing pointer pushes nearby leaves along with it.
vec4 project(vec3 p,float give){
  vec2 q=p.xy*3.6/(3.6-p.z)*.91+vec2(0.,.195);
  vec2 away=q-touch.xy;
  q+=touch.zw*give*exp(-dot(away,away)*9.);
  return vec4(q,-p.z*.3,1.);
}
`,f=`${d}
layout(location=0) in vec3 center;
layout(location=1) in vec3 offset;
layout(location=2) in vec3 facing;
layout(location=3) in vec2 kind;
out vec3 normal,at;
out float moss;
void main(){
  float grown=kind.x<0.?1.:smoothstep(kind.x,kind.x+.18,grow);
  at=center+offset;
  normal=spin(facing);
  moss=kind.y;
  gl_Position=project(spin(breeze(center+offset*grown)),.25*smoothstep(-.5,.5,center.y));
}`,p=`${d}
layout(location=0) in vec2 uv;
layout(location=1) in vec4 base;
layout(location=2) in vec4 along;
layout(location=3) in vec4 face;
layout(location=4) in vec4 outward;
layout(location=5) in vec2 form;
out vec3 normal,crown;
out vec2 at;
out float tint,shade;
void main(){
  float u=uv.x,s=uv.y,grown=smoothstep(face.w,face.w+.1,grow);
  vec3 root=base.xyz,dir=along.xyz,up=face.xyz;
  float flutter=sin(time*(1.3+along.w)+along.w*40.+root.x*9.)*.09;
  shade=outward.w;
  if(face.w<0.){
    // Drift from the crown to the grass, fading in and out by size.
    float fall=fract(time*.055+outward.w),swing=fall*17.+outward.w*40.;
    root+=vec3(.10*sin(swing)+.12*fall,-.93*fall,.07*cos(swing*.8));
    dir.xz=turn(swing*.45)*dir.xz;
    flutter=.7*cos(swing);
    grown=smoothstep(1.1,1.3,grow)*smoothstep(0.,.08,fall)*(1.-smoothstep(.94,1.,fall));
    shade=.95;
  }
  dir=normalize(dir+up*flutter);
  up=normalize(up-dir*dot(up,dir));
  vec3 side=cross(dir,up);
  float width=form.x*2.6*pow(u,.6)*pow(1.-u,.8),fold=.32,droop=form.y;
  vec3 p=dir*u+side*s*width+up*(abs(s)*width*fold-droop*u*u);
  normal=spin(normalize(up-side*sign(s)*fold*.9+dir*2.*droop*u));
  crown=spin(outward.xyz);
  at=uv;
  tint=along.w;
  float size=base.w*grown*(1.+.12*sin(grown*3.1416));
  gl_Position=project(spin(breeze(root)+p*size),1.);
}`,m=`#version 300 es
precision highp float;
const vec3 sun=normalize(vec3(-.45,.8,.55));
out vec4 color;
`,h=`${m}
in vec3 normal,at;
in float moss;
void main(){
  vec3 n=normalize(normal);
  float light=clamp(dot(n,sun)*.55+.45,0.,1.);
  vec3 c;
  if(moss<.5){
    float grain=sin(at.y*34.+sin(atan(at.z,at.x+.03)*9.)*1.6);
    c=mix(vec3(.20,.125,.075),vec3(.58,.40,.26),light)*(.95+.05*grain);
    // Under the crown, less light reaches the branches.
    c*=mix(1.,.62,smoothstep(-.14,.31,at.y));
  }else{
    c=mix(vec3(.13,.18,.08),vec3(.40,.48,.23),light)*(.5+.5*smoothstep(.04,.5,length(at.xz)));
    c=mix(c,vec3(.33,.22,.14)*(.6+.6*light),.8*smoothstep(.55,.1,n.y));
  }
  color=vec4(c,1.);
}`,g=`${m}
in vec3 normal,crown;
in vec2 at;
in float tint,shade;
void main(){
  vec3 n=normalize(normal);
  if(n.z<0.) n=-n;
  float light=mix(dot(normalize(crown),sun),dot(n,sun),.38)*.5+.5;
  light=clamp(light*shade*1.2-.05,0.,1.);
  light=mix(light,light*light*(3.-2.*light),.6);
  vec3 dark=mix(vec3(.13,.19,.085),vec3(.16,.20,.07),tint);
  vec3 middle=mix(vec3(.29,.40,.18),vec3(.39,.45,.19),tint);
  vec3 bright=mix(vec3(.58,.68,.36),vec3(.76,.76,.42),tint);
  if(tint>.95){
    dark=vec3(.50,.25,.11);
    middle=vec3(.82,.49,.25);
    bright=vec3(.97,.73,.47);
  }
  vec3 c=light<.5?mix(dark,middle,light*2.):mix(middle,bright,light*2.-1.);
  float rib=1.-smoothstep(0.,.05+fwidth(at.y),abs(at.y)*(1.2-at.x*.6));
  color=vec4(mix(c,bright,rib*.12),1.);
}`,_=(e,t,n)=>Math.min(n,Math.max(t,e));(function(d){let m=d.querySelector(`canvas`),v=d.querySelector(`button`),y=d.querySelector(`.object`),b=function(d){let m=d.getContext(`webgl2`,{alpha:!0,antialias:!0});if(!m)return;function _(e,t){let n=m.createProgram();for(let[r,i]of[[m.VERTEX_SHADER,e],[m.FRAGMENT_SHADER,t]]){let e=m.createShader(r);m.shaderSource(e,i),m.compileShader(e),m.attachShader(n,e)}if(m.linkProgram(n),!m.getProgramParameter(n,m.LINK_STATUS))return;let[r,i,a,o]=[`angle`,`time`,`grow`,`touch`].map(e=>m.getUniformLocation(n,e));return e=>{m.useProgram(n),m.uniform2f(r,e.pitch,e.yaw),m.uniform1f(i,e.time),m.uniform1f(a,e.grow),m.uniform4fv(o,e.touch)}}let v=_(f,h),y=_(p,g);if(!v||!y)return;function b(e,t,n,r){m.bindBuffer(m.ARRAY_BUFFER,m.createBuffer()),m.bufferData(m.ARRAY_BUFFER,new Float32Array(e),m.STATIC_DRAW);let i=t.reduce((e,t)=>e+t),a=0;return t.forEach((e,t)=>{m.enableVertexAttribArray(n+t),m.vertexAttribPointer(n+t,e,m.FLOAT,!1,i*4,a*4),m.vertexAttribDivisor(n+t,r),a+=e}),e.length/i}let{wood:x,leaves:S}=function(){let l=[],u=[],d=function(e){return()=>{e=e+0x6d2b79f5|0;let t=Math.imul(e^e>>>15,1|e);return(((t=t+Math.imul(t^t>>>7,61|t)^t)^t>>>14)>>>0)/4294967296}}(7),f=(e,t)=>e+(t-e)*d();function p(e){for(let t=1;t<e.length;t++)for(let n=1;n<e[t].length;n++){let[r,i,a,o]=[e[t-1][n-1],e[t-1][n],e[t][n-1],e[t][n]];l.push(...r,...i,...a,...a,...i,...o)}}function m(i,o,c,l,u,d=8){let f=[1,0,0];p(i.map((p,m)=>{let h=m/(i.length-1),g=r(e(i[Math.min(m+1,i.length-1)],i[Math.max(m-1,0)],-1));f=r(e(f,g,-n(f,g)));let _=a(g,f),v=o+(c-o)*h**.8;return Array.from({length:d+1},(n,r)=>{let i=r/d*s,a=e(t(f,Math.cos(i)),_,Math.sin(i));return[...p,...t(a,v),...a,l+(u-l)*h,0]})}))}function h(t){let i=r(t.dir),a=r(e(t.face,i,-n(t.face,i))),{at:o,size:s,tint:c,born:l,shade:d,width:f=.27,droop:p=.3}=t;u.push(...o,s,...i,c,...a,l,...r(t.out),d,f,p)}let g=[[.03,-.86,0],[0,-.72,.01],[-.06,-.56,.02],[-.07,-.4,.01],[-.02,-.24,0],[.03,-.06,-.01],[.02,.16,0]];m(function(e,t){let n=[],r=t=>e[Math.min(e.length-1,Math.max(0,t))];for(let i=0;i<e.length-1;i++){let[e,a,o,s]=[r(i-1),r(i),r(i+1),r(i+2)];for(let r=0;r<t;r++){let i=r/t;n.push(a.map((t,n)=>.5*(2*a[n]+(o[n]-e[n])*i+(2*e[n]-5*a[n]+4*o[n]-s[n])*i*i+(3*a[n]-e[n]-3*o[n]+s[n])*i*i*i)))}}return[...n,r(e.length-1)]}(g,5),.125,.045,0,.45,14);for(let t=0;t<6;t++){let n=t*1.05+.3,r=[Math.cos(n),0,Math.sin(n)],i=e([.02,-.875,0],r,f(.2,.3));m(c([.02,-.62,0],e([.02,-.8,0],r,.08),i),.065,.012,0,.1)}let _=[[0,.46,0,.4,.27,.38],[-.44,.2,.1,.34,.21,.31],[.45,.24,-.05,.34,.22,.31],[.06,.16,.4,.34,.2,.28],[-.04,.2,-.4,.34,.21,.28],[-.27,.46,-.14,.27,.2,.27],[.27,.52,.13,.27,.19,.27],[.66,-.04,.14,.21,.12,.19],[-.64,-.08,-.06,.22,.12,.2]];_.forEach(([n,a,l,u,p,v],y)=>{let b=y>6,x=b?g[4]:y?i(g[4],g[5],.3+.1*y):g[6],S=[n,a-p*.2,l],C=c(x,e(i(x,S,.55),[0,b?-.07:-.05,0]),S,12);m(C,b?.036:.05,.012,.3,.55);for(let t=0;t<5;t++){let t=f(0,s),n=[S[0]+Math.cos(t)*u*.7,S[1]+f(-.05,.1),S[2]+Math.sin(t)*v*.7],r=e(i(C[8],n,.5),[0,-.03,0]);m(c(C[8],r,n,5),.014,.005,.5,.66,5)}let w=Math.round(1750*u*(p+v));for(let s=0;s<w;s++){let c=1-2*(s+.5)/w,m=s*2.39996+f(-.2,.2),g=Math.sqrt(1-c*c),b=[g*Math.cos(m),c,g*Math.sin(m)],x=d()<.25?f(.55,.85):f(.88,1.06),S=[n+b[0]*u*x,a+b[1]*p*x*(c<0?.62:1),l+b[2]*v*x];if(_.some(([e,t,n,r,i,a],o)=>o!==y&&((S[0]-e)/r)**2+((S[1]-t)/i)**2+((S[2]-n)/a)**2<.55))continue;let C=[f(-1,1),f(-1,1),f(-1,1)],T=r([b[0]/u,b[1]/p,b[2]/v]),E=d()<.045+.05*o(S[0]+.2);h({at:S,size:f(.08,.118),dir:e(e(t(b,.55),C,.75),[0,-.25,0]),tint:E?1:d()*.9,face:e(T,C,.35),born:f(.4,.85),out:i(T,r([S[0],(S[1]-.11)*1.5,S[2]]),.35),shade:Math.min(1,x)*(.5+.5*o((c+1)/1.7))})}});let v=[[0,-.99],[.4,-.985],[.5,-.965],[.545,-.94],[.53,-.92],[.45,-.895],[.32,-.875],[.16,-.865],[0,-.86]];p(v.map(([e,t],n)=>{let i=v[Math.max(n-1,0)],a=v[Math.min(n+1,v.length-1)],o=r([a[1]-i[1],i[0]-a[0],0]);return Array.from({length:65},(n,r)=>{let i=r/64*s,a=e*(1+.04*Math.sin(i*3+1)+.025*Math.sin(i*5)),[c,l]=[Math.cos(i),Math.sin(i)];return[0,t,0,a*c,0,a*l,o[0]*c,o[1],o[0]*l,-1,1]})}));for(let e=0;e<420;e++){let e=f(0,s),t=Math.sqrt(d())*.5;h({at:[t*Math.cos(e),-.875-.13*t*t,t*Math.sin(e)],size:f(.035,.085),dir:[f(-.4,.4),1,f(-.4,.4)],tint:d()*.8,face:[Math.cos(e),.1,Math.sin(e)],born:f(.05,.3),out:[0,1,.2],shade:.8,width:.09,droop:.2})}for(let[e,t]of[[.9,.42],[2,.33],[1.5,.5],[3.6,.4],[5.2,.45]])h({at:[t*Math.cos(e),-.872,t*Math.sin(e)],size:.12,dir:[Math.cos(e*3),.12,Math.sin(e*3)],tint:1,face:[0,1,0],born:.95,out:[0,1,0],shade:1,droop:-.1});for(let e=0;e<6;e++){let t=e*2.39996;h({at:[Math.cos(t)*.46,.06,Math.sin(t)*.34],size:.095,dir:[Math.cos(t),.2,Math.sin(t)],tint:e%3?1:.5,face:[0,1,0],born:-1,out:[-.3,.9,.3],shade:e/6})}return{wood:l,leaves:u}}(),C=m.createVertexArray();m.bindVertexArray(C);let w=b(x,l,0,0),T=[];for(let e=0;e<7;e++)for(let t of[-1,0])for(let[n,r]of[[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]])T.push((e+n)/7,t+r);let E=m.createVertexArray();m.bindVertexArray(E);let D=b(T,[2],0,0),O=b(S,u,1,1);return m.enable(m.DEPTH_TEST),e=>{let t=Math.min(1200,Math.round(d.clientWidth*Math.min(devicePixelRatio,2)));d.width!==t&&(d.width=d.height=t,m.viewport(0,0,t,t)),m.clear(m.COLOR_BUFFER_BIT|m.DEPTH_BUFFER_BIT),v(e),m.bindVertexArray(C),m.drawArrays(m.TRIANGLES,0,w),y(e),m.bindVertexArray(E),m.drawArraysInstanced(m.TRIANGLES,0,D,O)}}(m);if(!b){y.classList.add(`fallback`);return}let x=matchMedia(`(prefers-reduced-motion: reduce)`),S=.2,C=.35,w=S,T=C,E=.12,D=0,O=0,k=[0,0,0,0],A=0,j=0,M=!0,N=0,P=16,F=!1;function I(e){let t=j?e-j:16,n=Math.min(t,50);j=e,P+=(Math.min(t,200)-P)*.05,++N>40&&P>40&&(F=!0);let r=x.matches||F,i=x.matches?1:1-Math.exp(-n/75);S+=(w-S)*i,C+=(T-C)*i,r?E=1.35:(E=Math.min(1.35,E+n/1900),D+=n/1e3),k[2]*=Math.exp(-n/260),k[3]*=Math.exp(-n/260),b({pitch:S+O*.12,yaw:C+O*1.5,time:D,grow:E,touch:k}),A=0;let a=Math.abs(w-S)+Math.abs(T-C)>.001;M&&(!r||a)?L():j=0}function L(){A||=requestAnimationFrame(I)}d.addEventListener(`turn`,e=>{O=e.detail,M&&L()}),m.hidden=v.hidden=!1,L();let R=new ResizeObserver(L);R.observe(m);let z=new IntersectionObserver(([e])=>{(M=e.isIntersecting)&&L()});z.observe(m),x.addEventListener(`change`,L),m.addEventListener(`webglcontextlost`,()=>{cancelAnimationFrame(A),A=-1,m.hidden=v.hidden=!0,R.disconnect(),z.disconnect(),y.classList.add(`fallback`)});let B;m.addEventListener(`pointerdown`,e=>{e.isPrimary&&e.button===0&&(m.setPointerCapture(e.pointerId),B={id:e.pointerId,x:e.clientX,y:e.clientY})}),m.addEventListener(`pointermove`,e=>{if(B?.id===e.pointerId)T-=(e.clientX-B.x)*5/m.clientWidth,w=_(w+(e.clientY-B.y)*2/m.clientWidth,.02,.7),B.x=e.clientX,B.y=e.clientY,L();else if(!x.matches&&!F){let t=m.getBoundingClientRect();k[0]=(e.clientX-t.left)/t.width*2-1,k[1]=1-(e.clientY-t.top)/t.height*2,k[2]=_(k[2]+e.movementX/t.width*.7,-.12,.12),k[3]=_(k[3]-e.movementY/t.height*.7,-.12,.12)}}),m.addEventListener(`lostpointercapture`,()=>{B=void 0}),v.addEventListener(`click`,()=>{T-=Math.PI/4,L()})})(document.querySelector(`.studio`));