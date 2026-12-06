// Isla del Taller de Don Pliego (client:only): flujo guiado en 4 pasos. Solo esta ruta carga Preact + signals + Konva.
import { useEffect, useRef, useState } from 'preact/hooks';
import { cargarInicial, aplicar, deshacer, rehacer, puedeDeshacer, puedeRehacer, avisoGuardado, diseno, nombreDiseno, objeto as objetoLab } from '../lab/estado.ts';
import AgregarCarrito from '../lab/AgregarCarrito.tsx';
import { nuevoDiseno, validarDiseno } from '../../lib/diseno/esquema.ts';
import { colocaciones } from '../../lib/diseno/patron.ts';
import { OBJETOS, type Caja } from '../../lib/diseno/tamanos.ts';
import { ocasionPorSlug } from '../../data/ocasiones.ts';
import { almacenSeguro, enMemoria } from '../../lib/almacen-seguro.ts';
import { entrada, guardarEstado, leerEstado, siguiente, anterior, type EstadoTaller, type SubPaso } from './flujo.ts';
import Globo from './Globo.tsx';
import Paso1Ocasion, { textoPaso1 } from './Paso1Ocasion.tsx';
import Paso2Base from './Paso2Base.tsx';
import Paso3Edicion from './Paso3Edicion.tsx';
import OrdenTaller from './OrdenTaller.tsx';
import { estallido } from '../../lib/challa.ts';
import type { Pose, Expresion } from '../../lib/donpliego/arte.ts';
import '../lab/lab.css';
import './taller.css';

const PASOS = ['Ocasión', 'Diseño', 'Edición', 'Pedido'];
const DICE: Record<SubPaso, [Pose, string]> = {
  fondo: ['pincel', 'Partamos por el fondo. Ojo: el fondo blanco es el más económico.'],
  frase: ['lapiz', 'Escribe el nombre del festejado o elige una frase. La letra bonita la pongo yo.'],
  stickers: ['tijeras', 'Elige stickers de tu ocasión y muévelos con el dedo.'],
  foto: ['camara', '¿Le ponemos una foto? Si no, sáltate este paso.'],
  patron: ['pincel', 'Ahora veamos cómo se repite en el pliego.'],
  envuelto: ['regalo', '¡Quedó de lujo! Así se ve envuelto.'],
};

/** sessionStorage puede no existir o lanzar (modo privado, iframes): el Taller sigue en memoria. */
function sesion(): Pick<Storage, 'getItem' | 'setItem'> {
  try { const s = window.sessionStorage; s.getItem('x'); return s; } catch { const m = new Map<string, string>(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) }; }
}

export default function Taller() {
  const [e, setE] = useState<EstadoTaller | null>(null);
  const [aviso, setAviso] = useState<string | undefined>();
  const [orden, setOrden] = useState(false);
  const [cajaMedidas, setCajaMedidas] = useState<Caja | null>(null);
  const actual = useRef<EstadoTaller | null>(null);
  actual.current = e;

  useEffect(() => {
    const s = almacenSeguro();
    if (s === enMemoria) avisoGuardado.value = true;
    const url = new URL(location.href);
    cargarInicial(url, s).then((r) => {
      const ent = entrada(url, leerEstado(sesion()), r.origen, r.diseno.ocasion);
      // Lo abierto por ?plantilla=, ?ocasion= o #d= ya quedó en el estado: se limpia la URL para que recargar no lo pise
      const u = new URL(location.href);
      ['plantilla', 'ocasion'].forEach((k) => u.searchParams.delete(k)); u.hash = '';
      history.replaceState({ ...history.state, taller: ent.estado }, '', u.pathname + u.search);
      guardarEstado(sesion(), ent.estado);
      if (ent.estado.objeto) objetoLab.value = ent.estado.objeto;
      setAviso(ent.aviso ?? r.error);
      setOrden(!!ent.abrirOrden);
      setE(ent.estado);
    });
    // El botón Atrás del navegador retrocede un paso del Taller (Review Focus 4). El popstate lo atrapa antes que
    // el router de Astro un script de Base.astro (si no, Astro recarga la página) y lo reenvía como 'taller:atras'.
    const volver = (ev: Event) => {
      const t = (ev as CustomEvent<EstadoTaller>).detail;
      if (!t) return;
      // la ayuda de gestos ya vista no vuelve a salir por retroceder a una entrada anterior
      const n = { ...t, ayudaVista: t.ayudaVista || !!actual.current?.ayudaVista };
      setE(n); guardarEstado(sesion(), n); setOrden(false);
    };
    addEventListener('taller:atras', volver);
    // Alto real del encabezado: el Taller ocupa exactamente el resto de la pantalla
    const enc = document.querySelector<HTMLElement>('.encabezado');
    if (enc) document.documentElement.style.setProperty('--alto-encabezado', `${enc.offsetHeight}px`);
    // Con el teclado abierto en iOS el área visible se achica pero 100dvh no: la botonera quedaría bajo el teclado
    const vv = window.visualViewport;
    const altoVisible = () => { if (vv) document.documentElement.style.setProperty('--alto-visible', `${vv.height}px`); };
    altoVisible(); vv?.addEventListener('resize', altoVisible);
    import('konva/lib/Core').catch(() => {});
    if (new URLSearchParams(location.search).has('debug')) (window as any).__papelonDebug = { colocaciones, validarDiseno, diseno: () => diseno.value, taller: () => actual.current };
    return () => { removeEventListener('taller:atras', volver); vv?.removeEventListener('resize', altoVisible); document.documentElement.style.removeProperty('--alto-visible'); };
  }, []);

  if (!e) return <div class="taller t-cargando" aria-busy="true" />;

  // Cada entrada del historial guarda de qué paso se llegó (`desde`): volver a ese paso es history.back(),
  // así el Atrás de la app no apila entradas y el Atrás del teléfono no vuelve hacia adelante.
  const clave = (x: EstadoTaller) => `${x.paso}:${x.sub}`;
  const ir = (n: EstadoTaller) => {
    if (n.paso === e.paso && n.sub === e.sub) { setE(n); guardarEstado(sesion(), n); history.replaceState({ ...history.state, taller: n }, ''); return; }
    if (history.state?.desde === clave(n)) { history.back(); scrollTo({ top: 0 }); return; }
    setE(n); guardarEstado(sesion(), n);
    history.pushState({ ...history.state, taller: n, desde: clave(e) }, ''); scrollTo({ top: 0 });
    if (n.paso === 3 && n.sub === 'envuelto') estallido(); // ¡Míralo envuelto!: se celebra al llegar avanzando
  };
  // Un diseño sin ocasión (enlace v1) toma la que se elige en el paso 1, para seguir con él en el paso 2
  const cambioPaso1 = (n: EstadoTaller) => {
    if (n.ocasion && !diseno.value.ocasion) aplicar((d) => ({ ...d, ocasion: n.ocasion }));
    ir(n);
  };
  const caja = cajaMedidas ?? OBJETOS.find((o) => o.id === e.objeto)?.caja ?? null;
  const ocasion = e.ocasion ? ocasionPorSlug(e.ocasion) : undefined;

  let pose: Pose = 'saluda', expresion: Expresion = 'explica', dice: string;
  if (e.paso === 1) dice = textoPaso1(e, caja);
  else if (e.paso === 2) dice = `Tengo estos de ${ocasion?.nombre.toLowerCase() ?? 'tu ocasión'} listos. ¿Partimos de uno o lo armamos desde cero?`;
  else if (e.paso === 3) { [pose, dice] = DICE[e.sub]; if (e.sub === 'envuelto') expresion = 'feliz'; }
  else { pose = 'regalo'; expresion = 'feliz'; dice = '¡Listo, mijo! Elige el producto y lo dejo en tu carrito.'; }

  const empezar = (d: ReturnType<typeof nuevoDiseno>, nombre: string) => {
    aplicar(() => ({ ...d, ocasion: e.ocasion, formato: diseno.value.formato }));
    nombreDiseno.value = nombre;
    ir({ ...e, paso: 3, sub: 'fondo' });
  };

  const puedeSeguir = e.paso === 1 ? !!e.ocasion && !!e.objeto
    : e.paso === 2 ? diseno.value.ocasion === e.ocasion && !!e.ocasion
    : e.paso === 3;
  const textoSeguir = e.paso === 2 ? 'Seguir con el que tengo' : e.paso === 3 && e.sub === 'envuelto' ? 'Pedir este papel' : 'Siguiente';

  return (
    <div class={`taller taller--p${e.paso}`}>
      <div class="t-cuerpo">
        <ol class="t-pasos" role="list" aria-label="Pasos del Taller">
          {PASOS.map((p, i) => (
            <li key={p} class={i + 1 < e.paso ? 'hecho' : i + 1 === e.paso ? 'ahora' : ''} aria-current={i + 1 === e.paso ? 'step' : undefined}>
              <span class="t-paso-num">{i + 1}</span><span class="t-paso-nombre">{p}</span>
            </li>
          ))}
        </ol>
        <div class="t-cabeza">
          <Globo pose={pose} expresion={expresion}>{dice}</Globo>
          {e.paso === 3 && (
            <div class="t-historial">
              <button type="button" class="t-icono" onClick={deshacer} disabled={!puedeDeshacer.value} aria-label="Deshacer">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><path d="M9 7 4.5 11.5 9 16M5 11.5h9.5a5 5 0 0 1 0 10H12" /></svg>
              </button>
              <button type="button" class="t-icono" onClick={rehacer} disabled={!puedeRehacer.value} aria-label="Rehacer">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" aria-hidden="true"><path d="M15 7l4.5 4.5L15 16M19 11.5H9.5a5 5 0 0 0 0 10H12" /></svg>
              </button>
            </div>
          )}
        </div>
        {aviso && <p class="t-aviso" role="alert">{aviso} <button type="button" class="t-enlace" onClick={() => setAviso(undefined)}>Cerrar</button></p>}
        {avisoGuardado.value && <p class="t-aviso" role="status">Tu navegador no deja guardar: no cierres la pestaña hasta pedir.</p>}

        <div class={`t-contenido t-contenido--${e.paso}`}>
          {e.paso === 1 && <Paso1Ocasion e={e} caja={caja} onCambio={cambioPaso1} onCaja={setCajaMedidas} onDespues={() => ir(siguiente({ ...e, objeto: 'despues' }))} />}
          {e.paso === 2 && e.ocasion && (
            <Paso2Base ocasion={e.ocasion}
              onBase={(p) => empezar(structuredClone(p.diseno), p.nombre)}
              onCero={() => empezar(nuevoDiseno(diseno.value.formato), 'Mi papel')} />
          )}
          {e.paso === 3 && (
            <Paso3Edicion e={e} onOrden={() => setOrden(true)} onPedir={() => ir({ ...e, paso: 4 })}
              onAyudaVista={() => { const a = actual.current; if (!a) return; const n = { ...a, ayudaVista: true }; setE(n); guardarEstado(sesion(), n); history.replaceState({ ...history.state, taller: n }, ''); }} onGuia={() => ir({ ...e, paso: 1 })} />
          )}
          {e.paso === 4 && <div class="t-pedido tarjeta"><AgregarCarrito onCerrar={() => ir(anterior(e))} /></div>}
        </div>

        <nav class="t-botonera" aria-label="Avanzar en el Taller">
          <button type="button" class="boton boton--secundario" onClick={() => ir(anterior(e))} disabled={e.paso === 1}>Atrás</button>
          {e.paso === 3 && e.sub === 'foto' && <button type="button" class="t-enlace" onClick={() => ir(siguiente(e))}>Saltar</button>}
          {e.paso !== 4 && <button type="button" class="boton boton--primario" onClick={() => ir(siguiente(e))} disabled={!puedeSeguir}>{textoSeguir}</button>}
        </nav>
      </div>
      {orden && e.paso === 3 && <OrdenTaller actual={e.sub} onIr={(s) => { setOrden(false); ir({ ...e, sub: s }); }} onCerrar={() => setOrden(false)} />}
    </div>
  );
}
