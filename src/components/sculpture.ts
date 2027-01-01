// Sweep an elliptical, twisting bundle of fibers along a closed trefoil curve.
const vertex = `#version 300 es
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
}`;

const fragment = `#version 300 es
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
}`;

function renderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) return;
  const program = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const angle = gl.getUniformLocation(program, 'angle');
  return (pitch: number, yaw: number) => {
    const side = Math.min(1200, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
    if (canvas.width !== side) {
      canvas.width = canvas.height = side;
      gl.viewport(0, 0, side, side);
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform2f(angle, pitch, yaw);
    // One strip per row, with two vertices at each of the 321 samples.
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 642, 72);
  };
}

export function mount(studio: HTMLElement) {
  const canvas = studio.querySelector('canvas')!;
  const button = studio.querySelector('button')!;
  const poster = studio.querySelector<HTMLElement>('.object')!;
  const draw = renderer(canvas);
  let x = 0.35,
    y = -0.32,
    targetX = x,
    targetY = y;
  let frame = 0,
    last = 0;
  const paint = () => draw?.(x + turn * 0.55, y + turn * 1.65);
  // The homepage reports how far the hero has scrolled, from 0 to 1.
  let turn = 0;
  const turnPoster = () => (poster.style.rotate = turn * 38 + 'deg');
  studio.addEventListener('turn', (event) => {
    turn = (event as CustomEvent<number>).detail;
    if (canvas.hidden) turnPoster();
    else if (!frame) paint();
  });
  if (!draw) {
    poster.classList.add('fallback');
    return;
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function render(time: number) {
    const k = reduced.matches ? 1 : 1 - Math.exp(-Math.min(time - last, 50) / 75);
    last = time;
    x += (targetX - x) * k;
    y += (targetY - y) * k;
    paint();
    frame =
      Math.abs(targetX - x) + Math.abs(targetY - y) > 0.001 ? requestAnimationFrame(render) : 0;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  canvas.hidden = button.hidden = false;
  paint();
  const observer = new ResizeObserver(schedule);
  observer.observe(canvas);
  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frame);
    canvas.hidden = button.hidden = true;
    observer.disconnect();
    poster.classList.add('fallback');
    turnPoster();
  });
  let drag: { id: number; x: number; y: number } | undefined;
  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointermove', (e) => {
    if (drag?.id !== e.pointerId) return;
    targetX += ((e.clientY - drag.y) * 5) / canvas.clientWidth;
    targetY -= ((e.clientX - drag.x) * 5) / canvas.clientWidth;
    drag.x = e.clientX;
    drag.y = e.clientY;
    schedule();
  });
  canvas.addEventListener('lostpointercapture', () => {
    drag = undefined;
  });
  button.addEventListener('click', () => {
    targetY -= Math.PI / 4;
    schedule();
  });
}
