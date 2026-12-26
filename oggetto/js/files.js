// Modelli già pronti (.glb, .gltf, .stl): centrati, portati a misura e divisi in pezzi come quelli modellati qui.
import * as THREE from '../vendor/three.js';
import { GLTFLoader, STLLoader, mergeVertices, toCreasedNormals } from '../vendor/loaders.js';

export async function load(id, def, viewer) {
  const url = new URL('../' + def.file, import.meta.url).href, stl = /\.stl$/i.test(def.file), found = [];
  if (stl) found.push({ name: 'pezzo', g: await new STLLoader().loadAsync(url), material: null });
  else {
    const { scene } = await new GLTFLoader().loadAsync(url); scene.updateMatrixWorld(true);
    scene.traverse((o) => { if (o.isMesh) found.push({ name: o.name || `pezzo${found.length}`, g: o.geometry.clone().applyMatrix4(o.matrixWorld), material: o.material }); });
  }
  if (!found.length) throw new Error(`Nessuna forma dentro ${def.file}`);
  const box = new THREE.Box3(); for (const p of found) { p.g.computeBoundingBox(); box.union(p.g.boundingBox); }
  const mid = box.getCenter(new THREE.Vector3()), k = 4 / box.getSize(new THREE.Vector3()).length() * 1.15;
  viewer.models[id].count = found.length;
  found.forEach((p, i) => {
    let g = p.g.translate(-mid.x, -mid.y, -mid.z).scale(k, k, k);
    if (def.turn) g.applyQuaternion(new THREE.Quaternion().setFromEuler(new THREE.Euler(...def.turn))); // molti CAD hanno Z in alto: turn: [-Math.PI / 2, 0, 0]
    for (const a of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(a)) g.deleteAttribute(a);
    if (stl || !g.attributes.normal) { g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = toCreasedNormals(mergeVertices(g, 1e-4), def.crease ?? 0.6); }
    if (!g.index || g.attributes.normal.count !== g.attributes.position.count) g = mergeVertices(g, 1e-5);
    g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3());
    const own = def.pieces?.[p.name] || {}, mat = own.mat || def.mat; // pieces: { nomeMesh: { mat, move, points } } per correggere un pezzo
    const material = mat ? viewer.skin(mat) : p.material ? Object.assign(p.material, { clippingPlanes: [viewer.planes.solid] }) : viewer.skin('plastica');
    const flat = (a) => (a ? new Float32Array(Array.from({ length: a.count * a.itemSize }, (_, n) => a.getComponent(Math.floor(n / a.itemSize), n % a.itemSize))) : null);
    const data = { id, part: `${p.name}#${i}`, position: flat(g.attributes.position), normal: flat(g.attributes.normal), uv: flat(g.attributes.uv), index: new Uint32Array(g.index.array), def: { move: own.move || c.multiplyScalar(0.8).toArray(), points: own.points || Math.round(24000 / found.length) } };
    viewer.inbox.push({ ...data, kind: 'fine', material });
    viewer.inbox.push({ ...data, kind: 'wire', lines: new Float32Array(new THREE.EdgesGeometry(g, 12).getAttribute('position').array) });
  });
}
