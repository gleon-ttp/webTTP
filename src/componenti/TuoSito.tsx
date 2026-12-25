"use client";

import { useCallback, useRef } from "react";
import { dolce, mix, tratto, useScorri } from "./scorri";

/* "sito" disegnato: serve il foro esatto della "o", perché la frase dopo ci sta dentro. Unità del carattere, 1000 = corpo. */
const SITO = [
  "M169 -177Q174 -137 204 -122Q234 -106 273 -106Q311 -106 336 -120Q361 -133 361 -164Q361 -184 343 -194Q325 -205 296 -212Q267 -218 232 -224Q197 -230 162 -240Q126 -250 97 -268Q68 -286 50 -317Q32 -348 32 -396Q32 -441 62 -482Q91 -524 144 -550Q197 -576 265 -576Q326 -576 378 -552Q430 -527 462 -484Q494 -441 494 -384H351Q347 -424 322 -439Q296 -454 261 -454Q218 -454 196 -438Q174 -421 174 -396Q174 -374 192 -362Q210 -350 239 -343Q268 -336 304 -330Q339 -325 374 -316Q409 -306 438 -288Q467 -271 485 -241Q503 -211 503 -164Q503 -111 474 -70Q444 -30 392 -7Q339 16 268 16Q202 16 148 -10Q93 -35 60 -78Q27 -122 25 -177Z",
  "M596 -560H739V0H596ZM556 -760 709 -795 744 -642 591 -607Z",
  "M857 0V-700H1000V-122H1124V0ZM793 -438V-560H1108V-438Z",
  "M1445 16Q1359 16 1294 -22Q1230 -59 1194 -126Q1159 -193 1159 -279Q1159 -366 1194 -433Q1230 -500 1294 -538Q1359 -576 1446 -576Q1532 -576 1596 -538Q1660 -500 1696 -433Q1731 -366 1731 -279Q1731 -193 1696 -126Q1660 -59 1596 -22Q1532 16 1445 16ZM1446 -112Q1494 -112 1524 -134Q1555 -157 1570 -195Q1585 -233 1585 -279Q1585 -326 1570 -364Q1555 -403 1524 -426Q1494 -448 1446 -448Q1397 -448 1366 -426Q1335 -403 1320 -364Q1305 -326 1305 -279Q1305 -233 1320 -195Q1335 -157 1366 -134Q1397 -112 1446 -112Z",
];
/* Il contorno vero del foro, centrato in (0,0): la frase arancio esce esattamente da lì */
const FORO = { x: 1445, y: -280, rx: 138, ry: 166, linea: "M1446 -112Q1494 -112 1524 -134Q1555 -157 1570 -195Q1585 -233 1585 -279Q1585 -326 1570 -364Q1555 -403 1524 -426Q1494 -448 1446 -448Q1397 -448 1366 -426Q1335 -403 1320 -364Q1305 -326 1305 -279Q1305 -233 1320 -195Q1335 -157 1366 -134Q1397 -112 1446 -112Z".replace(/(-?\d+) (-?\d+)/g, (_, x, y) => `${+x - 1445} ${+y + 280}`) }, VB = { x: 0, y: -800, w: 1756, h: 820 };
const foro = (cx: number, cy: number, k: number) => `path("${FORO.linea.replace(/(-?\d+) (-?\d+)/g, (_, x, y) => `${(cx + +x * k).toFixed(1)} ${(cy + +y * k).toFixed(1)}`)}")`;
const PAROLA = [..."personalizzabile"];

export function TuoSito() {
  const sez = useRef<HTMLElement>(null), pezzi = useRef<{ q: Record<string, HTMLElement>; lettere: HTMLElement[] } | null>(null);

  const disegna = useCallback((p: number, W: number, H: number) => {
    if (!pezzi.current && sez.current) pezzi.current = { q: Object.fromEntries([...sez.current.querySelectorAll<HTMLElement>("[data-n]")].map((e) => [e.dataset.n, e])), lettere: [...sez.current.querySelectorAll<HTMLElement>(".tuo-lunga b")] };
    if (!pezzi.current) return;
    const { q, lettere } = pezzi.current, { iltuo, sito, notte, arancio, lunga, corsa, tamburo, uno, due } = q;

    // 1. "sito" scavalca "Il tuo" e gli atterra sotto, schiacciandolo un attimo
    const s = tratto(p, -0.03, 0.15), k = dolce(s), botta = Math.sin(Math.PI * tratto(p, 0.135, 0.185));
    const w = sito.offsetWidth, h = sito.offsetHeight, x0 = sito.offsetLeft, y0 = sito.offsetTop;
    const dx = mix(-(x0 + w) * 0.98, 0, k), dy = mix(-y0 * 0.55, 0, k ** 3) - Math.sin(Math.PI * k) * y0 * 0.42, giro = mix(-34, 0, k);
    // 2. si entra nel foro della "o"
    const z = tratto(p, 0.2, 0.36), fx = x0 + ((FORO.x - VB.x) / VB.w) * w, fy = y0 + ((FORO.y - VB.y) / VB.h) * h;
    const rx = (FORO.rx / VB.w) * w, ry = (FORO.ry / VB.h) * h, piena = (Math.hypot(W, H) / 2 / Math.min(rx, ry)) * 1.08;
    const zz = z * z * (1.7 - 0.7 * z), sc = Math.exp(Math.log(piena) * zz), va = 1 - (1 - z) ** 3, cx = mix(fx, W / 2, va), cy = mix(fy, H / 2, va);
    notte.style.visibility = z >= 1 ? "hidden" : "visible";
    if (z < 1) {
      notte.style.transform = `translate(${cx - fx * sc}px,${cy - fy * sc}px) scale(${sc})`;
      sito.style.transform = `translate(${dx}px,${dy + botta * h * 0.02}px) rotate(${giro}deg)`;
      iltuo.style.transform = `translateY(${botta * h * 0.05}px) scale(${1 + botta * 0.03},${1 - botta * 0.16})`;
    }
    arancio.style.visibility = z > 0 && p < 0.86 ? "visible" : "hidden";
    arancio.style.clipPath = z >= 1 ? "none" : foro(cx, cy, (w / VB.w) * sc * 1.012);

    // 3. "personalizzabile" attraversa lo schermo; "come lo vuoi tu" la sorpassa passando dietro e davanti alle lettere
    if (z > 0 && p < 0.86) {
      const c = tratto(p, 0.24, 0.74), L = lunga.offsetWidth, x = mix(W * 0.62, W * 0.94 - L, c);
      lettere.forEach((e, i) => {
        const u = (x + (L * (i + 0.5)) / PAROLA.length) / W, onda = Math.sin(u * 5.2 - 0.6 + c * 3);
        e.style.transform = `translateX(${x}px) scaleY(${1 + onda * 0.3}) translateY(${onda * -2}%)`;
      });
      const c2 = tratto(p, 0.36, 0.76); corsa.style.transform = `translateX(${mix(W * 1.05, -corsa.offsetWidth - W * 0.1, c2)}px)`;
    }

    // 4. il tamburo: "Lo pensi tu" gira via, "Lo costruisco io" lo scavalca
    const a = dolce(tratto(p, 0.73, 0.83)), b = dolce(tratto(p, 0.87, 0.965));
    tamburo.style.transform = `translateY(${(1 - a) * 100}%)`; tamburo.style.visibility = a > 0 ? "visible" : "hidden";
    const R = H * 0.44;
    uno.style.transform = `translateZ(${-R}px) rotateX(${b * 78}deg) translateZ(${R}px)`; uno.style.opacity = String(1 - tratto(b, 0.55, 1));
    due.style.transform = `translateZ(${-R}px) rotateX(${(b - 1) * 82}deg) translateZ(${R}px)`; due.style.opacity = String(tratto(b, 0.02, 0.35));
  }, []);
  useScorri(sez, disegna);

  return (
    <section className="tuo" id="il-tuo-sito" ref={sez} aria-labelledby="t-tuo">
      <h2 id="t-tuo" className="solo-voce">Il tuo sito, personalizzabile come lo vuoi tu. Lo pensi tu, lo costruisco io.</h2>
      <div className="tuo-palco" aria-hidden="true">
        <div className="tuo-notte" data-n="notte">
          <div className="tuo-gruppo">
            <span className="tuo-il" data-n="iltuo"><span>Il</span> <span>tuo</span></span>
          </div>
          <span className="tuo-sito" data-n="sito">
            <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`}>{SITO.map((d) => <path key={d} d={d} fillRule="nonzero" />)}</svg>
          </span>
        </div>
        <div className="tuo-arancio" data-n="arancio">
          <div className="tuo-lunga" data-n="lunga">
            {PAROLA.map((l, i) => <b key={i} style={{ zIndex: i % 3 === 1 ? 3 : 1 }}>{l}</b>)}
          </div>
          <div className="tuo-corsa" data-n="corsa">come lo vuoi tu</div>
        </div>
        <div className="tuo-tamburo" data-n="tamburo">
          <div className="tuo-faccia" data-n="uno"><span>Lo</span> <span>pensi</span> <span>tu</span></div>
          <div className="tuo-faccia due" data-n="due"><span>Lo</span> <span>costruisco</span> <span>io</span></div>
        </div>
      </div>
    </section>
  );
}
