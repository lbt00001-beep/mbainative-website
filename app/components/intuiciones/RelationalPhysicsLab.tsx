'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildTrajectory,
  DEFAULT_PHYSICS_PARAMS,
  evaluatePhysicsSample,
  PHYSICS_SYSTEMS,
  type PhysicsParams,
  type PhysicsSample,
  type PhysicsSystemId,
} from '@/lib/intuitions/relationalPhysics';

type MenuId = 'archivo' | 'edicion' | 'vista' | 'herramientas' | 'ajustes' | 'ayuda';
type ViewMode = 'dual' | 'relacional' | 'ecuaciones';
type ModalId = 'parametros' | 'ajustes' | 'ayuda' | null;
type HelpTab = 'bachillerato' | 'manual' | 'atajos' | 'acerca';

const SPEED_PRESETS: { value: number; label: string; short: string }[] = [
  { value: 0.12, label: 'Ultra lenta (0.12×)', short: '0.12×' },
  { value: 0.3, label: 'Cámara lenta (0.3×)', short: '0.3×' },
  { value: 0.6, label: 'Pausada (0.6×)', short: '0.6×' },
  { value: 1.0, label: 'Normal (1×)', short: '1×' },
];

interface LiveNarration {
  phaseTitle: string;
  explanation: string;
  formulaLive: string;
  rubberNote: string | null;
}

function buildLiveNarration(
  systemId: PhysicsSystemId,
  sample: PhysicsSample,
  params: PhysicsParams,
  progress: number,
  rubberClockEnabled: boolean
): LiveNarration {
  const dxdyStr = sample.dxdy !== null ? sample.dxdy.toFixed(2) : '∞ (punto de retorno)';
  const rubberNote = rubberClockEnabled
    ? 'Reloj de goma ACTIVO: observa cómo el panel izquierdo deforma las ondas con el reloj τ(t), mientras el punto amarillo de la derecha recorre exactamente la misma curva relacional sin desplazarse ni un píxel.'
    : null;

  if (systemId === 'oscilador') {
    const absX = Math.abs(sample.cause);
    const ratio = absX / Math.max(params.amplitude, 0.01);
    let phaseTitle = 'Tramo de aceleración/frenado elástico';
    let explanation = `La masa está en x = ${sample.cause.toFixed(2)} m con velocidad v = ${sample.target.toFixed(2)} m/s. Por cada metro que varía la elongación del muelle, la velocidad cambia a razón de dv/dx = ${dxdyStr} (m/s)/m, sin necesidad de consultar ningún reloj.`;
    if (ratio > 0.9) {
      phaseTitle = 'Extremo del muelle (punto de retorno)';
      explanation = `El muelle alcanza casi su elongación máxima (x = ${sample.cause.toFixed(2)} m). Aquí la velocidad pasa por cero (v = ${sample.target.toFixed(2)} m/s), la pendiente relacional dv/dx se hace vertical y el sistema invierte el sentido del movimiento.`;
    } else if (ratio < 0.2) {
      phaseTitle = 'Paso por el equilibrio (velocidad máxima)';
      explanation = `La masa cruza el centro del muelle (x = ${sample.cause.toFixed(2)} m) a máxima rapidez (v = ${sample.target.toFixed(2)} m/s). Como la fuerza elástica es prácticamente nula aquí, la pendiente dv/dx ≈ ${dxdyStr} es horizontal.`;
    }
    return {
      phaseTitle,
      explanation,
      formulaLive: `dv/dx = -ω²·x / v = -(${params.omega.toFixed(1)}² · ${sample.cause.toFixed(2)}) / ${sample.target.toFixed(2)} = ${dxdyStr}`,
      rubberNote,
    };
  }

  if (systemId === 'gravedad') {
    let phaseTitle = 'Descenso en el potencial gravitatorio';
    let explanation = `A altura h = ${sample.cause.toFixed(2)} m la velocidad es v = ${sample.target.toFixed(2)} m/s. El cuerpo gana rapidez no porque avancen segundos en un reloj, sino porque desciende por el campo gravitatorio: dv/dh = ${dxdyStr} (m/s)/m.`;
    if (progress < 0.15) {
      phaseTitle = 'Inicio de la caída libre';
      explanation = `El objeto acaba de soltarse cerca de h₀ = ${params.h0.toFixed(1)} m (v = ${sample.target.toFixed(2)} m/s). Al ser la velocidad aún pequeña, cada metro descendido provoca un gran cambio relativo de velocidad (pendiente dv/dh muy pronunciada).`;
    } else if (progress > 0.85) {
      phaseTitle = 'Tramo final cerca del suelo';
      explanation = `Cerca del suelo (h = ${sample.cause.toFixed(2)} m) la velocidad ya es alta (${sample.target.toFixed(2)} m/s). Aunque la energía cinética sigue creciendo al mismo ritmo constante por metro (dK/dh = -m·g), el incremento de velocidad por metro (dv/dh = ${dxdyStr}) es más suave.`;
    }
    return {
      phaseTitle,
      explanation,
      formulaLive: `dv/dh = -g / v = -${params.gravity.toFixed(2)} / ${sample.target.toFixed(2)} = ${dxdyStr}`,
      rubberNote,
    };
  }

  // dos-relojes
  const isTurn = sample.dxdy === null || Math.abs(sample.dxdy) > 6;
  const phaseTitle = isTurn
    ? 'Inversión del oscilador de referencia A'
    : 'Correlación directa entre dos cambios físicos';
  const explanation = isTurn
    ? `El oscilador A alcanza un extremo (θ_A = ${sample.cause.toFixed(2)} rad) y se detiene un instante para invertir su marcha; por eso dθ_B/dθ_A se dispara mientras el oscilador B continúa avanzando (θ_B = ${sample.target.toFixed(2)} rad).`
    : `Estamos midiendo el movimiento de B (θ_B = ${sample.target.toFixed(2)} rad) directamente respecto al movimiento de A (θ_A = ${sample.cause.toFixed(2)} rad). Por cada radián que cambia A, B cambia ${dxdyStr} rad: así funciona la física sin reloj externo.`;

  return {
    phaseTitle,
    explanation,
    formulaLive: `dθ_B / dθ_A = ${dxdyStr}  (θ_A = ${sample.cause.toFixed(2)} rad, θ_B = ${sample.target.toFixed(2)} rad)`,
    rubberNote,
  };
}

export default function RelationalPhysicsLab() {
  const [systemId, setSystemId] = useState<PhysicsSystemId>('oscilador');
  const [params, setParams] = useState<PhysicsParams>(DEFAULT_PHYSICS_PARAMS);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0.18); // uNorm in [0, 1]
  const [rubberClockEnabled, setRubberClockEnabled] = useState(false);
  const [distortion, setDistortion] = useState(0.55);
  // Default to slow motion (0.3x) so the physical demonstration is easy to follow!
  const [speed, setSpeed] = useState(0.3);
  const [showTangent, setShowTangent] = useState(true);
  const [showNarration, setShowNarration] = useState(true);
  const [chronicle, setChronicle] = useState<string[]>([]);

  // Desktop menu bar state
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('dual');
  const [activeModal, setActiveModal] = useState<ModalId>(null);
  const [helpTab, setHelpTab] = useState<HelpTab>('bachillerato');

  const menuBarRef = useRef<HTMLDivElement>(null);
  const lastPhaseRef = useRef<string>('');

  const spec = useMemo(
    () => PHYSICS_SYSTEMS.find((s) => s.id === systemId)!,
    [systemId]
  );

  const activeDistortion = rubberClockEnabled ? distortion : 0;

  const trajectory = useMemo(
    () => buildTrajectory(systemId, params, activeDistortion, 260),
    [systemId, params, activeDistortion]
  );

  const currentSample = useMemo(
    () => evaluatePhysicsSample(systemId, progress, params, activeDistortion),
    [systemId, progress, params, activeDistortion]
  );

  const narration = useMemo(
    () => buildLiveNarration(systemId, currentSample, params, progress, rubberClockEnabled),
    [systemId, currentSample, params, progress, rubberClockEnabled]
  );

  // Append milestone lines to live chronicle whenever the physical phase changes
  useEffect(() => {
    const key = `${systemId}:${narration.phaseTitle}:${rubberClockEnabled ? 'rubber' : 'std'}`;
    if (lastPhaseRef.current === key) return;
    lastPhaseRef.current = key;
    const pct = Math.round(progress * 100);
    const entry = `[${pct}%] ${narration.phaseTitle} — ${spec.causeSymbol}=${currentSample.cause.toFixed(2)}, ${spec.targetSymbol}=${currentSample.target.toFixed(2)}, d${spec.targetSymbol}/d${spec.causeSymbol}=${currentSample.dxdy !== null ? currentSample.dxdy.toFixed(2) : '∞'}`;
    setChronicle((prev) => [entry, ...prev].slice(0, 4));
  }, [systemId, narration.phaseTitle, rubberClockEnabled, progress, spec.causeSymbol, spec.targetSymbol, currentSample.cause, currentSample.target, currentSample.dxdy]);

  // Animation loop
  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setProgress((p) => {
        const next = p + dt * 0.14 * speed;
        return next > 1 ? next - 1 : next;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [playing, speed]);

  // Menu close & shortcuts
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
      } else if (e.key.toLowerCase() === 'g' && activeModal === null) {
        setRubberClockEnabled((r) => !r);
      } else if (e.altKey && e.key === '1') {
        e.preventDefault();
        setViewMode('dual');
      } else if (e.altKey && e.key === '2') {
        e.preventDefault();
        setViewMode('relacional');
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
      laboratorio: 'Física Relacional — El tiempo como medida del cambio',
      sistema: spec.nombre,
      ecuacion_clasica: spec.classicalEq,
      ecuacion_relacional: spec.relationalEq,
      reloj_de_goma_activo: rubberClockEnabled,
      parametros: params,
      muestra_actual: currentSample,
      exportado: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fisica-relacional-${systemId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setOpenMenu(null);
  }, [spec, rubberClockEnabled, params, currentSample, systemId]);

  const resetAll = useCallback(() => {
    setParams({ ...DEFAULT_PHYSICS_PARAMS });
    setRubberClockEnabled(false);
    setDistortion(0.55);
    setSpeed(0.3);
    setProgress(0.18);
    setPlaying(true);
    setChronicle([]);
    lastPhaseRef.current = '';
    setOpenMenu(null);
  }, []);

  const menuBtnClass = (id: MenuId) =>
    `px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer select-none ${
      openMenu === id
        ? 'bg-emerald-600 text-white'
        : 'text-slate-200 hover:bg-slate-800 hover:text-white'
    }`;

  const itemClass =
    'w-full flex items-center justify-between gap-4 px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-emerald-600/25 hover:text-white transition-colors';

  const dropdownClass =
    'absolute left-0 top-full mt-1 min-w-[280px] rounded-md border border-slate-700 bg-slate-900 shadow-2xl py-1 z-50';

  return (
    <div className="w-full max-w-[1360px] mx-auto px-3 sm:px-6 pt-5 pb-8">
      <div className="rounded-xl border border-slate-700/80 bg-[#0b1322] shadow-2xl overflow-hidden flex flex-col min-h-[76vh]">
        {/* BARRA SUPERIOR DE MENÚS DE ESCRITORIO */}
        <div
          ref={menuBarRef}
          className="h-10 bg-slate-950 border-b border-slate-800 px-3 flex items-center justify-between gap-2 select-none"
        >
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold text-emerald-400 mr-2 hidden sm:inline">
              ∂ Física Relacional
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
                    Seleccionar sistema físico
                  </div>
                  {PHYSICS_SYSTEMS.map((sys) => (
                    <button
                      key={sys.id}
                      type="button"
                      className={itemClass}
                      onClick={() => {
                        setSystemId(sys.id);
                        setProgress(0.18);
                        setChronicle([]);
                        lastPhaseRef.current = '';
                        setOpenMenu(null);
                      }}
                    >
                      <span>{systemId === sys.id ? '✓ ' : ''}{sys.nombre}</span>
                    </button>
                  ))}
                  <div className="my-1 border-t border-slate-800" />
                  <button type="button" className={itemClass} onClick={resetAll}>
                    <span>Restablecer experimento</span>
                  </button>
                  <button type="button" className={itemClass} onClick={exportJson}>
                    <span>Exportar datos (JSON)</span>
                  </button>
                  <div className="my-1 border-t border-slate-800" />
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
                    <span>Parámetros físicos del sistema…</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setProgress((p) => (p + 0.04) % 1);
                      setPlaying(false);
                      setOpenMenu(null);
                    }}
                  >
                    <span>Avanzar un paso manual (+4%)</span>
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
                      setViewMode('dual');
                      setOpenMenu(null);
                    }}
                  >
                    <span>{viewMode === 'dual' ? '✓ ' : ''}Estudio Dual (Clásica vs Relacional)</span>
                    <span className="text-[10px] text-slate-400">Alt+1</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setViewMode('relacional');
                      setOpenMenu(null);
                    }}
                  >
                    <span>{viewMode === 'relacional' ? '✓ ' : ''}Solo Espacio Relacional (Sin t)</span>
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
                    <span>{viewMode === 'ecuaciones' ? '✓ ' : ''}Cuadro de Ecuaciones Diferenciales</span>
                    <span className="text-[10px] text-slate-400">Alt+3</span>
                  </button>
                  <div className="my-1 border-t border-slate-800" />
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setShowTangent((t) => !t);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{showTangent ? '✓ ' : ''}Mostrar vector diferencial dx/dy</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setShowNarration((n) => !n);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{showNarration ? '✓ ' : ''}Mostrar crónica narrada en directo</span>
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
                    <span>{playing ? 'Pausar evolución' : 'Reproducir evolución'}</span>
                    <span className="text-[10px] text-slate-400">Espacio</span>
                  </button>
                  <div className="my-1 border-t border-slate-800" />
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Velocidad / Cámara lenta
                  </div>
                  {SPEED_PRESETS.map((sp) => (
                    <button
                      key={sp.value}
                      type="button"
                      className={itemClass}
                      onClick={() => {
                        setSpeed(sp.value);
                        setOpenMenu(null);
                      }}
                    >
                      <span>{Math.abs(speed - sp.value) < 0.02 ? '✓ ' : ''}{sp.label}</span>
                    </button>
                  ))}
                  <div className="my-1 border-t border-slate-800" />
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setRubberClockEnabled((r) => !r);
                      setOpenMenu(null);
                    }}
                  >
                    <span>
                      {rubberClockEnabled ? '✓ ' : ''}Prueba del «Reloj de goma» (deformar t)
                    </span>
                    <span className="text-[10px] text-slate-400">G</span>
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
                    <span>Velocidad e intensidad del reloj de goma…</span>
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
                    <span>Explicación didáctica (Nivel Bachillerato)</span>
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
            {rubberClockEnabled && (
              <span className="px-2 py-0.5 rounded bg-amber-950/80 border border-amber-700/60 text-amber-300 text-[10px] font-semibold hidden md:inline">
                Reloj de goma ACTIVO
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setHelpTab('bachillerato');
                setActiveModal('ayuda');
                setOpenMenu(null);
              }}
              className="px-2.5 py-1 rounded bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/50 text-emerald-200 text-xs font-semibold transition-colors"
            >
              ? Ayuda (Bachillerato)
            </button>
          </div>
        </div>

        {/* ÁREA DE TRABAJO LIMPIA */}
        {viewMode === 'ecuaciones' ? (
          <div className="flex-1 p-6 space-y-6 bg-[#0d1628]">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1">
                Reformulación diferencial · {spec.nombre}
              </p>
              <h1 className="text-2xl font-bold text-white m-0">{spec.subtitulo}</h1>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="rounded-xl bg-slate-950/70 border border-slate-800 p-5">
                <div className="text-xs font-bold uppercase tracking-wider text-blue-400 mb-2">
                  Formulación clásica (depende de un reloj externo t)
                </div>
                <div className="font-mono text-base text-slate-100 bg-slate-900/90 border border-slate-800 rounded-lg p-4">
                  {spec.classicalEq}
                </div>
                <p className="text-xs text-slate-400 mt-3 leading-relaxed">
                  Si cambiamos el ritmo del reloj (<code>t → τ(t)</code>), las derivadas respecto a <code>τ</code> cambian
                  y las gráficas temporales se deforman.
                </p>
              </div>
              <div className="rounded-xl bg-emerald-950/20 border border-emerald-700/50 p-5">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-300 mb-2">
                  Formulación relacional (sin t · diferencial respecto a la causa)
                </div>
                <div className="font-mono text-base text-emerald-200 bg-slate-950/80 border border-emerald-800/50 rounded-lg p-4">
                  {spec.relationalEq}
                </div>
                <p className="text-xs text-slate-300 mt-3 leading-relaxed">{spec.insight}</p>
              </div>
            </div>
          </div>
        ) : (
          <div
            className={`flex-1 grid ${
              viewMode === 'dual' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
            }`}
          >
            {/* PANEL IZQUIERDO: FÍSICA CLÁSICA CON RELOJ EXTERNO t */}
            {viewMode === 'dual' && (
              <div className="border-b lg:border-b-0 lg:border-r border-slate-800 p-5 flex flex-col justify-between bg-[#0a1220]">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                        Vista clásica · Con reloj externo {rubberClockEnabled ? 'τ(t) deformado' : 't'}
                      </div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">{spec.classicalEq}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setRubberClockEnabled((r) => !r)}
                      className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors ${
                        rubberClockEnabled
                          ? 'bg-amber-600/25 border-amber-500 text-amber-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-blue-500'
                      }`}
                    >
                      {rubberClockEnabled ? 'Desactivar reloj de goma' : 'Probar reloj de goma'}
                    </button>
                  </div>

                  <ClassicalChart
                    samples={trajectory}
                    current={currentSample}
                    causeLabel={`${spec.causeSymbol} (${spec.causeUnit})`}
                    targetLabel={`${spec.targetSymbol} (${spec.targetUnit})`}
                    distorted={rubberClockEnabled}
                  />
                </div>

                {/* CONTROLES DE REPRODUCCIÓN Y CÁMARA LENTA */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-950/75 border border-slate-800 px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPlaying((p) => !p)}
                      className="px-2.5 py-1 rounded bg-blue-600/25 hover:bg-blue-600/40 border border-blue-500/50 text-blue-200 text-xs font-semibold"
                    >
                      {playing ? '⏸ Pausar' : '▶ Reproducir'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPlaying(false);
                        setProgress((p) => (p + 0.03) % 1);
                      }}
                      className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs"
                      title="Avanzar un paso"
                    >
                      Paso →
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
                            ? 'bg-emerald-600/30 border-emerald-500 text-emerald-200 font-bold'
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

            {/* PANEL DERECHO: FÍSICA RELACIONAL PURA SIN t */}
            <div className="p-5 flex flex-col justify-between bg-[#0d1628]">
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                      Vista relacional pura · Sin variable t ({spec.targetSymbol} frente a {spec.causeSymbol})
                    </div>
                    <div className="text-xs text-emerald-200/90 font-mono mt-0.5">{spec.relationalEq}</div>
                  </div>
                  <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700/60 text-emerald-300 text-[10px] font-bold">
                    INVARIANTE SIN t
                  </span>
                </div>

                <RelationalChart
                  samples={trajectory}
                  current={currentSample}
                  causeLabel={`${spec.causeLabel} (${spec.causeSymbol})`}
                  targetLabel={`${spec.targetLabel} (${spec.targetSymbol})`}
                  showTangent={showTangent}
                />
              </div>

              {/* TELEMETRÍA DIFERENCIAL EN VIVO */}
              <div className="mt-4 grid grid-cols-3 gap-2 font-mono text-xs">
                <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-400">{spec.causeSymbol} (causa)</div>
                  <div className="text-blue-300 font-bold text-sm">
                    {currentSample.cause.toFixed(2)} {spec.causeUnit}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-400">{spec.targetSymbol} (efecto)</div>
                  <div className="text-emerald-300 font-bold text-sm">
                    {currentSample.target.toFixed(2)} {spec.targetUnit}
                  </div>
                </div>
                <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-2.5">
                  <div className="text-[10px] text-slate-400">
                    d{spec.targetSymbol}/d{spec.causeSymbol}
                  </div>
                  <div className="text-amber-300 font-bold text-sm">
                    {currentSample.dxdy !== null ? currentSample.dxdy.toFixed(2) : '∞ (retorno)'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* NARRADOR EN DIRECTO SINCRONIZADO CON LA SIMULACIÓN */}
        {showNarration && viewMode !== 'ecuaciones' && (
          <div className="border-t border-slate-800 bg-[#08101e] px-5 py-3.5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-8 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-block w-2 h-2 rounded-full bg-emerald-400" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                    Qué estás viendo ahora ({Math.round(progress * 100)}% del ciclo) · {narration.phaseTitle}
                  </span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed m-0">
                  {narration.explanation}
                </p>
                <div className="font-mono text-xs text-amber-300/95">
                  {narration.formulaLive}
                </div>
                {narration.rubberNote && (
                  <p className="text-xs text-amber-200 bg-amber-950/40 border border-amber-700/40 rounded px-2.5 py-1.5 m-0">
                    {narration.rubberNote}
                  </p>
                )}
              </div>

              <div className="lg:col-span-4 rounded-lg bg-slate-950/75 border border-slate-800 p-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Crónica de hitos de la simulación
                </div>
                <ul className="space-y-1 text-[11px] font-mono text-slate-300 m-0 p-0 list-none">
                  {chronicle.map((line, idx) => (
                    <li
                      key={`${line}-${idx}`}
                      className={idx === 0 ? 'text-emerald-300' : 'text-slate-400'}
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
            Sistema: <strong className="text-slate-200">{spec.nombre}</strong> · Velocidad:{' '}
            <strong className="text-emerald-300">{speed}×</strong> ·{' '}
            {playing ? 'Evolucionando' : 'Pausado'}
          </span>
          <span>
            {rubberClockEnabled
              ? 'Reloj deformado: la curva relacional dx/dy permanece 100% idéntica'
              : 'Pulsa Espacio para pausar · G para probar el reloj de goma · F1 para Ayuda'}
          </span>
        </div>
      </div>

      {/* DIÁLOGO: PARÁMETROS FÍSICOS */}
      {activeModal === 'parametros' && (
        <ModalDialog title={`Parámetros físicos — ${spec.nombre}`} onClose={() => setActiveModal(null)}>
          <div className="space-y-4 text-xs text-slate-300">
            {systemId === 'oscilador' && (
              <>
                <RangeField
                  label="Amplitud inicial A (m)"
                  value={params.amplitude}
                  min={0.5}
                  max={4}
                  step={0.1}
                  onChange={(v) => setParams((p) => ({ ...p, amplitude: v }))}
                />
                <RangeField
                  label="Frecuencia angular ω (rad/s)"
                  value={params.omega}
                  min={0.5}
                  max={3}
                  step={0.1}
                  onChange={(v) => setParams((p) => ({ ...p, omega: v }))}
                />
              </>
            )}
            {systemId === 'gravedad' && (
              <>
                <RangeField
                  label="Altura inicial h₀ (m)"
                  value={params.h0}
                  min={5}
                  max={50}
                  step={1}
                  onChange={(v) => setParams((p) => ({ ...p, h0: v }))}
                />
                <RangeField
                  label="Gravedad g (m/s²)"
                  value={params.gravity}
                  min={1.6}
                  max={24.8}
                  step={0.2}
                  onChange={(v) => setParams((p) => ({ ...p, gravity: v }))}
                />
              </>
            )}
            {systemId === 'dos-relojes' && (
              <>
                <RangeField
                  label="Frecuencia oscilador A (ω_A)"
                  value={params.omegaA}
                  min={0.5}
                  max={3}
                  step={0.25}
                  onChange={(v) => setParams((p) => ({ ...p, omegaA: v }))}
                />
                <RangeField
                  label="Frecuencia oscilador B (ω_B)"
                  value={params.omegaB}
                  min={0.5}
                  max={3}
                  step={0.25}
                  onChange={(v) => setParams((p) => ({ ...p, omegaB: v }))}
                />
                <RangeField
                  label="Desfase inicial φ (rad)"
                  value={params.phaseB}
                  min={0}
                  max={3.14}
                  step={0.1}
                  onChange={(v) => setParams((p) => ({ ...p, phaseB: v }))}
                />
              </>
            )}
          </div>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              className="px-3 py-1.5 text-xs rounded bg-emerald-600 text-white font-semibold"
              onClick={() => setActiveModal(null)}
            >
              Aplicar y cerrar
            </button>
          </div>
        </ModalDialog>
      )}

      {/* DIÁLOGO: AJUSTES */}
      {activeModal === 'ajustes' && (
        <ModalDialog title="Ajustes de simulación y cámara lenta" onClose={() => setActiveModal(null)}>
          <div className="space-y-4 text-xs text-slate-300">
            <RangeField
              label="Velocidad de evolución (0.10× = ultra cámara lenta)"
              value={speed}
              min={0.1}
              max={2.0}
              step={0.05}
              onChange={setSpeed}
            />
            <RangeField
              label="Intensidad del reloj de goma"
              value={distortion}
              min={0.1}
              max={0.75}
              step={0.05}
              onChange={setDistortion}
            />
          </div>
        </ModalDialog>
      )}

      {/* DIÁLOGO: AYUDA PEDAGÓGICA (NIVEL BACHILLERATO) */}
      {activeModal === 'ayuda' && (
        <ModalDialog title="Ayuda — Demostración de Física Relacional (Nivel Bachillerato)" onClose={() => setActiveModal(null)} wide>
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
                  helpTab === id ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {helpTab === 'bachillerato' && (
            <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
              <p>
                <strong>1. ¿Qué es realmente «medir el tiempo»?</strong> Cuando dices que una pelota tarda 2 segundos en caer,
                en realidad no has observado ninguna sustancia llamada «tiempo»: has comparado el cambio de altura de la pelota
                con el cambio de ángulo de las agujas de un reloj (o las oscilaciones de un cristal de cuarzo).
              </p>
              <p>
                <strong>2. La demostración matemática (regla de la cadena de Bachillerato):</strong> Si dos magnitudes físicas{' '}
                <code>x</code> e <code>y</code> cambian juntas, en física clásica escribimos <code>dx/dt</code> y <code>dy/dt</code>.
                Al dividir una entre otra, el diferencial de tiempo <code>dt</code> se cancela exactamente:{' '}
                <code>dx/dy = (dx/dt) / (dy/dt)</code>. Por ejemplo, en un muelle, <code>dv/dx = -ω²·x / v</code>; en caída libre,{' '}
                <code>dv/dh = -g / v</code>. ¡Desaparece la variable <code>t</code>!
              </p>
              <p>
                <strong>3. Qué demuestra la prueba del «Reloj de goma»:</strong> Imagina un reloj defectuoso que unas veces
                corre más deprisa y otras más despacio (<code>τ(t)</code>). Las gráficas clásicas respecto al reloj (panel izquierdo)
                se deforman visiblemente. Sin embargo, la curva relacional <code>dx/dy</code> (panel derecho) no se mueve ni un
                milímetro: esa relación directa entre magnitudes es la ley física real, independiente del reloj elegido.
              </p>
              <p>
                <strong>4. Conexión con la física moderna:</strong> Esta intuición conecta directamente con el <em>principio de Mach</em>,
                la <em>dinámica sin tiempo</em> de Julian Barbour y la <em>mecánica relacional</em> de Carlo Rovelli (donde incluso en
                gravedad cuántica la ecuación de Wheeler–DeWitt no contiene la variable <code>t</code>).
              </p>
            </div>
          )}

          {helpTab === 'manual' && (
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-300 leading-relaxed">
              <li>Selecciona velocidad <strong>0.12×</strong> o <strong>0.3×</strong> en la barra de cámara lenta para seguir cada fase con calma, o pulsa <strong>Paso →</strong> para avanzar paso a paso.</li>
              <li>Lee el panel inferior <strong>Qué estás viendo ahora</strong>: va narrando en tiempo real el significado físico de cada punto y su diferencial <code>dx/dy</code>.</li>
              <li>Pulsa <strong>Probar reloj de goma</strong> (tecla <code>G</code>) para ver cómo el panel izquierdo se deforma mientras el derecho permanece intacto.</li>
              <li>En <strong>Archivo</strong> puedes cambiar entre <em>Oscilador Armónico</em>, <em>Caída Gravitatoria</em> y <em>Dos Relojes Acoplados</em>.</li>
            </ol>
          )}

          {helpTab === 'atajos' && (
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 font-mono">
              <div>Espacio</div><div>Reproducir / Pausar</div>
              <div>G</div><div>Activar / Desactivar reloj de goma</div>
              <div>Alt + 1 / 2 / 3</div><div>Cambiar vista de estudio</div>
              <div>F1</div><div>Abrir Ayuda (Bachillerato)</div>
              <div>Esc</div><div>Cerrar menús o diálogos</div>
            </div>
          )}

          {helpTab === 'acerca' && (
            <p className="text-sm text-slate-300 leading-relaxed">
              Segundo módulo de la sección <strong>Ideas e Intuiciones</strong> de <code>mbainative.com</code>.
              Formaliza la idea de que el tiempo es una unidad de medida del cambio —análoga a las unidades del espacio— y muestra
              cómo expresar leyes físicas mediante diferenciales entre magnitudes observables sin recurrir al parámetro <code>t</code>.
            </p>
          )}
        </ModalDialog>
      )}
    </div>
  );
}

function ClassicalChart({
  samples,
  current,
  causeLabel,
  targetLabel,
  distorted,
}: {
  samples: PhysicsSample[];
  current: PhysicsSample;
  causeLabel: string;
  targetLabel: string;
  distorted: boolean;
}) {
  const W = 520;
  const H = 300;
  const pad = 38;

  const tauMax = Math.max(...samples.map((s) => s.tau), 1e-3);
  const allY = samples.flatMap((s) => [s.cause, s.target]);
  const yMin = Math.min(...allY);
  const yMax = Math.max(...allY);
  const ySpan = Math.max(yMax - yMin, 1e-3);

  const sx = (tau: number) => pad + (tau / tauMax) * (W - 2 * pad);
  const sy = (val: number) => H - pad - ((val - yMin) / ySpan) * (H - 2 * pad);

  const causePath = samples
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(p.tau).toFixed(1)} ${sy(p.cause).toFixed(1)}`)
    .join(' ');
  const targetPath = samples
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(p.tau).toFixed(1)} ${sy(p.target).toFixed(1)}`)
    .join(' ');

  const curX = sx(current.tau);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-lg bg-[#080f1d] border border-slate-800">
      <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke="#334155" strokeWidth="1" />
      <line x1={pad} y1={pad} x2={pad} y2={H - pad} stroke="#334155" strokeWidth="1" />
      <path d={causePath} fill="none" stroke="#60a5fa" strokeWidth="2.2" />
      <path d={targetPath} fill="none" stroke="#70dfc5" strokeWidth="2.2" strokeDasharray="6 3" />
      <line x1={curX} y1={pad} x2={curX} y2={H - pad} stroke={distorted ? '#f59e0b' : '#94a3b8'} strokeWidth="1.2" strokeDasharray="3 3" />
      <circle cx={curX} cy={sy(current.cause)} r="5" fill="#60a5fa" />
      <circle cx={curX} cy={sy(current.target)} r="5" fill="#70dfc5" />
      <text x={W - pad} y={H - 12} textAnchor="end" fill={distorted ? '#fbbf24' : '#94a3b8'} fontSize="11">
        {distorted ? 'Reloj deformado τ(t)' : 'Tiempo externo t'}
      </text>
      <text x={pad + 6} y={20} fill="#60a5fa" fontSize="11">
        — {causeLabel}
      </text>
      <text x={pad + 145} y={20} fill="#70dfc5" fontSize="11">
        -- {targetLabel}
      </text>
    </svg>
  );
}

function RelationalChart({
  samples,
  current,
  causeLabel,
  targetLabel,
  showTangent,
}: {
  samples: PhysicsSample[];
  current: PhysicsSample;
  causeLabel: string;
  targetLabel: string;
  showTangent: boolean;
}) {
  const W = 520;
  const H = 300;
  const pad = 42;

  const xMin = Math.min(...samples.map((s) => s.cause));
  const xMax = Math.max(...samples.map((s) => s.cause));
  const yMin = Math.min(...samples.map((s) => s.target));
  const yMax = Math.max(...samples.map((s) => s.target));

  const xSpan = Math.max(xMax - xMin, 1e-3);
  const ySpan = Math.max(yMax - yMin, 1e-3);

  const sx = (val: number) => pad + ((val - xMin) / xSpan) * (W - 2 * pad);
  const sy = (val: number) => H - pad - ((val - yMin) / ySpan) * (H - 2 * pad);

  const curvePath = samples
    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(p.cause).toFixed(1)} ${sy(p.target).toFixed(1)}`)
    .join(' ');

  const cx = sx(current.cause);
  const cy = sy(current.target);

  let tangentEl: React.ReactNode = null;
  if (showTangent && current.dxdy !== null) {
    const dc = xSpan * 0.14;
    const dt = current.dxdy * dc;
    const tx1 = sx(current.cause - dc * 0.6);
    const ty1 = sy(current.target - dt * 0.6);
    const tx2 = sx(current.cause + dc * 0.6);
    const ty2 = sy(current.target + dt * 0.6);
    tangentEl = (
      <line x1={tx1} y1={ty1} x2={tx2} y2={ty2} stroke="#fbbf24" strokeWidth="2.4" strokeLinecap="round" />
    );
  }

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-lg bg-[#080f1d] border border-emerald-900/60">
      <line x1={pad} y1={H - pad} x2={W - pad} y2={H - pad} stroke="#334155" strokeWidth="1" />
      <line x1={pad} y1={pad} x2={pad} y2={H - pad} stroke="#334155" strokeWidth="1" />
      <path d={curvePath} fill="none" stroke="#34d399" strokeWidth="2.6" />
      {tangentEl}
      <circle cx={cx} cy={cy} r="6" fill="#fbbf24" stroke="#0b1322" strokeWidth="2" />
      <text x={W - pad} y={H - 12} textAnchor="end" fill="#93c5fd" fontSize="11">
        {causeLabel} →
      </text>
      <text x={pad + 6} y={20} fill="#34d399" fontSize="11">
        ↑ {targetLabel}
      </text>
      {showTangent && (
        <text x={W - pad} y={20} textAnchor="end" fill="#fbbf24" fontSize="11">
          — Pendiente diferencial dx/dy
        </text>
      )}
    </svg>
  );
}

function RangeField({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (n: number) => void;
}) {
  return (
    <label className="block">
      <div className="flex justify-between mb-1">
        <span>{label}</span>
        <span className="font-mono text-emerald-300 font-semibold">{value.toFixed(2)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="w-full"
      />
    </label>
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
