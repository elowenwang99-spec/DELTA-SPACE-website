import { useEffect, useRef } from 'react';
const fragment = `#version 300 es
precision highp float;
uniform sampler2D tex0,tex1,tex2;
uniform float t;
uniform vec2 resolution;
out vec4 frag;
#define S smoothstep
#define T texture
vec2 aspect=vec2(1.777778,1.);
vec3 amber=vec3(1.,.45,.16),blue=vec3(.17,.51,1.);
float sq(float x){return x*x;}
float ring(vec2 p){
float r=length(p),a=atan(p.y,p.x);
return p.x+1.44-2.88*S(.03,.97,t)+.34*p.y+.16*sin(5.*p.y+4.*t)+.062*sin(10.*p.y-6.*t)+.09*sin(4.*p.x+8.*t);
}
void main(){
vec2 uv=vec2(gl_FragCoord.x/resolution.x,1.-gl_FragCoord.y/resolution.y);
vec2 p=(uv-.5)*aspect;float v=S(0.,1.,t);
vec2 center=vec2(.5,.398);
vec3 home=T(tex0,center+(uv-center)/(1.+.38*sq(S(.08,.36,t)))).rgb;
vec3 end=T(tex1,uv).rgb;
vec3 back=T(tex2,uv).rgb;
vec3 c=back;

 vec2 q=p+vec2(.035*sin(6.*t),.10*(1.-v));
 float d=ring(q);
 float a=1.8*q.y+.75*q.x+1.;
 float w=.21+.08*cos(a*3.-t*7.);
 float f=d/w;
 vec2 n=normalize(vec2(ring(q+vec2(.001,0))-d,ring(q+vec2(0,.001))-d)+.000001);
 float amp=exp(-sq(f*.69));
 vec2 shift=n*(.066*sin(f*2.)+.023*sin(a*4.+t*7.))*amp/aspect;
 vec3 outc=mix(T(tex0,center+(uv+shift-center)/(1.+.24*sq(S(.1,.57,t)))).rgb,T(tex2,uv-shift).rgb,S(.26,.68,t));
 vec3 inn=mix(T(tex2,uv+shift).rgb,T(tex1,vec2(.68,.5)+(uv+shift-vec2(.68,.5))*(.81+.19*S(.18,.76,t))).rgb,S(.1,.51,t));
 c=mix(inn,outc,S(-.035,.035,d));
 float l=.5+.5*cos(a*3.+5.*t+f*2.1);
 vec3 tint=mix(amber,blue,S(-.48,.48,.8*sin(a*2.+t*3.)));
 c=mix(c,tint,.24*amp*l);
 c+=tint*(.38*exp(-sq((f-.28)*4.))+.18*amp+.42*exp(-sq((f+.62)*8.)))*(.24+.76*l);
 c+=.48*vec3(.97,.97,1.)*(exp(-sq((f-.38)*14.))+.72*exp(-sq((f+.72)*21.)))*pow(l,3.);
 c=mix(home,c,S(.01,.19,t));c=mix(c,end,S(.79,1.,t));
frag=vec4(c,1.);
}

`;
export function LiquidIntro() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!,
      reduced = matchMedia('(prefers-reduced-motion: reduce)'),
      phone = matchMedia('(max-width:820px)');
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
    if (!gl) return;
    const program = gl.createProgram()!;
    function compile(type: number, source: string) {
      const shader = gl!.createShader(type)!;
      gl!.shaderSource(shader, source);
      gl!.compileShader(shader);
      gl!.attachShader(program, shader);
      gl!.deleteShader(shader);
    }
    compile(
      gl.VERTEX_SHADER,
      '#version 300 es\nvoid main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}',
    );
    compile(gl.FRAGMENT_SHADER, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }
    gl.useProgram(program);
    const time = gl.getUniformLocation(program, 't'),
      size = gl.getUniformLocation(program, 'resolution');
    const names = ['home', 'space', 'unfinished', 'events', 'light'];
    const textures = names.map(() => gl.createTexture()!);
    const ready = new Set<number>();
    let generation = 0,
      frame = 0,
      previous = scrollY,
      from = 0,
      to = 1,
      begin = 0;
    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      canvas.style.opacity = '0';
    }
    function render(t: number) {
      if (!gl) return;
      gl.uniform1f(time, t);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function bind(a: number, b: number) {
      [a, b, 4].forEach((index, i) => {
        gl!.activeTexture(gl!.TEXTURE0 + i);
        gl!.bindTexture(gl!.TEXTURE_2D, textures[index]);
        gl!.uniform1i(gl!.getUniformLocation(program, 'tex' + i), i);
      });
    }
    let observer: IntersectionObserver | undefined;
    function load() {
      observer?.disconnect();
      stop();
      ready.clear();
      const key = ++generation;
      if (!gl || reduced.matches) return;
      canvas.width = phone.matches ? 720 : 1440;
      canvas.height = phone.matches ? 1558 : 810;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
      const upload = (i: number) => {
        const name = names[i];
        const img = new Image();
        img.src = '/studio/' + name + (i === 4 ? '.webp' : phone.matches ? '-phone.jpg' : '.jpg');
        img
          .decode()
          .then(() => {
            if (key !== generation || !gl) return;
            gl.activeTexture(gl.TEXTURE0 + 3);
            gl.bindTexture(gl.TEXTURE_2D, textures[i]);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            for (const param of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
              gl.texParameteri(gl.TEXTURE_2D, param, gl.CLAMP_TO_EDGE);
            ready.add(i);
            if (!frame && [0, 1, 4].every((n) => ready.has(n))) {
              bind(0, 1);
              render(0.24);
            }
          })
          .catch(() => {});
      };
      [0, 1, 4].forEach(upload);
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            observer?.disconnect();
            [2, 3].forEach(upload);
          }
        },
        { rootMargin: '0px 0px -10px 0px' },
      );
      document
        .querySelectorAll('[data-chapter="space"], #events')
        .forEach((el) => observer!.observe(el));
    }
    function paint(now: number) {
      const p = Math.max(0, (now - begin) / 2150);
      if (p >= 1 || gl?.isContextLost()) {
        stop();
        return;
      }
      const u = from > to ? 1 - p : p;
      render(0.27 + 0.44 * u);
      canvas.style.opacity = String(Math.min(1, 0.18 + p * 12, (1 - p) * 6));
      frame = requestAnimationFrame(paint);
    }
    const scenes = names.slice(0, 4).map((id) => document.getElementById(id)!);
    function scroll() {
      const y = scrollY,
        old = previous;
      previous = y;
      if (y === old || reduced.matches || document.querySelector('.ds dialog[open]')) return;
      const tops = scenes.map((el) => el.offsetTop);
      const dir = Math.sign(y - old);
      if (frame) {
        if (
          dir === Math.sign(to - from) &&
          y >= Math.min(tops[from], tops[to]) - 2 &&
          y <= Math.max(tops[from], tops[to]) + 2
        )
          return;
        if (dir !== Math.sign(to - from) && Math.abs(y - old) < 2) return;
        stop();
      }
      // Navigation can skip several chapters. Use the light field, never a stale page.
      const jump = old > tops[1] + 2 && old < tops[2] - 2 && Math.abs(y - tops[3]) < 3;
      const a = jump ? 2 : tops.findIndex((top) => Math.abs(top - old) <= 2);

      if (a < 0) return;
      let b = a + dir;
      if (a === 1 && Math.abs(y - tops[3]) < 3) b = 3;
      if (!(
        (a === 0 && b === 1) ||
        (a === 1 && b === 0) ||
        (a === 2 && b === 3) ||
        (a === 1 && b === 3)
      ))
        return;
      if (
        Math.abs(y - tops[b]) > Math.abs(tops[a] - tops[b]) ||
        dir * (y - tops[b]) > 3 ||
        ![a, b, 4].every((n) => ready.has(n))
      )
        return;
      from = a;
      to = b;
      bind(jump ? 4 : Math.min(a, b), Math.max(a, b));
      begin = performance.now();
      paint(begin);
    }
    load();
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('keydown', stop);
    window.addEventListener('pointerdown', stop);
    reduced.addEventListener('change', load);
    phone.addEventListener('change', load);
    return () => {
      generation++;
      observer?.disconnect();
      stop();
      window.removeEventListener('scroll', scroll);
      window.removeEventListener('keydown', stop);
      window.removeEventListener('pointerdown', stop);
      reduced.removeEventListener('change', load);
      phone.removeEventListener('change', load);
      textures.forEach((tex) => gl.deleteTexture(tex));
      gl.deleteProgram(program);
    };
  }, []);
  return <canvas ref={ref} className="liquid-intro" aria-hidden="true" />;
}
