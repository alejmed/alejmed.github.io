var e=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],t=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],n=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],r=e=>t(e,1/(Math.hypot(...e)||1)),i=(n,r,i)=>e(t(n,1-i),r,i),a=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],o=e=>{let t=Math.min(1,Math.max(0,e));return t*t*(3-2*t)},s=Math.PI*2,c=2.39996,l=(e,t,n,r=10)=>Array.from({length:r+1},(a,o)=>{let s=o/r;return i(i(e,t,s),i(t,n,s),s)}),u=[3,3,3,2],d=[4,4,4,4,2],f=-1,p=`#version 300 es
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
`,m=`${p}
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
}`,h=`${p}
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
}`,g=`#version 300 es
precision highp float;
const vec3 sun=normalize(vec3(-.45,.8,.55));
out vec4 color;
`,_=`${g}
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
}`,v=`${g}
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
}`,y=1.35,b=(e,t,n)=>Math.min(n,Math.max(t,e)),x=document.querySelector(`.studio`);requestAnimationFrame(()=>requestAnimationFrame(()=>function(p){let g=p.querySelector(`canvas`),x=p.querySelector(`button`),S=p.querySelector(`.object`),C=function(p){let g=p.getContext(`webgl2`,{alpha:!0,antialias:!0});if(!g)return;function y(e,t){let n=g.createProgram();for(let[r,i]of[[g.VERTEX_SHADER,e],[g.FRAGMENT_SHADER,t]]){let e=g.createShader(r);g.shaderSource(e,i),g.compileShader(e),g.attachShader(n,e)}if(g.linkProgram(n),!g.getProgramParameter(n,g.LINK_STATUS))return;let[r,i,a,o]=[`angle`,`time`,`grow`,`touch`].map(e=>g.getUniformLocation(n,e));return e=>{g.useProgram(n),g.uniform2f(r,e.pitch,e.yaw),g.uniform1f(i,e.time),g.uniform1f(a,e.grow),g.uniform4fv(o,e.touch)}}let b=y(m,_),x=y(h,v);if(!b||!x)return;function S(e,t,n,r){g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer()),g.bufferData(g.ARRAY_BUFFER,new Float32Array(e),g.STATIC_DRAW);let i=t.reduce((e,t)=>e+t),a=0;return t.forEach((e,t)=>{g.enableVertexAttribArray(n+t),g.vertexAttribPointer(n+t,e,g.FLOAT,!1,i*4,a*4),g.vertexAttribDivisor(n+t,r),a+=e}),e.length/i}let{wood:C,leaves:w}=function(){let u=[],d=[],p=function(e){return()=>{e=e+0x6d2b79f5|0;let t=Math.imul(e^e>>>15,1|e);return(((t=t+Math.imul(t^t>>>7,61|t)^t)^t>>>14)>>>0)/4294967296}}(7),m=(e,t)=>e+(t-e)*p();function h(e){for(let t=1;t<e.length;t++)for(let n=1;n<e[t].length;n++){let[r,i,a,o]=[e[t-1][n-1],e[t-1][n],e[t][n-1],e[t][n]];u.push(...r,...i,...a,...a,...i,...o)}}function g(i,o,c,l,u,d=8){let f=[1,0,0];h(i.map((p,m)=>{let h=m/(i.length-1),g=r(e(i[Math.min(m+1,i.length-1)],i[Math.max(m-1,0)],-1));f=r(e(f,g,-n(f,g)));let _=a(g,f),v=o+(c-o)*h**.8;return Array.from({length:d+1},(n,r)=>{let i=r/d*s,a=e(t(f,Math.cos(i)),_,Math.sin(i));return[...p,...t(a,v),...a,l+(u-l)*h,0]})}))}function _(t){let i=r(t.dir),a=r(e(t.face,i,-n(t.face,i))),{at:o,size:s,tint:c,born:l,shade:u,width:f=.27,droop:p=.3}=t;d.push(...o,s,...i,c,...a,l,...r(t.out),u,f,p)}let v=[[.03,-.86,0],[0,-.72,.01],[-.06,-.56,.02],[-.07,-.4,.01],[-.02,-.24,0],[.03,-.06,-.01],[.02,.16,0]];g(function(e,t){let n=[],r=t=>e[Math.min(e.length-1,Math.max(0,t))];for(let i=0;i<e.length-1;i++){let[e,a,o,s]=[r(i-1),r(i),r(i+1),r(i+2)];for(let r=0;r<t;r++){let i=r/t;n.push(a.map((t,n)=>.5*(2*a[n]+(o[n]-e[n])*i+(2*e[n]-5*a[n]+4*o[n]-s[n])*i*i+(3*a[n]-e[n]-3*o[n]+s[n])*i*i*i)))}}return[...n,r(e.length-1)]}(v,5),.125,.045,0,.45,14);for(let t=0;t<6;t++){let n=t*1.05+.3,r=[Math.cos(n),0,Math.sin(n)],i=e([.02,-.875,0],r,m(.2,.3));g(l([.02,-.62,0],e([.02,-.8,0],r,.08),i),.065,.012,0,.1)}let y=[[0,.46,0,.4,.27,.38],[-.44,.2,.1,.34,.21,.31],[.45,.24,-.05,.34,.22,.31],[.06,.16,.4,.34,.2,.28],[-.04,.2,-.4,.34,.21,.28],[-.27,.46,-.14,.27,.2,.27],[.27,.52,.13,.27,.19,.27],[.66,-.04,.14,.21,.12,.19],[-.64,-.08,-.06,.22,.12,.2]];y.forEach(([n,a,u,d,f,h],b)=>{let x=b>6,S=x?v[4]:b?i(v[4],v[5],.3+.1*b):v[6],C=[n,a-f*.2,u],w=l(S,e(i(S,C,.55),[0,x?-.07:-.05,0]),C,12);g(w,x?.036:.05,.012,.3,.55);for(let t=0;t<5;t++){let t=m(0,s),n=[C[0]+Math.cos(t)*d*.7,C[1]+m(-.05,.1),C[2]+Math.sin(t)*h*.7],r=e(i(w[8],n,.5),[0,-.03,0]);g(l(w[8],r,n,5),.014,.005,.5,.66,5)}let T=Math.round(1750*d*(f+h));for(let s=0;s<T;s++){let l=1-2*(s+.5)/T,g=s*c+m(-.2,.2),v=Math.sqrt(1-l*l),x=[v*Math.cos(g),l,v*Math.sin(g)],S=p()<.25?m(.55,.85):m(.88,1.06),C=[n+x[0]*d*S,a+x[1]*f*S*(l<0?.62:1),u+x[2]*h*S];if(y.some(([e,t,n,r,i,a],o)=>o!==b&&((C[0]-e)/r)**2+((C[1]-t)/i)**2+((C[2]-n)/a)**2<.55))continue;let w=[m(-1,1),m(-1,1),m(-1,1)],E=r([x[0]/d,x[1]/f,x[2]/h]),D=p()<.045+.05*o(C[0]+.2);_({at:C,size:m(.08,.118),dir:e(e(t(x,.55),w,.75),[0,-.25,0]),tint:D?1:p()*.9,face:e(E,w,.35),born:m(.4,.85),out:i(E,r([C[0],(C[1]-.11)*1.5,C[2]]),.35),shade:Math.min(1,S)*(.5+.5*o((l+1)/1.7))})}});let b=[[0,-.99],[.4,-.985],[.5,-.965],[.545,-.94],[.53,-.92],[.45,-.895],[.32,-.875],[.16,-.865],[0,-.86]];h(b.map(([e,t],n)=>{let i=b[Math.max(n-1,0)],a=b[Math.min(n+1,b.length-1)],o=r([a[1]-i[1],i[0]-a[0],0]);return Array.from({length:65},(n,r)=>{let i=r/64*s,a=e*(1+.04*Math.sin(i*3+1)+.025*Math.sin(i*5)),[c,l]=[Math.cos(i),Math.sin(i)];return[0,t,0,a*c,0,a*l,o[0]*c,o[1],o[0]*l,-1,1]})}));for(let e=0;e<420;e++){let e=m(0,s),t=Math.sqrt(p())*.5;_({at:[t*Math.cos(e),-.875-.13*t*t,t*Math.sin(e)],size:m(.035,.085),dir:[m(-.4,.4),1,m(-.4,.4)],tint:p()*.8,face:[Math.cos(e),.1,Math.sin(e)],born:m(.05,.3),out:[0,1,.2],shade:.8,width:.09,droop:.2})}for(let[e,t]of[[.9,.42],[2,.33],[1.5,.5],[3.6,.4],[5.2,.45]])_({at:[t*Math.cos(e),-.872,t*Math.sin(e)],size:.12,dir:[Math.cos(e*3),.12,Math.sin(e*3)],tint:1,face:[0,1,0],born:.95,out:[0,1,0],shade:1,droop:-.1});for(let e=0;e<6;e++){let t=e*c;_({at:[Math.cos(t)*.46,.06,Math.sin(t)*.34],size:.095,dir:[Math.cos(t),.2,Math.sin(t)],tint:e%3?1:.5,face:[0,1,0],born:f,out:[-.3,.9,.3],shade:e/6})}return{wood:u,leaves:d}}(),T=g.createVertexArray();g.bindVertexArray(T);let E=S(C,u,0,0),D=[];for(let e=0;e<7;e++)for(let t of[-1,0])for(let[n,r]of[[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]])D.push((e+n)/7,t+r);let O=g.createVertexArray();g.bindVertexArray(O);let k=S(D,[2],0,0),A=S(w,d,1,1);return g.enable(g.DEPTH_TEST),e=>{let t=Math.min(1200,Math.round(p.clientWidth*Math.min(devicePixelRatio,2)));p.width!==t&&(p.width=p.height=t,g.viewport(0,0,t,t)),g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT),b(e),g.bindVertexArray(T),g.drawArrays(g.TRIANGLES,0,E),x(e),g.bindVertexArray(O),g.drawArraysInstanced(g.TRIANGLES,0,k,A)}}(g);if(!C){S.classList.add(`fallback`);return}let w=matchMedia(`(prefers-reduced-motion: reduce)`),T=.2,E=.35,D=T,O=E,k=.12,A=0,j=[0,0,0,0],M=0,N=0,P=!0,F=0,I=16,L=!1;function R(e){let t=N?e-N:16,n=Math.min(t,50);N=e,I+=(Math.min(t,200)-I)*.05,++F>40&&I>40&&(L=!0);let r=w.matches||L,i=w.matches?1:1-Math.exp(-n/75);T+=(D-T)*i,E+=(O-E)*i,r?k=y:(k=Math.min(y,k+n/1900),A+=n/1e3),j[2]*=Math.exp(-n/260),j[3]*=Math.exp(-n/260),C({pitch:T,yaw:E,time:A,grow:k,touch:j}),M=0;let a=Math.abs(D-T)+Math.abs(O-E)>.001;P&&(!r||a)?z():N=0}function z(){M||=requestAnimationFrame(R)}g.hidden=x.hidden=!1,z();let B=new ResizeObserver(z);B.observe(g);let V=new IntersectionObserver(([e])=>{(P=e.isIntersecting)&&z()});V.observe(g),w.addEventListener(`change`,z),g.addEventListener(`webglcontextlost`,()=>{cancelAnimationFrame(M),M=-1,g.hidden=x.hidden=!0,B.disconnect(),V.disconnect(),S.classList.add(`fallback`)});let H,U=()=>{H=void 0};g.addEventListener(`pointerenter`,U),addEventListener(`scroll`,U,{passive:!0}),addEventListener(`resize`,U);let W;g.addEventListener(`pointerdown`,e=>{e.isPrimary&&e.button===0&&(g.setPointerCapture(e.pointerId),W={id:e.pointerId,x:e.clientX,y:e.clientY})}),g.addEventListener(`pointermove`,e=>{H??=g.getBoundingClientRect(),W?.id===e.pointerId?(O-=(e.clientX-W.x)*5/H.width,D=b(D+(e.clientY-W.y)*2/H.width,.02,.7),W.x=e.clientX,W.y=e.clientY,z()):!w.matches&&!L&&(j[0]=(e.clientX-H.left)/H.width*2-1,j[1]=1-(e.clientY-H.top)/H.height*2,j[2]=b(j[2]+e.movementX/H.width*.7,-.12,.12),j[3]=b(j[3]-e.movementY/H.height*.7,-.12,.12))}),g.addEventListener(`lostpointercapture`,()=>{W=void 0}),x.addEventListener(`click`,()=>{O-=Math.PI/4,z()})}(x)));