export type QgScenarioId = 'estandar-5x' | 'solo-ordinaria' | 'oscura-pesada-20x' | 'quinta-fuerza';

export interface QgParams {
  /** Mass multiple of dark matter particle vs proton (default 5) */
  massMultiple: number;
  /** Cosmic density ratio rho_DM / rho_ord (default 5.3) */
  densityRatio: number;
  /** Hypothetical equivalence principle deviation in dark sector (-0.25..+0.25, 0 = Einstein exact) */
  equivalenceDeviation: number;
}

export interface QgScenarioPreset {
  id: QgScenarioId;
  nombre: string;
  resumen: string;
  params: QgParams;
}

export interface QgSample {
  phi: number; // relational internal clock phi in [-3, 3] (no time t!)
  aQuantum: number; // quantum bounce scale factor a(phi) with DM
  aNoDm: number; // reference quantum bounce scale factor WITHOUT DM
  aClassical: number | null; // classical GR trajectory (hits singularity a=0)
  daDphi: number; // relational derivative da/dphi (no t!)
  rhoRatioPlanck: number; // rho_total / rho_Planck in [0, 1]
  waveSpread: number; // quantum uncertainty sigma_a of the geometry wavepacket
  darkWellBoost: number; // relative gravitational well depth of dark sector
}

export interface QgMicroMetrics {
  dmMassGev: number;
  alphaGProton: number;
  alphaGDark: number;
  gravityCouplingFactor: number; // (m_DM / m_p)^2
  deBroglieFactor: number; // 1 / (m_DM / m_p)
  decoherenceFactor: number; // (m_DM / m_p)^2 (Diosi-Penrose scale)
  dmSharePercent: number;
  aMinWithDm: number;
  aMinNoDm: number;
  bounceRadiusGain: number;
}

export const PROTON_MASS_GEV = 0.938272;
export const PLANCK_MASS_GEV = 1.2209e19;

export const DEFAULT_QG_PARAMS: QgParams = {
  massMultiple: 5.0,
  densityRatio: 5.3,
  equivalenceDeviation: 0.0,
};

export const QG_SCENARIOS: QgScenarioPreset[] = [
  {
    id: 'estandar-5x',
    nombre: 'Universo Real · Materia Ordinaria + Materia Oscura 5×',
    resumen: 'm_DM = 5·m_p (~4,7 GeV) · ρ_DM = 5,3·ρ_ord · Principio de Equivalencia exacto',
    params: { massMultiple: 5.0, densityRatio: 5.3, equivalenceDeviation: 0.0 },
  },
  {
    id: 'solo-ordinaria',
    nombre: 'Contraste · Solo Materia Ordinaria (sin Materia Oscura)',
    resumen: 'ρ_DM = 0 · Muestra cómo cambia el radio del rebote cuántico sin sector oscuro',
    params: { massMultiple: 1.0, densityRatio: 0.0, equivalenceDeviation: 0.0 },
  },
  {
    id: 'oscura-pesada-20x',
    nombre: 'Sector Oscuro Ultra-Masivo (20× protón)',
    resumen: 'm_DM = 20·m_p (~18,8 GeV) · acoplamiento cuántico individual 400× mayor',
    params: { massMultiple: 20.0, densityRatio: 5.3, equivalenceDeviation: 0.0 },
  },
  {
    id: 'quinta-fuerza',
    nombre: 'Gravedad Cuántica con Quinta Fuerza Oscura (+15%)',
    resumen: 'Explora una pequeña violación del Principio de Equivalencia en el sector oscuro',
    params: { massMultiple: 5.0, densityRatio: 5.3, equivalenceDeviation: 0.15 },
  },
];

/**
 * In Loop Quantum Cosmology (Wheeler–DeWitt relational dynamics against internal field phi, without t),
 * the bounce volume scales as V(phi) = V_min * cosh(sqrt(12*pi*G) * phi).
 * Thus scale factor a(phi) = a_min * [cosh(k * phi)]^(1/3), where a_min ~ (1 + rho_DM/rho_ord)^(1/3).
 */
export function evaluateQgSample(phi: number, params: QgParams): QgSample {
  const k = 1.15;
  const effDensityRatio = Math.max(0, params.densityRatio * (1 + params.equivalenceDeviation));
  const aMinNoDm = 0.55;
  const aMinWithDm = aMinNoDm * Math.cbrt(1 + effDensityRatio);

  const coshTerm = Math.cosh(k * phi);
  const sinhTerm = Math.sinh(k * phi);

  const aQuantum = aMinWithDm * Math.cbrt(coshTerm);
  const aNoDm = aMinNoDm * Math.cbrt(coshTerm);

  // Exact relational derivative da/dphi = (a_min * k / 3) * sinh(k*phi) / cosh(k*phi)^(2/3)
  const daDphi = ((aMinWithDm * k) / 3) * (sinhTerm / Math.pow(coshTerm, 2 / 3));

  // Total density / critical Planck density peaks at exactly 1.0 at the quantum bounce (phi = 0)!
  // Since rho ~ 1/a^3 and a^3 ~ cosh(k*phi), rho / rho_c = 1 / cosh(k*phi)
  const rhoRatioPlanck = 1 / coshTerm;

  // Classical GR expanding/contracting branch without bounce: a_cl(phi) -> 0 at phi = 0 (Big Bang singularity)
  const aClassical =
    Math.abs(phi) < 0.08
      ? 0
      : aMinWithDm * Math.cbrt(Math.abs(Math.exp(k * Math.abs(phi)) * 0.5 - 0.5));

  // Quantum geometry spread narrows at the bounce and spreads modestly away from it
  const waveSpread = 0.14 + 0.06 * Math.abs(phi);

  const darkWellBoost = 1 + effDensityRatio;

  return {
    phi,
    aQuantum,
    aNoDm,
    aClassical,
    daDphi,
    rhoRatioPlanck,
    waveSpread,
    darkWellBoost,
  };
}

export function buildQgTrajectory(params: QgParams, steps = 160): QgSample[] {
  const out: QgSample[] = [];
  for (let i = 0; i <= steps; i++) {
    const phi = -2.6 + (i / steps) * 5.2;
    out.push(evaluateQgSample(phi, params));
  }
  return out;
}

export function computeQgMicroMetrics(params: QgParams): QgMicroMetrics {
  const dmMassGev = params.massMultiple * PROTON_MASS_GEV;
  const alphaGProton = Math.pow(PROTON_MASS_GEV / PLANCK_MASS_GEV, 2);
  const alphaGDark = Math.pow(dmMassGev / PLANCK_MASS_GEV, 2);
  const gravityCouplingFactor = params.massMultiple * params.massMultiple;
  const deBroglieFactor = 1 / Math.max(params.massMultiple, 0.01);
  const decoherenceFactor = gravityCouplingFactor;

  const effRatio = Math.max(0, params.densityRatio * (1 + params.equivalenceDeviation));
  const dmSharePercent = (effRatio / (1 + effRatio)) * 100;
  const aMinNoDm = 0.55;
  const aMinWithDm = aMinNoDm * Math.cbrt(1 + effRatio);
  const bounceRadiusGain = aMinWithDm / aMinNoDm;

  return {
    dmMassGev,
    alphaGProton,
    alphaGDark,
    gravityCouplingFactor,
    deBroglieFactor,
    decoherenceFactor,
    dmSharePercent,
    aMinWithDm,
    aMinNoDm,
    bounceRadiusGain,
  };
}
