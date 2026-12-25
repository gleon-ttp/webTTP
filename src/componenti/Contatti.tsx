import { contatti, DA_CONFERMARE } from "@/contenuti";

export function Contatti() {
  const testo = "Ciao, vorrei parlarti della mia attività. Mi occupo di ";
  const num = (s: string) => s.replace(/[^\d+]/g, ""), righe = [
    ["WhatsApp", contatti.whatsapp, `https://wa.me/${num(contatti.whatsapp).replace("+", "")}?text=${encodeURIComponent(testo)}`],
    ["Telefono", contatti.telefono, `tel:${num(contatti.telefono)}`],
    ["Email", contatti.email, `mailto:${contatti.email}?subject=${encodeURIComponent("Il mio sito")}&body=${encodeURIComponent(testo)}`],
  ];
  return (
    <div className="recapiti">
      <dl>{righe.map(([n, v, h]) => <div key={n}><dt>{n}</dt><dd>{v ? <a href={h}>{v}</a> : DA_CONFERMARE}</dd></div>)}</dl>
    </div>
  );
}
