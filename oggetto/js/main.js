import { Viewer } from './viewer.js';
window.ttpOggetto = (canvas, onready, onerror) => new Viewer(canvas, { background: '#e8eef2', dots: 0xff6a13, touch: 'none', wheel: false, onready, onerror });
window.dispatchEvent(new Event('ttp-oggetto'));
