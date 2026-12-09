'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ATTENUATORS,
  computeDarkRadiationMetrics,
  DARK_SCENARIOS,
  formatEnergy,
  formatSci,
  type AttenuatorId,
  type AttenuatorSpec,
  type DarkRadiationMetrics,
} from '@/lib/intuitions/darkRadiation';

type MenuId = 'archivo' | 'edicion' | 'vista' | 'herramientas' | 'ajustes' | 'ayuda';
type ViewMode = 'estudio' | 'cascada' | 'contraste';
type ModalId = 'parametros' | 'ajustes' | 'ayuda' | null;
type HelpTab = 'bachillerato' | 'manual' | 'atajos' | 'acerca';

const DEMO_SPEEDS: { value: number; label: string; short: string }[] = [
  { value: 0.15, label: 'Ultra lenta (0.15×)', short: '0.15×' },
  { value: 0.35, label: 'Cámara lenta (0.35×)', short: '0.35×' },
  { value: 0.7, label: 'Pausada (0.7×)', short: '0.7×' },
  { value: 1.0, label: 'Normal (1×)', short: '1×' },
];

interface CascadeNarration {
  stepNum: number;
  phaseTitle: string;
  explanation: string;
  detail: string;
}

function buildCascadeNarration(
  progress: number,
  metrics: DarkRadiationMetrics,
  attenuator: AttenuatorSpec
): CascadeNarration {
  const canCascade = metrics.cascadeGenerations > 0;

  if (progress < 0.24) {
    return {
      stepNum: 1,
      phaseTitle: 'Fase 1/4 · Fotón ultra-energético procedente del halo oscuro',
      explanation: `Un hipotético fotón de ${formatEnergy(metrics.energyEv)} (frecuencia ${formatSci(metrics.frequencyHz)} Hz) viaja hacia nuestro experimento. Está ${metrics.ordersAboveGamma1MeV.toFixed(1)} órdenes de magnitud por encima de un rayo gamma de 1 MeV y es totalmente invisible al ojo humano.`,
      detail: `E = h·ν = ${formatEnergy(metrics.energyEv)} · Banda: ${metrics.bandName}`,
    };
  }

  if (!canCascade) {
    return {
      stepNum: 2,
      phaseTitle:
        attenuator.id === 'filtro-optico'
          ? 'Contraste · El filtro óptico común es transparente'
          : 'Sin cascada en CMB por debajo del umbral (~10¹⁴ eV)',
      explanation:
        attenuator.id === 'filtro-optico'
          ? `Un filtro atenuador de vidrio común no tiene suficiente densidad ni espesor para frenar un fotón de ${formatEnergy(metrics.energyEv)}: lo atraviesa prácticamente sin interactuar. Prueba en «Archivo» el Conversor de Plomo o la Atmósfera Terrestre.`
          : `Por debajo de ~10¹⁴ eV, el Fondo Cósmico de Microondas no alcanza la energía umbral para crear pares e⁻+e⁺. Sube la energía por encima de 100 TeV para ver actuar el filtro cósmico natural.`,
      detail: `Fotones detectables convertidos: 0 · Señal en sensor: nula`,
    };
  }

  if (progress < 0.52) {
    return {
      stepNum: 2,
      phaseTitle: `Fase 2/4 · Impacto en «${attenuator.nombre}» y creación de pares`,
      explanation: `Al penetrar en el atenuador (${attenuator.material}), el fotón ultra-gamma choca con el campo eléctrico de un núcleo atómico y se transforma en un par electrón–positrón (γ → e⁻ + e⁺), dividiendo su energía inicial a la mitad.`,
      detail: `Energía por partícula tras generación 1: ~${formatEnergy(metrics.energyEv / 2)}`,
    };
  }

  if (progress < 0.78) {
    return {
      stepNum: 3,
      phaseTitle: 'Fase 3/4 · Cascada reductora de energía (efecto dominó)',
      explanation: `Los electrones y positrones frenan emitiendo nuevos fotones (Bremsstrahlung), que a su vez crean más pares. En ~${metrics.cascadeGenerations} generaciones, la energía de un solo fotón extremo se reparte en ~${formatSci(metrics.secondaryParticles)} partículas y ~${formatSci(metrics.visiblePhotonsEstimate)} fotones detectables (${attenuator.outputBand}).`,
      detail: `Energía media por fotón bajando: ${formatEnergy(metrics.energyEv)} → ${formatEnergy(attenuator.criticalEnergyEv)} → banda visible (~2,5 eV)`,
    };
  }

  return {
    stepNum: 4,
    phaseTitle: 'Fase 4/4 · Captura en el sensor y reconstrucción de la energía original E₀',
    explanation: `¡Sí funciona el principio del atenuador calorimétrico! Aunque el sensor solo mide luz visible/UV o centelleo, al sumar el brillo total de la cascada y medir su profundidad de penetración reconstruimos que el fotón original tenía E₀ ≈ ${formatEnergy(metrics.reconstructedEnergyEv)} (${metrics.ordersAboveGamma1MeV.toFixed(1)} órdenes por encima de 1 MeV).`,
    detail: `Energía original: ${formatEnergy(metrics.energyEv)} · Energía reconstruida: ${formatEnergy(metrics.reconstructedEnergyEv)}`,
  };
}

export default function DarkRadiationLab() {
  const [scenarioId, setScenarioId] = useState<string>(DARK_SCENARIOS[1].id); // 100 TeV Ultra-Gamma default
  const [log10EnergyEv, setLog10EnergyEv] = useState<number>(DARK_SCENARIOS[1].log10EnergyEv);
  const [attenuatorId, setAttenuatorId] = useState<AttenuatorId>('atmosfera');

  // Playback & slow-motion state
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0.08);
  const [speed, setSpeed] = useState(0.35); // Default slow motion
  const [showNarration, setShowNarration] = useState(true);
  const [chronicle, setChronicle] = useState<string[]>([]);

  // Desktop UI state
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('estudio');
  const [activeModal, setActiveModal] = useState<ModalId>(null);
  const [helpTab, setHelpTab] = useState<HelpTab>('bachillerato');

  const menuBarRef = useRef<HTMLDivElement>(null);
  const lastPhaseRef = useRef<string>('');

  const attenuator = useMemo(
    () => ATTENUATORS.find((a) => a.id === attenuatorId)!,
    [attenuatorId]
  );

  const metrics = useMemo(
    () => computeDarkRadiationMetrics(log10EnergyEv, attenuator),
    [log10EnergyEv, attenuator]
  );

  const narration = useMemo(
    () => buildCascadeNarration(progress, metrics, attenuator),
    [progress, metrics, attenuator]
  );

  useEffect(() => {
    const key = `${scenarioId}:${attenuatorId}:${narration.stepNum}`;
    if (lastPhaseRef.current === key) return;
    lastPhaseRef.current = key;
    setChronicle((prev) => [`${narration.phaseTitle} — ${narration.detail}`, ...prev].slice(0, 4));
  }, [scenarioId, attenuatorId, narration.stepNum, narration.phaseTitle, narration.detail]);

  const selectScenario = useCallback((id: string) => {
    const found = DARK_SCENARIOS.find((s) => s.id === id);
    if (!found) return;
    setScenarioId(found.id);
    setLog10EnergyEv(found.log10EnergyEv);
    setProgress(0);
    setPlaying(true);
    setChronicle([]);
    lastPhaseRef.current = '';
    setOpenMenu(null);
  }, []);

  const selectAttenuator = useCallback((id: AttenuatorId) => {
    setAttenuatorId(id);
    setProgress(0);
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
      setProgress((p) => {
        const next = p + dt * 0.13 * speed;
        return next > 1 ? 0 : next;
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
      } else if (e.altKey && e.key === '1') {
        e.preventDefault();
        setViewMode('estudio');
      } else if (e.altKey && e.key === '2') {
        e.preventDefault();
        setViewMode('cascada');
      } else if (e.altKey && e.key === '3') {
        e.preventDefault();
        setViewMode('contraste');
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
      laboratorio: 'Materia Oscura y Radiación Ultra-Gamma',
      escenario: scenarioId,
      atenuador: attenuator.nombre,
      metricas: metrics,
      exportado: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `radiacion-oscura-${attenuatorId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setOpenMenu(null);
  }, [scenarioId, attenuator.nombre, metrics, attenuatorId]);

  const menuBtnClass = (id: MenuId) =>
    `px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer select-none ${
      openMenu === id
        ? 'bg-purple-600 text-white'
        : 'text-slate-200 hover:bg-slate-800 hover:text-white'
    }`;

  const itemClass =
    'w-full flex items-center justify-between gap-4 px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-purple-600/25 hover:text-white transition-colors';

  const dropdownClass =
    'absolute left-0 top-full mt-1 min-w-[295px] rounded-md border border-slate-700 bg-slate-900 shadow-2xl py-1 z-50';

  return (
    <div className="w-full max-w-[1360px] mx-auto px-3 sm:px-6 pt-5 pb-8">
      <div className="rounded-xl border border-slate-700/80 bg-[#0b1322] shadow-2xl overflow-hidden flex flex-col min-h-[76vh]">
        {/* BARRA SUPERIOR DE MENÚS DE ESCRITORIO */}
        <div
          ref={menuBarRef}
          className="h-10 bg-slate-950 border-b border-slate-800 px-3 flex items-center justify-between gap-2 select-none"
        >
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold text-purple-400 mr-2 hidden sm:inline">
              ✦ Radiación Oscura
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
                    Escenario de masa / energía oscura
                  </div>
                  {DARK_SCENARIOS.map((sc) => (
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
                  <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Elegir atenuador / conversor
                  </div>
                  {ATTENUATORS.map((att) => (
                    <button
                      key={att.id}
                      type="button"
                      className={itemClass}
                      onClick={() => selectAttenuator(att.id)}
                    >
                      <span>{attenuatorId === att.id ? '✓ ' : ''}{att.nombre}</span>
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
                    <span>Ajustar energía E₀ y tipo de filtro atenuador…</span>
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
                      setViewMode('cascada');
                      setOpenMenu(null);
                    }}
                  >
                    <span>{viewMode === 'cascada' ? '✓ ' : ''}Experimento de Cascada Maximizado</span>
                    <span className="text-[10px] text-slate-400">Alt+2</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setViewMode('contraste');
                      setOpenMenu(null);
                    }}
                  >
                    <span>{viewMode === 'contraste' ? '✓ ' : ''}Contraste Astrofísico Completo</span>
                    <span className="text-[10px] text-slate-400">Alt+3</span>
                  </button>
                  <div className="my-1 border-t border-slate-800" />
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
                    <span>{playing ? 'Pausar cascada' : 'Lanzar fotón ultra-gamma'}</span>
                    <span className="text-[10px] text-slate-400">Espacio</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => selectScenario('hipotesis-5x')}
                  >
                    <span>Probar hipótesis exacta 5× masa protón (~4,7 GeV)</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => selectAttenuator('filtro-optico')}
                  >
                    <span>Contrastar con filtro óptico común</span>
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
                    <span>Acerca de esta intuición</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* BOTÓN DIRECTO DE AYUDA (NIVEL BACHILLERATO) */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400 hidden lg:inline">
              E₀ = {formatEnergy(metrics.energyEv)} · {attenuator.x0Label}
            </span>
            <button
              type="button"
              onClick={() => {
                setHelpTab('bachillerato');
                setActiveModal('ayuda');
                setOpenMenu(null);
              }}
              className="px-2.5 py-1 rounded bg-purple-600/20 hover:bg-purple-600/35 border border-purple-500/50 text-purple-200 text-xs font-semibold transition-colors"
            >
              ? Ayuda (Bachillerato)
            </button>
          </div>
        </div>

        {/* ÁREA DE TRABAJO LIMPIA */}
        <div
          className={`flex-1 grid ${
            viewMode === 'estudio' ? 'grid-cols-1 lg:grid-cols-12' : 'grid-cols-1'
          }`}
        >
          {/* PANEL IZQUIERDO: SIMULADOR VISUAL DE CASCADA ATENUADORA + ESPECTRO */}
          {viewMode !== 'contraste' && (
            <div
              className={`${
                viewMode === 'estudio' ? 'lg:col-span-7 border-b lg:border-b-0 lg:border-r border-slate-800' : 'col-span-1'
              } p-5 flex flex-col justify-between bg-[#0a1220]`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400">
                      Experimento: Atenuador de Cascada Electromagnética
                    </div>
                    <div className="text-xs text-slate-400 mt-0.5">
                      {attenuator.nombre} · {attenuator.material}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModal('parametros')}
                    className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-purple-300 font-semibold"
                  >
                    Cambiar E₀ / Filtro…
                  </button>
                </div>

                {/* LIENZO DE LA CASCADA ATENUADORA A CÁMARA LENTA */}
                <CascadeDiagram
                  progress={progress}
                  metrics={metrics}
                  attenuator={attenuator}
                />

                {/* ESPECTRO ELECTROMAGNÉTICO LOGARÍTMICO */}
                <SpectrumBar log10EnergyEv={log10EnergyEv} canCascade={metrics.cascadeGenerations > 0} />
              </div>

              {/* CONTROLES DE REPRODUCCIÓN Y CÁMARA LENTA */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-slate-950/75 border border-slate-800 px-3 py-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPlaying((p) => !p)}
                    className="px-2.5 py-1 rounded bg-purple-600/25 hover:bg-purple-600/40 border border-purple-500/50 text-purple-200 text-xs font-semibold"
                  >
                    {playing ? '⏸ Pausar' : '▶ Lanzar fotón'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setProgress((p) => (p < 0.24 ? 0.36 : p < 0.52 ? 0.64 : p < 0.78 ? 0.9 : 0.1));
                    }}
                    className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs"
                  >
                    Siguiente fase →
                  </button>
                </div>
                <div className="flex items-center gap-1 text-[11px]">
                  <span className="text-slate-400 mr-1">Cámara lenta:</span>
                  {DEMO_SPEEDS.map((sp) => (
                    <button
                      key={sp.value}
                      type="button"
                      onClick={() => setSpeed(sp.value)}
                      className={`px-2 py-0.5 rounded font-mono border transition-colors ${
                        Math.abs(speed - sp.value) < 0.02
                          ? 'bg-purple-600/30 border-purple-500 text-purple-200 font-bold'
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

          {/* PANEL DERECHO: TELEMETRÍA FÍSICA Y CONTRASTE ASTROFÍSICO */}
          {viewMode !== 'cascada' && (
            <div
              className={`${
                viewMode === 'estudio' ? 'lg:col-span-5' : 'col-span-1'
              } p-5 space-y-4 overflow-y-auto bg-[#0d1628]`}
            >
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-purple-400 mb-2">
                  Magnitudes del fotón incidente y la cascada
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                  <MetricCard label="Energía original E₀" value={formatEnergy(metrics.energyEv)} color="text-purple-300" />
                  <MetricCard label="Frecuencia ν = E₀/h" value={`${formatSci(metrics.frequencyHz)} Hz`} color="text-blue-300" />
                  <MetricCard
                    label="Sobre Gamma (1 MeV)"
                    value={`+${metrics.ordersAboveGamma1MeV.toFixed(1)} órdenes`}
                    color="text-amber-300"
                  />
                  <MetricCard
                    label="Generaciones cascada"
                    value={metrics.cascadeGenerations > 0 ? `${metrics.cascadeGenerations} pasos` : 'Sin cascada'}
                    color={metrics.cascadeGenerations > 0 ? 'text-emerald-300' : 'text-red-300'}
                  />
                  <MetricCard
                    label="Fotones detectables"
                    value={metrics.visiblePhotonsEstimate > 0 ? `~${formatSci(metrics.visiblePhotonsEstimate)}` : '0'}
                    color="text-sky-300"
                  />
                  <MetricCard
                    label="E₀ reconstruida"
                    value={metrics.reconstructedEnergyEv > 0 ? formatEnergy(metrics.reconstructedEnergyEv) : 'No medida'}
                    color="text-emerald-300"
                  />
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Contraste con la astrofísica real (3 pruebas clave)
                </div>

                <ContrastCard
                  title="1. Masa 5× protón · Materia Oscura Asimétrica (ADM)"
                  badge={log10EnergyEv >= 9.4 && log10EnergyEv <= 10.1 ? 'COINCIDE CON ADM' : 'ESCALA PESADA'}
                  ok={log10EnergyEv >= 9.4 && log10EnergyEv <= 10.1}
                  text={metrics.admNote}
                />
                <ContrastCard
                  title="2. Horizonte del Fondo Cósmico de Microondas (CMB)"
                  badge={metrics.cmbAttenuated ? 'ATENUACIÓN NATURAL CMB' : 'UNIVERSO TRANSPARENTE'}
                  ok={metrics.cmbAttenuated}
                  text={metrics.cmbNote}
                />
                <ContrastCard
                  title="3. Acoplamiento electromagnético y estabilidad del halo"
                  badge="RESTRICCIÓN CLAVE"
                  ok={false}
                  text={metrics.haloNote}
                />
              </div>
            </div>
          )}
        </div>

        {/* NARRADOR EN DIRECTO SINCRONIZADO */}
        {showNarration && (
          <div className="border-t border-slate-800 bg-[#08101e] px-5 py-3.5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-8 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-block w-2 h-2 rounded-full bg-purple-400" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-purple-300">
                    Qué estás viendo ahora · {narration.phaseTitle}
                  </span>
                </div>
                <p className="text-sm text-slate-200 leading-relaxed m-0">
                  {narration.explanation}
                </p>
                <div className="font-mono text-xs text-amber-300/95">
                  {narration.detail}
                </div>
              </div>

              <div className="lg:col-span-4 rounded-lg bg-slate-950/75 border border-slate-800 p-2.5">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  Crónica paso a paso del experimento
                </div>
                <ul className="space-y-1 text-[11px] font-mono text-slate-300 m-0 p-0 list-none">
                  {chronicle.map((line, idx) => (
                    <li
                      key={`${line}-${idx}`}
                      className={idx === 0 ? 'text-purple-300' : 'text-slate-400'}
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
            Banda: <strong className="text-slate-200">{metrics.bandName}</strong> · Velocidad:{' '}
            <strong className="text-purple-300">{speed}×</strong>
          </span>
          <span>
            {metrics.cascadeGenerations > 0
              ? `Conversión a ${attenuator.outputBand} activa`
              : 'Este atenuador no genera cascada a esta energía'}
          </span>
        </div>
      </div>

      {/* DIÁLOGO: PARÁMETROS DEL EXPERIMENTO */}
      {activeModal === 'parametros' && (
        <ModalDialog title="Configurar energía del fotón y filtro atenuador" onClose={() => setActiveModal(null)}>
          <div className="space-y-4 text-xs text-slate-300">
            <label className="block">
              <div className="flex justify-between mb-1">
                <span>Energía log₁₀(E₀ / eV)</span>
                <span className="font-mono text-purple-300 font-bold">
                  10^{log10EnergyEv.toFixed(1)} eV ({formatEnergy(metrics.energyEv)})
                </span>
              </div>
              <input
                type="range"
                min="7.5"
                max="19.5"
                step="0.2"
                value={log10EnergyEv}
                onChange={(e) => {
                  setScenarioId('personalizada');
                  setLog10EnergyEv(parseFloat(e.target.value));
                  setProgress(0);
                }}
                className="w-full"
              />
            </label>

            <div>
              <div className="mb-1.5 font-semibold text-slate-200">Tipo de atenuador / conversor</div>
              <div className="space-y-1.5">
                {ATTENUATORS.map((att) => (
                  <button
                    key={att.id}
                    type="button"
                    onClick={() => selectAttenuator(att.id)}
                    className={`w-full text-left p-2.5 rounded border transition-colors ${
                      attenuatorId === att.id
                        ? 'bg-purple-950/50 border-purple-500 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="font-semibold">{att.nombre}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{att.mechanism}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              className="px-3 py-1.5 text-xs rounded bg-purple-600 text-white font-semibold"
              onClick={() => setActiveModal(null)}
            >
              Aplicar y lanzar fotón
            </button>
          </div>
        </ModalDialog>
      )}

      {/* DIÁLOGO: AJUSTES */}
      {activeModal === 'ajustes' && (
        <ModalDialog title="Ajustes de cámara lenta" onClose={() => setActiveModal(null)}>
          <label className="block text-xs text-slate-300">
            <div className="flex justify-between mb-1">
              <span>Velocidad de simulación</span>
              <span className="font-mono text-purple-300 font-bold">{speed.toFixed(2)}×</span>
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
        <ModalDialog title="Ayuda — Materia Oscura y Radiación Ultra-Gamma (Nivel Bachillerato)" onClose={() => setActiveModal(null)} wide>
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
                  helpTab === id ? 'bg-purple-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {helpTab === 'bachillerato' && (
            <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
              <p>
                <strong>1. De la masa a la frecuencia (Planck + Einstein):</strong> En Física de 2.º de Bachillerato aprendemos dos
                ecuaciones clave: <code>E = m·c²</code> y <code>E = h·ν</code>. Si existiera una partícula de materia oscura unas 5 veces
                más masiva que un protón (~4,7 GeV) y se aniquilara en fotones, su frecuencia sería altísima (~10²⁴ Hz, en el rango de los
                rayos gamma de alta energía). Si fuera aún más masiva (TeV–PeV), generaría radiación <em>ultra-gamma</em> por encima de
                los telescopios espaciales convencionales.
              </p>
              <p>
                <strong>2. ¿Funciona tu idea del «filtro atenuador» para rebajar la energía y verla?</strong> ¡En esencia <strong>sí</strong>,
                y es una de las ideas más brillantes de la astrofísica experimental! Un filtro de vidrio normal no sirve (los gamma lo
                atraviesan), pero un <strong>calorímetro de cascada</strong> (un bloque denso de plomo o la propia <strong>atmósfera
                terrestre</strong>) obliga al fotón ultra-gamma a chocar con núcleos atómicos, crear pares electrón–positrón y dividirse en
                una lluvia de millones de fotones de luz visible/UV (radiación Cherenkov o centelleo).
              </p>
              <p>
                <strong>3. ¿Cómo sabemos que vino de energías superiores a los gamma?</strong> Porque la cantidad total de luz visible
                producida es proporcional a la energía original <code>E₀</code>, y además cuanto mayor es <code>E₀</code> más profundamente
                penetra la cascada en el atenuador (<code>X_max ∝ ln(E₀/E_c)</code>). Así es exactamente como los telescopios MAGIC y CTA
                en La Palma o LHAASO «ven» fotones de 10¹⁵ eV usando la atmósfera como filtro reductor.
              </p>
              <p>
                <strong>4. El freno real de la materia oscura:</strong> Para que la materia oscura forme halos esféricos gigantes alrededor
                de las galaxias sin enfriarse ni colapsar en discos planos, no puede emitir luz electromagnética con facilidad. Por eso los
                físicos buscan señales debilísimas de aniquilación o «fotones oscuros» en estos mismos detectores de cascada.
              </p>
            </div>
          )}

          {helpTab === 'manual' && (
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-300 leading-relaxed">
              <li>En <strong>Archivo</strong>, prueba primero <em>Tu hipótesis 5× protón (~4,7 GeV)</em> y luego sube a <em>Ultra-Gamma 100 TeV</em> o <em>10¹⁶ eV</em>.</li>
              <li>Compara en <strong>Archivo</strong> los 4 atenuadores: <em>Atmósfera Terrestre</em>, <em>Plomo + Centelleador</em>, <em>Fondo Cósmico CMB</em> y <em>Filtro Óptico Común</em>.</li>
              <li>Usa la cámara lenta (<strong>0.15×</strong> o <strong>0.35×</strong>) y lee el panel inferior en directo mientras la cascada rebaja la energía hasta el sensor visible.</li>
            </ol>
          )}

          {helpTab === 'atajos' && (
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 font-mono">
              <div>Espacio</div><div>Pausar / Reproducir cascada</div>
              <div>Alt + 1 / 2 / 3</div><div>Cambiar vista de estudio</div>
              <div>F1</div><div>Abrir Ayuda (Bachillerato)</div>
              <div>Esc</div><div>Cerrar menús o diálogos</div>
            </div>
          )}

          {helpTab === 'acerca' && (
            <p className="text-sm text-slate-300 leading-relaxed">
              Primer laboratorio de <strong>Cosmología</strong> de la sección <strong>Ideas e Intuiciones</strong> en{' '}
              <code>mbainative.com</code>. Formaliza tu hipótesis sobre partículas oscuras ~5× más masivas, radiación por encima de
              los gamma y detectores atenuadores de cascada capaces de rebajar su energía a bandas visibles reconstruyendo <code>E₀</code>.
            </p>
          )}
        </ModalDialog>
      )}
    </div>
  );
}

function CascadeDiagram({
  progress,
  metrics,
  attenuator,
}: {
  progress: number;
  metrics: DarkRadiationMetrics;
  attenuator: AttenuatorSpec;
}) {
  const W = 620;
  const H = 265;
  const canCascade = metrics.cascadeGenerations > 0;

  // x zones: [20..180] space, [180..470] attenuator, [470..590] visible sensor
  const photonX = 24 + Math.min(1, progress / 0.26) * 166;
  const cascadeStage1 = canCascade && progress >= 0.25 ? Math.min(1, (progress - 0.25) / 0.24) : 0;
  const cascadeStage2 = canCascade && progress >= 0.48 ? Math.min(1, (progress - 0.48) / 0.24) : 0;
  const cascadeStage3 = canCascade && progress >= 0.7 ? Math.min(1, (progress - 0.7) / 0.24) : 0;

  // If no cascade (optical filter or below CMB threshold), photon passes straight through!
  const straightX = !canCascade ? 24 + progress * 550 : photonX;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto rounded-lg bg-[#070d1a] border border-slate-800">
      {/* Zones */}
      <rect x="180" y="26" width="290" height="206" rx="8" fill="rgba(88, 28, 135, 0.14)" stroke="#4c1d95" strokeDasharray="5 4" />
      <rect x="490" y="34" width="108" height="190" rx="8" fill="rgba(14, 116, 144, 0.16)" stroke="#0e7490" />

      <text x="95" y="20" textAnchor="middle" fill="#a78bfa" fontSize="10" fontWeight="700">
        HALO OSCURO (ULTRA-GAMMA)
      </text>
      <text x="325" y="20" textAnchor="middle" fill="#d8b4fe" fontSize="10" fontWeight="700">
        ATENUADOR: {attenuator.x0Label.toUpperCase()}
      </text>
      <text x="544" y="20" textAnchor="middle" fill="#67e8f9" fontSize="10" fontWeight="700">
        SENSOR VISIBLE
      </text>

      {/* Incoming ultra-gamma wave/ray */}
      <line
        x1="24"
        y1="130"
        x2={canCascade ? photonX : straightX}
        y2="130"
        stroke="#c084fc"
        strokeWidth="3"
        strokeDasharray="4 2"
      />
      <circle cx={canCascade ? photonX : straightX} cy="130" r="5.5" fill="#e879f9" />

      {!canCascade && progress > 0.35 && (
        <text x="325" y="160" textAnchor="middle" fill="#f87171" fontSize="11" fontWeight="600">
          El fotón atraviesa sin iniciar cascada reductora
        </text>
      )}

      {/* Stage 1: pair production (2 branches) */}
      {cascadeStage1 > 0 && (
        <g stroke="#a855f7" strokeWidth="2.4">
          <line x1="190" y1="130" x2={190 + 95 * cascadeStage1} y2={130 - 42 * cascadeStage1} />
          <line x1="190" y1="130" x2={190 + 95 * cascadeStage1} y2={130 + 42 * cascadeStage1} />
          <circle cx="190" cy="130" r="4" fill="#fbbf24" />
          <text x="238" y="82" fill="#e9d5ff" fontSize="9.5" stroke="none">
            e⁻ ({formatEnergy(metrics.energyEv / 2)})
          </text>
          <text x="238" y="185" fill="#e9d5ff" fontSize="9.5" stroke="none">
            e⁺ ({formatEnergy(metrics.energyEv / 2)})
          </text>
        </g>
      )}

      {/* Stage 2: Bremsstrahlung & 4 sub-branches */}
      {cascadeStage2 > 0 && (
        <g stroke="#60a5fa" strokeWidth="1.9">
          {[88, 172].map((y0) => (
            <g key={y0}>
              <line x1="285" y1={y0} x2={285 + 95 * cascadeStage2} y2={y0 - 26 * cascadeStage2} />
              <line x1="285" y1={y0} x2={285 + 95 * cascadeStage2} y2={y0 + 24 * cascadeStage2} />
            </g>
          ))}
        </g>
      )}

      {/* Stage 3: Shower of detectable low-energy visible/Cherenkov photons reaching sensor */}
      {cascadeStage3 > 0 && (
        <g>
          {[62, 112, 146, 196].map((y0) => (
            <g key={y0} stroke={attenuator.outputColor} strokeWidth="1.6">
              <line x1="380" y1={y0} x2={380 + 114 * cascadeStage3} y2={y0 - 14 * cascadeStage3} />
              <line x1="380" y1={y0} x2={380 + 114 * cascadeStage3} y2={y0 + 14 * cascadeStage3} />
              {cascadeStage3 > 0.85 && (
                <>
                  <circle cx="494" cy={y0 - 14} r="3" fill={attenuator.outputColor} stroke="none" />
                  <circle cx="494" cy={y0 + 14} r="3" fill={attenuator.outputColor} stroke="none" />
                </>
              )}
            </g>
          ))}
        </g>
      )}

      {/* Sensor readout box */}
      <text x="544" y="106" textAnchor="middle" fill="#94a3b8" fontSize="9.5">
        E₀ reconstruida:
      </text>
      <text
        x="544"
        y="128"
        textAnchor="middle"
        fill={cascadeStage3 > 0.85 && canCascade ? '#34d399' : '#64748b'}
        fontSize="12"
        fontWeight="700"
        fontFamily="monospace"
      >
        {cascadeStage3 > 0.85 && canCascade ? formatEnergy(metrics.reconstructedEnergyEv) : 'Esperando…'}
      </text>
      <text x="544" y="152" textAnchor="middle" fill="#7dd3fc" fontSize="9">
        {cascadeStage3 > 0.85 && canCascade ? `${metrics.cascadeGenerations} generaciones` : 'Calorímetro'}
      </text>

      <text x="310" y="252" textAnchor="middle" fill="#94a3b8" fontSize="10">
        Reducción en cascada: 1 fotón de {formatEnergy(metrics.energyEv)} → {canCascade ? `~${formatSci(metrics.visiblePhotonsEstimate)} fotones detectables` : 'sin conversión'}
      </text>
    </svg>
  );
}

function SpectrumBar({ log10EnergyEv, canCascade }: { log10EnergyEv: number; canCascade: boolean }) {
  // Logarithmic range from 10^-3 eV (IR) to 10^20 eV (Ultra-High)
  const minLog = 0; // Visible ~ 10^0.3 eV
  const maxLog = 20;
  const posPct = Math.max(0, Math.min(100, ((log10EnergyEv - minLog) / (maxLog - minLog)) * 100));
  const visPct = ((0.3 - minLog) / (maxLog - minLog)) * 100;

  return (
    <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3">
      <div className="flex justify-between text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-2">
        <span>Visible (~2 eV)</span>
        <span>Rayos X (keV)</span>
        <span>Gamma (MeV–GeV)</span>
        <span className="text-purple-300">Ultra-Gamma (TeV–EeV)</span>
      </div>
      <div className="relative h-3 rounded-full bg-gradient-to-r from-sky-400 via-blue-500 via-indigo-500 to-fuchsia-600">
        {/* Cascade arrow from high energy down to visible */}
        {canCascade && (
          <div
            className="absolute top-1/2 -translate-y-1/2 h-1 bg-emerald-300/90"
            style={{ left: `${visPct}%`, width: `${Math.max(2, posPct - visPct)}%` }}
          />
        )}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-amber-300 border-2 border-slate-950 shadow"
          style={{ left: `${posPct}%` }}
          title={`E₀ = 10^${log10EnergyEv.toFixed(1)} eV`}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-emerald-300 border-2 border-slate-950"
          style={{ left: `${visPct}%` }}
          title="Banda visible/Cherenkov (~2 eV)"
        />
      </div>
      <div className="flex justify-between text-[10px] text-slate-400 mt-1.5 font-mono">
        <span>● Banda sensor (~2 eV)</span>
        <span className="text-amber-300">● Fotón oscuro incidente (10^{log10EnergyEv.toFixed(1)} eV)</span>
      </div>
    </div>
  );
}

function MetricCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-2.5">
      <div className="text-[10px] text-slate-400 font-sans">{label}</div>
      <div className={`font-bold text-xs sm:text-sm mt-0.5 ${color}`}>{value}</div>
    </div>
  );
}

function ContrastCard({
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
