export type Vec3 = [number, number, number];

export interface CayleyRules {
  ii: Vec3;
  jj: Vec3;
  ij: Vec3;
  ji: Vec3;
}

export interface AlgebraPreset {
  id: string;
  nombre: string;
  resumen: string;
  nota: string;
  rules: CayleyRules;
}

export interface AxiomReport {
  commutative: boolean;
  associative: boolean;
  associativeCounterexample: string | null;
  multiplicativeNorm: boolean;
  maxNormError: number;
  hasZeroDivisors: boolean;
  zeroDivisorExample: { x: Vec3; y: Vec3; product: Vec3 } | null;
  summaryVerdict: string;
}

export const ALGEBRA_PRESETS: AlgebraPreset[] = [
  {
    id: 'hamilton-1843',
    nombre: 'Triplete de Hamilton (1843, sin k)',
    resumen: 'i² = -1, j² = -1, ij = ji = 0',
    nota: 'El primer intento natural de Hamilton antes de inventar los cuaterniones 4D: al hacer ij = 0 aparecen divisores de cero y se rompe la asociatividad.',
    rules: {
      ii: [-1, 0, 0],
      jj: [-1, 0, 0],
      ij: [0, 0, 0],
      ji: [0, 0, 0],
    },
  },
  {
    id: 'ciclica-3d',
    nombre: 'Álgebra Cíclica 3D · ℝ[x]/(x³ - 1)',
    resumen: 'i² = j, j² = i, ij = ji = 1',
    nota: 'Es perfectamente conmutativa y asociativa (como los números complejos), pero posee divisores de cero: (1 + i + j)·(1 - i) = 0.',
    rules: {
      ii: [0, 0, 1],
      jj: [0, 1, 0],
      ij: [1, 0, 0],
      ji: [1, 0, 0],
    },
  },
  {
    id: 'simetrica-unitaria',
    nombre: 'Triplete Simétrico (ij = ji = 1)',
    resumen: 'i² = -1, j² = -1, ij = ji = 1',
    nota: 'Conmutativa y con i² = j² = -1, pero (i - j)(i + j) = 0 y además (i·i)·j = -j ≠ i·(i·j) = i.',
    rules: {
      ii: [-1, 0, 0],
      jj: [-1, 0, 0],
      ij: [1, 0, 0],
      ji: [1, 0, 0],
    },
  },
  {
    id: 'complejo-dual',
    nombre: 'Complejo-Dual 3D (j² = 0)',
    resumen: 'i² = -1, j² = 0, ij = ji = 0',
    nota: 'Conmutativa y asociativa; la componente j actúa como un infinitesimal (j² = 0), útil para derivación automática pero no invertible.',
    rules: {
      ii: [-1, 0, 0],
      jj: [0, 0, 0],
      ij: [0, 0, 0],
      ji: [0, 0, 0],
    },
  },
  {
    id: 'anticonmutativa-j',
    nombre: 'Anticonmutativa en 3D (ij = j, ji = -j)',
    resumen: 'i² = -1, j² = -1, ij = j, ji = -j',
    nota: 'Explora qué sucede si renunciamos a la conmutatividad en 3D sin añadir un cuarto eje k: aun así se pierde la asociatividad.',
    rules: {
      ii: [-1, 0, 0],
      jj: [-1, 0, 0],
      ij: [0, 0, 1],
      ji: [0, 0, -1],
    },
  },
];

export function add3(u: Vec3, v: Vec3): Vec3 {
  return [u[0] + v[0], u[1] + v[1], u[2] + v[2]];
}

export function scale3(u: Vec3, s: number): Vec3 {
  return [u[0] * s, u[1] * s, u[2] * s];
}

export function norm3(u: Vec3): number {
  return Math.hypot(u[0], u[1], u[2]);
}

export function dist3(u: Vec3, v: Vec3): number {
  return Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]);
}

export function multiply3D(x: Vec3, y: Vec3, rules: CayleyRules): Vec3 {
  const [a1, b1, c1] = x;
  const [a2, b2, c2] = y;

  // Base terms with 1: (a1*a2) + (a1*b2 + b1*a2)i + (a1*c2 + c1*a2)j
  let r = a1 * a2;
  let i = a1 * b2 + b1 * a2;
  let j = a1 * c2 + c1 * a2;

  const bb = b1 * b2;
  const cc = c1 * c2;
  const bc = b1 * c2;
  const cb = c1 * b2;

  r += bb * rules.ii[0] + cc * rules.jj[0] + bc * rules.ij[0] + cb * rules.ji[0];
  i += bb * rules.ii[1] + cc * rules.jj[1] + bc * rules.ij[1] + cb * rules.ji[1];
  j += bb * rules.ii[2] + cc * rules.jj[2] + bc * rules.ij[2] + cb * rules.ji[2];

  return [r, i, j];
}

export function formatTriplet(v: Vec3, decimals = 2): string {
  const fmt = (n: number) => {
    const clean = Math.abs(n) < 1e-9 ? 0 : n;
    return clean.toFixed(decimals);
  };
  const a = fmt(v[0]);
  const bSign = v[1] >= -1e-9 ? '+' : '-';
  const cSign = v[2] >= -1e-9 ? '+' : '-';
  return `${a} ${bSign} ${fmt(Math.abs(v[1]))}i ${cSign} ${fmt(Math.abs(v[2]))}j`;
}

function det3x3(m: number[][]): number {
  return (
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  );
}

function leftMultiplicationMatrix(x: Vec3, rules: CayleyRules): number[][] {
  const col0 = multiply3D(x, [1, 0, 0], rules);
  const col1 = multiply3D(x, [0, 1, 0], rules);
  const col2 = multiply3D(x, [0, 0, 1], rules);
  return [
    [col0[0], col1[0], col2[0]],
    [col0[1], col1[1], col2[1]],
    [col0[2], col1[2], col2[2]],
  ];
}

function nullVectorOfSingular3x3(m: number[][]): Vec3 | null {
  const r0: Vec3 = [m[0][0], m[0][1], m[0][2]];
  const r1: Vec3 = [m[1][0], m[1][1], m[1][2]];
  const r2: Vec3 = [m[2][0], m[2][1], m[2][2]];
  const cross = (u: Vec3, v: Vec3): Vec3 => [
    u[1] * v[2] - u[2] * v[1],
    u[2] * v[0] - u[0] * v[2],
    u[0] * v[1] - u[1] * v[0],
  ];
  const candidates = [cross(r0, r1), cross(r0, r2), cross(r1, r2)];
  for (const c of candidates) {
    const n = norm3(c);
    if (n > 1e-6) {
      return [c[0] / n, c[1] / n, c[2] / n];
    }
  }
  return null;
}

export function auditAlgebra(rules: CayleyRules): AxiomReport {
  const EPS = 1e-6;
  const commutative = dist3(rules.ij, rules.ji) < EPS;

  // Exact associativity proof via all 27 basis triples (e_a * e_b) * e_c == e_a * (e_b * e_c)
  const basis: { label: string; vec: Vec3 }[] = [
    { label: '1', vec: [1, 0, 0] },
    { label: 'i', vec: [0, 1, 0] },
    { label: 'j', vec: [0, 0, 1] },
  ];
  let associative = true;
  let associativeCounterexample: string | null = null;
  for (const a of basis) {
    for (const b of basis) {
      for (const c of basis) {
        const left = multiply3D(multiply3D(a.vec, b.vec, rules), c.vec, rules);
        const right = multiply3D(a.vec, multiply3D(b.vec, c.vec, rules), rules);
        if (dist3(left, right) > EPS) {
          associative = false;
          associativeCounterexample = `(${a.label}·${b.label})·${c.label} = ${formatTriplet(left, 1)} ≠ ${a.label}·(${b.label}·${c.label}) = ${formatTriplet(right, 1)}`;
          break;
        }
      }
      if (!associative) break;
    }
    if (!associative) break;
  }

  // Deterministic set of test vectors to check multiplicative norm & zero divisors
  const probes: Vec3[] = [
    [0, 1, 0],
    [0, 0, 1],
    [1, 1, 0],
    [1, -1, 0],
    [1, 0, 1],
    [1, 0, -1],
    [0, 1, 1],
    [0, 1, -1],
    [1, 1, 1],
    [1, -1, 1],
    [1, 1, -1],
    [2, -1, 1],
    [1, 2, -1],
    [-1, 1, 2],
  ];

  let zeroDivisorExample: { x: Vec3; y: Vec3; product: Vec3 } | null = null;
  for (const x of probes) {
    const m = leftMultiplicationMatrix(x, rules);
    if (Math.abs(det3x3(m)) < 1e-5) {
      const y = nullVectorOfSingular3x3(m);
      if (y) {
        const prod = multiply3D(x, y, rules);
        if (norm3(prod) < 1e-4) {
          zeroDivisorExample = { x, y, product: prod };
          break;
        }
      }
    }
  }

  // If still not found on discrete probes, scan a small angle grid in 3D sphere for det(L_x) sign change
  if (!zeroDivisorExample) {
    let prevX: Vec3 | null = null;
    let prevDet = 0;
    for (let step = 0; step <= 24; step++) {
      const theta = (step / 24) * Math.PI;
      const phi = (step / 24) * Math.PI * 1.7;
      const x: Vec3 = [
        Math.cos(theta),
        Math.sin(theta) * Math.cos(phi),
        Math.sin(theta) * Math.sin(phi),
      ];
      const d = det3x3(leftMultiplicationMatrix(x, rules));
      if (Math.abs(d) < 1e-4) {
        const y = nullVectorOfSingular3x3(leftMultiplicationMatrix(x, rules));
        if (y) {
          const prod = multiply3D(x, y, rules);
          if (norm3(prod) < 1e-3) {
            zeroDivisorExample = { x, y, product: prod };
            break;
          }
        }
      }
      if (prevX && prevDet * d < 0) {
        // Bisection to locate exact zero-divisor direction on the sphere
        let lo: Vec3 = prevX;
        let hi: Vec3 = x;
        let loDet = prevDet;
        for (let iter = 0; iter < 24; iter++) {
          const midRaw = add3(lo, hi);
          const midLen = norm3(midRaw) || 1;
          const mid: Vec3 = [midRaw[0] / midLen, midRaw[1] / midLen, midRaw[2] / midLen];
          const midDet = det3x3(leftMultiplicationMatrix(mid, rules));
          if (loDet * midDet <= 0) {
            hi = mid;
          } else {
            lo = mid;
            loDet = midDet;
          }
        }
        const m = leftMultiplicationMatrix(lo, rules);
        const y = nullVectorOfSingular3x3(m);
        if (y) {
          const prod = multiply3D(lo, y, rules);
          if (norm3(prod) < 1e-2) {
            zeroDivisorExample = { x: lo, y, product: prod };
            break;
          }
        }
      }
      prevX = x;
      prevDet = d;
    }
  }

  let maxNormError = 0;
  for (let idx = 0; idx < probes.length; idx++) {
    for (let jdx = idx; jdx < probes.length; jdx++) {
      const p = multiply3D(probes[idx], probes[jdx], rules);
      const expected = norm3(probes[idx]) * norm3(probes[jdx]);
      if (expected > EPS) {
        const relErr = Math.abs(norm3(p) - expected) / expected;
        if (relErr > maxNormError) maxNormError = relErr;
      }
    }
  }

  const multiplicativeNorm = maxNormError < 1e-3;
  const hasZeroDivisors = zeroDivisorExample !== null;

  let summaryVerdict = '';
  if (commutative && associative && hasZeroDivisors) {
    summaryVerdict =
      'Álgebra 3D conmutativa y asociativa válida, pero con divisores de cero (no se puede dividir por todos los elementos no nulos).';
  } else if (!associative) {
    summaryVerdict =
      'Esta regla rompe la asociatividad: el orden de los paréntesis cambia el resultado. Por eso Hamilton necesitó añadir un 4º eje k.';
  } else if (hasZeroDivisors) {
    summaryVerdict =
      'Existen números no nulos cuyo producto da cero, lo que impide definir una división general en 3D.';
  } else {
    summaryVerdict =
      'Por el teorema de Frobenius/Hurwitz, ninguna álgebra de división normada existe en dimensión 3 (solo en dimensiones 1, 2, 4 y 8).';
  }

  return {
    commutative,
    associative,
    associativeCounterexample,
    multiplicativeNorm,
    maxNormError,
    hasZeroDivisors,
    zeroDivisorExample,
    summaryVerdict,
  };
}
