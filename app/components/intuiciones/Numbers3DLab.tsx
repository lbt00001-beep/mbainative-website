'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  auditHyperAlgebra,
  BASIS_LABELS,
  cloneTable,
  formatHyper,
  HYPER_PRESETS,
  multiplyHyper,
  normHyper,
  projectHyperTo3D,
  type AxiomReport,
  type DimensionMode,
  type HyperVec,
  type Vec3,
} from '@/lib/intuitions/numbers3d';

type MenuId = 'archivo' | 'edicion' | 'vista' | 'herramientas' | 'ajustes' | 'ayuda';
type ViewMode = 'estudio' | 'lienzo' | 'algebra';
type ModalId = 'vectores' | 'cayley' | 'escalera' | 'ajustes' | 'ayuda' | null;
type HelpTab = 'bachillerato' | 'manual' | 'atajos' | 'acerca';

const DEFAULT_VECS: Record<DimensionMode, { z1: HyperVec; z2: HyperVec }> = {
  3: { z1: [1, 1.2, 0.8], z2: [0.6, -0.7, 1.4] },
  4: { z1: [0.8, 0.9, 0.6, 0.5], z2: [0.5, -0.6, 1.1, 0.4] },
  5: { z1: [0.8, 0.9, 0.6, 0.5, 0.7], z2: [0.5, -0.6, 1.0, 0.4, -0.5] },
};

const DEMO_SPEEDS: { value: number; label: string; short: string }[] = [
  { value: 0.2, label: 'Ultra lenta (0.2×)', short: '0.2×' },
  { value: 0.4, label: 'Cámara lenta (0.4×)', short: '0.4×' },
  { value: 1.0, label: 'Normal (1×)', short: '1×' },
];

function lerpVec3(a: Vec3, b: Vec3, t: number): Vec3 {
  const k = Math.max(0, Math.min(1, t));
  return [
    a[0] + (b[0] - a[0]) * k,
    a[1] + (b[1] - a[1]) * k,
    a[2] + (b[2] - a[2]) * k,
  ];
}

function buildHyperNarration(
  demoProgress: number,
  dim: DimensionMode,
  z1: HyperVec,
  z2: HyperVec,
  prod12: HyperVec,
  prod21: HyperVec,
  report: AxiomReport,
  decimals: number
): { stepNum: number; phaseTitle: string; explanation: string; detail: string } {
  const labels = BASIS_LABELS[dim];
  const axesDesc = labels.slice(1).join(', ');

  if (demoProgress < 0.25) {
    return {
      stepNum: 1,
      phaseTitle: `Paso 1/4 · Trazando el primer número ${dim}D (z₁)`,
      explanation: `Colocamos z₁ = ${formatHyper(z1, decimals)} en el espacio de ${dim} dimensiones (parte real + ejes imaginarios ${axesDesc}${dim > 3 ? ', proyectados al lienzo 3D' : ''}).`,
      detail: `Norma euclídea |z₁| = ${normHyper(z1).toFixed(decimals)}`,
    };
  }
  if (demoProgress < 0.5) {
    return {
      stepNum: 2,
      phaseTitle: `Paso 2/4 · Introduciendo z₂ y aplicando la tabla ${dim}×${dim}`,
      explanation: `Trazamos z₂ = ${formatHyper(z2, decimals)} y multiplicamos término a término usando la tabla de Cayley ${dim}D (${report.basisTriplesChecked} triples posibles para verificar asociatividad).`,
      detail: `|z₁|·|z₂| esperado = ${(normHyper(z1) * normHyper(z2)).toFixed(decimals)}`,
    };
  }
  if (demoProgress < 0.78) {
    const sphereBehavior =
      report.multiplicativeNorm
        ? '¡Mira la esfera violeta! En los cuaterniones 4D NO se aplasta ni se deforma: gira como una esfera perfecta porque |q₁·q₂| = |q₁|·|q₂|.'
        : `Observa la nube violeta: al multiplicar por z₁ en ${dim}D la esfera unidad se deforma o aplasta porque esta álgebra no conserva la norma euclídea.`;
    return {
      stepNum: 3,
      phaseTitle: `Paso 3/4 · Transformación de la esfera unidad y producto z₁·z₂`,
      explanation: sphereBehavior,
      detail: `z₁·z₂ = ${formatHyper(prod12, decimals)}${!report.commutative ? `  ≠  z₂·z₁ = ${formatHyper(prod21, decimals)}` : ''}`,
    };
  }
  return {
    stepNum: 4,
    phaseTitle: `Paso 4/4 · Veredicto axiomático exacto en ${dim}D`,
    explanation: `${report.summaryVerdict} Compara las longitudes: |z₁|·|z₂| = ${(normHyper(z1) * normHyper(z2)).toFixed(decimals)} frente a |z₁·z₂| = ${normHyper(prod12).toFixed(decimals)}.`,
    detail: `Conmutativa: ${report.commutative ? 'Sí' : 'No'} · Asociativa (${report.basisTriplesChecked} triples): ${report.associative ? 'Sí' : 'No'} · Divisores de cero: ${report.hasZeroDivisors ? 'Sí' : 'No'}`,
  };
}

export default function Numbers3DLab() {
  const [dim, setDim] = useState<DimensionMode>(3);
  const [presetId, setPresetId] = useState<string>(HYPER_PRESETS[0].id);
  const [table, setTable] = useState<number[][][]>(() => cloneTable(HYPER_PRESETS[0].table));
  const [z1, setZ1] = useState<HyperVec>(() => [...DEFAULT_VECS[3].z1]);
  const [z2, setZ2] = useState<HyperVec>(() => [...DEFAULT_VECS[3].z2]);

  // Desktop UI state
  const [openMenu, setOpenMenu] = useState<MenuId | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('estudio');
  const [activeModal, setActiveModal] = useState<ModalId>(null);
  const [helpTab, setHelpTab] = useState<HelpTab>('bachillerato');

  // Slow-motion demonstration & live narration state
  const [demoPlaying, setDemoPlaying] = useState(true);
  const [demoProgress, setDemoProgress] = useState(0.05);
  const [demoSpeed, setDemoSpeed] = useState(0.4);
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

  const prod12 = useMemo(() => multiplyHyper(z1, z2, table), [z1, z2, table]);
  const prod21 = useMemo(() => multiplyHyper(z2, z1, table), [z1, z2, table]);
  const report = useMemo(() => auditHyperAlgebra(table), [table]);

  const activePresetName = useMemo(() => {
    const found = HYPER_PRESETS.find((p) => p.id === presetId);
    return found ? found.nombre : `${dim}D · Álgebra personalizada`;
  }, [presetId, dim]);

  const narration = useMemo(
    () => buildHyperNarration(demoProgress, dim, z1, z2, prod12, prod21, report, decimals),
    [demoProgress, dim, z1, z2, prod12, prod21, report, decimals]
  );

  useEffect(() => {
    const key = `${presetId}:${dim}:${narration.stepNum}`;
    if (lastStepRef.current === key) return;
    lastStepRef.current = key;
    setChronicle((prev) => [`${narration.phaseTitle} — ${narration.detail}`, ...prev].slice(0, 4));
  }, [presetId, dim, narration.stepNum, narration.phaseTitle, narration.detail]);

  const selectPreset = useCallback((id: string) => {
    const found = HYPER_PRESETS.find((p) => p.id === id);
    if (!found) return;
    setDim(found.dim);
    setPresetId(found.id);
    setTable(cloneTable(found.table));
    setZ1([...DEFAULT_VECS[found.dim].z1]);
    setZ2([...DEFAULT_VECS[found.dim].z2]);
    setDemoProgress(0);
    setDemoPlaying(true);
    setChronicle([]);
    lastStepRef.current = '';
    setOpenMenu(null);
  }, []);

  const switchDimension = useCallback(
    (targetDim: DimensionMode) => {
      const firstOfDim = HYPER_PRESETS.find((p) => p.dim === targetDim);
      if (firstOfDim) selectPreset(firstOfDim.id);
    },
    [selectPreset]
  );

  const resetAll = useCallback(() => {
    switchDimension(dim);
    setCamera({ yaw: 0.68, pitch: 0.42 });
    setZoom(1.0);
    setDemoSpeed(0.4);
    setOpenMenu(null);
  }, [dim, switchDimension]);

  const exportExperimentJson = useCallback(() => {
    const payload = {
      laboratorio: `Números Hipercomplejos (${dim}D)`,
      dimension: dim,
      algebra: activePresetName,
      tabla_cayley: table,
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
    a.download = `numeros-${dim}d-${presetId}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setOpenMenu(null);
  }, [dim, activePresetName, table, z1, z2, prod12, prod21, report, presetId]);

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

  // 3D Canvas projection for 3D, 4D, and 5D vectors + morphing unit sphere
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

    const z1Grow = Math.min(1, demoProgress / 0.22);
    const z2Grow = demoProgress < 0.25 ? 0 : Math.min(1, (demoProgress - 0.25) / 0.22);
    const morphT = demoProgress < 0.5 ? 0 : Math.min(1, (demoProgress - 0.5) / 0.26);

    if (showSphereDeform) {
      const n1 = Math.max(normHyper(z1), 0.25);
      const pts: { x: number; y: number; depth: number; color: string }[] = [];
      for (let lat = -3; lat <= 3; lat++) {
        const theta = (lat / 3.5) * (Math.PI / 2);
        const steps = 16;
        for (let lon = 0; lon < steps; lon++) {
          const phi = (lon / steps) * Math.PI * 2;
          const u3: Vec3 = [
            Math.cos(theta) * Math.cos(phi),
            Math.cos(theta) * Math.sin(phi),
            Math.sin(theta),
          ];
          const uHyper: HyperVec = new Array<number>(dim).fill(0);
          uHyper[0] = u3[0];
          uHyper[1] = u3[1];
          uHyper[2] = u3[2];
          const mapped = multiplyHyper(z1, uHyper, table).map((val) => val / n1);
          const mapped3 = projectHyperTo3D(mapped);
          const blended = lerpVec3(u3, mapped3, morphT);
          const p = project(blended);
          pts.push({
            x: p.x,
            y: p.y,
            depth: p.depth,
            color:
              morphT > 0.05
                ? report.multiplicativeNorm
                  ? 'rgba(52, 211, 153, 0.55)'
                  : 'rgba(187, 164, 252, 0.52)'
                : 'rgba(148, 163, 184, 0.28)',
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

    const drawAxis = (neg: Vec3, pos: Vec3, label: string, color: string, dashed = false) => {
      const p0 = project(neg);
      const p1 = project(pos);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.4;
      if (dashed) ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = color;
      ctx.font = '600 12px Inter, sans-serif';
      ctx.fillText(label, p1.x + 6, p1.y + 4);
      ctx.restore();
    };

    drawAxis([-3, 0, 0], [3, 0, 0], 'Real (1)', '#94a3b8');
    drawAxis([0, -3, 0], [0, 3, 0], 'Eje i', '#60a5fa');
    drawAxis([0, 0, -3], [0, 0, 3], 'Eje j', '#70dfc5');
    if (dim >= 4) {
      drawAxis([-1.4, -1.4, -1.4], [1.4, 1.4, 1.4], 'Eje k (4D)', '#c084fc', true);
    }
    if (dim === 5) {
      drawAxis([1.1, -1.1, 1.4], [-1.1, 1.1, -1.4], 'Eje l (5D)', '#fb7185', true);
    }

    const drawVector = (v: Vec3, color: string, label: string, dashed = false) => {
      const len = Math.hypot(v[0], v[1], v[2]);
      if (len < 1e-4) return;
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

    const pZ1 = projectHyperTo3D(z1);
    const pZ2 = projectHyperTo3D(z2);
    const p12 = projectHyperTo3D(prod12);
    const p21 = projectHyperTo3D(prod21);

    drawVector(lerpVec3([0, 0, 0], pZ1, z1Grow), '#60a5fa', 'z₁');
    if (z2Grow > 0.02) {
      drawVector(lerpVec3([0, 0, 0], pZ2, z2Grow), '#70dfc5', 'z₂');
    }
    if (morphT > 0.02) {
      drawVector(lerpVec3([0, 0, 0], p12, morphT), '#fbbf24', 'z₁·z₂');
      if (!report.commutative) {
        drawVector(lerpVec3([0, 0, 0], p21, morphT), '#f472b6', 'z₂·z₁', true);
      }
    }

    const boxW = Math.min(w - 24, dim === 5 ? 360 : dim === 4 ? 305 : 245);
    const boxH = report.commutative ? 76 : 94;
    ctx.fillStyle = 'rgba(13, 21, 36, 0.84)';
    ctx.fillRect(12, 12, boxW, boxH);
    ctx.strokeStyle = '#2c3c54';
    ctx.strokeRect(12, 12, boxW, boxH);
    ctx.font = '600 11px Inter, sans-serif';
    ctx.fillStyle = '#60a5fa';
    ctx.fillText(`● z₁ = ${formatHyper(z1, decimals)}`, 22, 32);
    ctx.fillStyle = '#70dfc5';
    ctx.fillText(`● z₂ = ${formatHyper(z2, decimals)}`, 22, 50);
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`● z₁·z₂ = ${formatHyper(prod12, decimals)}`, 22, 68);
    if (!report.commutative) {
      ctx.fillStyle = '#f472b6';
      ctx.fillText(`◌ z₂·z₁ = ${formatHyper(prod21, decimals)}`, 22, 86);
    }
  }, [dim, z1, z2, prod12, prod21, table, camera, zoom, showGrid, showSphereDeform, decimals, report.commutative, report.multiplicativeNorm, viewMode, demoProgress]);

  const updateTableCell = (row: number, col: number, comp: number, val: number) => {
    setPresetId('personalizada');
    setTable((prev) => {
      const next = cloneTable(prev);
      next[row][col][comp] = Number.isFinite(val) ? val : 0;
      return next;
    });
  };

  const labels = BASIS_LABELS[dim];

  const menuBtnClass = (id: MenuId) =>
    `px-2.5 py-1 text-xs font-medium rounded transition-colors cursor-pointer select-none ${
      openMenu === id
        ? 'bg-blue-600 text-white'
        : 'text-slate-200 hover:bg-slate-800 hover:text-white'
    }`;

  const itemClass =
    'w-full flex items-center justify-between gap-4 px-3 py-1.5 text-left text-xs text-slate-200 hover:bg-blue-600/30 hover:text-white transition-colors';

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
            <span className="text-xs font-bold text-blue-400 mr-2 hidden sm:inline">
              ∑ Números {dim}D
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
                  {([3, 4, 5] as DimensionMode[]).map((d) => (
                    <div key={d}>
                      <div className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Dimensión {d}D ({BASIS_LABELS[d].join(', ')})
                      </div>
                      {HYPER_PRESETS.filter((p) => p.dim === d).map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          className={itemClass}
                          onClick={() => selectPreset(p.id)}
                        >
                          <span>{presetId === p.id ? '✓ ' : ''}{p.nombre}</span>
                        </button>
                      ))}
                    </div>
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
                      setActiveModal('cayley');
                      setOpenMenu(null);
                    }}
                  >
                    <span>Editar tabla de multiplicación {dim}×{dim}…</span>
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
                    <span>Editar números z₁ y z₂ ({dim}D)…</span>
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
                    <span>{viewMode === 'lienzo' ? '✓ ' : ''}Lienzo Proyectado Maximizado</span>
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
                    <span>{demoPlaying ? 'Pausar demostración' : 'Reproducir demostración'}</span>
                    <span className="text-[10px] text-slate-400">Espacio</span>
                  </button>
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
                      setActiveModal('escalera');
                      setOpenMenu(null);
                    }}
                  >
                    <span>Escalera de dimensiones 1D → 2D → 3D → 4D → 5D → 8D…</span>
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
                    <span>Preferencias de visualización y cámara lenta…</span>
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

          {/* CONMUTADOR RÁPIDO 3D / 4D / 5D + BOTÓN DIRECTO AYUDA */}
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded border border-slate-700 overflow-hidden text-[11px] font-mono">
              {([3, 4, 5] as DimensionMode[]).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => switchDimension(d)}
                  className={`px-2 py-0.5 transition-colors ${
                    dim === d
                      ? d === 4
                        ? 'bg-emerald-600 text-white font-bold'
                        : 'bg-blue-600 text-white font-bold'
                      : 'bg-slate-900 text-slate-300 hover:text-white'
                  }`}
                >
                  {d}D
                </button>
              ))}
            </div>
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

              {/* CONTROLES DE REPRODUCCIÓN Y CÁMARA LENTA */}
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
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400">
                    Resultado del producto en {dim}D
                  </span>
                  <button
                    type="button"
                    className="text-xs text-blue-400 hover:underline"
                    onClick={() => setActiveModal('cayley')}
                  >
                    Editar tabla {dim}×{dim}…
                  </button>
                </div>
                <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3.5 font-mono text-xs sm:text-sm space-y-1.5">
                  <div className="text-blue-300">z₁ = {formatHyper(z1, decimals)}</div>
                  <div className="text-emerald-300">z₂ = {formatHyper(z2, decimals)}</div>
                  <div className="border-t border-slate-800 pt-1.5 text-amber-300 font-bold">
                    z₁ · z₂ = {formatHyper(prod12, decimals)}
                  </div>
                  {!report.commutative && (
                    <div className="text-pink-300">
                      z₂ · z₁ = {formatHyper(prod21, decimals)}
                    </div>
                  )}
                  <div className="text-xs text-slate-400 pt-1">
                    |z₁|·|z₂| = {(normHyper(z1) * normHyper(z2)).toFixed(decimals)} · |z₁·z₂| ={' '}
                    {normHyper(prod12).toFixed(decimals)}
                  </div>
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Auditoría exacta en {dim}D ({report.basisTriplesChecked} triples comprobados)
                </div>
                <div className="space-y-2 text-xs">
                  <AxiomRow
                    label="Conmutatividad (x·y = y·x)"
                    ok={report.commutative}
                    detail={report.commutative ? 'Se cumple exactamente' : report.nonCommutativePair ?? 'No conmutativa'}
                  />
                  <AxiomRow
                    label={`Asociatividad (${report.basisTriplesChecked} triples de base)`}
                    ok={report.associative}
                    detail={
                      report.associative
                        ? `Probada exactamente en los ${report.basisTriplesChecked} triples`
                        : report.associativeCounterexample ?? 'Falla'
                    }
                  />
                  <AxiomRow
                    label="Sin divisores de cero (división exacta)"
                    ok={!report.hasZeroDivisors}
                    detail={
                      report.zeroDivisorExample
                        ? `Contraejemplo: (${formatHyper(report.zeroDivisorExample.x, 1)})·(${formatHyper(report.zeroDivisorExample.y, 1)}) ≈ 0`
                        : dim === 4 && report.multiplicativeNorm
                          ? 'Todo número no nulo tiene inverso exacto q⁻¹ = q̄/|q|²'
                          : 'No hallado en la malla discreta'
                    }
                  />
                  <AxiomRow
                    label="Norma multiplicativa (|x·y| = |x|·|y|)"
                    ok={report.multiplicativeNorm}
                    detail={`Error relativo máx.: ${(report.maxNormError * 100).toFixed(2)}%`}
                  />
                </div>
                <p
                  className={`mt-3 text-xs leading-relaxed rounded-lg p-3 border ${
                    dim === 4 && report.multiplicativeNorm && report.associative
                      ? 'text-emerald-200 bg-emerald-950/35 border-emerald-700/50'
                      : 'text-slate-300 bg-blue-950/35 border-blue-800/40'
                  }`}
                >
                  {report.summaryVerdict}
                </p>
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
                  <span
                    className={`inline-block w-2 h-2 rounded-full ${
                      dim === 4 && report.multiplicativeNorm ? 'bg-emerald-400' : 'bg-blue-400'
                    }`}
                  />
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
                  Crónica paso a paso ({dim}D)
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
            <strong className="text-slate-200">{activePresetName}</strong> · Velocidad:{' '}
            <strong className="text-blue-300">{demoSpeed}×</strong>
          </span>
          <span>
            {report.commutative ? 'Conmutativa' : 'No conmutativa'} ·{' '}
            {report.associative ? 'Asociativa' : 'No asociativa'} ·{' '}
            {report.hasZeroDivisors ? 'Con divisores de cero' : 'División exacta'}
          </span>
        </div>
      </div>

      {/* DIÁLOGO: EDITAR TABLA DE CAYLEY NxN */}
      {activeModal === 'cayley' && (
        <ModalDialog title={`Tabla de multiplicación ${dim}×${dim} (${labels.join(', ')})`} onClose={() => setActiveModal(null)} wide>
          <p className="text-xs text-slate-300 mb-3 leading-relaxed">
            Define qué vector <code>({labels.join(', ')})</code> produce cada producto entre unidades imaginarias.
            Al editar cualquier celda se recalcula al instante la auditoría en los {report.basisTriplesChecked} triples.
          </p>
          <div className="space-y-2.5 max-h-[55vh] overflow-y-auto pr-1">
            {Array.from({ length: dim - 1 }, (_, rIdx) => rIdx + 1).map((r) =>
              Array.from({ length: dim - 1 }, (_, cIdx) => cIdx + 1).map((c) => (
                <div key={`${r}-${c}`} className="grid gap-1.5 items-center" style={{ gridTemplateColumns: `72px repeat(${dim}, minmax(0, 1fr))` }}>
                  <span className="font-mono text-xs text-blue-300 font-semibold">
                    {labels[r]} · {labels[c]}
                  </span>
                  {labels.map((lbl, compIdx) => (
                    <label key={lbl} className="flex flex-col text-[10px] text-slate-400">
                      {lbl}
                      <input
                        type="number"
                        step="0.5"
                        value={table[r][c][compIdx]}
                        onChange={(e) => updateTableCell(r, c, compIdx, parseFloat(e.target.value))}
                        className="mt-0.5 px-1.5 py-1 rounded bg-slate-950 border border-slate-700 text-white text-xs font-mono"
                      />
                    </label>
                  ))}
                </div>
              ))
            )}
          </div>
          <div className="mt-4 flex justify-end">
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
        <ModalDialog title={`Editar números ${dim}D (z₁ y z₂)`} onClose={() => setActiveModal(null)}>
          <div className="space-y-4">
            <HyperVectorEditor label="z₁ (azul)" labels={labels} value={z1} onChange={setZ1} />
            <HyperVectorEditor label="z₂ (esmeralda)" labels={labels} value={z2} onChange={setZ2} />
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

      {/* DIÁLOGO: ESCALERA DE HURWITZ-FROBENIUS 1D..8D */}
      {activeModal === 'escalera' && (
        <ModalDialog title="La Escalera de Dimensiones (Teoremas de Frobenius y Hurwitz)" onClose={() => setActiveModal(null)} wide>
          <div className="space-y-2.5 text-xs text-slate-300">
            <LadderRow dim="1D · Reales (ℝ)" ok status="TODO SE CUMPLE" text="Ordenados (<), conmutativos, asociativos y con división exacta." />
            <LadderRow dim="2D · Complejos (ℂ)" ok status="PIERDE EL ORDEN" text="Ya no se puede decir si i > 0, pero conservan conmutatividad, asociatividad y norma |z₁z₂|=|z₁||z₂|." />
            <LadderRow dim="3D · Tripletes (1, i, j)" ok={false} status="MURO DE FROBENIUS" text="Imposible tener división sin divisores de cero. O falla la asociatividad o aparecen productos nulos x·y = 0." />
            <LadderRow dim="4D · Cuaterniones (ℍ)" ok status="PIERDE CONMUTATIVIDAD" text="¡Vuelve a funcionar! Sacrificando ij = k = -ji, recuperan asociatividad, división exacta y rotaciones 3D perfectas." />
            <LadderRow dim="5D, 6D y 7D" ok={false} status="MURO DE HURWITZ" text="Ninguna dimensión intermedia permite álgebra de división normada: al añadir el eje l en 5D reaparecen divisores de cero." />
            <LadderRow dim="8D · Octoniones (𝕆)" ok status="PIERDE ASOCIATIVIDAD" text="Última dimensión con división normada (sacrificando también los paréntesis). En 9D o más jamás vuelve a existir." />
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
              <span>Zoom ({zoom.toFixed(1)}×)</span>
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
        <ModalDialog title="Ayuda — Números en 3D, 4D y 5D (Nivel Bachillerato)" onClose={() => setActiveModal(null)} wide>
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
                <strong>1. ¿Por qué fallan 3D y 5D, pero 4D funciona?</strong> En 2D (complejos <code>a + bi</code>), multiplicar
                gira y estira el plano sin aplastarlo jamás. Al probar <strong>3D</strong> (<code>a + bi + cj</code>), cualquier regla
                que elijas para <code>i·j</code> provoca que se rompa la asociatividad o que dos números distintos de cero den producto
                cero (<em>divisores de cero</em>).
              </p>
              <p>
                <strong>2. El milagro de 4D (Cuaterniones ℍ):</strong> Pulsa el botón <strong>4D</strong> arriba a la derecha.
                Al añadir el cuarto eje <code>k = i·j</code> con <code>i·j = k</code> y <code>j·i = -k</code>, renuncias solo al orden
                de los factores (ya no es conmutativa) y, a cambio, <strong>¡los otros tres axiomas se ponen en verde!</strong> La esfera
                unidad ya no se aplasta: rota limpiamente. Por eso los videojuegos 3D y las naves espaciales usan cuaterniones 4D.
              </p>
              <p>
                <strong>3. ¿Y qué pasa al subir a 5D?</strong> Pulsa <strong>5D</strong>: al introducir un quinto eje <code>l</code>
                sin duplicar de nuevo hasta 8 dimensiones (los <em>octoniones</em>), reaparece el muro matemático: vuelven a aparecer
                divisores de cero o fallos de asociatividad (comprobados automáticamente en los 125 triples posibles).
              </p>
            </div>
          )}

          {helpTab === 'manual' && (
            <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-300 leading-relaxed">
              <li>Usa el selector <strong>3D | 4D | 5D</strong> arriba a la derecha (o el menú <strong>Archivo</strong>) para comparar directamente tripletes 3D, cuaterniones 4D y quintupletes 5D.</li>
              <li>Activa cámara lenta (<strong>0.2×</strong> o <strong>0.4×</strong>) y observa cómo en 4D la esfera se mantiene intacta en color esmeralda, mientras en 3D y 5D se deforma.</li>
              <li>Abre <strong>Edición → Editar tabla de multiplicación</strong> para inventar tus propias reglas y comprobar el veredicto axiomático exacto.</li>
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
              Laboratorio ampliado a <strong>3D, 4D y 5D</strong> de la sección <strong>Ideas e Intuiciones</strong> de{' '}
              <code>mbainative.com</code>. Permite experimentar por ti mismo los teoremas de Frobenius y Hurwitz sobre álgebras de división.
            </p>
          )}
        </ModalDialog>
      )}
    </div>
  );
}

function LadderRow({ dim, ok, status, text }: { dim: string; ok: boolean; status: string; text: string }) {
  return (
    <div className="rounded-lg bg-slate-950/70 border border-slate-800 p-3 flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <strong className="text-white">{dim}</strong>
        <span
          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
            ok ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60' : 'bg-amber-950 text-amber-300 border border-amber-700/60'
          }`}
        >
          {status}
        </span>
      </div>
      <p className="m-0 text-slate-300 leading-relaxed">{text}</p>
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

function HyperVectorEditor({
  label,
  labels,
  value,
  onChange,
}: {
  label: string;
  labels: string[];
  value: HyperVec;
  onChange: (v: HyperVec) => void;
}) {
  const setComp = (idx: number, n: number) => {
    const next = [...value];
    next[idx] = Number.isFinite(n) ? n : 0;
    onChange(next);
  };
  return (
    <div>
      <div className="text-xs font-semibold text-slate-200 mb-2">{label}</div>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${labels.length}, minmax(0, 1fr))` }}>
        {labels.map((name, idx) => (
          <label key={name} className="text-[11px] text-slate-400 flex flex-col">
            {idx === 0 ? 'Real' : `Eje ${name}`}
            <input
              type="number"
              step="0.2"
              value={value[idx] ?? 0}
              onChange={(e) => setComp(idx, parseFloat(e.target.value))}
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
