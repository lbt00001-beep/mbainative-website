export type AttenuatorId = 'atmosfera' | 'plomo' | 'filtro-optico' | 'cmb';

export interface DarkScenarioPreset {
  id: string;
  nombre: string;
  resumen: string;
  log10EnergyEv: number; // log10(E_0 in eV)
  massMultipleProton: number;
  nota: string;
}

export interface AttenuatorSpec {
  id: AttenuatorId;
  nombre: string;
  material: string;
  x0Label: string;
  criticalEnergyEv: number; // E_c where multiplication stops
  interactionProb: number; // 0..1 probability to trigger cascade
  outputBand: string;
  outputColor: string;
  mechanism: string;
}

export interface DarkRadiationMetrics {
  energyEv: number;
  log10EnergyEv: number;
  frequencyHz: number;
  log10FreqHz: number;
  wavelengthM: number;
  ordersAboveGamma1MeV: number;
  ordersAboveVisible: number;
  bandName: string;
  cascadeGenerations: number;
  secondaryParticles: number;
  visiblePhotonsEstimate: number;
  reconstructedEnergyEv: number;
  cmbAttenuated: boolean;
  cmbNote: string;
  haloNote: string;
  admNote: string;
}

const PLANCK_EV_S = 4.135667696e-15; // eV·s
const HC_EV_M = 1.239841984e-6; // eV·m
export const PROTON_MASS_GEV = 0.938272;

export const DARK_SCENARIOS: DarkScenarioPreset[] = [
  {
    id: 'hipotesis-5x',
    nombre: 'Tu hipótesis 5× protón (Materia Oscura Asimétrica)',
    resumen: 'm ≈ 5·m_p ≈ 4,7 GeV/c² → fotón ≈ 4,7 GeV',
    log10EnergyEv: 9.67, // ~4.7 GeV
    massMultipleProton: 5,
    nota: 'Coincide con la hipótesis real de Materia Oscura Asimétrica (ADM): si hay igual número de partículas oscuras que de protones y 5,3× más masa total, cada partícula pesaría ~5 veces un protón.',
  },
  {
    id: 'ultra-gamma-tev',
    nombre: 'Ultra-Gamma 100 TeV (10¹⁴ eV)',
    resumen: '8 órdenes de magnitud sobre rayos gamma de 1 MeV',
    log10EnergyEv: 14.0,
    massMultipleProton: 106_000,
    nota: 'Muy por encima de los telescopios espaciales como Fermi-LAT: solo detectable mediante cascadas atenuadoras en la atmósfera (CTA, LHAASO).',
  },
  {
    id: 'pev-extremo',
    nombre: 'Frontera PeV–EeV (10¹⁶ eV)',
    resumen: '10 órdenes de magnitud sobre gamma · absorción fuerte en CMB',
    log10EnergyEv: 16.0,
    massMultipleProton: 1.06e7,
    nota: 'A estas frecuencias (~2,4×10³⁰ Hz), los fotones chocan con el Fondo Cósmico de Microondas (CMB) y se atenúan de forma natural en cascadas antes de cruzar distancias extragalácticas.',
  },
  {
    id: 'wimpzilla-eev',
    nombre: 'Super-Pesada extrema (10¹⁸ eV)',
    resumen: '12 órdenes sobre gamma (escala Pierre Auger)',
    log10EnergyEv: 18.0,
    massMultipleProton: 1.06e9,
    nota: 'Energía extrema que desencadena cascadas gigantescas de miles de millones de partículas secundarias y destellos de fluorescencia/Cherenkov.',
  },
];

export const ATTENUATORS: AttenuatorSpec[] = [
  {
    id: 'atmosfera',
    nombre: 'Atmósfera Terrestre (Calorímetro Cherenkov)',
    material: 'N₂ / O₂ · X₀ = 37 g/cm²',
    x0Label: 'Atmósfera (~27 X₀)',
    criticalEnergyEv: 8.0e7, // 80 MeV
    interactionProb: 0.99,
    outputBand: 'Luz azul/UV Cherenkov (~2,5 eV)',
    outputColor: '#38bdf8',
    mechanism:
      'El fotón ultra-gamma crea pares electrón-positrón (γ → e⁻+e⁺) que emiten radiación de frenado y destellos azules Cherenkov captables desde telescopios en tierra (MAGIC / CTA).',
  },
  {
    id: 'plomo',
    nombre: 'Conversor de Plomo / Tungsteno + Centelleador',
    material: 'Pb / W + CsI · X₀ = 0,56 cm',
    x0Label: 'Bloque Pb (15 cm)',
    criticalEnergyEv: 7.4e6, // 7.4 MeV
    interactionProb: 0.98,
    outputBand: 'Centelleo visible verde-azul (~2,3 eV)',
    outputColor: '#34d399',
    mechanism:
      'Calorímetro compacto de laboratorio: el plomo multiplica la cascada en pocos centímetros reduciendo la energía fotón a fotón hasta excitar luz visible en el cristal centelleador.',
  },
  {
    id: 'cmb',
    nombre: 'Filtro Cósmico Natural (Fondo de Microondas CMB)',
    material: 'Fotones CMB (2,7 K) en espacio intergaláctico',
    x0Label: 'Espacio intergaláctico',
    criticalEnergyEv: 1.0e10, // ~10 GeV cascade floor
    interactionProb: 0.92,
    outputBand: 'Rayos gamma GeV (detectables por Fermi-LAT)',
    outputColor: '#c084fc',
    mechanism:
      'Por encima de ~10¹⁴ eV, el universo mismo actúa como atenuador: γ_oscuro + γ_CMB → e⁻+e⁺ rebaja la energía hasta el rango GeV observable desde satélite.',
  },
  {
    id: 'filtro-optico',
    nombre: 'Filtro Óptico / Vidrio Atenuador Común (Contraste)',
    material: 'Vidrio óptico de 5 mm',
    x0Label: 'Vidrio 5 mm (< 0,04 X₀)',
    criticalEnergyEv: 4.5e7,
    interactionProb: 0.03,
    outputBand: 'Sin conversión (el fotón lo atraviesa intacto)',
    outputColor: '#f87171',
    mechanism:
      'Un filtro atenuador óptico convencional es prácticamente transparente a rayos gamma y ultra-gamma: necesitas materia densa (plomo) o gran espesor (atmósfera) para iniciar una cascada reductora.',
  },
];

export function formatSci(val: number): string {
  if (!Number.isFinite(val) || val <= 0) return '0';
  const exp = Math.floor(Math.log10(val));
  const mant = val / Math.pow(10, exp);
  return `${mant.toFixed(2)} × 10^${exp}`;
}

export function formatEnergy(ev: number): string {
  if (ev >= 1e18) return `${(ev / 1e18).toFixed(2)} EeV`;
  if (ev >= 1e15) return `${(ev / 1e15).toFixed(2)} PeV`;
  if (ev >= 1e12) return `${(ev / 1e12).toFixed(2)} TeV`;
  if (ev >= 1e9) return `${(ev / 1e9).toFixed(2)} GeV`;
  if (ev >= 1e6) return `${(ev / 1e6).toFixed(2)} MeV`;
  if (ev >= 1e3) return `${(ev / 1e3).toFixed(2)} keV`;
  return `${ev.toFixed(2)} eV`;
}

export function classifyBand(log10Ev: number): string {
  if (log10Ev < 6) return 'Rayos X duros';
  if (log10Ev < 9) return 'Rayos Gamma clásicos (MeV)';
  if (log10Ev < 12) return 'Gamma de Alta Energía (GeV · Fermi-LAT)';
  if (log10Ev < 15) return 'Gamma de Muy Alta Energía (TeV · MAGIC/CTA)';
  if (log10Ev < 18) return 'Ultra-Gamma (PeV · LHAASO)';
  return 'Ultra-Alta Energía Extrema (EeV · Pierre Auger)';
}

export function computeDarkRadiationMetrics(
  log10EnergyEv: number,
  attenuator: AttenuatorSpec
): DarkRadiationMetrics {
  const energyEv = Math.pow(10, log10EnergyEv);
  const frequencyHz = energyEv / PLANCK_EV_S;
  const log10FreqHz = Math.log10(frequencyHz);
  const wavelengthM = HC_EV_M / energyEv;
  const ordersAboveGamma1MeV = log10EnergyEv - 6;
  const ordersAboveVisible = log10EnergyEv - 0.3;

  const canCascade =
    attenuator.id === 'filtro-optico'
      ? false
      : attenuator.id === 'cmb'
        ? log10EnergyEv >= 13.8
        : energyEv > attenuator.criticalEnergyEv;

  const ratio = Math.max(1, energyEv / attenuator.criticalEnergyEv);
  const cascadeGenerations = canCascade ? Math.max(1, Math.round(Math.log2(ratio))) : 0;
  const secondaryParticles = canCascade ? Math.max(2, Math.round(ratio)) : 1;
  const visiblePhotonsEstimate = canCascade
    ? attenuator.id === 'cmb'
      ? Math.max(10, Math.round(ratio * 4))
      : Math.max(50, Math.round((energyEv / 1e6) * (attenuator.id === 'plomo' ? 4000 : 120)))
    : 0;

  const reconstructedEnergyEv = canCascade ? energyEv * 0.96 : 0;
  const cmbAttenuated = log10EnergyEv >= 14.0;

  const cmbNote = cmbAttenuated
    ? 'Por encima de ~10¹⁴ eV, el Fondo Cósmico de Microondas (CMB) frena estos fotones en el espacio intergaláctico (γ + γ_CMB → e⁺e⁻) y los convierte en cascadas GeV que Fermi-LAT ya busca.'
    : 'Por debajo de ~10¹⁴ eV el universo es transparente para estos fotones: si la materia oscura los emitiera libremente, brillarían de forma directa en los mapas del telescopio espacial Fermi-LAT.';

  const haloNote =
    'Si la materia oscura radiara fotones electromagnéticos con fuerza ordinaria, perdería energía y colapsaría en discos planos como el gas galáctico, destruyendo los halos esféricos observados. Por eso su acoplamiento electromagnético debe ser nulo o diminuto («fotón oscuro»).';

  const admNote =
    log10EnergyEv >= 9.4 && log10EnergyEv <= 10.1
      ? '¡Tu intuición de ~5× la masa del protón (~4,7 GeV) coincide exactamente con la hipótesis científica real de la Materia Oscura Asimétrica (ADM)!'
      : `A ${formatEnergy(energyEv)}, una partícula sería ~${formatSci(energyEv / (PROTON_MASS_GEV * 1e9))} veces más pesada que un protón (escala WIMP pesada / PeVatrón).`;

  return {
    energyEv,
    log10EnergyEv,
    frequencyHz,
    log10FreqHz,
    wavelengthM,
    ordersAboveGamma1MeV,
    ordersAboveVisible,
    bandName: classifyBand(log10EnergyEv),
    cascadeGenerations,
    secondaryParticles,
    visiblePhotonsEstimate,
    reconstructedEnergyEv,
    cmbAttenuated,
    cmbNote,
    haloNote,
    admNote,
  };
}
