import { growTree, LEAF, WOOD } from './tree-model';

// Shared by both shaders. `p` is in tree space: about one unit in every direction from the middle.
const common = `#version 300 es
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
`;

const woodVertex = `${common}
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
}`;

const leafVertex = `${common}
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
}`;

const sun = `#version 300 es
precision highp float;
const vec3 sun=normalize(vec3(-.45,.8,.55));
out vec4 color;
`;

const woodFragment = `${sun}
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
}`;

const leafFragment = `${sun}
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
}`;

interface View {
  pitch: number;
  yaw: number;
  time: number;
  grow: number;
  touch: number[];
}

function renderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!gl) return;
  function compile(vertex: string, fragment: string) {
    const program = gl!.createProgram()!;
    for (const [type, src] of [
      [gl!.VERTEX_SHADER, vertex],
      [gl!.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl!.createShader(type)!;
      gl!.shaderSource(shader, src);
      gl!.compileShader(shader);
      gl!.attachShader(program, shader);
    }
    gl!.linkProgram(program);
    if (!gl!.getProgramParameter(program, gl!.LINK_STATUS)) return;
    const at = (name: string) => gl!.getUniformLocation(program, name);
    const [angle, time, grow, touch] = ['angle', 'time', 'grow', 'touch'].map(at);
    return (view: View) => {
      gl!.useProgram(program);
      gl!.uniform2f(angle, view.pitch, view.yaw);
      gl!.uniform1f(time, view.time);
      gl!.uniform1f(grow, view.grow);
      gl!.uniform4fv(touch, view.touch);
    };
  }
  const useWood = compile(woodVertex, woodFragment);
  const useLeaf = compile(leafVertex, leafFragment);
  if (!useWood || !useLeaf) return;

  function upload(data: number[], sizes: number[], first: number, perInstance: number) {
    gl!.bindBuffer(gl!.ARRAY_BUFFER, gl!.createBuffer());
    gl!.bufferData(gl!.ARRAY_BUFFER, new Float32Array(data), gl!.STATIC_DRAW);
    const stride = sizes.reduce((a, b) => a + b);
    let offset = 0;
    sizes.forEach((size, i) => {
      gl!.enableVertexAttribArray(first + i);
      gl!.vertexAttribPointer(first + i, size, gl!.FLOAT, false, stride * 4, offset * 4);
      gl!.vertexAttribDivisor(first + i, perInstance);
      offset += size;
    });
    return data.length / stride;
  }
  const { wood, leaves } = growTree();
  const woodArray = gl.createVertexArray();
  gl.bindVertexArray(woodArray);
  const woodCount = upload(wood, WOOD, 0, 0);

  // One leaf: two rows of quads that meet along the rib.
  const steps = 7;
  const blade: number[] = [];
  for (let i = 0; i < steps; i++)
    for (const side of [-1, 0])
      for (const [u, s] of [
        [0, 0],
        [1, 0],
        [0, 1],
        [0, 1],
        [1, 0],
        [1, 1],
      ])
        blade.push((i + u) / steps, side + s);
  const leafArray = gl.createVertexArray();
  gl.bindVertexArray(leafArray);
  const bladeCount = upload(blade, [2], 0, 0);
  const leafCount = upload(leaves, LEAF, 1, 1);

  gl.enable(gl.DEPTH_TEST);
  return (view: View) => {
    const side = Math.min(1200, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
    if (canvas.width !== side) {
      canvas.width = canvas.height = side;
      gl.viewport(0, 0, side, side);
    }
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    useWood(view);
    gl.bindVertexArray(woodArray);
    gl.drawArrays(gl.TRIANGLES, 0, woodCount);
    useLeaf(view);
    gl.bindVertexArray(leafArray);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, bladeCount, leafCount);
  };
}

const GROWN = 1.35;
const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));

export function mount(studio: HTMLElement) {
  const canvas = studio.querySelector('canvas')!;
  const button = studio.querySelector('button')!;
  const poster = studio.querySelector<HTMLElement>('.object')!;
  const draw = renderer(canvas);
  if (!draw) {
    poster.classList.add('fallback');
    return;
  }
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pitch = 0.2,
    yaw = 0.35,
    targetPitch = pitch,
    targetYaw = yaw;
  let grow = 0.12,
    time = 0;
  // Pointer position, then how hard it is pushing. The push fades on its own.
  const touch = [0, 0, 0, 0];
  let frame = 0,
    last = 0,
    visible = true;
  // If a device averages under 25 frames a second, show the finished tree and stop the breeze.
  let frames = 0,
    pace = 16,
    tired = false;

  function render(now: number) {
    const gap = last ? now - last : 16;
    const dt = Math.min(gap, 50);
    last = now;
    pace += (Math.min(gap, 200) - pace) * 0.05;
    if (++frames > 40 && pace > 40) tired = true;
    const still = reduced.matches || tired;
    const k = reduced.matches ? 1 : 1 - Math.exp(-dt / 75);
    pitch += (targetPitch - pitch) * k;
    yaw += (targetYaw - yaw) * k;
    if (still) grow = GROWN;
    else {
      grow = Math.min(GROWN, grow + dt / 1900);
      time += dt / 1000;
    }
    touch[2] *= Math.exp(-dt / 260);
    touch[3] *= Math.exp(-dt / 260);
    draw!({ pitch, yaw, time, grow, touch });
    frame = 0;
    // The breeze only runs while the tree is on screen, and never with reduced motion.
    const turning = Math.abs(targetPitch - pitch) + Math.abs(targetYaw - yaw) > 0.001;
    if (visible && (!still || turning)) schedule();
    else last = 0;
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(render);
  }
  canvas.hidden = button.hidden = false;
  schedule();
  const resized = new ResizeObserver(schedule);
  resized.observe(canvas);
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) schedule();
  });
  seen.observe(canvas);
  reduced.addEventListener('change', schedule);
  canvas.addEventListener('webglcontextlost', () => {
    cancelAnimationFrame(frame);
    // A non-zero frame stops anything from scheduling another.
    frame = -1;
    canvas.hidden = button.hidden = true;
    resized.disconnect();
    seen.disconnect();
    poster.classList.add('fallback');
  });

  // Measured when next needed after the canvas may have moved, not on every pointer event.
  let box: DOMRect | undefined;
  const forgetBox = () => {
    box = undefined;
  };
  canvas.addEventListener('pointerenter', forgetBox);
  addEventListener('scroll', forgetBox, { passive: true });
  addEventListener('resize', forgetBox);

  let drag: { id: number; x: number; y: number } | undefined;
  canvas.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    canvas.setPointerCapture(e.pointerId);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  });
  canvas.addEventListener('pointermove', (e) => {
    box ??= canvas.getBoundingClientRect();
    if (drag?.id === e.pointerId) {
      targetYaw -= ((e.clientX - drag.x) * 5) / box.width;
      // Stay above the ground and below a bird's-eye view.
      targetPitch = clamp(targetPitch + ((e.clientY - drag.y) * 2) / box.width, 0.02, 0.7);
      drag.x = e.clientX;
      drag.y = e.clientY;
      schedule();
    } else if (!reduced.matches && !tired) {
      touch[0] = ((e.clientX - box.left) / box.width) * 2 - 1;
      touch[1] = 1 - ((e.clientY - box.top) / box.height) * 2;
      touch[2] = clamp(touch[2] + (e.movementX / box.width) * 0.7, -0.12, 0.12);
      touch[3] = clamp(touch[3] - (e.movementY / box.height) * 0.7, -0.12, 0.12);
    }
  });
  canvas.addEventListener('lostpointercapture', () => {
    drag = undefined;
  });
  button.addEventListener('click', () => {
    targetYaw -= Math.PI / 4;
    schedule();
  });
}
