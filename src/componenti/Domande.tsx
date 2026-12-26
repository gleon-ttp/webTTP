"use client";

import { domande } from "@/contenuti";

/** Un lampo arancione che attraversa la domanda e se ne va. Quando la si preme è più deciso. */
const lampo = (e: HTMLElement, forza: number) => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  e.getAnimations().forEach((a) => a.cancel());
  const luce = (k: number) => `rgb(255 106 19 / ${k * forza})`;
  e.animate([{ backgroundColor: luce(0), boxShadow: `inset 0 0 0 0 ${luce(1)}` }, { backgroundColor: luce(0.45), boxShadow: `inset 5px 0 0 0 ${luce(1)}`, offset: 0.28 }, { backgroundColor: luce(0), boxShadow: `inset 0 0 0 0 ${luce(0)}` }], { duration: 850, easing: "ease-out" });
  e.firstElementChild?.animate([{ transform: "none" }, { transform: "translateX(14px)", offset: 0.28 }, { transform: "none" }], { duration: 850, easing: "ease-out" });
};

export function Domande() {
  return (
    <div className="domande">
      {domande.map((q) => (
        <details key={q.d}>
          <summary onPointerEnter={(e) => { if (e.pointerType === "mouse") lampo(e.currentTarget, 0.55); }} onClick={(e) => lampo(e.currentTarget, 1)}><span>{q.d}</span></summary>
          <p>{q.r}</p>
        </details>
      ))}
    </div>
  );
}
