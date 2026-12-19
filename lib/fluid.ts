import * as THREE from "three";

/** Stable-fluids simulation that paints the colourful hero backdrop. */
const SIM = 128, DYE = 256;

export type Fluid = {
  readonly aspect: number;
  resize(w: number, h: number): void;
  splat(x: number, y: number, vx: number, vy: number, c: THREE.Color, r: number): void;
  step(dt: number, t: number): void;
  dispose(): void;
};

export function createFluid(canvas: HTMLCanvasElement): Fluid {
  const fr = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true });
  fr.setPixelRatio(1);
  fr.outputColorSpace = THREE.LinearSRGBColorSpace;
  fr.setClearColor(0x000000, 0);
  const fcam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const fq = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
  const fs = new THREE.Scene();
  fs.add(fq);

  const rt = (n: number) =>
    new THREE.WebGLRenderTarget(n, n, { type: THREE.HalfFloatType, format: THREE.RGBAFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, stencilBuffer: false });
  type Dbl = { r: THREE.WebGLRenderTarget; w: THREE.WebGLRenderTarget; swap(): void };
  const dbl = (n: number): Dbl => ({ r: rt(n), w: rt(n), swap() { const t = this.r; this.r = this.w; this.w = t; } });
  const fvel = dbl(SIM), dye = dbl(DYE), prs = dbl(SIM), dvg = rt(SIM), crl = rt(SIM);

  type U = Record<string, { value: unknown }>;
  const mk = (f: string, u: U) =>
    new THREE.ShaderMaterial({
      uniforms: u as never,
      vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
      fragmentShader: "varying vec2 vUv;\n" + f,
      depthTest: false,
      depthWrite: false,
    });
  const T_ = (v: unknown) => ({ value: v });
  const ts = 1 / SIM, N = "uniform sampler2D ", NB = "vec2 o=vec2(ts,0.),q=vec2(0.,ts);\n";

  const mSplat = mk(N + `uT;
uniform float ar,rad;uniform vec2 pt;uniform vec3 col;
void main(){vec2 p=vUv-pt;p.x*=ar;gl_FragColor=vec4(texture2D(uT,vUv).rgb+exp(-dot(p,p)/rad)*col,1.);}`,
    { uT: T_(null), ar: T_(1), rad: T_(0.002), pt: T_(new THREE.Vector2()), col: T_(new THREE.Vector3()) });
  const mAdv = mk(N + `uV,uS;
uniform float dt,dis,ts;
void main(){vec2 c=vUv-dt*texture2D(uV,vUv).xy*ts;gl_FragColor=texture2D(uS,c)/(1.+dis*dt);}`,
    { uV: T_(null), uS: T_(null), dt: T_(0.016), dis: T_(0.5), ts: T_(ts) });
  const mCurl = mk(N + `uV;
uniform float ts;
void main(){${NB}float L=texture2D(uV,vUv-o).y,R=texture2D(uV,vUv+o).y,B=texture2D(uV,vUv-q).x,T=texture2D(uV,vUv+q).x;gl_FragColor=vec4(.5*(R-L-T+B),0.,0.,1.);}`,
    { uV: T_(null), ts: T_(ts) });
  const mVort = mk(N + `uV,uC;
uniform float ts,dt,cur;
void main(){${NB}float L=texture2D(uC,vUv-o).x,R=texture2D(uC,vUv+o).x,B=texture2D(uC,vUv-q).x,T=texture2D(uC,vUv+q).x,C=texture2D(uC,vUv).x;
vec2 f=.5*vec2(abs(T)-abs(B),abs(R)-abs(L));f/=length(f)+1e-4;f*=cur*C;f.y*=-1.;
gl_FragColor=vec4(clamp(texture2D(uV,vUv).xy+f*dt,-1000.,1000.),0.,1.);}`,
    { uV: T_(null), uC: T_(null), ts: T_(ts), dt: T_(0.016), cur: T_(8) });
  const mDiv = mk(N + `uV;
uniform float ts;
void main(){${NB}float L=texture2D(uV,vUv-o).x,R=texture2D(uV,vUv+o).x,B=texture2D(uV,vUv-q).y,T=texture2D(uV,vUv+q).y;gl_FragColor=vec4(.5*(R-L+T-B),0.,0.,1.);}`,
    { uV: T_(null), ts: T_(ts) });
  const mScale = mk(N + `uT;
uniform float v;
void main(){gl_FragColor=v*texture2D(uT,vUv);}`, { uT: T_(null), v: T_(0.8) });
  const mPress = mk(N + `uP,uD;
uniform float ts;
void main(){${NB}float L=texture2D(uP,vUv-o).x,R=texture2D(uP,vUv+o).x,B=texture2D(uP,vUv-q).x,T=texture2D(uP,vUv+q).x;
gl_FragColor=vec4((L+R+B+T-texture2D(uD,vUv).x)*.25,0.,0.,1.);}`,
    { uP: T_(null), uD: T_(null), ts: T_(ts) });
  const mGrad = mk(N + `uP,uV;
uniform float ts;
void main(){${NB}float L=texture2D(uP,vUv-o).x,R=texture2D(uP,vUv+o).x,B=texture2D(uP,vUv-q).x,T=texture2D(uP,vUv+q).x;
gl_FragColor=vec4(texture2D(uV,vUv).xy-vec2(R-L,T-B),0.,1.);}`,
    { uP: T_(null), uV: T_(null), ts: T_(ts) });
  const mDisp = mk(N + `uD;
uniform float tm;
float Hh(vec2 p){vec3 d=texture2D(uD,p).rgb;return d.r+d.g+d.b;}
void main(){vec3 d=texture2D(uD,vUv).rgb;float t=d.r+d.g+d.b;
vec3 hue=d/(max(max(d.r,d.g),d.b)+1e-4);
float a=1.-exp(-t*1.3);
vec2 e=vec2(1./256.,0.);
vec2 n=vec2(Hh(vUv+e)-Hh(vUv-e),Hh(vUv+e.yx)-Hh(vUv-e.yx));
float l=clamp((-n.x+n.y)*6.,-1.,1.);
vec3 c=mix(hue,hue*hue,clamp(t*.45,0.,.55));
c+=vec3(1.)*max(l,0.)*.45*a;
c-=vec3(.25,.12,.3)*max(-l,0.)*.35*a;
a=clamp(a*.9+abs(l)*.08*step(.03,t),0.,.9);
gl_FragColor=vec4(clamp(c,0.,1.)*a,a);}`,
    { uD: T_(null), tm: T_(0) });

  const pass = (m: THREE.ShaderMaterial, t: THREE.WebGLRenderTarget | null) => {
    fq.material = m;
    fr.setRenderTarget(t);
    fr.render(fs, fcam);
  };
  const set = (m: THREE.ShaderMaterial, k: string, v: unknown) => { m.uniforms[k].value = v; };
  let ar = 1.6;

  const api: Fluid = {
    get aspect() { return ar; },
    resize(w, h) {
      if (!w) return;
      fr.setSize(w, h, false);
      ar = w / h;
    },
    splat(x, y, vx, vy, c, r) {
      set(mSplat, "ar", ar); (mSplat.uniforms.pt.value as THREE.Vector2).set(x, y); set(mSplat, "rad", r);
      set(mSplat, "uT", fvel.r.texture); (mSplat.uniforms.col.value as THREE.Vector3).set(vx, vy, 0);
      pass(mSplat, fvel.w); fvel.swap();
      set(mSplat, "uT", dye.r.texture); (mSplat.uniforms.col.value as THREE.Vector3).set(c.r, c.g, c.b);
      pass(mSplat, dye.w); dye.swap();
    },
    step(dt, t) {
      set(mCurl, "uV", fvel.r.texture); pass(mCurl, crl);
      set(mVort, "uV", fvel.r.texture); set(mVort, "uC", crl.texture); set(mVort, "dt", dt);
      pass(mVort, fvel.w); fvel.swap();
      set(mDiv, "uV", fvel.r.texture); pass(mDiv, dvg);
      set(mScale, "uT", prs.r.texture); pass(mScale, prs.w); prs.swap();
      set(mPress, "uD", dvg.texture);
      for (let i = 0; i < 18; i++) { set(mPress, "uP", prs.r.texture); pass(mPress, prs.w); prs.swap(); }
      set(mGrad, "uP", prs.r.texture); set(mGrad, "uV", fvel.r.texture); pass(mGrad, fvel.w); fvel.swap();
      set(mAdv, "dt", dt); set(mAdv, "uV", fvel.r.texture); set(mAdv, "uS", fvel.r.texture); set(mAdv, "dis", 0.3);
      pass(mAdv, fvel.w); fvel.swap();
      set(mAdv, "uV", fvel.r.texture); set(mAdv, "uS", dye.r.texture); set(mAdv, "dis", 1.5);
      pass(mAdv, dye.w); dye.swap();
      set(mDisp, "uD", dye.r.texture); set(mDisp, "tm", t);
      pass(mDisp, null);
    },
    dispose() {
      [fvel.r, fvel.w, dye.r, dye.w, prs.r, prs.w, dvg, crl].forEach((r) => r.dispose());
      [mSplat, mAdv, mCurl, mVort, mDiv, mScale, mPress, mGrad, mDisp].forEach((m) => m.dispose());
      fq.geometry.dispose();
      fr.dispose();
    },
  };
  return api;
}
