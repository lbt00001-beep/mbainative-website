'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ALGEBRA_PRESETS,
  auditAlgebra,
  formatTriplet,
  multiply3D,
  norm3,
  type AxiomReport,
  type CayleyRules,
  type Vec3,
} from '@/lib/intuitions/numbers3d';

type MenuId = 'archivo' | 'edicion' | 'vista' | 'herramientas' | 'ajustes' | 'ayuda';
type ViewMode = 'estudio' | 'lienzo' | 'algebra';
type ModalId = 'vectores' | 'cayley' | 'cuaterniones' | 'ajustes' | 'ayuda' | null;
type HelpTab = 'bachillerato' | 'manual' | 'atajos' | 'acerca';

const DEFAULT_Z1: Vec3 = [1, 1.2, 0.8];
const DEFAULT_Z2: Vec3 = [0.6, -0.7, 1.4];

const DEMO_SPEEDS: { value: number; label: string; short: string }[] = [
  { value: 0.2, label: 'Ultra lenta (0.2×)', short: '0.2×' },
  { value: 0.4, label: 'Cámara lenta (0.4×)', short: '0.4×' },
  { value: 1.0, label: 'Normal (1×)', short: '1×' },
];

function lerpVec(a: Vec3, b: Vec3, t: number): Vec3 {
  const k = Math.max(0, Math.min(1, t));
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

function build3DNarration(
  demoProgress: number,
  z1: Vec3,
  z2: Vec3,
  prod12: Vec3,
  prod21: Vec3,
  rules: CayleyRules,
  report: AxiomReport,
  decimals: number
): { stepNum: number; phaseTitle: string; explanation: string; detail: string } {
  if (demoProgress < 0.25) {
    return {
      stepNum: 1,
      phaseTitle: 'Paso 1/4 · Trazando el primer número 3D (z₁)',
      explanation: `Colocamos z₁ = ${formatTriplet(z1, decimals)} en el espacio tridimensional: su parte real avanza por el eje gris, la parte con i por el eje azul y la nueva componente con j sube por el eje turquesa.`,
      detail: `Longitud (norma) de z₁: |z₁| = ${norm3(z1).toFixed(decimals)}`,
    };
  }
  if (demoProgress < 0.5) {
    return {
      stepNum: 2,
      phaseTitle: 'Paso 2/4 · Introduciendo z₂ y la regla de multiplicación de j',
      explanation: `Ahora dibujamos z₂ = ${formatTriplet(z2, decimals)}. Para multiplicar z₁·z₂ aplicamos la tabla de Cayley activa: i² = (${formatTriplet(rules.ii, 1)}), j² = (${formatTriplet(rules.jj, 1)}), i·j = (${formatTriplet(rules.ij, 1)}).`,
      detail: `Longitud de z₂: |z₂| = ${norm3(z2).toFixed(decimals)} · Producto esperado de normas: ${(norm3(z1) * norm3(z2)).toFixed(decimals)}`,
    };
  }
  if (demoProgress < 0.78) {
    return {
      stepNum: 3,
      phaseTitle: 'Paso 3/4 · Multiplicando y deformando la esfera unidad en 3D',
      explanation: `Observa la nube violeta: parte de una esfera perfecta de radio 1 y se transforma al multiplicarse por z₁. En 2D (complejos) un círculo solo gira y escala; en 3D la esfera se aplasta o estira mientras nace el vector producto z₁·z₂ (amarillo).`,
      detail: `z₁ · z₂ = ${formatTriplet(prod12, decimals)}${!report.commutative ? `  ≠  z₂ · z₁ = ${formatTriplet(prod21, decimals)}` : ''}`,
    };
  }
  return {
    stepNum: 4,
    phaseTitle: 'Paso 4/4 · Veredicto axiomático en vivo',
    explanation: `${report.summaryVerdict} Compara las longitudes: |z₁|·|z₂| = ${(norm3(z1) * norm3(z2)).toFixed(decimals)}, mientras que |z₁·z₂| = ${norm3(prod12).toFixed(decimals)}.`,
    detail: `Conmutativa: ${report.commutative ? 'Sí' : 'No'} · Asociativa: ${report.associative ? 'Sí' : 'No'} · Divisores de cero: ${report.hasZeroDivisors ? 'Sí' : 'No detectados'}`,
  };
}

export default function Numbers3DLab() {
  const [presetId, setPresetId] = useState<string>(ALGEBRA_PRESETS[0].id);
  const [rules, setRules] = useState<CayleyRules>(ALGEBRA_PRESETS[0].rules);
  const [z1, setZ1] = useState<Vec3>(DEFAULT_Z1);
  const [z2, setZ2] = useState<Vec3>(DEFAULT_Z2);

  // Desktop UI state
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('estudio');
  const [activeModal, setActiveModal] = useState<ModalId>(null);
  const [helpTab, setHelpTab] = useState<HelpTab>('bachillerato');

  // Slow-motion demonstration & live narration state
  const [demoPlaying, setDemoPlaying] = useState(true);
  const [demoProgress, setDemoProgress] = useState(0.05); // 0..1 across 4 phases
  const [demoSpeed, setDemoSpeed] = useState(0.4); // Default slow motion
  const [showNarration, setShowNarration] = useState(true);
  const [chronicle, setChronicle] = useState<string[]>([]);

  // Visual settings
  const [showGrid, setShowGrid] = useState(true);
  const [showSphereDeform, setShowSphereDeform] = useState(true);
  const [autoRotate, setAutoRotate] = useState(true);
  const [decimals, setDecimals] = useState(2);
  const [zoom, setZoom] = useState(1.0);
  const [camera, setCamera] = useState({ yaw: 0.68, pitch: 0.42 });

  const menuBarRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });
  const lastStepRef = useRef<string>('');

  const prod12 = useMemo(() => multiply3D(z1, z2, rules), [z1, z2, rules]);
  const prod21 = useMemo(() => multiply3D(z2, z1, rules), [z1, z2, rules]);
  const report = useMemo(() => auditAlgebra(rules), [rules]);

  const activePresetName = useMemo(() => {
    const found = ALGEBRA_PRESETS.find((p) => p.id === presetId);
    return found ? found.nombre : 'Álgebra 3D personalizada';
  }, [presetId]);

  const narration = useMemo(
    () => build3DNarration(demoProgress, z1, z2, prod12, prod21, rules, report, decimals),
    [demoProgress, z1, z2, prod12, prod21, rules, report, decimals]
  );

  // Record milestone entries in the live chronicle as each step unfolds
  useEffect(() => {
    const key = `${presetId}:${narration.stepNum}`;
    if (lastStepRef.current === key) return;
    lastStepRef.current = key;
    setChronicle((prev) => [`${narration.phaseTitle} — ${narration.detail}`, ...prev].slice(0, 4));
  }, [presetId, narration.stepNum, narration.phaseTitle, narration.detail]);

  const selectPreset = useCallback((id: string) => {
    const found = ALGEBRA_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setPresetId(found.id);
    setRules({
      ii: [...found.rules.ii],
      jj: [...found.rules.jj],
      ij: [...found.rules.ij],
      ji: [...found.rules.ji],
    });
    setDemoProgress(0);
    setDemoPlaying(true);
    setChronicle([]);
    lastStepRef.current = '';
    setOpenMenu(null);
  }, []);

  const resetAll = useCallback(() => {
    selectPreset(ALGEBRA_PRESETS[0].id);
    setZ1([...DEFAULT_Z1]);
    setZ2([...DEFAULT_Z2]);
    setCamera({ yaw: 0.68, pitch: 0.42 });
    setZoom(1.0);
    setDemoSpeed(0.4);
    setOpenMenu(null);
  }, [selectPreset]);

  const exportExperimentJson = useCallback(() => {
    const payload = {
      laboratorio: 'Números en 3 dimensiones (a + bi + cj)',
      algebra: activePresetName,
      reglas_cayley: rules,
      z1,
      z2,
      z1_por_z2: prod12,
      z2_por_z1: prod21,
      auditoria_axiomatica: report,
      exportado: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `numeros-3d-${presetId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setOpenMenu(null);
  }, [activePresetName, rules, z1, z2, prod12, prod21, report, presetId]);

  // Close menus on outside click & keyboard shortcuts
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
        setDemoPlaying((p) => !p);
      } else if (e.altKey && e.key === '1') {
        e.preventDefault();
        setViewMode('estudio');
      } else if (e.altKey && e.key === '2') {
        e.preventDefault();
        setViewMode('lienzo');
      } else if (e.altKey && e.key === '3') {
        e.preventDefault();
        setViewMode('algebra');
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

  // Combined smooth animation loop for slow-motion demo + optional gentle camera rotation
  useEffect(() => {
    if (!demoPlaying && !autoRotate) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (demoPlaying) {
        setDemoProgress((p) => {
          const next = p + dt * 0.11 * demoSpeed;
          return next > 1 ? 0 : next;
        });
      }
      if (autoRotate && !dragRef.current.active) {
        setCamera((c) => ({ ...c, yaw: c.yaw + dt * 0.22 * Math.max(0.4, demoSpeed) }));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [demoPlaying, demoSpeed, autoRotate]);

  // 3D Canvas rendering with progressive slow-motion phases
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = Math.min(w, h) * 0.145 * zoom;

    const cosY = Math.cos(camera.yaw);
    const sinY = Math.sin(camera.yaw);
    const cosP = Math.cos(camera.pitch);
    const sinP = Math.sin(camera.pitch);

    const project = (v: Vec3): { x: number; y: number; depth: number } => {
      const x0 = v[0];
      const y0 = v[2];
      const z0 = v[1];
      const x1 = x0 * cosY - z0 * sinY;
      const z1p = x0 * sinY + z0 * cosY;
      const y2 = y0 * cosP - z1p * sinP;
      const z2p = y0 * sinP + z1p * cosP;
      const persp = 9 / (9 - z2p * 0.45);
      return {
        x: cx + x1 * scale * persp,
        y: cy - y2 * scale * persp,
        depth: z2p,
      };
    };

    ctx.fillStyle = '#09111f';
    ctx.fillRect(0, 0, w, h);

    if (showGrid) {
      ctx.strokeStyle = 'rgba(71, 98, 138, 0.25)';
      ctx.lineWidth = 1;
      for (let g = -3; g <= 3; g++) {
        const a = project([g, -3, 0]);
        const b = project([g, 3, 0]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        const c = project([-3, g, 0]);
        const d = project([3, g, 0]);
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }
    }

    // Progressive phase interpolation factors
    const z1Grow = Math.min(1, demoProgress / 0.22);
    const z2Grow = demoProgress < 0.25 ? 0 : Math.min(1, (demoProgress - 0.25) / 0.22);
    const morphT = demoProgress < 0.5 ? 0 : Math.min(1, (demoProgress - 0.5) / 0.26);

    // Smoothly morphing unit sphere -> deformed sphere (shows zero-divisor collapse visually!)
    if (showSphereDeform) {
      const n1 = Math.max(norm3(z1), 0.25);
      const pts: { x: number; y: number; depth: number; color: string }[] = [];
      for (let lat = -3; lat <= 3; lat++) {
        const theta = (lat / 3.5) * (Math.PI / 2);
        const steps = 16;
        for (let lon = 0; lon < steps; lon++) {
          const phi = (lon / steps) * Math.PI * 2;
          const u: Vec3 = [
            Math.cos(theta) * Math.cos(phi),
            Math.cos(theta) * Math.sin(phi),
            Math.sin(theta),
          ];
          const mapped = multiply3D(z1, u, rules);
          const normMapped: Vec3 = [mapped[0] / n1, mapped[1] / n1, mapped[2] / n1];
          const blended = lerpVec(u, normMapped, morphT);
          const p = project(blended);
          pts.push({
            x: p.x,
            y: p.y,
            depth: p.depth,
            color: morphT > 0.05 ? 'rgba(187, 164, 252, 0.52)' : 'rgba(148, 163, 184, 0.28)',
          });
        }
      }
      pts.sort((a, b) => a.depth - b.depth);
      for (const pt of pts) {
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const drawAxis = (neg: Vec3, pos: Vec3, label: string, color: string) => {
      const p0 = project(neg);
      const p1 = project(pos);
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = '600 12px Inter, sans-serif';
      ctx.fillText(label, p1.x + 6, p1.y + 4);
    };

    drawAxis([-3, 0, 0], [3, 0, 0], 'Real (1)', '#94a3b8');
    drawAxis([0, -3, 0], [0, 3, 0], 'Eje i', '#60a5fa');
    drawAxis([0, 0, -3], [0, 0, 3], 'Eje j', '#70dfc5');

    const drawVector = (v: Vec3, color: string, label: string, dashed = false) => {
      if (norm3(v) < 1e-4) return;
      const o = project([0, 0, 0]);
      const p = project(v);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = dashed ? 2 : 3;
      if (dashed) ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(o.x, o.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.setLineDash([]);

      const angle = Math.atan2(p.y - o.y, p.x - o.x);
      const head = 10;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - head * Math.cos(angle - 0.35), p.y - head * Math.sin(angle - 0.35));
      ctx.lineTo(p.x - head * Math.cos(angle + 0.35), p.y - head * Math.sin(angle + 0.35));
      ctx.closePath();
      ctx.fill();

      ctx.font = '700 12px Inter, sans-serif';
      ctx.fillText(label, p.x + 8, p.y - 6);
      ctx.restore();
    };

    drawVector(lerpVec([0, 0, 0], z1, z1Grow), '#60a5fa', 'z₁');
    if (z2Grow > 0.02) {
      drawVector(lerpVec([0, 0, 0], z2, z2Grow), '#70dfc5', 'z₂');
    }
    if (morphT > 0.02) {
      drawVector(lerpVec([0, 0, 0], prod12, morphT), '#fbbf24', 'z₁·z₂');
      if (!report.commutative) {
        drawVector(lerpVec([0, 0, 0], prod21, morphT), '#f472b6', 'z₂·z₁', true);
      }
    }

    ctx.fillStyle = 'rgba(13, 21, 36, 0.8)';
    ctx.fillRect(12, 12, 236, report.commutative ? 76 : 94);
    ctx.strokeStyle = '#2c3c54';
    ctx.strokeRect(12, 12, 236, report.commutative ? 76 : 94);
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillStyle = '#60a5fa';
    ctx.fillText(`● z₁ = ${formatTriplet(z1, decimals)}`, 22, 32);
    ctx.fillStyle = '#70dfc5';
    ctx.fillText(`● z₂ = ${formatTriplet(z2, decimals)}`, 22, 50);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`● z₁·z₂ = ${formatTriplet(prod12, decimals)}`, 22, 68);
    if (!report.commutative) {
      ctx.fillStyle = '#f472b6';
      ctx.fillText(`◌ z₂·z₁ = ${formatTriplet(prod21, decimals)}`, 22, 86);
    }
  }, [z1, z2, prod12, prod21, rules, camera, zoom, showGrid, showSphereDeform, decimals, report.commutative, viewMode, demoProgress]);

  const updateRuleComponent = (key: keyof CayleyRules, index: 0 | 1 | 2, val: number) => {
    setPresetId('personalizada');
    setRules((prev) => {
      const next: Vec3 = [...prev[key]] as Vec3;
      next[index] = Number.isFinite(val) ? val : 0;
      return { ...prev, [key]: next };
    });
  };

  const menuBtnClass = (id: MenuId) =>
    `px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer select-none ${
      openMenu === id
        ? 'bg-blue-600 text-white'
        : 'text-slate-200 hover:bg-slate-800 hover:text-white'
    }`;

  const itemClass =
    'w-full flex items-center justify-between gap-4 px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-blue-600/30 hover:text-white transition-colors';

  const dropdownClass =
    'absolute left-0 top-full mt-1 min-w-[270px] rounded-md border border-slate-700 bg-slate-900 shadow-2xl py-1 z-50';

  return (
    <div className="w-full max-w-[1360px] mx-auto px-3 sm:px-6 pt-24 pb-8">
      <div className="rounded-xl border border-slate-700/80 bg-[#0b1322] shadow-2xl overflow-hidden flex flex-col min-h-[76vh]">
        {/* BARRA SUPERIOR DE MENÚS DE ESCRITORIO */}
        <div
          ref={menuBarRef}
          className="h-10 bg-slate-950 border-b border-slate-800 px-3 flex items-center justify-between gap-2 select-none"
        >
          <div className="flex items-center gap-1">
            <span className="text-xs font-bold text-blue-400 mr-2 hidden sm:inline">
              ∑ Números 3D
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
                    Cargar álgebra predefinida
                  </div>
                  {ALGEBRA_PRESETS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={itemClass}
                      onClick={() => selectPreset(p.id)}
                    >
                      <span>{presetId === p.id ? '✓ ' : ''}{p.nombre}</span>
                    </button>
                  ))}
                  <div className="my-1 border-t border-slate-800" />
                  <button type="button" className={itemClass} onClick={resetAll}>
                    <span>Restablecer experimento</span>
                  </button>
                  <button type="button" className={itemClass} onClick={exportExperimentJson}>
                    <span>Exportar experimento (JSON)</span>
                  </button>
                  <div className="my-1 border-t border-slate-800" />
                  <Link href="/intuiciones" className={itemClass} onClick={() => setOpenMenu(null)}>
                    <span>← Volver a Intuiciones</span>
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
                      setActiveModal('cayley');
                      setOpenMenu(null);
                    }}
                  >
                    <span>Definir tabla de multiplicación de j…</span>
                    <span className="text-[10px] text-slate-400">Cayley</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setActiveModal('vectores');
                      setOpenMenu(null);
                    }}
                  >
                    <span>Editar números z₁ y z₂…</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setZ1(z2);
                      setZ2(z1);
                      setOpenMenu(null);
                    }}
                  >
                    <span>Intercambiar z₁ ↔ z₂</span>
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
                      setViewMode('lienzo');
                      setOpenMenu(null);
                    }}
                  >
                    <span>{viewMode === 'lienzo' ? '✓ ' : ''}Lienzo 3D Maximizado</span>
                    <span className="text-[10px] text-slate-400">Alt+2</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setViewMode('algebra');
                      setOpenMenu(null);
                    }}
                  >
                    <span>{viewMode === 'algebra' ? '✓ ' : ''}Inspector Algebraico Completo</span>
                    <span className="text-[10px] text-slate-400">Alt+3</span>
                  </button>
                  <div className="my-1 border-t border-slate-800" />
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setShowGrid((g) => !g);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{showGrid ? '✓ ' : ''}Mostrar rejilla real-i</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setShowSphereDeform((s) => !s);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{showSphereDeform ? '✓ ' : ''}Mostrar deformación esfera unidad</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setShowNarration((n) => !n);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{showNarration ? '✓ ' : ''}Mostrar narrador paso a paso</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setCamera({ yaw: 0.68, pitch: 0.42 });
                      setZoom(1.0);
                      setOpenMenu(null);
                    }}
                  >
                    <span>Reiniciar cámara 3D</span>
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
                      setDemoPlaying((p) => !p);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{demoPlaying ? 'Pausar demostración 3D' : 'Reproducir demostración 3D'}</span>
                    <span className="text-[10px] text-slate-400">Espacio</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setDemoProgress(0);
                      setDemoPlaying(true);
                      setOpenMenu(null);
                    }}
                  >
                    <span>Reiniciar demostración paso a paso</span>
                  </button>
                  <div className="my-1 border-t border-slate-800" />
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      if (report.zeroDivisorExample) {
                        setZ1([...report.zeroDivisorExample.x]);
                        setZ2([...report.zeroDivisorExample.y]);
                        setDemoProgress(0);
                        setDemoPlaying(true);
                      }
                      setOpenMenu(null);
                    }}
                    disabled={!report.zeroDivisorExample}
                  >
                    <span>Cargar par divisor de cero en z₁ y z₂</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setActiveModal('cuaterniones');
                      setOpenMenu(null);
                    }}
                  >
                    <span>Comparar con Cuaterniones 4D (Hamilton)…</span>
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
                    <span>Preferencias de visualización y precisión…</span>
                  </button>
                  <button
                    type="button"
                    className={itemClass}
                    onClick={() => {
                      setAutoRotate((r) => !r);
                      setOpenMenu(null);
                    }}
                  >
                    <span>{autoRotate ? '✓ ' : ''}Rotación automática suave</span>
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
            <span className="text-[11px] text-slate-400 hidden lg:inline truncate max-w-[260px]">
              {activePresetName}
            </span>
            <button
              type="button"
              onClick={() => {
                setHelpTab('bachillerato');
                setActiveModal('ayuda');
                setOpenMenu(null);
              }}
              className="px-2.5 py-1 rounded bg-blue-600/20 hover:bg-blue-600/35 border border-blue-500/50 text-blue-200 text-xs font-semibold transition-colors"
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
          {/* LIENZO 3D INTERACTIVO */}
          {viewMode !== 'algebra' && (
            <div
              className={`${
                viewMode === 'estudio' ? 'lg:col-span-7 border-b lg:border-b-0 lg:border-r border-slate-800' : 'col-span-1'
              } relative min-h-[400px] lg:min-h-[500px] flex flex-col`}
            >
              <canvas
                ref={canvasRef}
                className="w-full h-full flex-1 cursor-grab active:cursor-grabbing block"
                onMouseDown={(e) => {
                  dragRef.current = { active: true, x: e.clientX, y: e.clientY };
                }}
                onMouseMove={(e) => {
                  if (!dragRef.current.active) return;
                  const dx = e.clientX - dragRef.current.x;
                  const dy = e.clientY - dragRef.current.y;
                  dragRef.current = { active: true, x: e.clientX, y: e.clientY };
                  setCamera((c) => ({
                    yaw: c.yaw + dx * 0.008,
                    pitch: Math.max(-1.4, Math.min(1.4, c.pitch + dy * 0.008)),
                  }));
                }}
                onMouseUp={() => {
                  dragRef.current.active = false;
                }}
                onMouseLeave={() => {
                  dragRef.current.active = false;
                }}
                onWheel={(e) => {
                  e.preventDefault();
                  setZoom((z) => Math.max(0.5, Math.min(2.2, z - e.deltaY * 0.0008)));
                }}
              />

              {/* CONTROLES DE REPRODUCCIÓN Y CÁMARA LENTA DEL LIENZO 3D */}
              <div className="bg-slate-950/90 border-t border-slate-800 px-3 py-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setDemoPlaying((p) => !p)}
                    className="px-2.5 py-1 rounded bg-blue-600/25 hover:bg-blue-600/40 border border-blue-500/50 text-blue-200 text-xs font-semibold"
                  >
                    {demoPlaying ? '⏸ Pausar' : '▶ Demostrar'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDemoPlaying(false);
                      setDemoProgress((p) => (p < 0.25 ? 0.35 : p < 0.5 ? 0.65 : p < 0.78 ? 0.9 : 0.1));
                    }}
                    className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs"
                  >
                    Siguiente paso →
                  </button>
                </div>
                <div className="flex items-center gap-1 text-[11px]">
                  <span className="text-slate-400 mr-1">Cámara lenta:</span>
                  {DEMO_SPEEDS.map((sp) => (
                    <button
                      key={sp.value}
                      type="button"
                      onClick={() => setDemoSpeed(sp.value)}
                      className={`px-2 py-0.5 rounded font-mono border transition-colors ${
                        Math.abs(demoSpeed - sp.value) < 0.02
                          ? 'bg-blue-600/30 border-blue-500 text-blue-200 font-bold'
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

          {/* INSPECTOR ALGEBRAICO Y AXIOMÁTICO */}
          {viewMode !== 'lienzo' && (
            <div
              className={`${
                viewMode === 'estudio' ? 'lg:col-span-5' : 'col-span-1'
              } p-5 space-y-5 overflow-y-auto bg-[#0d1628]`}
            >
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-blue-400 mb-1">
                  Resultado del producto en 3D
                </div>
                <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3.5 font-mono text-sm space-y-1.5">
                  <div className="text-blue-300">z₁ = {formatTriplet(z1, decimals)}</div>
                  <div className="text-emerald-300">z₂ = {formatTriplet(z2, decimals)}</div>
                  <div className="border-t border-slate-800 pt-1.5 text-amber-300 font-bold">
                    z₁ · z₂ = {formatTriplet(prod12, decimals)}
                  </div>
                  {!report.commutative && (
                    <div className="text-pink-300">
                      z₂ · z₁ = {formatTriplet(prod21, decimals)}
                    </div>
                  )}
                  <div className="text-xs text-slate-400 pt-1">
                    |z₁|·|z₂| = {(norm3(z1) * norm3(z2)).toFixed(decimals)} · |z₁·z₂| ={' '}
                    {norm3(prod12).toFixed(decimals)}
                  </div>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Regla activa para i y j
                  </span>
                  <button
                    type="button"
                    className="text-xs text-blue-400 hover:underline"
                    onClick={() => setActiveModal('cayley')}
                  >
                    Editar regla de j…
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                  <div className="rounded bg-slate-950/60 border border-slate-800 px-3 py-2">
                    <span className="text-slate-400">i² = </span>
                    <span className="text-white">{formatTriplet(rules.ii, 1)}</span>
                  </div>
                  <div className="rounded bg-slate-950/60 border border-slate-800 px-3 py-2">
                    <span className="text-slate-400">j² = </span>
                    <span className="text-white">{formatTriplet(rules.jj, 1)}</span>
                  </div>
                  <div className="rounded bg-slate-950/60 border border-slate-800 px-3 py-2">
                    <span className="text-slate-400">i·j = </span>
                    <span className="text-white">{formatTriplet(rules.ij, 1)}</span>
                  </div>
                  <div className="rounded bg-slate-950/60 border border-slate-800 px-3 py-2">
                    <span className="text-slate-400">j·i = </span>
                    <span className="text-white">{formatTriplet(rules.ji, 1)}</span>
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Auditoría automática de axiomas
                </div>
                <div className="space-y-2 text-xs">
                  <AxiomRow
                    label="Conmutatividad (x·y = y·x)"
                    ok={report.commutative}
                    detail={report.commutative ? 'Se cumple exactamente' : 'i·j ≠ j·i'}
                  />
                  <AxiomRow
                    label="Asociatividad ((x·y)·z = x·(y·z))"
                    ok={report.associative}
                    detail={
                      report.associative
                        ? 'Probada en los 27 triples de la base'
                        : report.associativeCounterexample ?? 'Falla'
                    }
                  />
                  <AxiomRow
                    label="Sin divisores de cero (x·y = 0 ⇒ x=0 o y=0)"
                    ok={!report.hasZeroDivisors}
                    detail={
                      report.zeroDivisorExample
                        ? `Contraejemplo: (${formatTriplet(report.zeroDivisorExample.x, 1)})·(${formatTriplet(report.zeroDivisorExample.y, 1)}) ≈ 0`
                        : 'No hallado en malla discreta (Frobenius garantiza límite en 3D)'
                    }
                  />
                  <AxiomRow
                    label="Norma multiplicativa (|x·y| = |x|·|y|)"
                    ok={report.multiplicativeNorm}
                    detail={`Error relativo máx.: ${(report.maxNormError * 100).toFixed(1)}%`}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* NARRADOR EN DIRECTO SINCRONIZADO CON LA DEMOSTRACIÓN 3D */}
        {showNarration && (
          <div className="border-t border-slate-800 bg-[#08101e] px-5 py-3.5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
              <div className="lg:col-span-8 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-block w-2 h-2 rounded-full bg-blue-400" />
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-300">
                    {narration.phaseTitle}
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
                  Crónica paso a paso de la demostración
                </div>
                <ul className="space-y-1 text-[11px] font-mono text-slate-300 m-0 p-0 list-none">
                  {chronicle.map((line, idx) => (
                    <li
                      key={`${line}-${idx}`}
                      className={idx === 0 ? 'text-blue-300' : 'text-slate-400'}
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
            Álgebra: <strong className="text-slate-200">{activePresetName}</strong> · Velocidad:{' '}
            <strong className="text-blue-300">{demoSpeed}×</strong>
          </span>
          <span>
            {report.commutative ? 'Conmutativa' : 'No conmutativa'} ·{' '}
            {report.associative ? 'Asociativa' : 'No asociativa'} ·{' '}
            {report.hasZeroDivisors ? 'Con divisores de cero' : 'Sin divisores detectados'}
          </span>
        </div>
      </div>

      {/* DIÁLOGO: EDITAR TABLA DE CAYLEY (DEFINIR j) */}
      {activeModal === 'cayley' && (
        <ModalDialog title="Definir multiplicación de i y j (Tabla de Cayley 3D)" onClose={() => setActiveModal(null)}>
          <p className="text-xs text-slate-300 mb-4 leading-relaxed">
            Cada producto de la base produce un número 3D <code>(Real, i, j)</code>. Modifica cualquier coeficiente y observa
            al instante cómo cambia la geometría 3D y qué axiomas se mantienen o se rompen.
          </p>
          <div className="space-y-3">
            {(
              [
                ['ii', 'i · i = i²'],
                ['jj', 'j · j = j²'],
                ['ij', 'i · j'],
                ['ji', 'j · i'],
              ] as [keyof CayleyRules, string][]
            ).map(([key, label]) => (
              <div key={key} className="grid grid-cols-4 gap-2 items-center">
                <span className="font-mono text-xs text-blue-300 font-semibold">{label}</span>
                {(['Real', 'i', 'j'] as const).map((axis, idx) => (
                  <label key={axis} className="flex flex-col text-[10px] text-slate-400">
                    {axis}
                    <input
                      type="number"
                      step="0.5"
                      value={rules[key][idx as 0 | 1 | 2]}
                      onChange={(e) =>
                        updateRuleComponent(key, idx as 0 | 1 | 2, parseFloat(e.target.value))
                      }
                      className="mt-0.5 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white text-xs font-mono"
                    />
                  </label>
                ))}
              </div>
            ))}
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              className="px-3 py-1.5 text-xs rounded bg-blue-600 text-white font-semibold"
              onClick={() => {
                setDemoProgress(0);
                setDemoPlaying(true);
                setActiveModal(null);
              }}
            >
              Aplicar y demostrar
            </button>
          </div>
        </ModalDialog>
      )}

      {/* DIÁLOGO: EDITAR VECTORES z1 y z2 */}
      {activeModal === 'vectores' && (
        <ModalDialog title="Editar números 3D (z₁ y z₂)" onClose={() => setActiveModal(null)}>
          <div className="space-y-4">
            <VectorEditor label="z₁ (azul)" value={z1} onChange={setZ1} />
            <VectorEditor label="z₂ (esmeralda)" value={z2} onChange={setZ2} />
          </div>
          <div className="mt-5 flex justify-end">
            <button
              type="button"
              className="px-3 py-1.5 text-xs rounded bg-blue-600 text-white font-semibold"
              onClick={() => {
                setDemoProgress(0);
                setDemoPlaying(true);
                setActiveModal(null);
              }}
            >
              Cerrar y demostrar
            </button>
          </div>
        </ModalDialog>
      )}

      {/* DIÁLOGO: COMPARACIÓN CON CUATERNIONES 4D */}
      {activeModal === 'cuaterniones' && (
        <ModalDialog title="Por qué 3D exige sacrificios y 4D (Cuaterniones) lo resuelve" onClose={() => setActiveModal(null)}>
          <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
            <p>
              Durante diez años, William Rowan Hamilton intentó exactamente tu misma idea: crear números de 3 dimensiones{' '}
              <code>a + bi + cj</code> que permitieran rotar vectores en el espacio igual que <code>a + bi</code> rota el plano.
            </p>
            <p>
              El problema aparece en el término cruzado <code>i · j</code>: si lo obligas a vivir dentro de <code>(1, i, j)</code>,
              siempre ocurre una de estas dos cosas: o pierdes la asociatividad, o aparecen <strong>divisores de cero</strong>{' '}
              (dos números distintos de cero cuyo producto es cero, lo que impide dividir).
            </p>
            <p>
              El 16 de octubre de 1843, Hamilton comprendió que <code>i · j</code> debía abrir un <strong>cuarto eje perpendicular k</strong>{' '}
              con la regla célebre <code>i² = j² = k² = ijk = -1</code> (y <code>ij = k = -ji</code>). Al sacrificar solo la conmutatividad y pasar a 4D,
              se recuperan la asociatividad, la división exacta y la norma multiplicativa <code>|q₁·q₂| = |q₁|·|q₂|</code>.
            </p>
            <p className="text-xs text-blue-300 bg-blue-950/40 border border-blue-800/40 rounded p-3">
              Teorema de Frobenius (1877) y Teorema de Hurwitz (1898): las únicas dimensiones donde existe un álgebra de división normada
              sobre los reales son <strong>1 (ℝ), 2 (ℂ), 4 (ℍ, cuaterniones) y 8 (𝕆, octoniones)</strong>. Sin embargo, las álgebras 3D
              con divisores de cero (como la cíclica <code>ℝ[x]/(x³ - 1)</code>) son herramientas reales y útiles en procesado de señales y teoría de anillos.
            </p>
          </div>
        </ModalDialog>
      )}

      {/* DIÁLOGO: AJUSTES */}
      {activeModal === 'ajustes' && (
        <ModalDialog title="Ajustes de visualización y cámara lenta" onClose={() => setActiveModal(null)}>
          <div className="space-y-4 text-xs text-slate-300">
            <label className="flex items-center justify-between">
              <span>Decimales mostrados</span>
              <select
                value={decimals}
                onChange={(e) => setDecimals(Number(e.target.value))}
                className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-white"
              >
                <option value={1}>1 decimal</option>
                <option value={2}>2 decimales</option>
                <option value={3}>3 decimales</option>
              </select>
            </label>
            <label className="flex items-center justify-between">
              <span>Velocidad demostración ({demoSpeed.toFixed(2)}×)</span>
              <input
                type="range"
                min="0.15"
                max="1.5"
                step="0.05"
                value={demoSpeed}
                onChange={(e) => setDemoSpeed(parseFloat(e.target.value))}
              />
            </label>
            <label className="flex items-center justify-between">
              <span>Zoom del espacio 3D ({zoom.toFixed(1)}x)</span>
              <input
                type="range"
                min="0.6"
                max="2.0"
                step="0.1"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
              />
            </label>
            <label className="flex items-center justify-between">
              <span>Rotación automática suave</span>
              <input
                type="checkbox"
                checked={autoRotate}
                onChange={(e) => setAutoRotate(e.target.checked)}
              />
            </label>
          </div>
        </ModalDialog>
      )}

      {/* DIÁLOGO: AYUDA PEDAGÓGICA (NIVEL BACHILLERATO) */}
      {activeModal === 'ayuda' && (
        <ModalDialog title="Ayuda — Demostración de Números en 3D (Nivel Bachillerato)" onClose={() => setActiveModal(null)} wide>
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
                  helpTab === id ? 'bg-blue-600 text-white font-semibold' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {helpTab === 'bachillerato' && (
            <div className="space-y-3 text-sm text-slate-300 leading-relaxed">
              <p>
                <strong>1. De la recta (1D) al plano complejo (2D):</strong> En 1.º de Bachillerato aprendemos que los números reales
                viven en una recta. Al añadir la unidad imaginaria <code>i</code> con <code>i² = -1</code>, cada número{' '}
                <code>a + bi</code> pasa a ser un punto del plano, y multiplicar por <code>i</code> equivale a girar 90°.
              </p>
              <p>
                <strong>2. La intuición natural en 3D:</strong> Si vivimos en un espacio de tres dimensiones, parece lógico añadir un
                tercer eje <code>j</code> para formar tripletes <code>a + bi + cj</code>. Sumarlos es inmediato (componente a componente),
                pero para multiplicarlos necesitamos decidir qué vector de 3 componentes sale de <code>i²</code>, <code>j²</code>,{' '}
                <code>i·j</code> y <code>j·i</code>.
              </p>
              <p>
                <strong>3. Qué demuestra la animación a cámara lenta:</strong> En el Paso 3 ves cómo una esfera unidad (puntos violeta)
                se transforma al multiplicarla por <code>z₁</code>. En 2D con números complejos una circunferencia solo gira y escala sin
                deformarse; en 3D, pruebes la regla que pruebes para <code>j</code>, la esfera se aplasta o estira y siempre se rompe al
                menos un axioma (asociatividad o ausencia de divisores de cero).
              </p>
              <p>
                <strong>4. La gran lección matemática:</strong> No es que «no existan» números 3D —existen muchas álgebras 3D válidas—;
                lo que no existe en 3D es un sistema donde puedas <em>dividir siempre</em> sin divisores de cero. Para lograr eso en el
                espacio hubo que dar el salto a 4 dimensiones (los cuaterniones de Hamilton).
              </p>
            </div>
          )}

          {helpTab === 'manual' && (
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-300 leading-relaxed">
              <li>Selecciona <strong>0.2×</strong> o <strong>0.4×</strong> en los controles de cámara lenta bajo el lienzo 3D para ver con calma cómo nacen <code>z₁</code>, <code>z₂</code>, el producto y la deformación de la esfera unidad.</li>
              <li>Lee el narrador inferior: va describiendo en directo cada uno de los 4 pasos de la demostración.</li>
              <li>Abre <strong>Edición → Definir tabla de multiplicación de j…</strong> para probar tus propias reglas para <code>j²</code> e <code>i·j</code>.</li>
              <li>Usa <strong>Herramientas → Cargar par divisor de cero</strong> para comprobar cómo dos números no nulos producen cero al multiplicarse.</li>
            </ol>
          )}

          {helpTab === 'atajos' && (
            <div className="grid grid-cols-2 gap-2 text-xs text-slate-300 font-mono">
              <div>Espacio</div><div>Reproducir / Pausar demostración</div>
              <div>Alt + 1 / 2 / 3</div><div>Cambiar vista de estudio</div>
              <div>F1</div><div>Abrir Ayuda (Bachillerato)</div>
              <div>Esc</div><div>Cerrar menús o diálogos</div>
            </div>
          )}

          {helpTab === 'acerca' && (
            <p className="text-sm text-slate-300 leading-relaxed">
              Módulo inaugural de la sección <strong>Ideas e Intuiciones</strong> de <code>mbainative.com</code>.
              Nace de la intuición de extender los números complejos al espacio tridimensional mediante una nueva unidad <code>j</code>
              y poner a prueba qué estructuras algebraicas emergen.
            </p>
          )}
        </ModalDialog>
      )}
    </div>
  );
}

function AxiomRow({ label, ok, detail }: { label: string; ok: boolean; detail: string }) {
  return (
    <div className="rounded-lg bg-slate-950/60 border border-slate-800 px-3 py-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-slate-200 font-medium">{label}</span>
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
            ok ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60' : 'bg-amber-950 text-amber-300 border border-amber-700/60'
          }`}
        >
          {ok ? 'SE CUMPLE' : 'SE ROMPE'}
        </span>
      </div>
      <div className="text-[11px] text-slate-400 mt-1 font-mono break-words">{detail}</div>
    </div>
  );
}

function VectorEditor({
  label,
  value,
  onChange,
}: {
  label: string;
  value: Vec3;
  onChange: (v: Vec3) => void;
}) {
  const setComp = (idx: 0 | 1 | 2, n: number) => {
    const next: Vec3 = [...value] as Vec3;
    next[idx] = Number.isFinite(n) ? n : 0;
    onChange(next);
  };
  return (
    <div>
      <div className="text-xs font-semibold text-slate-200 mb-2">{label}</div>
      <div className="grid grid-cols-3 gap-2">
        {(['Real (a)', 'Eje i (b)', 'Eje j (c)'] as const).map((name, idx) => (
          <label key={name} className="text-[11px] text-slate-400 flex flex-col">
            {name}
            <input
              type="number"
              step="0.2"
              value={value[idx as 0 | 1 | 2]}
              onChange={(e) => setComp(idx as 0 | 1 | 2, parseFloat(e.target.value))}
              className="mt-1 px-2 py-1 rounded bg-slate-950 border border-slate-700 text-white font-mono text-xs"
            />
          </label>
        ))}
      </div>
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
