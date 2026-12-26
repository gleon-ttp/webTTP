"use client";

import { useEffect, useRef } from "react";
import { base } from "@/contenuti";
import { scena } from "./scena";
import { dolce } from "./scorri";

/** Misure prese dalla scena 3D del film: riquadri delle lettere, linea dell'orizzonte, apertura della camera. */
const viste = {
  telefono: { w: 1080, h: 2160, lettere: [[0.0704, 0.3593, 0.3704, 0.5722], [0.3778, 0.6519, 0.3778, 0.5722], [0.6556, 0.9296, 0.3833, 0.5704]], orizzonte: 0.5589, fuoco: 1.346 },
  pc: { w: 1920, h: 1080, lettere: [[0.0875, 0.35, 0.0741, 0.7037], [0.3667, 0.6, 0.1, 0.7], [0.6, 0.8333, 0.1259, 0.6963]], orizzonte: 0.6301, fuoco: 0.76 },
} as const;
const COLORI = [[0.8, 0.9, 1], [0.8, 0.9, 1], [1, 0.45, 0.12]];

const VERTICI = "attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}";
const DISEGNO = `precision highp float;varying vec2 v;uniform sampler2D scena,sfondo,dati;uniform vec2 sc,of,cam;uniform vec4 geo;uniform vec3 cx,premi,luce;uniform vec2 tagli;uniform vec3 onda[4];uniform vec3 tinta[4];
vec3 zona(float x,float m){float a=smoothstep(tagli.x-m,tagli.x+m,x),b=smoothstep(tagli.y-m,tagli.y+m,x);return vec3(1.-a,a*(1.-b),b);}
void main(){
  float yh=geo.x,yb=geo.y;vec2 C=vec2(.5,yb-.08),uv=C+(of+v*sc-C)/geo.z;
  float g=uv.y<yb?mix(-.4,0.,clamp((uv.y-yh)/(yb-yh),0.,1.)):.62*(uv.y-yb)/(1.-yb);
  vec2 ub=uv+cam*vec2(g,uv.y<yb?g:0.);vec3 fondo=texture2D(sfondo,ub).rgb,forza=1.-.5*premi+.45*luce;
  float terra=smoothstep(yb-.004,yb+.012,uv.y);fondo*=mix(1.,dot(zona(ub.x,.02),forza),terra*(1.-smoothstep(yb+.05,yb+.32,uv.y)));
  if(uv.y>yb){float d=(yb-yh)/(uv.y-yh);vec2 q=vec2((ub.x-.5)*d,(1.-d)*geo.w);for(int i=0;i<4;i++){float t=onda[i].y;if(t<0.)continue;float r=length(q-vec2(onda[i].x-.5,0.))-t*.85,l=.035+t*.07;fondo+=(fondo*2.6+.16)*tinta[i]*exp(-r*r/(l*l))*onda[i].z;}fondo/=max(1.,max(fondo.r,max(fondo.g,fondo.b)));}
  vec3 z=step(vec3(.5),zona(uv.x,.004));float p=dot(z,premi);vec2 c=vec2(dot(z,cx),yb),pl=c+(uv-c)/(1.-.075*p);
  vec2 ul=pl+cam*(texture2D(dati,pl).r-.5)*vec2(.8,.3);ul=pl+cam*(texture2D(dati,ul).r-.5)*vec2(.8,.3);
  float m=texture2D(dati,ul).g,a=m*dot(z,step(vec3(.5),zona(pl.x,.004))),f=dot(z,forza);vec3 pieno=texture2D(scena,ul).rgb,alone=max(pieno-texture2D(sfondo,ul).rgb,0.)*(1.-m);
  alone*=max(0.,1.+dot(zona(uv.x,.12),1.7*luce-.7*premi));
  gl_FragColor=vec4(mix(fondo+alone,pieno*f,a),1.);}`;

/** L'ultimo fotogramma del film che non si ferma: la camera scivola ancora, segue il dito, e ogni lettera è un tasto che affonda, si riaccende e manda un'onda di luce sul bagnato. */
export function Scritta() {
  const tela = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = tela.current, el = c?.parentElement; if (!c || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = c.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" }); if (!g) return;
    const nome = innerWidth / innerHeight < 0.8 ? "telefono" : "pc", V = viste[nome], base_ = Math.max(...V.lettere.map((l) => l[3])) - 0.002; let vivo = true, giro = 0, vede = true, prima = 0, t = 0, partito = false, pronta = false, toccata = false, mostra = 0;
    const parte = (tipo: number, s: string) => { const o = g.createShader(tipo)!; g.shaderSource(o, s); g.compileShader(o); return o; }, prog = g.createProgram()!; g.attachShader(prog, parte(g.VERTEX_SHADER, VERTICI)); g.attachShader(prog, parte(g.FRAGMENT_SHADER, DISEGNO)); g.linkProgram(prog); if (!g.getProgramParameter(prog, g.LINK_STATUS)) return; g.useProgram(prog);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(prog, 0, "a"); g.vertexAttribPointer(g.getAttribLocation(prog, "a"), 2, g.FLOAT, false, 0, 0);
    const u = (n: string) => g.getUniformLocation(prog, n), U = { sc: u("sc"), of: u("of"), cam: u("cam"), geo: u("geo"), premi: u("premi"), luce: u("luce"), onda: u("onda"), tinta: u("tinta") };
    g.uniform3fv(u("cx"), V.lettere.map((l) => (l[0] + l[1]) / 2)); g.uniform2f(u("tagli"), (V.lettere[0][1] + V.lettere[1][0]) / 2, (V.lettere[1][1] + V.lettere[2][0]) / 2);
    let sc = [1, 1], of = [0, 0], zoom = 1; const cam = [0, 0], vel = [0, 0], dito: { x: number; y: number } = { x: 0, y: 0 }; let conDito = 0, metaDito = 0;
    let qualita = 1, lento = 0, conta = 0; const premi = [0, 0, 0], vp = [0, 0, 0], giu = [0, 0, 0], luce = [0, 0, 0], sopra = [0, 0, 0], onde = Array.from({ length: 4 }, () => ({ x: 0, t: -1, f: 0, c: 0 })); let prossima = 0;
    const misura = () => { const W = el.clientWidth, H = el.clientHeight, d = Math.min(devicePixelRatio || 1, Math.sqrt(2.2e6 / (W * H))) * qualita; c.width = W * d; c.height = H * d; g.viewport(0, 0, c.width, c.height); const k = Math.max(W / V.w, H / V.h); sc = [W / (V.w * k), H / (V.h * k)]; of = [(1 - sc[0]) * 0.5, (1 - sc[1]) * 0.3]; };
    const batti = (i: number, f: number) => { luce[i] = Math.max(luce[i], f); const o = onde[prossima++ % 4], l = V.lettere[i]; o.x = (l[0] + l[1]) / 2; o.t = 0; o.f = f; o.c = i; };
    const passo = (ora: number) => {
      giro = 0; if (!vivo) return;
      // mentre la pagina si sposta l'immagine resta com'è: tutta la potenza va alla transizione
      if (scena.y !== null) { prima = ora; conta = lento = 0; if (vede) giro = requestAnimationFrame(passo); return; }
      if (ora - prima < 200 && qualita > 0.55) { lento += ora - prima; if (++conta >= 40) { if (lento / conta > 22) { qualita -= 0.2; misura(); } conta = lento = 0; } }
      const dt = Math.min(0.04, (ora - prima) / 1000 || 0.016); prima = ora; t += dt;
      // la corsa del film si spegne piano, poi resta un respiro
      zoom = 1.004 + 0.04 * (1 - Math.exp(-t / 1.5)); const calma = dolce(Math.min(1, t / 2.5)); conDito += (metaDito - conDito) * (1 - Math.exp(-dt * 4));
      const mx = Math.sin(t * 0.55) * 0.5 * calma * (1 - conDito) + dito.x * conDito, my = Math.sin(t * 0.38 + 1) * 0.35 * calma * (1 - conDito) + dito.y * conDito;
      [mx, my].forEach((m, i) => { vel[i] += ((m - cam[i]) * 26 - vel[i] * 7.5) * dt; cam[i] += vel[i] * dt; });
      // finché nessuno tocca, ogni tanto le lettere si premono da sole: si capisce che sono tasti
      if (!toccata) { const s = t - mostra; [0.9, 1.12, 1.34].forEach((q, i) => { giu[i] = s > q && s < q + 0.16 ? 0.75 : 0; if (s - dt <= q + 0.16 && s > q + 0.16) batti(i, i === 2 ? 0.8 : 0.45); }); if (s > 7.5) mostra = t; }
      for (let i = 0; i < 3; i++) { for (let k = 0; k < 2; k++) { vp[i] += ((giu[i] - premi[i]) * 520 - vp[i] * 26) * dt * 0.5; premi[i] += vp[i] * dt * 0.5; } luce[i] = Math.max(sopra[i] * 0.28, luce[i] * Math.exp(-dt * 2.4)); }
      onde.forEach((o) => { if (o.t >= 0) { o.t += dt; if (o.t > 2.2) o.t = -1; } });
      g.uniform2f(U.sc, sc[0], sc[1]); g.uniform2f(U.of, of[0], of[1]); g.uniform2f(U.cam, cam[0] * 0.05, cam[1] * 0.02); g.uniform4f(U.geo, V.orizzonte, base_, zoom, V.fuoco); g.uniform3fv(U.premi, premi); g.uniform3fv(U.luce, luce);
      g.uniform3fv(U.onda, onde.flatMap((o) => [o.x, o.t, o.t < 0 ? 0 : o.f * Math.exp(-o.t * 1.7)])); g.uniform3fv(U.tinta, onde.flatMap((o) => COLORI[o.c])); g.drawArrays(g.TRIANGLES, 0, 3);
      if (!pronta) { pronta = true; c.classList.add("viva"); }
      if (vede) giro = requestAnimationFrame(passo);
    };
    const via = () => { if (partito && vede && vivo && !giro && pronte) { prima = performance.now(); giro = requestAnimationFrame(passo); } }, arrivo = () => { partito = true; via(); }; let pronte = false;
    const carica = (n: string, i: number) => new Promise<void>((ok, no) => { const im = new Image(); im.onload = () => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL, g.NONE); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, im); for (const [p, q] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, p, q); g.uniform1i(u(n), i); ok(); }; im.onerror = no; im.src = `${base}/scritta/${nome}-${n}.webp`; });
    void Promise.all(["scena", "sfondo", "dati"].map(carica)).then(() => { pronte = true; misura(); via(); }).catch(() => {});
    // dito e mouse
    const dove = (e: PointerEvent) => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, X = 0.5 + (of[0] + x * sc[0] - 0.5) / zoom, Y = base_ - 0.08 + (of[1] + y * sc[1] - base_ + 0.08) / zoom; return { x, y, i: (e.target as HTMLElement).closest?.("a") ? -1 : V.lettere.findIndex((l) => X > l[0] - 0.012 && X < l[1] + 0.012 && Y > l[2] - 0.015 && Y < l[3] + 0.015) }; };
    const muovi = (e: PointerEvent) => { const q = dove(e); dito.x = (q.x - 0.5) * -2; dito.y = (q.y - 0.5) * -2; metaDito = 1; if (e.pointerType === "mouse") { sopra.forEach((_, i) => { sopra[i] = i === q.i ? 1 : 0; }); el.style.cursor = q.i >= 0 ? "pointer" : ""; } };
    const premuto = (e: PointerEvent) => { muovi(e); const { i } = dove(e); if (i < 0 || !pronta) return; toccata = true; giu.fill(0); giu[i] = 1; const da = performance.now(), su = () => { removeEventListener("pointerup", su); removeEventListener("pointercancel", su); setTimeout(() => { giu[i] = 0; batti(i, 1); }, Math.max(0, 120 - performance.now() + da)); if (e.pointerType !== "mouse") metaDito = 0; }; addEventListener("pointerup", su); addEventListener("pointercancel", su); };
    const esce = () => { metaDito = 0; sopra.fill(0); }; el.addEventListener("pointermove", muovi); el.addEventListener("pointerdown", premuto); for (const n of ["pointerleave", "pointercancel"]) el.addEventListener(n, esce);
    const oss = new IntersectionObserver((v) => { vede = v[v.length - 1].isIntersecting; if (vede) via(); }), taglia = new ResizeObserver(misura); oss.observe(el); taglia.observe(el);
    if (document.documentElement.classList.contains("film")) addEventListener("ttp-arrivo", arrivo, { once: true }); else arrivo();
    return () => { vivo = false; cancelAnimationFrame(giro); oss.disconnect(); taglia.disconnect(); removeEventListener("ttp-arrivo", arrivo); el.removeEventListener("pointermove", muovi); el.removeEventListener("pointerdown", premuto); for (const n of ["pointerleave", "pointercancel"]) el.removeEventListener(n, esce); };
  }, []);
  return <canvas className="scritta" ref={tela} aria-hidden="true" />;
}
