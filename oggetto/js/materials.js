// Materiali pronti. grain = [scala, forza] di una grana vera nella normale: è quella che regge lo sguardo da vicino.
export const MATERIALS = {
  gomma: { color: 0x2b2c30, roughness: 0.5, grain: [150, 0.2] },
  pelle: { color: 0x17181a, roughness: 0.45, grain: [70, 0.35] },
  plastica: { color: 0x3b3c40, roughness: 0.42, grain: [170, 0.12] },
  bachelite: { color: 0x101012, roughness: 0.3, clearcoat: 0.4, clearcoatRoughness: 0.1 },
  vernice: { color: 0xb3121d, roughness: 0.4, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.06 },
  ceramica: { color: 0xf0ece4, roughness: 0.28, clearcoat: 0.8, clearcoatRoughness: 0.12 },
  acciaio: { color: 0xc3c7cc, roughness: 0.24, metalness: 0.92 },
  alluminio: { color: 0xc9ccd0, roughness: 0.34, metalness: 0.9, grain: [90, 0.05] },
  cromo: { color: 0xe6e9ec, roughness: 0.1, metalness: 1 },
  ottone: { color: 0xc79a45, roughness: 0.25, metalness: 0.95 },
  legno: { color: 0x8a5a34, roughness: 0.6, grain: [40, 0.25] },
  schiuma: { color: 0xd3c18f, roughness: 0.9, envMapIntensity: 0.62, grain: [46, 0.3] },
  tessuto: { color: 0x59606b, roughness: 0.95, envMapIntensity: 0.5, grain: [110, 0.55] },
};
