import"./hoisted.BCRHAjiI.js";import"./hoisted.BdsckKfI.js";import"./hoisted.DKddXA9q.js";const b=n=>Math.min(1,Math.max(0,n)),I=n=>n*n*(3-2*n);function ht(){const n=(e,a=document)=>a.querySelector(e),t=(e,a=document)=>[...a.querySelectorAll(e)],l=matchMedia("(prefers-reduced-motion: reduce)"),v=n("nav"),y=n(".hero"),m=n(".intro"),s=n(".studio"),$=n(".object",s),h=n(".work"),E=n(".work-heading"),z=n(".choices"),f=t("button",z),w=t(".marker",h),u=t(".panel",h).map(e=>({panel:e,marker:w.shift(),article:n("article",e),name:n(".rise",e),object:n(".earnin-card img, .ledger-host, .harness",e),lines:t(".activity li",e).slice(0,5),copy:t(".story > p, .story > ul",e),last:""})),C=t(".stats > div, #experience details, #experience .edu, .skill, #contact p, #contact .actions").map(e=>({el:e,shift:0})),T=t("#experience, #skills, #contact"),L=t("#work h2, #experience h2, #skills h2"),_=n("#contact h2 .rise");let d=!l.matches,r=!1,p=!1,Y=0,k=0,W=0,O=-1,X=!1;function q(){W=innerWidth,r=W<=810,h.classList.remove("deck"),Y=v.offsetHeight,k=Y-1+E.offsetHeight;const e=Math.ceil(Math.max(...u.map(a=>a.article.offsetHeight),Math.min(560,innerHeight*.61)));p=d&&!r&&innerHeight-k>=e+20,h.style.setProperty("--head",Y-1+"px"),h.style.setProperty("--pin",k+"px"),h.style.setProperty("--card-h",e+"px"),h.classList.toggle("deck",p),V()}function F(e,a=d?"smooth":"instant"){const i=p?k:Y+14;scrollTo({top:scrollY+u[e].marker.getBoundingClientRect().top-i,behavior:a})}const M=(e,a,i)=>d?I(b((a*innerHeight-e)/((a-i)*innerHeight))):1;function V(){X=!1;const e=innerHeight,a=Math.max(1,document.documentElement.scrollHeight-e),i=y.getBoundingClientRect(),x=u.map(o=>o.marker.getBoundingClientRect().top),S=C.map(({el:o,shift:c})=>o.getBoundingClientRect().top-c),J=T.map(o=>o.getBoundingClientRect().top),nt=L.map(o=>o.parentElement.getBoundingClientRect().top);v.style.setProperty("--read",String(d?b(scrollY/a):0));const R=d?b((Y-i.top)/i.height):0;O!==R&&(O=R,s.dispatchEvent(new CustomEvent("turn",{detail:R})),$.style.transform=`translateY(${-R*45}px) scale(${1-R*.14})`,m.style.transform=`translateY(${R*30}px)`);const ot=p?Math.max(k+1,Math.min(e*.52,k+230)):e*.43,at=Math.max(0,x.filter(o=>o<=ot+1).length-1);f.forEach((o,c)=>{c===at?o.setAttribute("aria-current","true"):o.removeAttribute("aria-current")}),u.forEach((o,c)=>{const g=M(x[c],1.02,.61),B=M(x[c],1.02,.42),H=p&&c+1<u.length?I(b((e-x[c+1])/(e-k))):0,Q=[g,B,H].join();if(o.last===Q)return;o.last=Q;const{panel:Z,article:st,name:it,object:ct,lines:lt,copy:dt}=o,P=1-B;Z.style.transform=`translate3d(0, ${(1-g)*35-H*20}px, 0) scale(${1-.052*H-.035*(1-g)})`,Z.style.opacity=String(1-I(b((H-.89)/.11))),st.style.setProperty("--shade",String(H*.47)),ct.style.transform=[`translate3d(${P*21}%, ${P*63}%, 0) rotate(${P*25}deg) scale(${1-P*.22})`,`translateY(${P*9}%)`,`translateY(${P*26}px)`][c],lt.forEach((D,j)=>{const U=I(b((B-.08-.08*j)/.5));D.style.transform=`translateY(${(1-U)*20}px)`,D.style.opacity=String(U)}),it.style.transform=`translateY(${(1-g)*104}%)`,dt.forEach((D,j)=>{const U=I(b(g*1.45-j*.13));D.style.transform=`translate3d(0, ${(1-U)*(18+j*6)}px, 0)`})}),C.forEach((o,c)=>{const g=o.el.matches(":focus-within")?0:1-M(S[c],1.01,.82),B=!r&&o.el.matches(".skill, details, .edu")?38*g:0;o.shift=24*g,o.el.style.transform=g?`translate3d(${B}px, ${o.shift}px, 0)`:""}),T.forEach((o,c)=>o.style.setProperty("--line",String(M(J[c],.99,.49)))),L.forEach((o,c)=>{o.style.transform=`translateY(${(1-M(nt[c],1,.76))*44}px)`});const rt=Math.max(M(J[2],1,.68),I(b(1-(a-scrollY)/160)));_.style.transform=`translateY(${(1-rt)*105}%)`}function A(){X||(X=!0,requestAnimationFrame(V))}function N(e){d=e,q()}function G(){const e=decodeURIComponent(location.hash.slice(1)),a=u.findIndex(i=>i.article.id===e);a>=0?F(a,"instant"):e&&document.getElementById(e)?.scrollIntoView({behavior:"instant"})}z.hidden=!1,f.forEach((e,a)=>{e.addEventListener("click",()=>F(a)),e.addEventListener("keydown",i=>{const x=i.key==="ArrowLeft"?-1:i.key==="ArrowRight"?1:0;if(!x)return;i.preventDefault();const S=(a+x+f.length)%f.length;f[S].focus({preventScroll:!0}),F(S)})}),h.addEventListener("focusin",e=>{const a=e.target,i=u.findIndex(S=>S.panel.contains(a));if(i<0||!p||!a.matches(":focus-visible"))return;(u[i+1]?.marker.getBoundingClientRect().top??1/0)<a.getBoundingClientRect().bottom+12&&F(i,"instant")}),q();const tt=performance.getEntriesByType("navigation")[0],K=location.hash&&tt?.type==="navigate";K&&G();const et=scrollY;document.fonts.ready.then(()=>{q(),K&&Math.abs(scrollY-et)<2&&G()}),addEventListener("scroll",A,{passive:!0}),addEventListener("resize",()=>{r&&innerWidth===W?A():q()}),addEventListener("pageshow",A),document.addEventListener("focusin",A),document.addEventListener("toggle",A,!0),l.addEventListener("change",()=>N(!l.matches)),addEventListener("beforeprint",()=>N(!1)),addEventListener("afterprint",()=>N(!l.matches))}ht();const mt=`#version 300 es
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
}`,ut=`#version 300 es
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
  // Moss in the shade, apricot where the sun would fall, bark along parts of the length.
  vec3 base=mix(vec3(.085,.11,.045),vec3(.40,.50,.23),light);
  float bark=smoothstep(-.25,.95,sin(uv.x*12.566+uv.y*6.283+.6));
  base=mix(base,mix(vec3(.17,.095,.05),vec3(.62,.40,.24),light),bark*.85);
  base=mix(base,vec3(.96,.68,.42),.9*smoothstep(.35,1.05,n.x*.6+n.y*.4+depth*.36));
  base+=vec3(.20,.16,.10)*shine+vec3(.13,.11,.06)*rim;
  float threads=.86+detail*(.22*band+.05*cos(2.*strand*6.283));
  vec3 highlight=vec3(.15,.13,.08)*pow(max(0.,band),4.)*detail;
  color=vec4(base*threads+highlight*(.36+light+shine),1.);
}`;function ft(n){const t=n.getContext("webgl2",{alpha:!0,antialias:!0});if(!t)return;const l=t.createProgram();for(const[y,m]of[[t.VERTEX_SHADER,mt],[t.FRAGMENT_SHADER,ut]]){const s=t.createShader(y);t.shaderSource(s,m),t.compileShader(s),t.attachShader(l,s)}if(t.linkProgram(l),!t.getProgramParameter(l,t.LINK_STATUS))return;t.useProgram(l),t.enable(t.DEPTH_TEST);const v=t.getUniformLocation(l,"angle");return(y,m)=>{const s=Math.min(1200,Math.round(n.clientWidth*Math.min(devicePixelRatio,2)));n.width!==s&&(n.width=n.height=s,t.viewport(0,0,s,s)),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.uniform2f(v,y,m),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,642,72)}}function pt(n){const t=n.querySelector("canvas"),l=n.querySelector("button"),v=n.querySelector(".object"),y=ft(t);let m=.35,s=-.32,$=m,h=s,E=0,z=0;const f=()=>y?.(m+w*.55,s+w*1.65);let w=0;const u=()=>v.style.rotate=w*38+"deg";if(n.addEventListener("turn",r=>{w=r.detail,t.hidden?u():E||f()}),!y){v.classList.add("fallback");return}const C=matchMedia("(prefers-reduced-motion: reduce)");function T(r){const p=C.matches?1:1-Math.exp(-Math.min(r-z,50)/75);z=r,m+=($-m)*p,s+=(h-s)*p,f(),E=Math.abs($-m)+Math.abs(h-s)>.001?requestAnimationFrame(T):0}function L(){E||(E=requestAnimationFrame(T))}t.hidden=l.hidden=!1,f();const _=new ResizeObserver(L);_.observe(t),t.addEventListener("webglcontextlost",()=>{cancelAnimationFrame(E),t.hidden=l.hidden=!0,_.disconnect(),v.classList.add("fallback"),u()});let d;t.addEventListener("pointerdown",r=>{!r.isPrimary||r.button!==0||(t.setPointerCapture(r.pointerId),d={id:r.pointerId,x:r.clientX,y:r.clientY})}),t.addEventListener("pointermove",r=>{d?.id===r.pointerId&&($+=(r.clientY-d.y)*5/t.clientWidth,h-=(r.clientX-d.x)*5/t.clientWidth,d.x=r.clientX,d.y=r.clientY,L())}),t.addEventListener("lostpointercapture",()=>{d=void 0}),l.addEventListener("click",()=>{h-=Math.PI/4,L()})}const gt=document.querySelector(".studio");pt(gt);
