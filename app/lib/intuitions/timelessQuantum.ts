export type QuantumSystemId = 'pozo-superposicion' | 'paquete-oscilador' | 'pozo-armonico-3';

export interface QuantumSystemSpec {
  id: QuantumSystemId;
  nombre: string;
  subtitulo: string;
  classicalEq: string;
  timelessGlobalEq: string;
  relationalWaveEq: string;
  levels: { n: number; energy: number; weight: number }[];
  insight: string;
}

export interface QuantumSlice {
  theta: number; // observable físico del reloj cuántico [0, 2*pi]
  xs: number[]; // posiciones normalizadas x in [0, 1]
  re: number[]; // Re(psi(x | theta))
  im: number[]; // Im(psi(x | theta))
  prob: number[]; // |psi(x | theta)|^2 (con posible borrosidad de reloj finito)
  meanX: number; // <x>(theta)
  dMeanXdTheta: number; // diferencial relacional d<x>/dtheta sin t
  visibility: number; // contraste cuántico (1 = reloj ideal, <1 = reloj cuántico finito)
}

export const QUANTUM_SYSTEMS: QuantumSystemSpec[] = [
  {
    id: 'pozo-superposicion',
    nombre: 'Pozo Cuántico (Superposición n=1 + n=2)',
    subtitulo: 'Una partícula en una caja cuya onda oscila respecto al ángulo θ de un reloj físico, sin usar t',
    classicalEq: 'iℏ ∂ψ/∂t = -(ℏ²/2m) ∂²ψ/∂x²',
    timelessGlobalEq: '(Ĥ_sistema + Ĥ_reloj) Ψ(x, θ) = 0   (Wheeler–DeWitt)',
    relationalWaveEq: 'iℏω ∂Ψ(x,θ)/∂θ = -(ℏ²/2m) ∂²Ψ(x,θ)/∂x²',
    levels: [
      { n: 1, energy: 1, weight: Math.SQRT1_2 },
      { n: 2, energy: 4, weight: Math.SQRT1_2 },
    ],
    insight:
      'El estado global Ψ(x, θ) está completamente congelado (energía total nula). El «movimiento» del paquete cuántico emerge únicamente al correlacionar la posición x con el ángulo observable θ del reloj cuántico.',
  },
  {
    id: 'paquete-oscilador',
    nombre: 'Paquete Cuántico Oscilante (n=1 + n=2 + n=3)',
    subtitulo: 'Tres estados estacionarios entrelazados con el reloj θ formando un paquete localizado que rebota',
    classicalEq: 'iℏ ∂ψ/∂t = -(ℏ²/2m) ∂²ψ/∂x² + V(x)ψ',
    timelessGlobalEq: '(Ĥ_S + Ĥ_C) |Ψ⟩ = 0   (Sin parámetro temporal externo)',
    relationalWaveEq: 'iℏω ∂Ψ/∂θ = -(ℏ²/2m) ∂²Ψ/∂x² + V(x)Ψ',
    levels: [
      { n: 1, energy: 1, weight: 0.52 },
      { n: 2, energy: 4, weight: 0.68 },
      { n: 3, energy: 9, weight: 0.515 },
    ],
    insight:
      'Al sumar tres armónicos entrelazados con θ, el máximo de probabilidad |Ψ(x|θ)|² rebota de un extremo al otro del pozo mientras cambia θ —cumpliendo d⟨x⟩/dθ = ⟨p⟩/(m·ω).',
  },
  {
    id: 'pozo-armonico-3',
    nombre: 'Batido Cuántico Asimétrico (n=1 + n=3)',
    subtitulo: 'Interferencia simétrica entre el estado fundamental y el tercer nivel gobernada por θ',
    classicalEq: 'iℏ ∂ψ/∂t = Ĥ ψ(x, t)',
    timelessGlobalEq: 'Ĥ_total Ψ(x, θ) = 0',
    relationalWaveEq: 'iℏω ∂Ψ/∂θ = Ĥ_S Ψ(x, θ)   ⇒   d(Δx)/dθ sin t',
    levels: [
      { n: 1, energy: 1, weight: Math.SQRT1_2 },
      { n: 3, energy: 9, weight: Math.SQRT1_2 },
    ],
    insight:
      'En esta superposición simétrica ⟨x⟩ permanece en el centro (d⟨x⟩/dθ = 0), pero la anchura de la onda «respira» (se estrecha y ensancha) únicamente en función del cambio en θ.',
  },
];

function evaluateRawWaveAt(
  spec: QuantumSystemSpec,
  x: number,
  theta: number,
  omegaScale: number
): { re: number; im: number } {
  let re = 0;
  let im = 0;
  for (const lv of spec.levels) {
    // Eigenfunction of 1D infinite well on [0, 1]: sqrt(2) * sin(n * pi * x)
    const spatial = Math.SQRT2 * Math.sin(lv.n * Math.PI * x);
    // Relative phase driven purely by physical clock variable theta (no t!): exp(-i * (E_n / omega) * theta)
    const phase = -(lv.energy / omegaScale) * theta;
    re += lv.weight * spatial * Math.cos(phase);
    im += lv.weight * spatial * Math.sin(phase);
  }
  return { re, im };
}

/**
 * Computes the conditional quantum state psi(x | theta) for a given clock reading theta.
 * When `clockLevels` is finite (e.g. 6..16), the physical clock has finite uncertainty Δθ ≈ π / clockLevels,
 * which smoothly blurs interference fringes (fundamental quantum clock decoherence!).
 */
export function evaluateQuantumSlice(
  systemId: QuantumSystemId,
  theta: number,
  omegaScale: number,
  clockLevels: number, // 0 = ideal continuous clock, >0 = finite quantum clock precision
  xPoints = 90
): QuantumSlice {
  const spec = QUANTUM_SYSTEMS.find((s) => s.id === systemId)!;
  const xs: number[] = [];
  const re: number[] = [];
  const im: number[] = [];
  const prob: number[] = [];

  // Finite clock uncertainty sigma_theta
  const sigmaTheta = clockLevels > 0 ? Math.PI / (clockLevels * 1.4) : 0;
  const blurSamples = sigmaTheta > 0 ? [-1.5, -0.75, 0, 0.75, 1.5] : [0];
  const blurWeights = sigmaTheta > 0 ? [0.1, 0.24, 0.32, 0.24, 0.1] : [1];

  let meanXNum = 0;
  let probSum = 0;

  for (let i = 0; i <= xPoints; i++) {
    const x = i / xPoints;
    xs.push(x);
    const center = evaluateRawWaveAt(spec, x, theta, omegaScale);
    re.push(center.re);
    im.push(center.im);

    let pAcc = 0;
    for (let k = 0; k < blurSamples.length; k++) {
      const th = theta + blurSamples[k] * sigmaTheta;
      const w = evaluateRawWaveAt(spec, x, th, omegaScale);
      pAcc += blurWeights[k] * (w.re * w.re + w.im * w.im);
    }
    prob.push(pAcc);
    meanXNum += x * pAcc;
    probSum += pAcc;
  }

  const meanX = probSum > 0 ? meanXNum / probSum : 0.5;

  // Finite difference for relational derivative d<x>/dtheta (no t anywhere!)
  const dTheta = 0.02;
  const computeMeanXAt = (thVal: number): number => {
    let num = 0;
    let den = 0;
    for (let i = 0; i <= 48; i++) {
      const x = i / 48;
      let p = 0;
      for (let k = 0; k < blurSamples.length; k++) {
        const w = evaluateRawWaveAt(spec, x, thVal + blurSamples[k] * sigmaTheta, omegaScale);
        p += blurWeights[k] * (w.re * w.re + w.im * w.im);
      }
      num += x * p;
      den += p;
    }
    return den > 0 ? num / den : 0.5;
  };
  const dMeanXdTheta = (computeMeanXAt(theta + dTheta) - computeMeanXAt(theta - dTheta)) / (2 * dTheta);

  // Fringe visibility factor from clock energy spread
  const deltaE = spec.levels[spec.levels.length - 1].energy - spec.levels[0].energy;
  const visibility =
    sigmaTheta > 0
      ? Math.exp(-0.5 * Math.pow((deltaE / omegaScale) * sigmaTheta, 2))
      : 1;

  return { theta, xs, re, im, prob, meanX, dMeanXdTheta, visibility };
}

/** Precomputes static 2D entangled probability map |Psi(x, theta)|^2 (the frozen Page-Wootters universe!) */
export function buildStaticEntangledMap(
  systemId: QuantumSystemId,
  omegaScale: number,
  clockLevels: number,
  xBins = 36,
  thetaBins = 44
): number[][] {
  const rows: number[][] = [];
  for (let tIdx = 0; tIdx < thetaBins; tIdx++) {
    const th = (tIdx / (thetaBins - 1)) * Math.PI * 2;
    const slice = evaluateQuantumSlice(systemId, th, omegaScale, clockLevels, xBins - 1);
    rows.push(slice.prob);
  }
  return rows;
}
