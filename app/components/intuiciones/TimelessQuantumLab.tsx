'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildStaticEntangledMap,
  evaluateQuantumSlice,
  QUANTUM_SYSTEMS,
  type QuantumSlice,
  type QuantumSystemId,
} from '@/lib/intuitions/timelessQuantum';

type MenuId = 'archivo' | 'edicion' | 'vista' | 'herramientas' | 'ajustes' | 'ayuda';
type ViewMode = 'estudio' | 'mapa' | 'ecuaciones';
type ModalId = 'parametros' | 'ajustes' | 'ayuda' | null;
type HelpTab = 'bachillerato' | 'manual' | 'atajos' | 'acerca';

const SPEED_PRESETS: { value: number; label: string; short: string }[] = [
  { value: 0.15, label: 'Ultra lenta (0.15×)', short: '0.15×' },
  { value: 0.3, label: 'Cámara lenta (0.3×)', short: '0.3×' },
  { value: 0.6, label: 'Pausada (0.6×)', short: '0.6×' },
  { value: 1.0, label: 'Normal (1×)', short: '1×' },
];

interface QuantumNarration {
  phaseTitle: string;
  explanation: string;
  formulaLive: string;
  clockNote: string | null;
}

function buildQuantumNarration(
  systemId: QuantumSystemId,
  slice: QuantumSlice,
  clockLevels: number
): QuantumNarration {
  const deg = Math.round((slice.theta * 180) / Math.PI);
  const dVal = slice.dMeanXdTheta;
  const clockNote =
    clockLevels > 0
      ? `Reloj cuántico finito activo (${clockLevels} niveles): como el reloj físico tiene energía finita, su incertidumbre Δθ difumina las interferencias de ψ(x|θ) (visibilidad ${(slice.visibility * 100).toFixed(0)}%). ¡Un fenómeno genuinamente cuántico que solo aparece al eliminar el tiempo ideal t!`
      : null;

  if (systemId === 'pozo-armonico-3') {
    const peakCenter = slice.prob[Math.floor(slice.prob.length / 2)] ?? 0;
    const isFocused = peakCenter > 2.2;
    return {
      phaseTitle: isFocused
        ? 'Interferencia constructiva en el centro'
        : 'Onda dividida hacia los bordes del pozo',
      explanation: isFocused
        ? `Al marcar el reloj físico θ = ${slice.theta.toFixed(2)} rad (${deg}°), las ondas n=1 y n=3 se suman en el centro del pozo. No hemos usado t: esta forma es el corte horizontal θ = ${slice.theta.toFixed(2)} del mapa estático de la derecha.`
        : `Para θ = ${slice.theta.toFixed(2)} rad (${deg}°), la fase relativa entre n=1 y n=3 provoca interferencia destructiva en el centro y la probabilidad se desplaza hacia ambos lados sin necesidad de ningún parámetro temporal externo.`,
      formulaLive: `iℏω · ∂Ψ/∂θ = Ĥ_S Ψ  |  θ = ${slice.theta.toFixed(2)} rad · ⟨x⟩ = ${slice.meanX.toFixed(2)} · d⟨x⟩/dθ = ${dVal.toFixed(2)}`,
      clockNote,
    };
  }

  let phaseTitle = 'Desplazamiento del paquete cuántico respecto a θ';
  let explanation = `Mientras el observable del reloj físico marca θ = ${slice.theta.toFixed(2)} rad (${deg}°), la posición media cuántica es ⟨x⟩ = ${slice.meanX.toFixed(2)}. Por cada radián que avanza el reloj θ, el paquete se desplaza d⟨x⟩/dθ = ${dVal.toFixed(2)}.`;
  if (slice.meanX < 0.36) {
    phaseTitle = 'Paquete concentrado en la pared izquierda';
    explanation = `En el corte θ = ${slice.theta.toFixed(2)} rad (${deg}°), la densidad de probabilidad |Ψ(x|θ)|² se concentra a la izquierda (⟨x⟩ = ${slice.meanX.toFixed(2)}). Observa la barra dorada en el mapa estático de la derecha: el universo global no cambia, solo leemos otra correlación (x, θ).`;
  } else if (slice.meanX > 0.64) {
    phaseTitle = 'Paquete concentrado en la pared derecha';
    explanation = `En el corte θ = ${slice.theta.toFixed(2)} rad (${deg}°), la interferencia entre niveles concentra la partícula a la derecha (⟨x⟩ = ${slice.meanX.toFixed(2)}), a punto de rebotar respecto a θ.`;
  } else if (Math.abs(dVal) > 0.14) {
    phaseTitle = dVal > 0 ? 'Tránsito rápido hacia la derecha (+d⟨x⟩/dθ)' : 'Tránsito rápido hacia la izquierda (-d⟨x⟩/dθ)';
    explanation = `El paquete cruza el centro del pozo (⟨x⟩ = ${slice.meanX.toFixed(2)}) con tasa relacional d⟨x⟩/dθ = ${dVal.toFixed(2)}. La derivada ∂Ψ/∂θ sustituye por completo a ∂Ψ/∂t.`;
  }

  return {
    phaseTitle,
    explanation,
    formulaLive: `iℏω · ∂Ψ(x,θ)/∂θ = -(ℏ²/2m) ∂²Ψ/∂x²  |  θ = ${slice.theta.toFixed(2)} rad · d⟨x⟩/dθ = ${dVal.toFixed(2)}`,
    clockNote,
  };
}

export default function TimelessQuantumLab() {
  const [systemId, setSystemId] = useState<QuantumSystemId>('pozo-superposicion');
  const [theta, setTheta] = useState<number>(0.65); // [0, 2*pi]
  const [omegaScale, setOmegaScale] = useState<number>(1.5);
  const [clockLevels, setClockLevels] = useState<number>(0); // 0 = ideal, 8 = finite quantum clock
  const [showComponents, setShowComponents] = useState<boolean>(true);

  // Slow-motion & narration state
  const [playing, setPlaying] = useState<boolean>(true);
  const [speed, setSpeed] = useState<number>(0.3); // Default slow motion
  const [showNarration, setShowNarration] = useState<boolean>(true);
  const [chronicle, setChronicle] = useState<string[]>([]);

  // Desktop UI state
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('estudio');
  const [activeModal, setActiveModal] = useState<ModalId>(null);
  const [helpTab, setHelpTab] = useState<HelpTab>('bachillerato');

  const menuBarRef = useRef<HTMLDivElement>(null);
  const lastPhaseRef = useRef<string>('');

  const spec = useMemo(
    () => QUANTUM_SYSTEMS.find((s) => s.id === systemId)!,
    [systemId]
  );

  const slice = useMemo(
    () => evaluateQuantumSlice(systemId, theta, omegaScale, clockLevels, 90),
    [systemId, theta, omegaScale, clockLevels]
  );

  const staticMap = useMemo(
    () => buildStaticEntangledMap(systemId, omegaScale, clockLevels, 36, 44),
    [systemId, omegaScale, clockLevels]
  );

  const narration = useMemo(
    () => buildQuantumNarration(systemId, slice, clockLevels),
    [systemId, slice, clockLevels]
  );

  useEffect(() => {
    const key = `${systemId}:${narration.phaseTitle}:${clockLevels > 0 ? 'fin' : 'id'}`;
    if (lastPhaseRef.current === key) return;
    lastPhaseRef.current = key;
    const entry = `[θ=${theta.toFixed(2)} rad] ${narration.phaseTitle} — ⟨x⟩=${slice.meanX.toFixed(2)}, d⟨x⟩/dθ=${slice.dMeanXdTheta.toFixed(2)}`;
    setChronicle((prev) => [entry, ...prev].slice(0, 4));
  }, [systemId, narration.phaseTitle, clockLevels, theta, slice.meanX, slice.dMeanXdTheta]);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setTheta((th) => {
        const next = th + dt * 0.85 * speed;
        return next >= Math.PI * 2 ? next - Math.PI * 2 : next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed]);

  useEffect(() => {
    const onMouseDown = (e: MouseEvent) => {
      if (menuBarRef.current && !menuBarRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setActiveModal(null);
      } else if (e.key === ' ' && activeModal === null) {
        e.preventDefault();
        setPlaying((p) => !p);
      } else if (e.key.toLowerCase() === 'r' && activeModal === null) {
        setClockLevels((c) => (c === 0 ? 8 : 0));
      } else if (e.altKey && e.key === '1') {
        e.preventDefault();
        setViewMode('estudio');
      } else if (e.altKey && e.key === '2') {
        e.preventDefault();
        setViewMode('mapa');
      } else if (e.altKey && e.key === '3') {
        e.preventDefault();
        setViewMode('ecuaciones');
      } else if (e.key === 'F1') {
        e.preventDefault();
        setHelpTab('bachillerato');
        setActiveModal('ayuda');
      }
    };
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeModal]);

  const exportJson = useCallback(() => {
    const payload = {
      laboratorio: 'Mecánica Cuántica sin Tiempo (Page–Wootters / Wheeler–DeWitt)',
      sistema: spec.nombre,
      ecuacion_global_sin_t: spec.timelessGlobalEq,
      ecuacion_onda_relacional: spec.relationalWaveEq,
      theta_rad: theta,
      meanX: slice.meanX,
      dMeanXdTheta: slice.dMeanXdTheta,
      reloj_niveles_finitos: clockLevels === 0 ? 'Ideal' : clockLevels,
      visibilidad_cuantica: slice.visibility,
      exportado: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cuantica-sin-tiempo-${systemId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setOpenMenu(null);
  }, [spec, theta, slice, clockLevels, systemId]);

  const menuBtnClass = (id: MenuId) =>
    `px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer select-none ${
      openMenu === id
        ? 'bg-cyan-600 text-white'
        : 'text-slate-200 hover:bg-slate-800 hover:text-white'
    }`;

  const itemClass =
    'w-full flex items-center justify-between gap-4 px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-cyan-600/25 hover:text-white transition-colors';

  const dropdownClass =
    'absolute left-0 top-full mt-1 min-w-[290px] rounded-md border border-slate-700 bg-slate-900 shadow-2xl py-1 z-50';

  return (
    <div className="w-full max-w-[1360px] mx-auto px-3 sm:px-6 pt-5 pb-8">
      <div className="rounded-xl border border-slate-700/80 bg-[#0b1322] shadow-2xl overflow-hidden flex flex-col min-h-[76vh]">
        {/* BARRA SUPERIOR DE MENÚS DE ESCRITORIO */}
        <div
          ref={menuBarRef}
          className="h-10 bg-slate-950 border-b border-slate-800 px-3 flex items-center justify-between gap-2 select-none"
        >
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold text-cyan-400 mr-2 hidden sm:inline">
              ψ Cuántica sin t
            </span>

            {/* ARCHIVO */}
            <div className="relative">
              <button
                type="button"
                className={menuBtnClass('archivo')}
                onClick={() => setOpenMenu(openMenu === 'archivo' ? null : 'archivo')}
              >
                Archivo
              </button>
              {openMenu === 'archivo' && (
                <div className={dropdownClass}>
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Elegir estado cuántico entrelazado
                  </div>
                  {QUANTUM_SYSTEMS.map((sys) => (
                    <button
                      key={sys.id}
                      type="button"
                      className={itemClass}
                      onClick={() => {
                        setSystemId(sys.id);
                        setTheta(0.4);
                        setChronicle([]);
                        lastPhaseRef.current = '';
                        setOpenMenu(null);
                      }}
                    >
                      <span>{systemId === sys.id ? '✓ ' : ''}{sys.nombre}</span>
                    </button>
                  ))}
                  <div className="my-1 border-t border-slate-800" />
                  <button type="button" className={itemClass} onClick={exportJson}>
                    <span>Exportar estado cuántico (JSON)</span>
                  </button>
                  <Link href="/intuiciones" className={itemClass} onClick={() => setOpenMenu(null)}>
                    <span>← Volver a Intuiciones</span>
                  </Link>
                  <Link href="/aplicaciones" className={itemClass} onClick={() => setOpenMenu(null)}>
                    <span>← Volver a Aplicaciones</span>
                  </Link>
                </div>
              )}
            </div>

            {/* EDICIÓN */}
            <div className="relative">
              <button
                type="button"
                className={menuBtnClass('edicion')}
                onClick={() => setOpenMenu(openMenu === 'edicion' ? null : 'edicion')}
              >
                Edición
              </button>
              {openMenu === 'edicion' && (
                <div className={dropdownClass}>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setActiveModal('parametros');
                      setOpenMenu(null);
                    }}
                  >
                    <span>Acoplamiento ω y precisión del reloj cuántico…</span>
                  </button>
                </div>
              )}
            </div>

            {/* VISTA */}
            <div className="relative">
              <button
                type="button"
                className={menuBtnClass('vista')}
                onClick={() => setOpenMenu(openMenu === 'vista' ? null : 'vista')}
              >
                Vista
              </button>
              {openMenu === 'vista' && (
                <div className={dropdownClass}>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setViewMode('estudio');
                      setOpenMenu(null);
                    }}
                  >
                    <span>{viewMode === 'estudio' ? '✓ ' : ''}Estudio Dual (Onda + Mapa Estático 2D)</span>
                    <span className="text-[10px] text-slate-400">Alt+1</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setViewMode('mapa');
                      setOpenMenu(null);
                    }}
                  >
                    <span>{viewMode === 'mapa' ? '✓ ' : ''}Mapa Universo Congelado |Ψ(x,θ)|²</span>
                    <span className="text-[10px] text-slate-400">Alt+2</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setViewMode('ecuaciones');
                      setOpenMenu(null);
                    }}
                  >
                    <span>{viewMode === 'ecuaciones' ? '✓ ' : ''}Derivación Ecuación de Onda sin t</span>
                    <span className="text-[10px] text-slate-400">Alt+3</span>
                  </button>
                  <div className="my-1 border-t border-slate-800" />
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setShowComponents((c) => !c);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{showComponents ? '✓ ' : ''}Mostrar Re(ψ) e Im(ψ)</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setShowNarration((n) => !n);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{showNarration ? '✓ ' : ''}Mostrar narrador en directo</span>
                  </button>
                </div>
              )}
            </div>

            {/* HERRAMIENTAS */}
            <div className="relative">
              <button
                type="button"
                className={menuBtnClass('herramientas')}
                onClick={() => setOpenMenu(openMenu === 'herramientas' ? null : 'herramientas')}
              >
                Herramientas
              </button>
              {openMenu === 'herramientas' && (
                <div className={dropdownClass}>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setPlaying((p) => !p);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{playing ? 'Pausar barrido de θ' : 'Reproducir barrido de θ'}</span>
                    <span className="text-[10px] text-slate-400">Espacio</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setClockLevels((c) => (c === 0 ? 8 : 0));
                      setOpenMenu(null);
                    }}
                  >
                    <span>
                      {clockLevels > 0 ? '✓ ' : ''}Probar reloj cuántico finito (borrosidad cuántica)
                    </span>
                    <span className="text-[10px] text-slate-400">R</span>
                  </button>
                </div>
              )}
            </div>

            {/* AJUSTES */}
            <div className="relative">
              <button
                type="button"
                className={menuBtnClass('ajustes')}
                onClick={() => setOpenMenu(openMenu === 'ajustes' ? null : 'ajustes')}
              >
                Ajustes
              </button>
              {openMenu === 'ajustes' && (
                <div className={dropdownClass}>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setActiveModal('ajustes');
                      setOpenMenu(null);
                    }}
                  >
                    <span>Velocidad de cámara lenta…</span>
                  </button>
                </div>
              )}
            </div>

            {/* AYUDA */}
            <div className="relative">
              <button
                type="button"
                className={menuBtnClass('ayuda')}
                onClick={() => setOpenMenu(openMenu === 'ayuda' ? null : 'ayuda')}
              >
                Ayuda
              </button>
              {openMenu === 'ayuda' && (
                <div className={dropdownClass}>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setHelpTab('bachillerato');
                      setActiveModal('ayuda');
                      setOpenMenu(null);
                    }}
                  >
                    <span>Demostración (Nivel Bachillerato)</span>
                    <span className="text-[10px] text-slate-400">F1</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setHelpTab('manual');
                      setActiveModal('ayuda');
                      setOpenMenu(null);
                    }}
                  >
                    <span>Manual paso a paso</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setHelpTab('atajos');
                      setActiveModal('ayuda');
                      setOpenMenu(null);
                    }}
                  >
                    <span>Atajos de teclado</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setHelpTab('acerca');
                      setActiveModal('ayuda');
                      setOpenMenu(null);
                    }}
                  >
                    <span>Acerca de esta intuición</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* BOTÓN DIRECTO DE AYUDA (NIVEL BACHILLERATO) */}
          <div className="flex items-center gap-2">
            {clockLevels > 0 && (
              <span className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-700/60 text-amber-300 text-[10px] font-semibold hidden md:inline">
                Reloj finito ({clockLevels} niveles)
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setHelpTab('bachillerato');
                setActiveModal('ayuda');
                setOpenMenu(null);
              }}
              className="px-2.5 py-1 rounded bg-cyan-600/20 hover:bg-cyan-600/35 border border-cyan-500/50 text-cyan-200 text-xs font-semibold transition-colors"
            >
              ? Ayuda (Bachillerato)
            </button>
          </div>
        </div>

        {/* ÁREA DE TRABAJO LIMPIA */}
        {viewMode === 'ecuaciones' ? (
          <div className="flex-1 p-6 space-y-5 bg-[#0d1628]">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-cyan-400 mb-1">
                Cómo quitar el tiempo t de la ecuación de Schrödinger
              </p>
              <h1 className="text-2xl font-bold text-white m-0">{spec.nombre}</h1>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <EqBox
                step="1. Ecuación clásica (con reloj externo t)"
                color="text-blue-300"
                eq={spec.classicalEq}
                note="Depende de un parámetro clásico t externo al sistema cuántico."
              />
              <EqBox
                step="2. Universo compuesto estático (sin t)"
                color="text-purple-300"
                eq={spec.timelessGlobalEq}
                note="Ecuación de Wheeler–DeWitt: la energía total del sistema + reloj físico es nula. El estado global Ψ(x,θ) nunca cambia."
              />
              <EqBox
                step="3. Ecuación de onda relacional (∂/∂θ vs ∂²/∂x²)"
                color="text-cyan-300"
                eq={spec.relationalWaveEq}
                note="Al sustituir Ĥ_reloj = -iℏω·∂/∂θ aparece la evolución de x respecto al observable físico θ del reloj, ¡sin la variable t!"
              />
            </div>
            <div className="rounded-xl bg-cyan-950/25 border border-cyan-800/50 p-4 text-sm text-slate-200 leading-relaxed">
              <strong>Teorema de Ehrenfest relacional (cambio de una variable contra otra):</strong>{' '}
              <code>d⟨x⟩/dθ = ⟨p⟩ / (m · ω)</code>. Igual que en física clásica, la derivada temporal se sustituye por el cambio
              directo entre dos observables físicos reales (<code>x</code> y <code>θ</code>).
            </div>
          </div>
        ) : (
          <div
            className={`flex-1 grid ${
              viewMode === 'estudio' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
            }`}
          >
            {/* PANEL IZQUIERDO: ONDA CONDICIONADA psi(x | theta) + RELOJ CUÁNTICO */}
            {viewMode === 'estudio' && (
              <div className="lg:col-span-7 border-b lg:border-b-0 lg:border-r border-slate-800 p-5 flex flex-col justify-between bg-[#0a1220]">
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                        Onda cuántica condicionada ψ(x | θ) · Sin variable t
                      </div>
                      <div className="text-xs text-slate-300 font-mono mt-0.5">{spec.relationalWaveEq}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setClockLevels((c) => (c === 0 ? 8 : 0))}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors ${
                        clockLevels > 0
                          ? 'bg-amber-600/25 border-amber-500 text-amber-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-cyan-500'
                      }`}
                    >
                      {clockLevels > 0 ? 'Volver a reloj ideal' : 'Probar reloj cuántico finito'}
                    </button>
                  </div>

                  {/* GRÁFICA DE ONDA + DIAL FÍSICO θ */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <div className="sm:col-span-3 flex flex-col items-center justify-center rounded-lg bg-[#070d1a] border border-slate-800 p-3">
                      <ClockDial theta={theta} finite={clockLevels > 0} />
                      <div className="text-[11px] font-mono text-cyan-300 font-bold mt-2">
                        θ = {theta.toFixed(2)} rad
                      </div>
                      <div className="text-[10px] text-slate-400 text-center">
                        Observable físico del reloj C (no es t)
                      </div>
                    </div>
                    <div className="sm:col-span-9">
                      <WavePlot slice={slice} showComponents={showComponents} />
                    </div>
                  </div>
                </div>

                {/* CONTROLES DE CÁMARA LENTA Y BARRIDO DE θ */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-950/75 border border-slate-800 px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      className="px-2.5 py-1 rounded bg-cyan-600/25 hover:bg-cyan-600/40 border border-cyan-500/50 text-cyan-200 text-xs font-semibold"
                    >
                      {playing ? '⏸ Pausar' : '▶ Barrer θ'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        setTheta((th) => (th + 0.25) % (Math.PI * 2));
                      }}
                      className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs"
                    >
                      Paso θ →
                    </button>
                  </div>
                  <div className="flex items-center gap-1 text-[11px]">
                    <span className="text-slate-400 mr-1">Cámara lenta:</span>
                    {SPEED_PRESETS.map((sp) => (
                      <button
                        key={sp.value}
                        type="button"
                        onClick={() => setSpeed(sp.value)}
                        className={`px-2 py-0.5 rounded font-mono border transition-colors ${
                          Math.abs(speed - sp.value) < 0.02
                            ? 'bg-cyan-600/30 border-cyan-500 text-cyan-200 font-bold'
                            : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                        }`}
                      >
                        {sp.short}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* PANEL DERECHO: MAPA 2D ESTÁTICO |Psi(x, theta)|^2 (PAGE-WOOTTERS) */}
            <div
              className={`${
                viewMode === 'estudio' ? 'lg:col-span-5' : 'col-span-1'
              } p-5 flex flex-col justify-between bg-[#0d1628]`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                      Universo global congelado |Ψ(x, θ)|²
                    </div>
                    <div className="text-[11px] text-slate-400">
                      Haz clic o arrastra en el mapa para leer cualquier corte θ sin usar t
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-purple-950 border border-purple-700/60 text-purple-200 text-[10px] font-bold">
                    Ĥ_total Ψ = 0
                  </span>
                </div>

                <StaticEntangledHeatmap
                  rows={staticMap}
                  currentTheta={theta}
                  onPickTheta={(th) => {
                    setPlaying(false);
                    setTheta(th);
                  }}
                />
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-xs">
                <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-400 font-sans">Posición ⟨x⟩(θ)</div>
                  <div className="text-cyan-300 font-bold text-sm">{slice.meanX.toFixed(3)}</div>
                </div>
                <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-400 font-sans">Diferencial d⟨x⟩/dθ</div>
                  <div className="text-amber-300 font-bold text-sm">{slice.dMeanXdTheta.toFixed(3)}</div>
                </div>
                <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-400 font-sans">Visibilidad cuántica</div>
                  <div className="text-emerald-300 font-bold text-sm">
                    {(slice.visibility * 100).toFixed(0)}%
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* NARRADOR EN DIRECTO SINCRONIZADO */}
        {showNarration && viewMode !== 'ecuaciones' && (
          <div className="border-t border-slate-800 bg-[#08101e] px-5 py-3.5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-8 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-block w-2 h-2 rounded-full bg-cyan-400" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                    Qué estás viendo ahora · {narration.phaseTitle}
                  </span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed m-0">
                  {narration.explanation}
                </p>
                <div className="font-mono text-xs text-amber-300/95">
                  {narration.formulaLive}
                </div>
                {narration.clockNote && (
                  <p className="text-xs text-amber-200 bg-amber-950/40 border border-amber-700/40 rounded px-2.5 py-1.5 m-0">
                    {narration.clockNote}
                  </p>
                )}
              </div>

              <div className="lg:col-span-4 rounded-lg bg-slate-950/75 border border-slate-800 p-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Crónica relacional (sin variable t)
                </div>
                <ul className="space-y-1 text-[11px] font-mono text-slate-300 m-0 p-0 list-none">
                  {chronicle.map((line, idx) => (
                    <li
                      key={`${line}-${idx}`}
                      className={idx === 0 ? 'text-cyan-300' : 'text-slate-400'}
                    >
                      {line}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* BARRA DE ESTADO DISCRETA */}
        <div className="h-7 bg-slate-950 border-t border-slate-800 px-3 flex items-center justify-between text-[11px] text-slate-400">
          <span>
            <strong className="text-slate-200">{spec.nombre}</strong> · Velocidad:{' '}
            <strong className="text-cyan-300">{speed}×</strong>
          </span>
          <span>
            Ecuación activa: iℏω·∂Ψ/∂θ = Ĥ_S Ψ · Sin parámetro temporal t
          </span>
        </div>
      </div>

      {/* DIÁLOGO: PARÁMETROS CUÁNTICOS */}
      {activeModal === 'parametros' && (
        <ModalDialog title="Parámetros del reloj cuántico y acoplamiento" onClose={() => setActiveModal(null)}>
          <div className="space-y-4 text-xs text-slate-300">
            <label className="block">
              <div className="flex justify-between mb-1">
                <span>Escala de acoplamiento ω (velocidad relativa reloj/sistema)</span>
                <span className="font-mono text-cyan-300 font-bold">{omegaScale.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.6"
                max="3.0"
                step="0.1"
                value={omegaScale}
                onChange={(e) => setOmegaScale(parseFloat(e.target.value))}
                className="w-full"
              />
            </label>
            <label className="block">
              <div className="flex justify-between mb-1">
                <span>Niveles del reloj cuántico (0 = ideal, 4–16 = reloj finito)</span>
                <span className="font-mono text-amber-300 font-bold">
                  {clockLevels === 0 ? 'Ideal (∞)' : `${clockLevels} niveles`}
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="16"
                step="2"
                value={clockLevels}
                onChange={(e) => setClockLevels(parseInt(e.target.value, 10))}
                className="w-full"
              />
            </label>
          </div>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              className="px-3 py-1.5 text-xs rounded bg-cyan-600 text-white font-semibold"
              onClick={() => setActiveModal(null)}
            >
              Aplicar y cerrar
            </button>
          </div>
        </ModalDialog>
      )}

      {/* DIÁLOGO: AJUSTES */}
      {activeModal === 'ajustes' && (
        <ModalDialog title="Ajustes de cámara lenta" onClose={() => setActiveModal(null)}>
          <label className="block text-xs text-slate-300">
            <div className="flex justify-between mb-1">
              <span>Velocidad de barrido en θ</span>
              <span className="font-mono text-cyan-300 font-bold">{speed.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.5"
              step="0.05"
              value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              className="w-full"
            />
          </label>
        </ModalDialog>
      )}

      {/* DIÁLOGO: AYUDA PEDAGÓGICA (NIVEL BACHILLERATO) */}
      {activeModal === 'ayuda' && (
        <ModalDialog title="Ayuda — Ecuación de Onda Cuántica sin Tiempo (Nivel Bachillerato)" onClose={() => setActiveModal(null)} wide>
          <div className="flex gap-2 border-b border-slate-800 pb-2 mb-4 text-xs flex-wrap">
            {(
              [
                ['bachillerato', 'Demostración (Nivel Bachillerato)'],
                ['manual', 'Manual paso a paso'],
                ['atajos', 'Atajos'],
                ['acerca', 'Acerca de'],
              ] as [HelpTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setHelpTab(id)}
                className={`px-2.5 py-1 rounded ${
                  helpTab === id ? 'bg-cyan-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {helpTab === 'bachillerato' && (
            <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
              <p>
                <strong>1. El problema del tiempo en la ecuación de Schrödinger:</strong> La ecuación clásica{' '}
                <code>iℏ ∂ψ/∂t = Ĥ ψ</code> trata el espacio <code>x</code> como una variable cuántica, pero deja el tiempo{' '}
                <code>t</code> fuera, como si existiera un cronómetro gigante externo al universo.
              </p>
              <p>
                <strong>2. Cómo eliminamos la variable t (Page–Wootters, 1983):</strong> Metemos el reloj <em>dentro</em> del
                sistema cuántico. Ahora tenemos dos variables físicas reales: la posición <code>x</code> de nuestra partícula y el
                ángulo <code>θ</code> de un segundo sistema físico (el «reloj cuántico»). El conjunto satisface la ecuación de
                Wheeler–DeWitt <strong>totalmente atemporal</strong>: <code>(Ĥ_sistema + Ĥ_reloj) Ψ(x, θ) = 0</code>.
              </p>
              <p>
                <strong>3. Qué muestra el mapa 2D de la derecha:</strong> El universo global <code>|Ψ(x, θ)|²</code> es una
                fotografía completamente congelada. No hay ningún <code>t</code> corriendo. Sin embargo, cuando preguntas «¿dónde
                está la partícula <code>x</code> <em>condicionada</em> a que el reloj físico marque <code>θ</code>?» (la barra dorada
                horizontal), obtienes exactamente <code>iℏω · ∂Ψ/∂θ = -(ℏ²/2m) ∂²Ψ/∂x²</code>: ¡el cambio de la onda respecto al
                observable <code>θ</code> en lugar de <code>t</code>!
              </p>
              <p>
                <strong>4. Predicción nueva al quitar t («Reloj cuántico finito»):</strong> Si el reloj físico tiene energía finita
                (pocos niveles cuánticos), su lectura <code>θ</code> es ligeramente borrosa y las interferencias de la partícula
                pierden contraste. ¡Pruébalo con el botón <em>Probar reloj cuántico finito</em> (tecla <code>R</code>)!
              </p>
            </div>
          )}

          {helpTab === 'manual' && (
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-300 leading-relaxed">
              <li>Observa a cámara lenta (<strong>0.15×</strong> o <strong>0.3×</strong>) cómo la barra dorada recorre el mapa estático de la derecha mientras la onda de la izquierda oscila sin variable <code>t</code>.</li>
              <li>Haz clic en cualquier altura del mapa 2D de la derecha para elegir manualmente un ángulo <code>θ</code> del reloj físico.</li>
              <li>Pulsa <strong>Probar reloj cuántico finito</strong> (o tecla <code>R</code>) para ver cómo la precisión limitada de un reloj real difumina la interferencia cuántica.</li>
              <li>Abre <strong>Vista → Derivación Ecuación de Onda sin t</strong> para ver los 3 pasos algebraicos completos.</li>
            </ol>
          )}

          {helpTab === 'atajos' && (
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 font-mono">
              <div>Espacio</div><div>Pausar / Reproducir barrido de θ</div>
              <div>R</div><div>Alternar reloj cuántico finito / ideal</div>
              <div>Alt + 1 / 2 / 3</div><div>Cambiar vista de estudio</div>
              <div>F1</div><div>Abrir Ayuda (Bachillerato)</div>
              <div>Esc</div><div>Cerrar menús o diálogos</div>
            </div>
          )}

          {helpTab === 'acerca' && (
            <p className="text-sm text-slate-300 leading-relaxed">
              Tercer módulo interactivo de Física en <strong>Ideas e Intuiciones</strong> de <code>mbainative.com</code>.
              Lleva tu intuición del tiempo como medida del cambio hasta la mecánica cuántica mediante el formalismo de{' '}
              <strong>Page–Wootters</strong> y la ecuación atemporal de <strong>Wheeler–DeWitt</strong>.
            </p>
          )}
        </ModalDialog>
      )}
    </div>
  );
}

function ClockDial({ theta, finite }: { theta: number; finite: boolean }) {
  const cx = 48;
  const cy = 48;
  const r = 36;
  const hx = cx + r * 0.78 * Math.cos(theta - Math.PI / 2);
  const hy = cy + r * 0.78 * Math.sin(theta - Math.PI / 2);

  return (
    <svg viewBox="0 0 96 96" className="w-24 h-24">
      <circle cx={cx} cy={cy} r={r} fill="#0d172a" stroke={finite ? '#f59e0b' : '#22d3ee'} strokeWidth="2.5" />
      {finite && (
        <path
          d={`M ${cx} ${cy} L ${cx + r * 0.78 * Math.cos(theta - 0.32 - Math.PI / 2)} ${cy + r * 0.78 * Math.sin(theta - 0.32 - Math.PI / 2)} A ${r * 0.78} ${r * 0.78} 0 0 1 ${cx + r * 0.78 * Math.cos(theta + 0.32 - Math.PI / 2)} ${cy + r * 0.78 * Math.sin(theta + 0.32 - Math.PI / 2)} Z`}
          fill="rgba(245, 158, 11, 0.28)"
        />
      )}
      <line x1={cx} y1={cy} x2={hx} y2={hy} stroke="#fbbf24" strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="3.5" fill="#e2e8f0" />
      <text x={cx} y="22" textAnchor="middle" fill="#64748b" fontSize="8">
        0
      </text>
      <text x={cx} y="79" textAnchor="middle" fill="#64748b" fontSize="8">
        π
      </text>
    </svg>
  );
}

function WavePlot({ slice, showComponents }: { slice: QuantumSlice; showComponents: boolean }) {
  const W = 440;
  const H = 225;
  const padL = 32;
  const padR = 16;
  const padT = 22;
  const padB = 28;
  const baseY = H - padB;
  const midY = padT + (baseY - padT) * 0.62;

  const sx = (x: number) => padL + x * (W - padL - padR);
  const syProb = (p: number) => baseY - Math.min(1, p / 4.2) * (baseY - padT);
  const syAmp = (a: number) => midY - (a / 2.6) * ((baseY - padT) * 0.36);

  const probLine = slice.xs
    .map((x, i) => `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${syProb(slice.prob[i]).toFixed(1)}`)
    .join(' ');
  const probArea = `${probLine} L ${sx(1).toFixed(1)} ${baseY} L ${sx(0).toFixed(1)} ${baseY} Z`;

  const reLine = slice.xs
    .map((x, i) => `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${syAmp(slice.re[i]).toFixed(1)}`)
    .join(' ');
  const imLine = slice.xs
    .map((x, i) => `${i === 0 ? 'M' : 'L'} ${sx(x).toFixed(1)} ${syAmp(slice.im[i]).toFixed(1)}`)
    .join(' ');

  const meanPx = sx(slice.meanX);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800">
      <line x1={padL} y1={baseY} x2={W - padR} y2={baseY} stroke="#334155" strokeWidth="1" />
      <path d={probArea} fill="rgba(34, 211, 238, 0.22)" />
      <path d={probLine} fill="none" stroke="#22d3ee" strokeWidth="2.4" />
      {showComponents && (
        <>
          <path d={reLine} fill="none" stroke="#60a5fa" strokeWidth="1.4" opacity="0.85" />
          <path d={imLine} fill="none" stroke="#c084fc" strokeWidth="1.4" strokeDasharray="4 3" opacity="0.8" />
        </>
      )}
      <line x1={meanPx} y1={padT} x2={meanPx} y2={baseY} stroke="#fbbf24" strokeWidth="1.6" strokeDasharray="3 3" />
      <circle cx={meanPx} cy={baseY} r="4.5" fill="#fbbf24" />
      <text x={padL + 4} y="15" fill="#22d3ee" fontSize="10">
        ■ |Ψ(x|θ)|²
      </text>
      {showComponents && (
        <>
          <text x={padL + 75} y="15" fill="#60a5fa" fontSize="10">
            — Re(Ψ)
          </text>
          <text x={padL + 132} y="15" fill="#c084fc" fontSize="10">
            -- Im(Ψ)
          </text>
        </>
      )}
      <text x={W - padR} y="15" textAnchor="end" fill="#fbbf24" fontSize="10">
        ⟨x⟩(θ) = {slice.meanX.toFixed(2)}
      </text>
      <text x={W - padR} y={H - 8} textAnchor="end" fill="#94a3b8" fontSize="10">
        Posición x en el pozo (0 → 1)
      </text>
    </svg>
  );
}

function StaticEntangledHeatmap({
  rows,
  currentTheta,
  onPickTheta,
}: {
  rows: number[][];
  currentTheta: number;
  onPickTheta: (theta: number) => void;
}) {
  const numRows = rows.length;
  const numCols = rows[0]?.length ?? 1;
  const W = 400;
  const H = 240;
  const padL = 34;
  const padT = 10;
  const padR = 12;
  const padB = 24;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;
  const cellW = innerW / numCols;
  const cellH = innerH / numRows;

  const scannerY = padT + (currentTheta / (Math.PI * 2)) * innerH;

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relY = ((e.clientY - rect.top) / rect.height) * H;
    const norm = Math.max(0, Math.min(1, (relY - padT) / innerH));
    onPickTheta(norm * Math.PI * 2);
  };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto rounded-lg bg-[#070d1a] border border-purple-900/60 cursor-crosshair"
      onClick={handleClick}
    >
      {rows.map((row, rIdx) =>
        row.map((val, cIdx) => {
          const intensity = Math.max(0, Math.min(1, val / 3.6));
          const r = Math.round(16 + intensity * 72);
          const g = Math.round(24 + intensity * 195);
          const b = Math.round(54 + intensity * 201);
          return (
            <rect
              key={`${rIdx}-${cIdx}`}
              x={padL + cIdx * cellW}
              y={padT + rIdx * cellH}
              width={cellW + 0.5}
              height={cellH + 0.5}
              fill={`rgb(${r},${g},${b})`}
            />
          );
        })
      )}
      <line x1={padL} y1={scannerY} x2={W - padR} y2={scannerY} stroke="#fbbf24" strokeWidth="2.4" />
      <circle cx={padL} cy={scannerY} r="4" fill="#fbbf24" />
      <text x="8" y={padT + 12} fill="#a78bfa" fontSize="9.5">
        θ=0
      </text>
      <text x="6" y={padT + innerH} fill="#a78bfa" fontSize="9.5">
        2π
      </text>
      <text x={padL + innerW / 2} y={H - 6} textAnchor="middle" fill="#94a3b8" fontSize="10">
        Posición x (mapa estático completo — sin tiempo t)
      </text>
    </svg>
  );
}

function EqBox({ step, color, eq, note }: { step: string; color: string; eq: string; note: string }) {
  return (
    <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-2">
      <div className={`text-xs font-bold uppercase tracking-wider ${color}`}>{step}</div>
      <div className="font-mono text-sm text-white bg-slate-900/90 border border-slate-800 rounded p-3">
        {eq}
      </div>
      <p className="text-xs text-slate-400 m-0 leading-relaxed">{note}</p>
    </div>
  );
}

function ModalDialog({
  title,
  onClose,
  children,
  wide = false,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`w-full ${wide ? 'max-w-2xl' : 'max-w-lg'} rounded-xl border border-slate-700 bg-slate-900 p-5 shadow-2xl max-h-[85vh] overflow-y-auto`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-slate-800 pb-3 mb-4">
          <h2 className="text-base font-bold text-white m-0">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white text-sm px-2 py-0.5 rounded hover:bg-slate-800"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
