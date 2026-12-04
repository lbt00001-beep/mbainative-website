// Cuadro de mandos de los 705 compromisos del PP.
// En mbainative.com la app vive en /compromisos-pp/ y su API en /api/compromisos-pp.
const API = document.documentElement.dataset.api || (location.pathname.includes('/compromisos-pp/') ? '/api/compromisos-pp' : 'api');
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const normal = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const fmtFecha = (iso) => (iso ? new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const fmtPct = (n, t) => (t ? `${((100 * n) / t).toLocaleString('es-ES', { maximumFractionDigits: 1 })} %` : '0 %');
const almacen = {
  leer(k, d = null) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  guardar(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* sin almacenamiento */ } },
  borrar(k) { try { localStorage.removeItem(k); } catch { /* sin almacenamiento */ } },
};

const ESTADOS = [
  { id: 'cumplido', nombre: 'Cumplido', icono: '✓', desc: 'Norma publicada en el BOE o medida en vigor con el contenido prometido.' },
  { id: 'parcial', nombre: 'Parcial', icono: '◐', desc: 'Adoptado, pero con un alcance claramente menor que el prometido.', claro: true },
  { id: 'en_marcha', nombre: 'En marcha', icono: '▶', desc: 'Paso formal verificable: anteproyecto, proyecto o proposición de ley, plan aprobado…' },
  { id: 'incumplido', nombre: 'Incumplido', icono: '✕', desc: 'Renuncia o rechazo explícito, medida contraria o plazo vencido.' },
  { id: 'sin_iniciar', nombre: 'Sin iniciar', icono: '○', desc: 'Sin iniciativa formal todavía.', claro: true },
];
const E = Object.fromEntries(ESTADOS.map((e) => [e.id, e]));
const icono = (id) => `<span class="icono-estado${E[id].claro ? ' claro' : ''}" style="--c:var(--e-${id})" aria-hidden="true">${E[id].icono}</span>`;
const pastilla = (id) => `<span class="estado-pastilla">${icono(id)}${E[id].nombre}</span>`;

const S = { datos: null, estado: null, historial: [], radar: null, senalesPor: new Map(), filtro: { texto: '', tema: '', estado: '', senales: false }, limite: 120 };
const estadoDe = (id) => S.estado.estados[id]?.estado || 'sin_iniciar';

// ---------- Carga ----------
async function cargar(ruta) { const r = await fetch(ruta, { cache: 'no-cache' }); if (!r.ok) throw new Error(`${ruta}: ${r.status}`); return r.json(); }

async function iniciar() {
  aplicarTema(almacen.leer('cpp-tema'));
  const [datos, estado, historial] = await Promise.all([cargar('data/compromisos.json'), cargar('data/estado.json'), cargar('data/historial.json')]);
  Object.assign(S, { datos, estado, historial });
  S.temaPor = Object.fromEntries(datos.temas.map((t) => [t.id, t]));
  S.subPor = Object.fromEntries(datos.subtemas.map((s) => [s.id, s]));
  S.porId = Object.fromEntries(datos.compromisos.map((c) => [c.id, c]));
  S.ultimaVisita = almacen.leer('cpp-ultima-visita');
  almacen.guardar('cpp-ultima-visita', new Date().toISOString());
  $('#programa').textContent = `Programa «${datos.programa.split('.')[0]}» · publicado el ${fmtFecha(datos.fechaPrograma)} · Elecciones generales del 29-N`;
  $('#lista-estados').innerHTML = ESTADOS.map((e) => `<li>${pastilla(e.id)} ${esc(e.desc)}</li>`).join('');
  prepararFiltros(); pintarTodo();
  conectarUI();
  lanzarRadar();
  abrirDesdeHash();
}

function pintarTodo() {
  $('#fuentes-pie').innerHTML = `Compromisos: ${esc(S.datos.fuente.nombre)} (${esc(S.datos.fuente.licencia)}), con cita y página del PDF oficial del PP. Fuentes del seguimiento: BOE (datos abiertos) y prensa vía Google Noticias. Última evaluación del motor: ${S.estado.actualizado ? fmtFecha(S.estado.actualizado) : 'pendiente'}.`;
  pintarFase(); pintarKPIs(); pintarMaterias(); pintarEvolucion(); pintarCambios(); pintarPlazos(); pintarLista();
}

async function recargarDatos() {
  const [estado, historial] = await Promise.all([cargar('data/estado.json'), cargar('data/historial.json')]);
  Object.assign(S, { estado, historial });
  pintarTodo();
}

// ---------- Botón «Actualizar» ----------
// Recarga los datos publicados, relanza el radar y pide al servidor una evaluación
// con IA; el servidor la rechaza si la última es más reciente que la espera mínima.
const fmtFechaHora = (iso) => new Date(iso).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
function aviso(txt, clase = '') { const a = $('#aviso-actualizacion'); a.textContent = txt; a.className = `aviso ${clase}`; a.hidden = !txt; }

async function actualizarTodo() {
  const btn = $('#btn-actualizar'); btn.disabled = true;
  aviso('Actualizando los datos y buscando novedades en el BOE y la prensa…');
  try { await recargarDatos(); } catch { /* se conservan los datos cargados */ }
  if (!$('#btn-radar').disabled) lanzarRadar();
  let r = null;
  try { const resp = await fetch(`${API}/actualizar`, { method: 'POST' }); if (resp.ok) r = await resp.json(); } catch { /* sin servidor */ }
  btn.disabled = false;
  if (r?.estado === 'solicitada' || r?.estado === 'en_curso') {
    aviso('Evaluación con IA pedida: empieza en menos de media hora y tarda unos minutos. Puedes seguir usando la página; los estados se actualizarán solos.', 'activo');
    vigilarEvaluacion();
  } else if (r?.estado === 'reciente') {
    aviso(`Datos y radar actualizados. La evaluación con IA se hizo hace poco; se podrá pedir otra a partir del ${fmtFechaHora(r.disponibleDesde)}.`);
  } else {
    aviso('Datos y radar actualizados. La evaluación con IA se ejecuta automáticamente cada tres días.');
  }
}

async function vigilarEvaluacion() {
  if (S.vigilando) return; S.vigilando = true;
  const antes = S.estado.actualizado; const previos = { ...S.estado.estados };
  for (let i = 0; i < 75; i++) {
    await new Promise((ok) => setTimeout(ok, 60000));
    const nuevo = await cargar(`data/estado.json?t=${Date.now()}`).catch(() => null);
    if (nuevo && nuevo.actualizado !== antes) {
      await recargarDatos().catch(() => {});
      const cambios = Object.keys(S.estado.estados).filter((id) => S.estado.estados[id]?.estado !== previos[id]?.estado).length;
      aviso(`Evaluación completada el ${fmtFechaHora(nuevo.actualizado)}: ${cambios} ${cambios === 1 ? 'cambio' : 'cambios'} de estado.`, 'ok');
      S.vigilando = false; return;
    }
    const s = await cargar(`${API}/actualizar`).catch(() => null);
    if (s && !s.enCurso && s.resultado === 'fallo') {
      aviso('La evaluación con IA no se pudo completar. Se reintentará en la próxima ejecución programada.', 'error');
      S.vigilando = false; return;
    }
  }
  aviso('La evaluación sigue en curso; los resultados aparecerán la próxima vez que abras o actualices la página.');
  S.vigilando = false;
}

// ---------- Fase institucional ----------
function pintarFase() {
  const L = S.estado.legislatura; const hoy = new Date();
  const dias = (d) => Math.floor((hoy - new Date(`${d}T00:00:00`)) / 86400000);
  let html;
  if (L.tomaPosesion) {
    const n = dias(L.tomaPosesion) + 1;
    html = `<strong>Día ${n} de Gobierno</strong><span class="chip">Toma de posesión: ${fmtFecha(L.tomaPosesion)}</span>${n <= 100 ? `<span class="chip">Quedan ${100 - n} días para los primeros cien</span>` : ''}`;
  } else {
    html = `<strong>Gobierno aún no constituido</strong><span class="chip">${dias(L.elecciones)} días desde las elecciones del ${fmtFecha(L.elecciones)}</span><span class="chip">${esc(L.nota || 'Investidura pendiente')}</span><span>Hasta la toma de posesión solo pueden avanzar compromisos por iniciativa parlamentaria del PP.</span>`;
  }
  $('#fase').innerHTML = html;
}

// ---------- KPI ----------
function conteo(lista) { const c = Object.fromEntries(ESTADOS.map((e) => [e.id, 0])); for (const x of lista) c[estadoDe(x.id)]++; return c; }
const indice = (c, t) => (t ? (c.cumplido + c.parcial / 2) / t : 0);

function pintarKPIs() {
  const total = S.datos.compromisos.length; const c = conteo(S.datos.compromisos);
  $('#kpis').innerHTML = `
    <button class="kpi indice" data-estado="" type="button"><div class="titulo">Índice de cumplimiento</div><div class="valor">${fmtPct(c.cumplido + c.parcial / 2, total)}</div><div class="sub">sobre ${total} compromisos</div></button>
    ${ESTADOS.map((e) => `<button class="kpi" style="--c:var(--e-${e.id})" data-estado="${e.id}" type="button"><div class="titulo">${icono(e.id)}${e.nombre}</div><div class="valor">${c[e.id]}</div><div class="sub">${fmtPct(c[e.id], total)} del total</div></button>`).join('')}`;
}

// ---------- Materias ----------
function pintarMaterias() {
  $('#leyenda').innerHTML = ESTADOS.map((e) => `<span>${icono(e.id)}${e.nombre}</span>`).join('');
  const filas = S.datos.temas.map((t) => {
    const lista = S.datos.compromisos.filter((x) => x.tema === t.id); const c = conteo(lista);
    return { t, c, total: lista.length, ind: indice(c, lista.length) };
  });
  S.filasMaterias = filas;
  $('#materias').innerHTML = filas.map(({ t, c, total, ind }) => `
    <button class="materia${S.filtro.tema === t.id ? ' activa' : ''}" data-tema="${t.id}" role="listitem" type="button" aria-label="${esc(t.nombre)}: ${ESTADOS.map((e) => `${c[e.id]} ${e.nombre.toLowerCase()}`).join(', ')}">
      <span class="nombre">${t.num}. ${esc(t.nombre)} <small>(${total})</small></span>
      <span class="pila">${ESTADOS.filter((e) => c[e.id]).map((e) => `<span style="width:${(100 * c[e.id]) / total}%;background:var(--e-${e.id})"></span>`).join('')}</span>
      <span class="pct" title="Índice de cumplimiento">${fmtPct(ind * total, total)}</span>
    </button>`).join('');
  $('#tabla-materias').innerHTML = `<div class="desplazable"><table class="tabla"><thead><tr><th>Materia</th><th>Total</th>${ESTADOS.map((e) => `<th>${e.nombre}</th>`).join('')}<th>Índice</th></tr></thead><tbody>${
    filas.map(({ t, c, total, ind }) => `<tr><td>${t.num}. ${esc(t.nombre)}</td><td>${total}</td>${ESTADOS.map((e) => `<td>${c[e.id]}</td>`).join('')}<td>${fmtPct(ind * total, total)}</td></tr>`).join('')}</tbody></table></div>`;
}

// ---------- Evolución ----------
function pintarEvolucion() {
  const total = S.datos.compromisos.length;
  const puntos = S.historial.map((h) => ({ fecha: h.fecha, v: indice(h.conteo, total), c: h.conteo }));
  if (puntos.length < 2) {
    const p = puntos[0];
    $('#evolucion').innerHTML = `<div class="vacio">${p ? `Primera evaluación el ${fmtFecha(p.fecha)}: índice ${fmtPct(p.v * total, total)}.` : 'Aún no hay evaluaciones.'} La curva aparecerá con la segunda evaluación del motor.</div>`;
    return;
  }
  const W = 520, H = 180, m = { t: 12, r: 12, b: 24, l: 40 };
  const max = Math.max(0.1, ...puntos.map((p) => p.v)) * 1.15;
  const x = (i) => m.l + (i * (W - m.l - m.r)) / (puntos.length - 1);
  const y = (v) => H - m.b - (v / max) * (H - m.t - m.b);
  const ticks = [0, max / 2, max];
  const linea = puntos.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
  $('#evolucion').innerHTML = `<div class="grafico-linea"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución del índice de cumplimiento">
    ${ticks.map((t) => `<line x1="${m.l}" x2="${W - m.r}" y1="${y(t)}" y2="${y(t)}" stroke="var(--borde)"/><text x="${m.l - 6}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="var(--tinta-3)">${(t * 100).toFixed(0)} %</text>`).join('')}
    <text x="${m.l}" y="${H - 6}" font-size="11" fill="var(--tinta-3)">${fmtFecha(puntos[0].fecha)}</text>
    <text x="${W - m.r}" y="${H - 6}" font-size="11" text-anchor="end" fill="var(--tinta-3)">${fmtFecha(puntos.at(-1).fecha)}</text>
    <path d="${linea}" fill="none" stroke="var(--acento)" stroke-width="2" stroke-linejoin="round"/>
    ${puntos.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.v)}" r="4" fill="var(--acento)" stroke="var(--superficie)" stroke-width="2"/><rect x="${x(i) - 10}" y="${m.t}" width="20" height="${H - m.t - m.b}" fill="transparent" data-punto="${i}"/>`).join('')}
  </svg></div>`;
  S.puntosEvolucion = puntos;
}

// ---------- Cambios y plazos ----------
function pintarCambios() {
  const ultima = S.ultimaVisita;
  const cambios = S.historial.flatMap((h) => h.cambios.map((c) => ({ ...c, fecha: h.fecha }))).reverse();
  const nuevos = ultima ? cambios.filter((c) => c.fecha >= ultima.slice(0, 10)).length : 0;
  $('#nota-cambios').textContent = ultima
    ? `Desde tu última visita (${fmtFecha(ultima)}): ${nuevos} ${nuevos === 1 ? 'cambio' : 'cambios'}.`
    : 'Cambios de estado confirmados por el motor de verificación.';
  $('#cambios').innerHTML = cambios.length
    ? cambios.slice(0, 12).map((c) => `<li>${icono(c.a)}<button type="button" data-ir="${c.id}">${esc(c.id)} · ${esc(S.porId[c.id]?.titulo)}</button><span class="cuenta-atras">${fmtFecha(c.fecha)}</span></li>`).join('')
    : '<li class="vacio">Todavía no hay cambios verificados. Los 705 compromisos parten de «sin iniciar».</li>';
}

function pintarPlazos() {
  const L = S.estado.legislatura; const hoy = new Date();
  const items = S.datos.compromisos.filter((c) => c.plazo && (c.plazo.dias || c.plazo.fecha)).map((c) => {
    const limite = c.plazo.fecha ? new Date(c.plazo.fecha) : L.tomaPosesion ? new Date(+new Date(L.tomaPosesion) + c.plazo.dias * 86400000) : null;
    return { c, limite, dias: limite ? Math.ceil((limite - hoy) / 86400000) : null };
  }).sort((a, b) => (a.dias ?? 1e9) - (b.dias ?? 1e9));
  $('#plazos').innerHTML = items.map(({ c, limite, dias }) => `<li>${icono(estadoDe(c.id))}<button type="button" data-ir="${c.id}">${esc(c.titulo)}</button><span class="cuenta-atras">${
    limite ? (dias >= 0 ? `${dias} días` : `vencido ${fmtFecha(limite.toISOString())}`) : esc(c.plazo.texto)}</span></li>`).join('');
}

// ---------- Radar en vivo ----------
function estadoRadar(txt, clase = 'activo') { $('#radar-estado').textContent = txt; $('#radar-pulso').className = `pulso ${clase}`; }

function lanzarRadar() {
  $('#btn-radar').disabled = true; S.radar = null;
  estadoRadar('Buscando novedades en el BOE y en la prensa…');
  $('#radar-barra').style.width = '4%'; $('#radar-detalle').textContent = ''; $('#radar-resumen').innerHTML = '';
  const desde = S.estado.actualizado || S.estado.legislatura.elecciones;
  let terminado = false;
  const fin = (r, origen) => { terminado = true; recibirRadar(r, origen); $('#btn-radar').disabled = false; };
  if (!('EventSource' in window)) return radarSinStream(desde, fin);
  const es = new EventSource(`${API}/radar/stream?desde=${encodeURIComponent(desde)}`);
  es.addEventListener('progreso', (ev) => {
    const p = JSON.parse(ev.data);
    $('#radar-barra').style.width = `${Math.max(4, (100 * p.hechas) / p.total)}%`;
    $('#radar-detalle').textContent = p.fase === 'boe' ? `BOE del ${fmtFecha(p.detalle)} revisado` : `Prensa: ${S.temaPor[p.detalle]?.nombre || p.detalle}`;
  });
  es.addEventListener('resultado', (ev) => { es.close(); fin(JSON.parse(ev.data), 'vivo'); });
  es.addEventListener('fallo', () => { es.close(); radarSinStream(desde, fin); });
  es.onerror = () => { if (!terminado) { es.close(); radarSinStream(desde, fin); } };
}

async function radarSinStream(desde, fin) {
  try { return fin(await cargar(`${API}/radar?desde=${encodeURIComponent(desde)}`), 'vivo'); } catch { /* sin servidor */ }
  try { return fin(await cargar('data/senales.json'), 'guardado'); } catch { /* sin datos */ }
  estadoRadar('No se pudo consultar las fuentes ahora mismo.', 'error'); $('#btn-radar').disabled = false;
}

function recibirRadar(r, origen) {
  S.radar = r; S.senalesPor = new Map();
  r.senales.forEach((s) => s.coincidencias.forEach((m) => { const l = S.senalesPor.get(m.id) || []; l.push({ ...s, m }); S.senalesPor.set(m.id, l); }));
  const errores = r.fuentes.boe.errores.length + r.fuentes.medios.errores.length;
  $('#radar-barra').style.width = '100%';
  estadoRadar(origen === 'vivo'
    ? `Búsqueda completada ${r.desdeCache ? '(resultado de los últimos 30 min)' : 'ahora'} · ${new Date(r.generado).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' })}`
    : `Sin conexión con el motor: últimas señales guardadas (${fmtFecha(r.generado)})`, origen === 'vivo' ? 'ok' : 'error');
  $('#radar-detalle').textContent = `Ventana: ${fmtFecha(r.ventana.desde)} – ${fmtFecha(r.ventana.hasta)}${errores ? ` · ${errores} consultas fallidas` : ''}. Las señales son coincidencias automáticas sin verificar: no cambian el estado de ningún compromiso.`;
  const oficiales = r.senales.filter((s) => s.tipo === 'oficial').length;
  const destacadas = r.senales.filter((s) => s.coincidencias[0].relevancia === 'alta');
  $('#radar-resumen').innerHTML = `
    <div class="radar-resumen">
      <div class="mini"><b>${r.analizadas.toLocaleString('es-ES')}</b><span>piezas analizadas</span></div>
      <div class="mini"><b>${r.fuentes.boe.piezas}</b><span>disposiciones del BOE (${r.fuentes.boe.dias} ${r.fuentes.boe.dias === 1 ? 'día' : 'días'})</span></div>
      <div class="mini"><b>${r.fuentes.medios.piezas.toLocaleString('es-ES')}</b><span>noticias en ${r.fuentes.medios.consultas} búsquedas</span></div>
      <div class="mini"><b>${S.senalesPor.size}</b><span>compromisos con señales${oficiales ? ` · ${oficiales} oficiales` : ''}</span></div>
    </div>
    <ul class="senales" id="lista-senales">${destacadas.slice(0, 6).map(htmlSenal).join('')}</ul>
    ${destacadas.length > 6 ? `<button class="boton ver-mas" id="ver-senales" type="button">Ver las ${destacadas.length} señales destacadas</button>` : ''}`;
  $('#ver-senales')?.addEventListener('click', (ev) => { $('#lista-senales').innerHTML = destacadas.map(htmlSenal).join(''); ev.target.remove(); });
  pintarLista();
}

function htmlSenal(s) {
  const m = s.coincidencias[0]; const c = S.porId[m.id];
  return `<li class="senal">
    <span class="etq ${s.tipo === 'oficial' ? 'oficial' : ''}">${s.tipo === 'oficial' ? 'BOE' : 'Prensa'}</span>
    <div><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.titulo.length > 220 ? `${s.titulo.slice(0, 217)}…` : s.titulo)}</a>
      <div class="meta">${esc(s.fuente)} · ${fmtFecha(s.fecha)} · relevancia ${m.relevancia}${m.sentido !== 'mencion' ? ` · <span class="etq ${m.sentido}">${m.sentido}</span>` : ''}</div></div>
    <div class="vinculo">Posible relación con <button type="button" data-ir="${c.id}">${esc(c.id)} · ${esc(c.titulo)}</button></div>
  </li>`;
}

// ---------- Listado ----------
function prepararFiltros() {
  $('#f-tema').insertAdjacentHTML('beforeend', S.datos.temas.map((t) => `<option value="${t.id}">${t.num}. ${esc(t.nombre)}</option>`).join(''));
  $('#f-estado').insertAdjacentHTML('beforeend', ESTADOS.map((e) => `<option value="${e.id}">${e.nombre}</option>`).join(''));
}

function filtrados() {
  const f = S.filtro; const q = normal(f.texto).trim();
  return S.datos.compromisos.filter((c) => (!f.tema || c.tema === f.tema) && (!f.estado || estadoDe(c.id) === f.estado) && (!f.senales || S.senalesPor.has(c.id))
    && (!q || normal(`${c.id} ${c.titulo} ${c.resumen} ${c.cita}`).includes(q)));
}

function pintarLista() {
  const lista = filtrados(); const visibles = lista.slice(0, S.limite);
  $('#contador').textContent = `${lista.length} de ${S.datos.compromisos.length} compromisos, en el orden del programa.`;
  let html = ''; let tema = null; let sub = null;
  for (const c of visibles) {
    if (c.tema !== tema) {
      if (tema) html += '</section>';
      tema = c.tema; sub = null; const t = S.temaPor[tema];
      html += `<section class="grupo-tema"><h3>${t.num}. ${esc(t.nombre)} <small>${esc(t.grupo)} · ${t.total} compromisos</small></h3>`;
    }
    if (c.subtema !== sub) { sub = c.subtema; html += `<p class="subtema">${esc(S.subPor[sub]?.nombre || '')}</p>`; }
    const senales = S.senalesPor.get(c.id) || [];
    html += `<details class="compromiso" id="c-${c.id}" data-id="${c.id}"><summary>
      <span class="codigo">${c.id}</span>${pastilla(estadoDe(c.id))}<span class="titulo-c">${esc(c.titulo)}</span>
      <span class="marcas">${c.plazo ? '<span class="etq" title="Tiene plazo">plazo</span>' : ''}${senales.length ? `<span class="etq oficial" title="Señales del radar">${senales.length} señal${senales.length > 1 ? 'es' : ''}</span>` : ''}</span>
    </summary><div class="ficha"></div></details>`;
  }
  if (tema) html += '</section>';
  if (!lista.length) html = '<p class="vacio">Ningún compromiso coincide con los filtros.</p>';
  if (lista.length > visibles.length) html += `<div class="mas"><button class="boton" id="mas" type="button">Mostrar ${Math.min(200, lista.length - visibles.length)} más (${lista.length - visibles.length} restantes)</button></div>`;
  const abiertos = [...document.querySelectorAll('.compromiso[open]')].map((d) => d.dataset.id);
  $('#lista').innerHTML = html;
  for (const id of abiertos) { const d = $(`#c-${CSS.escape(id)}`); if (d) { d.open = true; pintarFicha(d); } }
  $('#mas')?.addEventListener('click', () => { S.limite += 200; pintarLista(); });
}

function pintarFicha(det) {
  const c = S.porId[det.dataset.id]; const e = S.estado.estados[c.id]; const senales = S.senalesPor.get(c.id) || [];
  const local = almacen.leer(`cpp-verif-${c.id}`);
  det.querySelector('.ficha').innerHTML = `
    <p>${esc(c.resumen)}</p>
    <blockquote>«${esc(c.cita)}» <a href="${esc(c.enlace)}" target="_blank" rel="noopener noreferrer">Programa, pág. ${c.pagina} ↗</a></blockquote>
    ${c.plazo ? `<p><strong>Plazo:</strong> ${esc(c.plazo.texto)}</p>` : ''}
    <div class="dictamen"><h4>Evaluación del observatorio</h4>${e
      ? `<p>${pastilla(e.estado)} ${esc(e.justificacion)}</p><p class="nota">Confianza ${(e.confianza * 100).toFixed(0)} % · ${esc(e.modelo || '')} · ${fmtFecha(e.actualizado)}${e.motivo ? ` · ${esc(e.motivo)}` : ''}</p>
         ${e.evidencias?.length ? `<ul>${e.evidencias.map((v) => `<li><a href="${esc(v.url)}" target="_blank" rel="noopener noreferrer">${esc(v.titulo)}</a> <span class="nota">${esc(v.fuente)} · ${fmtFecha(v.fecha)}</span></li>`).join('')}</ul>` : ''}`
      : `<p>${pastilla('sin_iniciar')} Sin evidencias verificadas por el motor.</p>`}</div>
    ${senales.length ? `<div><h4>Señales del radar (sin verificar)</h4><ul>${senales.slice(0, 6).map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.titulo)}</a> <span class="nota">${s.tipo === 'oficial' ? 'BOE' : esc(s.fuente)} · ${fmtFecha(s.fecha)} · ${s.m.relevancia}</span></li>`).join('')}</ul></div>` : ''}
    <div class="verif">${local ? htmlVerificacion(local) : ''}<button class="boton" data-verificar="${c.id}" type="button">${local ? 'Repetir' : 'Verificar a fondo'} con IA y búsqueda web</button></div>`;
}

function htmlVerificacion(v) {
  return `<div class="dictamen"><h4>Tu verificación a fondo (solo en este navegador)</h4><p>${pastilla(v.estado)} ${esc(v.justificacion)}</p>
    <p class="nota">Confianza ${(v.confianza * 100).toFixed(0)} % · ${esc(v.modelo)} · ${fmtFecha(v.fecha)}${v.coste ? ` · ${v.coste.toFixed(4)} USD` : ''}</p>
    ${v.fuentesWeb?.length ? `<ul>${v.fuentesWeb.map((f) => `<li><a href="${esc(f.url)}" target="_blank" rel="noopener noreferrer">${esc(f.titulo || f.url)}</a></li>`).join('')}</ul>` : ''}</div>`;
}

async function verificar(btn) {
  const id = btn.dataset.verificar; const clave = almacen.leer('cpp-clave');
  if (!clave) { $('#dlg-ajustes').showModal(); return; }
  btn.disabled = true; btn.textContent = 'Buscando y razonando… (hasta 1 minuto)';
  try {
    const evidencias = (S.senalesPor.get(id) || []).slice(0, 6).map((s) => ({ tipo: s.tipo, fuente: s.fuente, titulo: s.titulo, fecha: s.fecha, organismo: s.organismo }));
    const r = await fetch(`${API}/verificar`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-OpenRouter-Key': clave }, body: JSON.stringify({ id, evidencias }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || r.status);
    almacen.guardar(`cpp-verif-${id}`, { ...j, fecha: new Date().toISOString() });
    pintarFicha(btn.closest('details'));
  } catch (e) {
    btn.disabled = false; btn.textContent = `Error: ${e.message}. Reintentar`;
  }
}

// ---------- Interacción ----------
function irA(id) {
  const c = S.porId[id]; if (!c) return;
  if (!filtrados().includes(c)) { Object.assign(S.filtro, { texto: '', tema: '', estado: '', senales: false }); sincronizarFiltros(); }
  const pos = filtrados().indexOf(c); if (pos >= S.limite) S.limite = pos + 20;
  pintarLista();
  const det = $(`#c-${CSS.escape(id)}`); det.open = true; pintarFicha(det);
  det.scrollIntoView({ behavior: 'smooth', block: 'center' }); det.classList.add('resaltado');
  history.replaceState(null, '', `#${id}`);
}
function abrirDesdeHash() { const id = decodeURIComponent(location.hash.slice(1)); if (S.porId[id]) setTimeout(() => irA(id), 50); }

function sincronizarFiltros() {
  $('#f-texto').value = S.filtro.texto; $('#f-tema').value = S.filtro.tema; $('#f-estado').value = S.filtro.estado; $('#f-senales').checked = S.filtro.senales;
  document.querySelectorAll('.materia').forEach((b) => b.classList.toggle('activa', b.dataset.tema === S.filtro.tema));
}
function filtrar(cambios, desplazar = false) {
  Object.assign(S.filtro, cambios); S.limite = 120; sincronizarFiltros(); pintarLista();
  if (desplazar) $('#listado').scrollIntoView({ behavior: 'smooth' });
}

function aplicarTema(t) { if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; }

function tooltip(ev, html) {
  const tt = $('#tooltip');
  if (!html) { tt.hidden = true; return; }
  tt.innerHTML = html; tt.hidden = false;
  const r = tt.getBoundingClientRect();
  tt.style.left = `${Math.min(ev.clientX + 14, innerWidth - r.width - 8)}px`;
  tt.style.top = `${Math.min(ev.clientY + 14, innerHeight - r.height - 8)}px`;
}

function exportarCSV() {
  const filas = [['codigo', 'materia', 'subtema', 'compromiso', 'estado', 'confianza', 'justificacion', 'pagina', 'enlace', 'senales_radar']];
  for (const c of filtrados()) {
    const e = S.estado.estados[c.id];
    filas.push([c.id, S.temaPor[c.tema].nombre, S.subPor[c.subtema]?.nombre || '', c.titulo, E[estadoDe(c.id)].nombre, e?.confianza ?? '', e?.justificacion ?? '', c.pagina, c.enlace, (S.senalesPor.get(c.id) || []).length]);
  }
  const csv = filas.map((f) => f.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(';')).join('\r\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([`﻿${csv}`], { type: 'text/csv' })), download: `compromisos-pp-${new Date().toISOString().slice(0, 10)}.csv` });
  a.click(); URL.revokeObjectURL(a.href);
}

function conectarUI() {
  let t;
  $('#f-texto').addEventListener('input', (e) => { clearTimeout(t); t = setTimeout(() => filtrar({ texto: e.target.value }), 180); });
  $('#f-tema').addEventListener('change', (e) => filtrar({ tema: e.target.value }));
  $('#f-estado').addEventListener('change', (e) => filtrar({ estado: e.target.value }));
  $('#f-senales').addEventListener('change', (e) => filtrar({ senales: e.target.checked }));
  $('#btn-csv').addEventListener('click', exportarCSV);
  $('#btn-radar').addEventListener('click', lanzarRadar);
  $('#btn-actualizar').addEventListener('click', actualizarTodo);
  $('#btn-metodo').addEventListener('click', () => $('#dlg-metodo').showModal());
  $('#btn-ajustes').addEventListener('click', () => { $('#clave').value = almacen.leer('cpp-clave') || ''; $('#dlg-ajustes').showModal(); });
  $('#guardar-clave').addEventListener('click', () => { const v = $('#clave').value.trim(); if (v) almacen.guardar('cpp-clave', v); else almacen.borrar('cpp-clave'); $('#dlg-ajustes').close(); });
  $('#borrar-clave').addEventListener('click', () => { almacen.borrar('cpp-clave'); $('#clave').value = ''; });
  $('#btn-tema').addEventListener('click', () => {
    const oscuro = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    const nuevo = oscuro ? 'light' : 'dark'; aplicarTema(nuevo); almacen.guardar('cpp-tema', nuevo);
  });
  $('#kpis').addEventListener('click', (e) => { const k = e.target.closest('.kpi'); if (k) filtrar({ estado: k.dataset.estado, tema: '' }, true); });
  const materias = $('#materias');
  materias.addEventListener('click', (e) => { const b = e.target.closest('.materia'); if (b) filtrar({ tema: S.filtro.tema === b.dataset.tema ? '' : b.dataset.tema }, true); });
  materias.addEventListener('mousemove', (e) => {
    const b = e.target.closest('.materia'); if (!b) return tooltip(e, null);
    const f = S.filasMaterias.find((x) => x.t.id === b.dataset.tema);
    tooltip(e, `<b>${esc(f.t.nombre)}</b>${ESTADOS.map((s) => `<div><span>${icono(s.id)} ${s.nombre}</span><span>${f.c[s.id]} · ${fmtPct(f.c[s.id], f.total)}</span></div>`).join('')}`);
  });
  materias.addEventListener('mouseleave', (e) => tooltip(e, null));
  $('#evolucion').addEventListener('mousemove', (e) => {
    const i = e.target.dataset?.punto; if (i == null) return tooltip(e, null);
    const p = S.puntosEvolucion[i]; const total = S.datos.compromisos.length;
    tooltip(e, `<b>${fmtFecha(p.fecha)}</b><div><span>Índice</span><span>${fmtPct(p.v * total, total)}</span></div>${ESTADOS.map((s) => `<div><span>${s.nombre}</span><span>${p.c[s.id]}</span></div>`).join('')}`);
  });
  $('#evolucion').addEventListener('mouseleave', (e) => tooltip(e, null));
  document.addEventListener('click', (e) => {
    const ir = e.target.closest('[data-ir]'); if (ir) { e.preventDefault(); irA(ir.dataset.ir); }
    const v = e.target.closest('[data-verificar]'); if (v) verificar(v);
  });
  $('#lista').addEventListener('toggle', (e) => { if (e.target.open && !e.target.querySelector('.ficha').childElementCount) pintarFicha(e.target); }, true);
}

iniciar().catch((e) => { document.querySelector('main').insertAdjacentHTML('afterbegin', `<p class="vacio">No se pudieron cargar los datos: ${esc(e.message)}</p>`); });
