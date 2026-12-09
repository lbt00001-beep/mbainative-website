'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildQgTrajectory,
  computeQgMicroMetrics,
  DEFAULT_QG_PARAMS,
  evaluateQgSample,
  QG_SCENARIOS,
  type QgMicroMetrics,
  type QgParams,
  type QgSample,
  type QgScenarioId,
} from '@/lib/intuitions/darkQuantumGravity';

type MenuId = 'archivo' | 'edicion' | 'vista' | 'herramientas' | 'ajustes' | 'ayuda';
type ViewMode = 'estudio' | 'rebote' | 'ecuaciones';
type ModalId = 'parametros' | 'ajustes' | 'ayuda' | null;
type HelpTab = 'bachillerato' | 'manual' | 'atajos' | 'acerca';

const SPEED_PRESETS: { value: number; label: string; short: string }[] = [
  { value: 0.15, label: 'Ultra lenta (0.15×)', short: '0.15×' },
  { value: 0.3, label: 'Cámara lenta (0.3×)', short: '0.3×' },
  { value: 0.6, label: 'Pausada (0.6×)', short: '0.6×' },
  { value: 1.0, label: 'Normal (1×)', short: '1×' },
];

interface QgNarration {
  phaseTitle: string;
  explanation: string;
  formulaLive: string;
  darkNote: string | null;
}

function buildQgNarration(
  sample: QgSample,
  params: QgParams,
  micro: QgMicroMetrics
): QgNarration {
  const pctPlanck = Math.round(sample.rhoRatioPlanck * 100);
  const hasDm = params.densityRatio > 0.05;
  const darkNote =
    Math.abs(params.equivalenceDeviation) > 0.01
      ? `Quinta fuerza oscura activa (${params.equivalenceDeviation > 0 ? '+' : ''}${Math.round(params.equivalenceDeviation * 100)}%): el sector oscuro acopla con distinta intensidad gravitatoria que los átomos, desplazando el radio mínimo del rebote a ${micro.bounceRadiusGain.toFixed(2)}×.`
      : hasDm
        ? `Con Materia Oscura ${params.massMultiple.toFixed(0)}× (ρ_DM = ${params.densityRatio.toFixed(1)}·ρ_ord), el sector oscuro aporta el ${micro.dmSharePercent.toFixed(0)}% de la gravedad cuántica y eleva el radio del rebote cuántico en ${micro.bounceRadiusGain.toFixed(2)}× respecto a un universo solo con átomos.`
        : 'Modo contraste SIN materia oscura (ρ_DM = 0): observa cómo la curva desciende hasta un radio mínimo menor antes de alcanzar la densidad crítica de Planck.';

  if (sample.phi < -0.55) {
    return {
      phaseTitle: 'Fase 1/3 · Contracción pre-rebote (da/dφ < 0)',
      explanation: `Medimos la evolución del tamaño del espacio a(φ) = ${sample.aQuantum.toFixed(2)} directamente contra el campo-reloj interno φ = ${sample.phi.toFixed(2)} (sin usar t). La densidad total de materia ordinaria + oscura sube hacia la densidad crítica de Planck (${pctPlanck}%).`,
      formulaLive: `da/dφ = ${sample.daDphi.toFixed(2)}  ·  ρ_total / ρ_Planck = ${pctPlanck}%`,
      darkNote,
    };
  }

  if (Math.abs(sample.phi) <= 0.55) {
    return {
      phaseTitle: 'Fase 2/3 · ¡REBOTE CUÁNTICO (Big Bounce sin singularidad)!',
      explanation: `Mientras la Relatividad General clásica (curva roja discontinua) se estrella contra a = 0 formando una singularidad infinita, al alcanzar ρ_total ≈ ρ_Planck (${pctPlanck}%) la geometría cuántica genera una repulsión que frena la contracción (da/dφ = ${sample.daDphi.toFixed(2)}) y hace rebotar el universo a tamaño finito a_min = ${micro.aMinWithDm.toFixed(2)}.`,
      formulaLive: `(Ĥ_geom + Ĥ_ord + Ĥ_DM) Ψ(a, φ) = 0  |  1 - ρ_total/ρ_c → ${(1 - sample.rhoRatioPlanck).toFixed(3)}`,
      darkNote,
    };
  }

  return {
    phaseTitle: 'Fase 3/3 · Expansión post-rebote y andamiaje oscuro (da/dφ > 0)',
    explanation: `Tras el rebote cuántico, el universo crece a razón de da/dφ = +${sample.daDphi.toFixed(2)} (a = ${sample.aQuantum.toFixed(2)}). La densidad baja (${pctPlanck}% de ρ_Planck) y la materia oscura ${params.massMultiple.toFixed(0)}× (más fría y localizada por tener longitud de onda de de Broglie ${params.massMultiple.toFixed(0)}× más corta) domina la formación de pozos gravitatorios galácticos.`,
    formulaLive: `da/dφ = +${sample.daDphi.toFixed(2)}  ·  α_G(DM) = ${micro.gravityCouplingFactor.toFixed(0)}× α_G(protón)`,
    darkNote,
  };
}

export default function DarkQuantumGravityLab() {
  const [scenarioId, setScenarioId] = useState<QgScenarioId>('estandar-5x');
  const [params, setParams] = useState<QgParams>(DEFAULT_QG_PARAMS);
  const [phi, setPhi] = useState<number>(-1.8); // relational internal clock [-2.6, 2.6]
  const [showClassical, setShowClassical] = useState<boolean>(true);
  const [showNoDmRef, setShowNoDmRef] = useState<boolean>(true);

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

  const trajectory = useMemo(() => buildQgTrajectory(params, 160), [params]);
  const sample = useMemo(() => evaluateQgSample(phi, params), [phi, params]);
  const micro = useMemo(() => computeQgMicroMetrics(params), [params]);
  const narration = useMemo(
    () => buildQgNarration(sample, params, micro),
    [sample, params, micro]
  );

  useEffect(() => {
    const key = `${scenarioId}:${narration.phaseTitle}:${params.densityRatio > 0 ? 'dm' : 'nodm'}`;
    if (lastPhaseRef.current === key) return;
    lastPhaseRef.current = key;
    const entry = `[φ=${phi.toFixed(2)}] ${narration.phaseTitle} — a=${sample.aQuantum.toFixed(2)}, ρ/ρ_P=${Math.round(sample.rhoRatioPlanck * 100)}%`;
    setChronicle((prev) => [entry, ...prev].slice(0, 4));
  }, [scenarioId, narration.phaseTitle, params.densityRatio, phi, sample.aQuantum, sample.rhoRatioPlanck]);

  const selectScenario = useCallback((id: QgScenarioId) => {
    const found = QG_SCENARIOS.find((s) => s.id === id);
    if (!found) return;
    setScenarioId(found.id);
    setParams({ ...found.params });
    setPhi(-2.1);
    setPlaying(true);
    setChronicle([]);
    lastPhaseRef.current = '';
    setOpenMenu(null);
  }, []);

  useEffect(() => {
    if (!playing) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setPhi((p) => {
        const next = p + dt * 0.72 * speed;
        return next > 2.6 ? -2.6 : next;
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
      } else if (e.key.toLowerCase() === 'd' && activeModal === null) {
        setParams((p) => ({ ...p, densityRatio: p.densityRatio > 0 ? 0 : 5.3 }));
      } else if (e.altKey && e.key === '1') {
        e.preventDefault();
        setViewMode('estudio');
      } else if (e.altKey && e.key === '2') {
        e.preventDefault();
        setViewMode('rebote');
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
      laboratorio: 'Gravedad Cuántica sin Tiempo con Materia Ordinaria + Materia Oscura 5×',
      escenario: scenarioId,
      parametros: params,
      muestra_actual: sample,
      metricas_cuanticas: micro,
      exportado: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gravedad-cuantica-oscura-${scenarioId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setOpenMenu(null);
  }, [scenarioId, params, sample, micro]);

  const menuBtnClass = (id: MenuId) =>
    `px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer select-none ${
      openMenu === id
        ? 'bg-indigo-600 text-white'
        : 'text-slate-200 hover:bg-slate-800 hover:text-white'
    }`;

  const itemClass =
    'w-full flex items-center justify-between gap-4 px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-indigo-600/25 hover:text-white transition-colors';

  const dropdownClass =
    'absolute left-0 top-full mt-1 min-w-[300px] rounded-md border border-slate-700 bg-slate-900 shadow-2xl py-1 z-50';

  return (
    <div className="w-full max-w-[1360px] mx-auto px-3 sm:px-6 pt-5 pb-8">
      <div className="rounded-xl border border-slate-700/80 bg-[#0b1322] shadow-2xl overflow-hidden flex flex-col min-h-[76vh]">
        {/* BARRA SUPERIOR DE MENÚS DE ESCRITORIO */}
        <div
          ref={menuBarRef}
          className="h-10 bg-slate-950 border-b border-slate-800 px-3 flex items-center justify-between gap-2 select-none"
        >
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold text-indigo-400 mr-2 hidden sm:inline">
              ✦ Gravedad Cuántica 5×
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
                    Escenarios cosmológicos
                  </div>
                  {QG_SCENARIOS.map((sc) => (
                    <button
                      key={sc.id}
                      type="button"
                      className={itemClass}
                      onClick={() => selectScenario(sc.id)}
                    >
                      <span>{scenarioId === sc.id ? '✓ ' : ''}{sc.nombre}</span>
                    </button>
                  ))}
                  <div className="my-1 border-t border-slate-800" />
                  <button type="button" className={itemClass} onClick={exportJson}>
                    <span>Exportar simulación (JSON)</span>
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
                    <span>Masa oscura (×protón), densidad y quinta fuerza…</span>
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
                    <span>{viewMode === 'estudio' ? '✓ ' : ''}Vista Estudio Dividida</span>
                    <span className="text-[10px] text-slate-400">Alt+1</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setViewMode('rebote');
                      setOpenMenu(null);
                    }}
                  >
                    <span>{viewMode === 'rebote' ? '✓ ' : ''}Gráfica de Rebote Cuántico Maximizada</span>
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
                    <span>{viewMode === 'ecuaciones' ? '✓ ' : ''}Ecuaciones Wheeler–DeWitt + Sector Oscuro</span>
                    <span className="text-[10px] text-slate-400">Alt+3</span>
                  </button>
                  <div className="my-1 border-t border-slate-800" />
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setShowClassical((c) => !c);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{showClassical ? '✓ ' : ''}Mostrar singularidad clásica GR (roja)</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setShowNoDmRef((r) => !r);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{showNoDmRef ? '✓ ' : ''}Mostrar curva referencia sin materia oscura</span>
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
                    <span>{playing ? 'Pausar evolución en φ' : 'Reproducir evolución en φ'}</span>
                    <span className="text-[10px] text-slate-400">Espacio</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setParams((p) => ({ ...p, densityRatio: p.densityRatio > 0 ? 0 : 5.3 }));
                      setOpenMenu(null);
                    }}
                  >
                    <span>
                      {params.densityRatio > 0 ? 'Desactivar Materia Oscura (comparar)' : 'Activar Materia Oscura 5,3×'}
                    </span>
                    <span className="text-[10px] text-slate-400">D</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setPlaying(false);
                      setPhi(0);
                      setOpenMenu(null);
                    }}
                  >
                    <span>Ir exactamente al Rebote Cuántico (φ = 0)</span>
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
                    <span>Acerca de esta síntesis</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* BOTÓN DIRECTO DE AYUDA (NIVEL BACHILLERATO) */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 hidden lg:inline">
              m_DM = {params.massMultiple.toFixed(0)}·m_p · ρ_DM/ρ_ord = {params.densityRatio.toFixed(1)}
            </span>
            <button
              type="button"
              onClick={() => {
                setHelpTab('bachillerato');
                setActiveModal('ayuda');
                setOpenMenu(null);
              }}
              className="px-2.5 py-1 rounded bg-indigo-600/20 hover:bg-indigo-600/35 border border-indigo-500/50 text-indigo-200 text-xs font-semibold transition-colors"
            >
              ? Ayuda (Bachillerato)
            </button>
          </div>
        </div>

        {/* ÁREA DE TRABAJO LIMPIA */}
        {viewMode === 'ecuaciones' ? (
          <div className="flex-1 p-6 space-y-5 bg-[#0d1628]">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-400 mb-1">
                Gravedad Cuántica Relacional + Sector Oscuro 5×
              </p>
              <h1 className="text-2xl font-bold text-white m-0">
                Wheeler–DeWitt y Rebote Cuántico sin variable tiempo t
              </h1>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <EqCard
                step="1. Ligadura de Wheeler–DeWitt (sin t)"
                color="text-indigo-300"
                eq="(Ĥ_geom(a) + Ĥ_ord + Ĥ_DM) Ψ(a, φ) = 0"
                note="El sector oscuro aporta el ~84% de la densidad de materia que curva la geometría cuántica del espacio."
              />
              <EqCard
                step="2. Dinámica relacional del Rebote Cuántico"
                color="text-cyan-300"
                eq="(da/dφ)² ∝ a²·(ρ_ord + ρ_DM)·[1 - ρ_total/ρ_Planck]"
                note="Cuando ρ_total alcanza la densidad de Planck, el término cuántico invierte la contracción en expansión sin singularidad."
              />
              <EqCard
                step="3. Escala microscópica 5× protón"
                color="text-emerald-300"
                eq="α_G(DM) = 25·α_G(p)  |  λ_dB(DM) = ⅕·λ_dB(p)"
                note="Acoplamiento gravitatorio individual y descoherencia Diósi–Penrose 25× mayores, y onda 5× más localizada."
              />
            </div>
          </div>
        ) : (
          <div
            className={`flex-1 grid ${
              viewMode === 'estudio' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
            }`}
          >
            {/* PANEL IZQUIERDO: GRÁFICA INTERACTIVA DEL REBOTE CUÁNTICO */}
            <div
              className={`${
                viewMode === 'estudio' ? 'lg:col-span-7 border-b lg:border-b-0 lg:border-r border-slate-800' : 'col-span-1'
              } p-5 flex flex-col justify-between bg-[#0a1220]`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                      Factor de escala cuántico a(φ) · Sin variable t
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      Haz clic en la curva para mover el reloj interno φ · Rebote al llegar a ρ_Planck
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setParams((p) => ({
                        ...p,
                        densityRatio: p.densityRatio > 0 ? 0 : 5.3,
                      }))
                    }
                    className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-colors ${
                      params.densityRatio > 0
                        ? 'bg-indigo-600/25 border-indigo-500 text-indigo-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-indigo-500'
                    }`}
                  >
                    {params.densityRatio > 0 ? 'Materia Oscura 5,3× ON' : 'Sin Materia Oscura (activar)'}
                  </button>
                </div>

                <BounceChart
                  samples={trajectory}
                  current={sample}
                  showClassical={showClassical}
                  showNoDmRef={showNoDmRef && params.densityRatio > 0.1}
                  onPickPhi={(newPhi) => {
                    setPlaying(false);
                    setPhi(newPhi);
                  }}
                />

                {/* MEDIDOR DE DENSIDAD TOTAL FRENTE A DENSIDAD CRÍTICA DE PLANCK */}
                <div className="rounded-lg bg-slate-950/75 border border-slate-800 p-3">
                  <div className="flex justify-between text-[11px] mb-1.5">
                    <span className="text-slate-300 font-semibold">
                      Densidad total (Ordinaria + Oscura) frente a densidad crítica de Planck (ρ_total / ρ_c)
                    </span>
                    <span className="font-mono text-amber-300 font-bold">
                      {(sample.rhoRatioPlanck * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                    <div
                      className="h-full transition-all duration-75"
                      style={{
                        width: `${Math.min(100, sample.rhoRatioPlanck * 100)}%`,
                        background:
                          sample.rhoRatioPlanck > 0.8
                            ? 'linear-gradient(90deg, #6366f1, #f59e0b)'
                            : 'linear-gradient(90deg, #38bdf8, #818cf8)',
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* CONTROLES DE REPRODUCCIÓN Y CÁMARA LENTA */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-950/75 border border-slate-800 px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="px-2.5 py-1 rounded bg-indigo-600/25 hover:bg-indigo-600/40 border border-indigo-500/50 text-indigo-200 text-xs font-semibold"
                  >
                    {playing ? '⏸ Pausar' : '▶ Evolucionar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setPhi((p) => (p + 0.25 > 2.6 ? -2.6 : p + 0.25));
                    }}
                    className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs"
                  >
                    Paso φ →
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
                          ? 'bg-indigo-600/30 border-indigo-500 text-indigo-200 font-bold'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
                      }`}
                    >
                      {sp.short}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* PANEL DERECHO: TELEMETRÍA CUÁNTICA Y CONTRASTE */}
            {viewMode === 'estudio' && (
              <div className="lg:col-span-5 p-5 space-y-4 overflow-y-auto bg-[#0d1628]">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-400">
                      Telemetría de Gravedad Cuántica
                    </span>
                    <button
                      type="button"
                      className="text-xs text-indigo-300 hover:underline"
                      onClick={() => setActiveModal('parametros')}
                    >
                      Ajustar sector oscuro…
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                    <StatCard label="Tamaño espacio a(φ)" value={sample.aQuantum.toFixed(2)} color="text-cyan-300" />
                    <StatCard
                      label="Diferencial da/dφ (sin t)"
                      value={`${sample.daDphi >= 0 ? '+' : ''}${sample.daDphi.toFixed(2)}`}
                      color="text-amber-300"
                    />
                    <StatCard
                      label="Peso sector oscuro"
                      value={`${micro.dmSharePercent.toFixed(1)}%`}
                      color="text-purple-300"
                    />
                    <StatCard
                      label="Radio rebote vs sin DM"
                      value={`${micro.bounceRadiusGain.toFixed(2)}×`}
                      color="text-emerald-300"
                    />
                    <StatCard
                      label="Gravedad cuántica α_G"
                      value={`${micro.gravityCouplingFactor.toFixed(0)}× protón`}
                      color="text-indigo-300"
                    />
                    <StatCard
                      label="Onda de Broglie λ_dB"
                      value={`${micro.deBroglieFactor.toFixed(2)}× protón`}
                      color="text-sky-300"
                    />
                  </div>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Consecuencias físicas verificadas
                  </div>
                  <InfoCard
                    title="1. Escala individual (25× mayor, pero aún ≪ Planck)"
                    badge={`m_DM = ${micro.dmMassGev.toFixed(2)} GeV`}
                    ok
                    text={`Entre dos partículas de ${params.massMultiple.toFixed(0)}·m_p, el acoplamiento cuántico α_G y la tasa de descoherencia Diósi–Penrose son ${micro.gravityCouplingFactor.toFixed(0)}× mayores que entre dos protones, aunque siguen estando 18 órdenes de magnitud por debajo de la masa de Planck.`}
                  />
                  <InfoCard
                    title="2. Efecto colectivo en el Rebote Cuántico"
                    badge={`a_min = ${micro.bounceRadiusGain.toFixed(2)}×`}
                    ok={params.densityRatio > 0}
                    text={`Al sumar ρ_DM = ${params.densityRatio.toFixed(1)}·ρ_ord, la densidad total alcanza el umbral cuántico de Planck a un volumen mayor, elevando el radio mínimo del rebote y acelerando el crecimiento posterior de halos galácticos.`}
                  />
                  <InfoCard
                    title="3. Principio de Equivalencia en el sector oscuro"
                    badge={Math.abs(params.equivalenceDeviation) < 0.01 ? 'EINSTEIN EXACTO' : 'QUINTA FUERZA'}
                    ok={Math.abs(params.equivalenceDeviation) < 0.01}
                    text={
                      Math.abs(params.equivalenceDeviation) < 0.01
                        ? 'El gravitón acopla igual a materia ordinaria y oscura. Puedes activar una «quinta fuerza» en Edición para observar cómo altera el rebote (algo que hoy miden Euclid y DESI).'
                        : `Con desviación de ${Math.round(params.equivalenceDeviation * 100)}%, el sector oscuro se desacopla gravitatoriamente de los bariones —una firma observable en galaxias satélites y lentes gravitatorias.`
                    }
                  />
                </div>
              </div>
            )}
          </div>
        )}

        {/* NARRADOR EN DIRECTO SINCRONIZADO */}
        {showNarration && viewMode !== 'ecuaciones' && (
          <div className="border-t border-slate-800 bg-[#08101e] px-5 py-3.5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-8 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-block w-2 h-2 rounded-full bg-indigo-400" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                    Qué estás viendo ahora · {narration.phaseTitle}
                  </span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed m-0">
                  {narration.explanation}
                </p>
                <div className="font-mono text-xs text-amber-300/95">
                  {narration.formulaLive}
                </div>
                {narration.darkNote && (
                  <p className="text-xs text-indigo-200 bg-indigo-950/40 border border-indigo-700/40 rounded px-2.5 py-1.5 m-0">
                    {narration.darkNote}
                  </p>
                )}
              </div>

              <div className="lg:col-span-4 rounded-lg bg-slate-950/75 border border-slate-800 p-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Crónica del Rebote Cuántico (en φ)
                </div>
                <ul className="space-y-1 text-[11px] font-mono text-slate-300 m-0 p-0 list-none">
                  {chronicle.map((line, idx) => (
                    <li
                      key={`${line}-${idx}`}
                      className={idx === 0 ? 'text-indigo-300' : 'text-slate-400'}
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
            Reloj interno φ = <strong className="text-slate-200">{phi.toFixed(2)}</strong> · Velocidad:{' '}
            <strong className="text-indigo-300">{speed}×</strong>
          </span>
          <span>
            (Ĥ_geom + Ĥ_ord + Ĥ_DM) Ψ(a, φ) = 0 · Pulsa D para alternar Materia Oscura
          </span>
        </div>
      </div>

      {/* DIÁLOGO: PARÁMETROS DEL SECTOR OSCURO */}
      {activeModal === 'parametros' && (
        <ModalDialog title="Configurar Materia Oscura y Gravedad Cuántica" onClose={() => setActiveModal(null)}>
          <div className="space-y-4 text-xs text-slate-300">
            <label className="block">
              <div className="flex justify-between mb-1">
                <span>Masa de partícula oscura (múltiplo del protón)</span>
                <span className="font-mono text-indigo-300 font-bold">
                  {params.massMultiple.toFixed(0)}× m_p ({(params.massMultiple * 0.938).toFixed(1)} GeV)
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="30"
                step="1"
                value={params.massMultiple}
                onChange={(e) =>
                  setParams((p) => ({ ...p, massMultiple: parseFloat(e.target.value) }))
                }
                className="w-full"
              />
            </label>
            <label className="block">
              <div className="flex justify-between mb-1">
                <span>Proporción cósmica de densidad (ρ_DM / ρ_ord)</span>
                <span className="font-mono text-purple-300 font-bold">
                  {params.densityRatio.toFixed(1)}×
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.1"
                value={params.densityRatio}
                onChange={(e) =>
                  setParams((p) => ({ ...p, densityRatio: parseFloat(e.target.value) }))
                }
                className="w-full"
              />
            </label>
            <label className="block">
              <div className="flex justify-between mb-1">
                <span>Desviación del Principio de Equivalencia (Quinta fuerza oscura)</span>
                <span className="font-mono text-amber-300 font-bold">
                  {params.equivalenceDeviation >= 0 ? '+' : ''}
                  {Math.round(params.equivalenceDeviation * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="-0.25"
                max="0.25"
                step="0.05"
                value={params.equivalenceDeviation}
                onChange={(e) =>
                  setParams((p) => ({ ...p, equivalenceDeviation: parseFloat(e.target.value) }))
                }
                className="w-full"
              />
            </label>
          </div>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              className="px-3 py-1.5 text-xs rounded bg-indigo-600 text-white font-semibold"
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
              <span>Velocidad de barrido en φ</span>
              <span className="font-mono text-indigo-300 font-bold">{speed.toFixed(2)}×</span>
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
        <ModalDialog title="Ayuda — Gravedad Cuántica y Materia Oscura 5× (Nivel Bachillerato)" onClose={() => setActiveModal(null)} wide>
          <div className="flex gap-2 border-b border-slate-800 pb-2 mb-4 text-xs flex-wrap">
            {(
              [
                ['bachillerato', 'Explicación (Nivel Bachillerato)'],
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
                  helpTab === id ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {helpTab === 'bachillerato' && (
            <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
              <p>
                <strong>1. ¿Por qué falla la Relatividad General en el Big Bang?</strong> En la teoría clásica de Einstein
                (curva roja discontinua), al rebobinar el universo hacia atrás su tamaño <code>a</code> llega a cero y la
                densidad se vuelve infinita (una singularidad).
              </p>
              <p>
                <strong>2. Qué hace la Gravedad Cuántica sin tiempo (Wheeler–DeWitt / LQC):</strong> No usamos un reloj externo{' '}
                <code>t</code>, sino un campo físico interno <code>φ</code> que hace de reloj relacional. Cuando la densidad total
                de materia alcanza la <em>densidad crítica de Planck</em>, la propia geometría cuántica del espacio se resiste a
                comprimirse más y provoca un <strong>Rebote Cuántico (Big Bounce)</strong> suave sin singularidad.
              </p>
              <p>
                <strong>3. Qué cambia al incluir Materia Oscura 5× más pesada:</strong>
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>A escala cósmica:</strong> Como hay ~5,3 veces más masa oscura que ordinaria, el 84% de la densidad
                  total es materia oscura. El universo alcanza la densidad crítica antes y rebota con un radio mínimo{' '}
                  <strong>~1,85× mayor</strong> (compáralo con la curva gris discontinua sin materia oscura).
                </li>
                <li>
                  <strong>A escala individual:</strong> Como la gravedad cuántica entre dos partículas crece con <code>m²</code>,
                  una partícula 5× más pesada tiene un acoplamiento gravitatorio y una tasa de descoherencia{' '}
                  <strong>25 veces mayor</strong>, y una longitud de onda de de Broglie <strong>5 veces más corta</strong> (comportamiento frío y localizado).
                </li>
              </ul>
            </div>
          )}

          {helpTab === 'manual' && (
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-300 leading-relaxed">
              <li>Sigue la animación a cámara lenta (<strong>0.15×</strong> o <strong>0.3×</strong>) y lee en el narrador inferior cómo cambia <code>da/dφ</code> al acercarse al rebote.</li>
              <li>Pulsa <strong>Materia Oscura 5,3× ON</strong> (o tecla <code>D</code>) para ver en directo cómo baja o sube el tamaño mínimo del rebote cuántico.</li>
              <li>Haz clic en cualquier punto de la gráfica para inspeccionar ese instante del reloj interno <code>φ</code>.</li>
              <li>En <strong>Archivo</strong> o <strong>Edición</strong> prueba una partícula de 20× protón o una hipotética <em>quinta fuerza oscura</em>.</li>
            </ol>
          )}

          {helpTab === 'atajos' && (
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 font-mono">
              <div>Espacio</div><div>Pausar / Reproducir evolución en φ</div>
              <div>D</div><div>Activar / Desactivar Materia Oscura 5,3×</div>
              <div>Alt + 1 / 2 / 3</div><div>Cambiar vista de estudio</div>
              <div>F1</div><div>Abrir Ayuda (Bachillerato)</div>
              <div>Esc</div><div>Cerrar menús o diálogos</div>
            </div>
          )}

          {helpTab === 'acerca' && (
            <p className="text-sm text-slate-300 leading-relaxed">
              Síntesis interactiva de la sección <strong>Ideas e Intuiciones</strong> de <code>mbainative.com</code>:
              combina el tiempo relacional sin variable <code>t</code> (Wheeler–DeWitt / Cosmología Cuántica de Bucles) con
              un sector de materia oscura 5× más pesada.
            </p>
          )}
        </ModalDialog>
      )}
    </div>
  );
}

function BounceChart({
  samples,
  current,
  showClassical,
  showNoDmRef,
  onPickPhi,
}: {
  samples: QgSample[];
  current: QgSample;
  showClassical: boolean;
  showNoDmRef: boolean;
  onPickPhi: (phi: number) => void;
}) {
  const W = 580;
  const H = 260;
  const padL = 42;
  const padR = 18;
  const padT = 22;
  const padB = 30;

  const phiMin = -2.6;
  const phiMax = 2.6;
  const aMax = Math.max(...samples.map((s) => s.aQuantum + s.waveSpread), 2.8);

  const sx = (p: number) => padL + ((p - phiMin) / (phiMax - phiMin)) * (W - padL - padR);
  const sy = (a: number) => H - padB - (Math.max(0, a) / aMax) * (H - padT - padB);

  const quantumPath = samples
    .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(s.phi).toFixed(1)} ${sy(s.aQuantum).toFixed(1)}`)
    .join(' ');

  const upperPts = samples.map((s) => `${sx(s.phi).toFixed(1)},${sy(s.aQuantum + s.waveSpread).toFixed(1)}`);
  const lowerPts = [...samples]
    .reverse()
    .map((s) => `${sx(s.phi).toFixed(1)},${sy(Math.max(0.05, s.aQuantum - s.waveSpread)).toFixed(1)}`);
  const waveBandPolygon = `${upperPts.join(' ')} ${lowerPts.join(' ')}`;

  const noDmPath = samples
    .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(s.phi).toFixed(1)} ${sy(s.aNoDm).toFixed(1)}`)
    .join(' ');

  const classicalLeft = samples
    .filter((s) => s.phi <= 0 && s.aClassical !== null)
    .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(s.phi).toFixed(1)} ${sy(s.aClassical ?? 0).toFixed(1)}`)
    .join(' ');

  const classicalRight = samples
    .filter((s) => s.phi >= 0 && s.aClassical !== null)
    .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${sx(s.phi).toFixed(1)} ${sy(s.aClassical ?? 0).toFixed(1)}`)
    .join(' ');

  const curX = sx(current.phi);
  const curY = sy(current.aQuantum);
  const bounceX = sx(0);

  const handleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const relX = ((e.clientX - rect.top * 0 - rect.left) / rect.width) * W;
    const norm = Math.max(0, Math.min(1, (relX - padL) / (W - padL - padR)));
    onPickPhi(phiMin + norm * (phiMax - phiMin));
  };

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800 cursor-crosshair"
      onClick={handleClick}
    >
      {/* Axes */}
      <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#334155" strokeWidth="1" />
      <line x1={padL} y1={padT} x2={padL} y2={H - padB} stroke="#334155" strokeWidth="1" />
      <line x1={bounceX} y1={padT} x2={bounceX} y2={H - padB} stroke="#4f46e5" strokeWidth="1" strokeDasharray="3 4" />

      {/* Quantum wavepacket uncertainty band */}
      <polygon points={waveBandPolygon} fill="rgba(99, 102, 241, 0.22)" />

      {/* Classical GR singularity curve */}
      {showClassical && (
        <g stroke="#f87171" strokeWidth="1.5" strokeDasharray="5 4" fill="none" opacity="0.8">
          <path d={classicalLeft} />
          <path d={classicalRight} />
        </g>
      )}

      {/* Reference without DM */}
      {showNoDmRef && (
        <path d={noDmPath} fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="3 3" opacity="0.8" />
      )}

      {/* Main quantum bounce curve with DM */}
      <path d={quantumPath} fill="none" stroke="#38bdf8" strokeWidth="2.8" />

      {/* Current position marker */}
      <line x1={curX} y1={padT} x2={curX} y2={H - padB} stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="3 3" />
      <circle cx={curX} cy={curY} r="6" fill="#fbbf24" stroke="#070d1a" strokeWidth="2" />

      {/* Legend */}
      <text x={padL + 6} y="15" fill="#38bdf8" fontSize="10">
        — Rebote Cuántico |Ψ(a|φ)|²
      </text>
      {showNoDmRef && (
        <text x={padL + 165} y="15" fill="#94a3b8" fontSize="10">
          ·· Sin Materia Oscura
        </text>
      )}
      {showClassical && (
        <text x={W - padR} y="15" textAnchor="end" fill="#f87171" fontSize="10">
          -- Clásica GR (singularidad a=0)
        </text>
      )}

      <text x={bounceX} y={H - padB - 6} textAnchor="middle" fill="#a5b4fc" fontSize="9.5">
        Rebote Cuántico (φ=0)
      </text>
      <text x={W - padR} y={H - 8} textAnchor="end" fill="#94a3b8" fontSize="10">
        Reloj físico interno φ (sin t) →
      </text>
      <text x="10" y={padT + 14} fill="#94a3b8" fontSize="10">
        a(φ)
      </text>
    </svg>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-2.5">
      <div className="text-[10px] text-slate-400 font-sans">{label}</div>
      <div className={`font-bold text-xs sm:text-sm mt-0.5 ${color}`}>{value}</div>
    </div>
  );
}

function InfoCard({
  title,
  badge,
  ok,
  text,
}: {
  title: string;
  badge: string;
  ok: boolean;
  text: string;
}) {
  return (
    <div className="rounded-lg bg-slate-950/60 border border-slate-800 p-3 space-y-1">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-semibold text-slate-200">{title}</span>
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
            ok
              ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
              : 'bg-amber-950 text-amber-300 border border-amber-700/60'
          }`}
        >
          {badge}
        </span>
      </div>
      <p className="m-0 text-slate-400 leading-relaxed">{text}</p>
    </div>
  );
}

function EqCard({ step, color, eq, note }: { step: string; color: string; eq: string; note: string }) {
  return (
    <div className="rounded-xl bg-slate-950/75 border border-slate-800 p-4 space-y-2">
      <div className={`text-xs font-bold uppercase tracking-wider ${color}`}>{step}</div>
      <div className="font-mono text-xs sm:text-sm text-white bg-slate-900/90 border border-slate-800 rounded p-3">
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
