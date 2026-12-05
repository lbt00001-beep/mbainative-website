export type PhysicsSystemId = 'oscilador' | 'gravedad' | 'dos-relojes';

export interface PhysicsParams {
  // Oscilador
  amplitude: number;
  omega: number;
  // Gravedad
  h0: number;
  gravity: number;
  // Dos relojes
  omegaA: number;
  omegaB: number;
  phaseB: number;
}

export interface PhysicsSample {
  s: number; // parámetro auxiliar interno
  tau: number; // reloj clásico (normal o deformado "reloj de goma")
  cause: number; // magnitud causante / de referencia (y)
  target: number; // magnitud dependiente (x)
  dxdy: number | null; // diferencial relacional dx/dy sin t
}

export interface PhysicsSystemSpec {
  id: PhysicsSystemId;
  nombre: string;
  subtitulo: string;
  causeLabel: string;
  causeSymbol: string;
  causeUnit: string;
  targetLabel: string;
  targetSymbol: string;
  targetUnit: string;
  classicalEq: string;
  relationalEq: string;
  insight: string;
  sMax: number;
}

export const DEFAULT_PHYSICS_PARAMS: PhysicsParams = {
  amplitude: 2.0,
  omega: 1.4,
  h0: 20.0,
  gravity: 9.81,
  omegaA: 1.0,
  omegaB: 1.5,
  phaseB: 0.7,
};

export const PHYSICS_SYSTEMS: PhysicsSystemSpec[] = [
  {
    id: 'oscilador',
    nombre: 'Oscilador Armónico (Muelle)',
    subtitulo: 'Velocidad v expresada respecto a la elongación x, sin variable t',
    causeLabel: 'Elongación del muelle',
    causeSymbol: 'x',
    causeUnit: 'm',
    targetLabel: 'Velocidad',
    targetSymbol: 'v',
    targetUnit: 'm/s',
    classicalEq: 'x(t) = A·cos(ωt),  v(t) = -Aω·sin(ωt)',
    relationalEq: 'dv/dx = -ω²·x / v   (y  dK/dx = -k·x)',
    insight:
      'El reloj externo desaparece: el cambio en la velocidad queda determinado únicamente por la fuerza elástica que actúa en cada posición x.',
    sMax: Math.PI * 2,
  },
  {
    id: 'gravedad',
    nombre: 'Caída Gravitatoria',
    subtitulo: 'Velocidad v expresada respecto a la altura h en el campo gravitatorio',
    causeLabel: 'Altura restante',
    causeSymbol: 'h',
    causeUnit: 'm',
    targetLabel: 'Velocidad de caída',
    targetSymbol: 'v',
    targetUnit: 'm/s',
    classicalEq: 'h(t) = h₀ - ½·g·t²,  v(t) = g·t',
    relationalEq: 'dv/dh = -g / v   (y  dK/dh = -m·g)',
    insight:
      'Un cuerpo no acelera porque pasen segundos en un reloj, sino porque desciende a través de un gradiente de potencial gravitatorio Δh.',
    sMax: 1.0, // fracción normalizada de la caída [0, 1]
  },
  {
    id: 'dos-relojes',
    nombre: 'Dos Relojes Acoplados (Lissajous)',
    subtitulo: 'Un cambio físico (θ_B) medido directamente frente a otro cambio físico (θ_A)',
    causeLabel: 'Ángulo oscilador A',
    causeSymbol: 'θ_A',
    causeUnit: 'rad',
    targetLabel: 'Ángulo oscilador B',
    targetSymbol: 'θ_B',
    targetUnit: 'rad',
    classicalEq: 'θ_A(t) = cos(ω_A·t),  θ_B(t) = cos(ω_B·t + φ)',
    relationalEq: 'dθ_B / dθ_A = [ω_B·sin(ω_B·s + φ)] / [ω_A·sin(ω_A·s)]',
    insight:
      'Núcleo de la física sin tiempo (Barbour / Rovelli): cuando medimos el «tiempo», en realidad solo comparamos el cambio de un sistema físico contra el cambio de otro.',
    sMax: Math.PI * 4,
  },
];

// Reloj de goma: deformación monótona arbitraria del parámetro temporal t -> tau(t)
export function rubberClock(uNorm: number, distortion: number): number {
  // uNorm in [0, 1], distortion in [0, 0.7]
  // Monotonically increasing so it's a valid smooth reparametrization of time!
  return uNorm + (distortion / (2 * Math.PI)) * Math.sin(2 * Math.PI * 2 * uNorm);
}

export function evaluatePhysicsSample(
  systemId: PhysicsSystemId,
  uNorm: number,
  params: PhysicsParams,
  clockDistortion: number
): PhysicsSample {
  const spec = PHYSICS_SYSTEMS.find((s) => s.id === systemId)!;
  const s = uNorm * spec.sMax;
  const tau = rubberClock(uNorm, clockDistortion) * spec.sMax;

  if (systemId === 'oscilador') {
    const x = params.amplitude * Math.cos(params.omega * s);
    const v = -params.amplitude * params.omega * Math.sin(params.omega * s);
    const dxdy = Math.abs(v) > 0.08 ? -(params.omega * params.omega * x) / v : null;
    return { s, tau, cause: x, target: v, dxdy };
  }

  if (systemId === 'gravedad') {
    const tTotal = Math.sqrt((2 * params.h0) / params.gravity);
    const tReal = uNorm * tTotal;
    const h = Math.max(0, params.h0 - 0.5 * params.gravity * tReal * tReal);
    const v = params.gravity * tReal;
    const dxdy = v > 0.15 ? -params.gravity / v : null;
    return { s: tReal, tau: rubberClock(uNorm, clockDistortion) * tTotal, cause: h, target: v, dxdy };
  }

  // dos-relojes
  const thA = Math.cos(params.omegaA * s);
  const thB = Math.cos(params.omegaB * s + params.phaseB);
  const dA = -params.omegaA * Math.sin(params.omegaA * s);
  const dB = -params.omegaB * Math.sin(params.omegaB * s + params.phaseB);
  const dxdy = Math.abs(dA) > 0.08 ? dB / dA : null;
  return { s, tau, cause: thA, target: thB, dxdy };
}

export function buildTrajectory(
  systemId: PhysicsSystemId,
  params: PhysicsParams,
  clockDistortion: number,
  steps = 260
): PhysicsSample[] {
  const arr: PhysicsSample[] = [];
  for (let i = 0; i <= steps; i++) {
    arr.push(evaluatePhysicsSample(systemId, i / steps, params, clockDistortion));
  }
  return arr;
}
