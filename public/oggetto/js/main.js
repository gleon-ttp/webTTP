import { Viewer } from './viewer.js';
window.ttpOggetto = (canvas, onready, onerror) => new Viewer(canvas, { background: '#0a0d0e', dots: 0xff6a13, touch: 'pan-y', wheel: false, onready, onerror });
window.dispatchEvent(new Event('ttp-oggetto'));
