import { TELEFONO } from './config.js';

const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
const portada = $('#portada'), fija = $('.fija'), lienzo = $('#escena');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const limita = v => Math.min(1, Math.max(0, v));

/* Cabecera: transparente sobre la portada, blanca después */
const cab = $('header');
const mira = () => { cab.classList.toggle('solida', portada.getBoundingClientRect().bottom < 70); $('.barra-movil').classList.toggle('ver', portada.getBoundingClientRect().bottom < 0 && $('#presupuesto').getBoundingClientRect().top > innerHeight * .7); };
addEventListener('scroll', mira, { passive: true }); mira();

/* Portada interactiva */
async function arranca() {
  const { Escena } = await import('./escena.js');
  let total = 1, hecho = false, recogida = false;
  const cuenta = $('#cuenta'), barra = $('#barra i');
  const e = new Escena(lienzo, {
    zona: $('#hueco'), quieto,
    alCambiar(q, n) {
      total = n; hecho = q === 0;
      cuenta.textContent = q === 0 ? 'No queda nada' : q === 1 ? 'Queda 1 trasto' : `Quedan ${q} trastos`;
      barra.style.transform = `scaleX(${(n - q) / n})`;
      portada.classList.toggle('empezado', q < n); portada.classList.toggle('hecho', hecho);
      $('#golpe').textContent = hecho ? 'Volver a llenar' : 'Vaciar de golpe';
    },
  });
  const recorrido = () => portada.offsetHeight - fija.offsetHeight;
  const avance = () => limita(-portada.getBoundingClientRect().top / Math.max(1, recorrido()) / .82);
  const alBajar = () => { if (!recogida && e.visible) e.setProgreso(avance()); };
  // Si lo vacía a mano, no le hacemos bajar por una pantalla que ya está terminada
  const recoge = () => { if (recogida || !hecho || avance() > .95) return; recogida = true; portada.style.height = `${Math.max(fija.offsetHeight, fija.offsetHeight - portada.getBoundingClientRect().top + 60)}px`; };
  const suelta = () => { recogida = false; portada.style.height = ''; if (portada.getBoundingClientRect().top < -10) scrollTo({ top: 0, behavior: 'instant' }); e.setProgreso(avance()); e.llenar(); };
  let pend = 0; addEventListener('scroll', () => { pend ||= requestAnimationFrame(() => { pend = 0; alBajar(); }); }, { passive: true });

  e.cargar('piso'); alBajar(); portada.classList.add('lista');
  document.fonts?.load('800 100px Archivo').then(() => { e.camion.userData.pinta(); e.despierta(); });
  new ResizeObserver(() => e.encuadra()).observe(fija);
  new IntersectionObserver(([x]) => { e.ver(x.isIntersecting); alBajar(); }).observe(fija);

  $$('[name=espacio]').forEach(r => r.addEventListener('change', () => { if (recogida || hecho) suelta(); e.cargar(r.value); }));
  $('#golpe').addEventListener('click', () => {
    if (hecho) return suelta();
    [...e.items].sort((a, b) => a.umbral - b.umbral).forEach((it, i) => setTimeout(() => e.quitar(it), quieto ? 0 : i * 55));
    setTimeout(recoge, quieto ? 50 : total * 55 + 100);
  });

  /* Dedo o ratón: tocar quita uno, arrastrar barre. El gesto vertical sigue siendo bajar por la página */
  let punto = null;
  const quita = (x, y, dir, margen) => { const it = e.bajo(x, y, margen); if (it) { e.quitar(it, dir); navigator.vibrate?.(8); recoge(); } return it; };
  lienzo.addEventListener('pointerdown', ev => { if (ev.button) return; punto = { x: ev.clientX, y: ev.clientY, x0: ev.clientX, y0: ev.clientY, movido: false }; if (ev.pointerType === 'mouse') { punto.movido = !!quita(ev.clientX, ev.clientY, 0, .02); lienzo.setPointerCapture(ev.pointerId); } });
  lienzo.addEventListener('pointermove', ev => {
    if (!punto) { if (ev.pointerType === 'mouse') { const it = e.bajo(ev.clientX, ev.clientY, .02); e.resalta(it); lienzo.style.cursor = it ? 'grab' : ''; } return; }
    const dx = ev.clientX - punto.x, dy = ev.clientY - punto.y; if (Math.hypot(ev.clientX - punto.x0, ev.clientY - punto.y0) < 8) return;
    punto.movido = true; const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 12));
    for (let i = 1; i <= n; i++) { punto.hueco = (punto.hueco ?? 99) + Math.hypot(dx, dy) / n; if (punto.hueco > 26 && quita(punto.x + dx * i / n, punto.y + dy * i / n, Math.sign(dx), 0)) punto.hueco = 0; }
    punto.x = ev.clientX; punto.y = ev.clientY;
  });
  const fin = ev => { if (punto && !punto.movido && ev.type === 'pointerup') quita(ev.clientX, ev.clientY, 0, .08); punto = null; };
  lienzo.addEventListener('pointerup', fin); lienzo.addEventListener('pointercancel', fin); lienzo.addEventListener('pointerleave', () => e.resalta(null));
  (window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => { if (!punto) e.prepara('nave'); }, { timeout: 4000 });
  window.__escena = e;
}
arranca().catch(() => portada.classList.add('sin3d'));

/* Servicios: tocar una foto la vacía */
$$('.espacio button').forEach(b => b.addEventListener('click', () => { const v = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', v); }));

/* Presupuesto: prepara el mensaje y abre WhatsApp. No se guarda ni se envía nada desde la web */
$('#formulario').addEventListener('submit', ev => {
  ev.preventDefault(); const d = new FormData(ev.target), v = k => (d.get(k) || '').toString().trim();
  const venta = d.get('venta') ? 'Tengo cosas que quizá os interese comprar.' : '';
  const t = [`Hola, quiero presupuesto para vaciar: ${v('tipo').toLowerCase()}.`, v('municipio') && `Está en ${v('municipio')}.`, `Para cuándo: ${v('cuando').toLowerCase()}.`, venta, v('detalle'), v('nombre') && `Soy ${v('nombre')}.`, 'Ahora os paso las fotos.'].filter(Boolean).join('\n');
  const u = `https://wa.me/${TELEFONO}?text=${encodeURIComponent(t)}`; window.open(u, '_blank', 'noopener');
});
$$('[data-tipo]').forEach(a => a.addEventListener('click', () => { const r = $(`[name=tipo][value="${a.dataset.tipo}"]`); if (r) r.checked = true; if ('venta' in a.dataset) $('[name=venta]').checked = true; }));
