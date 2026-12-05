export type DimensionMode = 3 | 4 | 5;
export type Vec3 = [number, number, number];
export type HyperVec = number[]; // length 3, 4, or 5: [1, i, j, (k), (l)]

export interface CayleyRules {
  ii: Vec3;
  jj: Vec3;
  ij: Vec3;
  ji: Vec3;
}

export interface HyperAlgebraPreset {
  id: string;
  dim: DimensionMode;
  nombre: string;
  resumen: string;
  nota: string;
  /** Full multiplication table for basis e_0..e_{dim-1}; e_0 = 1 */
  table: number[][][];
}

export interface AxiomReport {
  dim: DimensionMode;
  basisTriplesChecked: number;
  commutative: boolean;
  nonCommutativePair: string | null;
  associative: boolean;
  associativeCounterexample: string | null;
  multiplicativeNorm: boolean;
  maxNormError: number;
  hasZeroDivisors: boolean;
  zeroDivisorExample: { x: HyperVec; y: HyperVec; product: HyperVec } | null;
  summaryVerdict: string;
}

export const BASIS_LABELS: Record<DimensionMode, string[]> = {
  3: ['1', 'i', 'j'],
  4: ['1', 'i', 'j', 'k'],
  5: ['1', 'i', 'j', 'k', 'l'],
};

function makeEmptyTable(dim: DimensionMode): number[][][] {
  const table: number[][][] = [];
  for (let a = 0; a < dim; a++) {
    const row: number[][] = [];
    for (let b = 0; b < dim; b++) {
      const vec = new Array<number>(dim).fill(0);
      if (a === 0) vec[b] = 1;
      else if (b === 0) vec[a] = 1;
      row.push(vec);
    }
    table.push(row);
  }
  return table;
}

export function buildTableFrom3DRules(rules: CayleyRules): number[][][] {
  const t = makeEmptyTable(3);
  t[1][1] = [...rules.ii];
  t[2][2] = [...rules.jj];
  t[1][2] = [...rules.ij];
  t[2][1] = [...rules.ji];
  return t;
}

export function extract3DRules(table: number[][][]): CayleyRules {
  return {
    ii: [table[1][1][0], table[1][1][1], table[1][1][2]],
    jj: [table[2][2][0], table[2][2][1], table[2][2][2]],
    ij: [table[1][2][0], table[1][2][1], table[1][2][2]],
    ji: [table[2][1][0], table[2][1][1], table[2][1][2]],
  };
}

function buildQuaternions4D(): number[][][] {
  const t = makeEmptyTable(4);
  // i^2 = j^2 = k^2 = -1
  t[1][1] = [-1, 0, 0, 0];
  t[2][2] = [-1, 0, 0, 0];
  t[3][3] = [-1, 0, 0, 0];
  // ij = k, ji = -k
  t[1][2] = [0, 0, 0, 1];
  t[2][1] = [0, 0, 0, -1];
  // jk = i, kj = -i
  t[2][3] = [0, 1, 0, 0];
  t[3][2] = [0, -1, 0, 0];
  // ki = j, ik = -j
  t[3][1] = [0, 0, 1, 0];
  t[1][3] = [0, 0, -1, 0];
  return t;
}

function buildBicomplex4D(): number[][][] {
  // Commutative 4D: i^2 = -1, j^2 = -1, k = ij => k^2 = 1, ik = -j, jk = -i
  const t = makeEmptyTable(4);
  t[1][1] = [-1, 0, 0, 0];
  t[2][2] = [-1, 0, 0, 0];
  t[3][3] = [1, 0, 0, 0];
  t[1][2] = [0, 0, 0, 1];
  t[2][1] = [0, 0, 0, 1];
  t[1][3] = [0, 0, -1, 0];
  t[3][1] = [0, 0, -1, 0];
  t[2][3] = [0, -1, 0, 0];
  t[3][2] = [0, -1, 0, 0];
  return t;
}

function buildQuintupletHamilton5D(): number[][][] {
  // Extend 4D quaternions with a 5th axis l: l^2 = -1, products with l vanish -> breaks associativity & creates zero divisors
  const q4 = buildQuaternions4D();
  const t = makeEmptyTable(5);
  for (let a = 1; a < 4; a++) {
    for (let b = 1; b < 4; b++) {
      t[a][b] = [q4[a][b][0], q4[a][b][1], q4[a][b][2], q4[a][b][3], 0];
    }
  }
  t[4][4] = [-1, 0, 0, 0, 0];
  return t;
}

function buildCyclic5D(): number[][][] {
  // R[x]/(x^5 - 1): e_a * e_b = e_{(a+b) mod 5} -> commutative & associative, but has zero divisors!
  const t = makeEmptyTable(5);
  for (let a = 0; a < 5; a++) {
    for (let b = 0; b < 5; b++) {
      const vec = [0, 0, 0, 0, 0];
      vec[(a + b) % 5] = 1;
      t[a][b] = vec;
    }
  }
  return t;
}

function buildQuaternionDual5D(): number[][][] {
  // Associative 5D: quaternions + nilpotent 5th axis l with l^2 = 0 and il = li = 0, etc.
  const q4 = buildQuaternions4D();
  const t = makeEmptyTable(5);
  for (let a = 1; a < 4; a++) {
    for (let b = 1; b < 4; b++) {
      t[a][b] = [q4[a][b][0], q4[a][b][1], q4[a][b][2], q4[a][b][3], 0];
    }
  }
  t[4][4] = [0, 0, 0, 0, 0];
  return t;
}

export const HYPER_PRESETS: HyperAlgebraPreset[] = [
  // 3D
  {
    id: 'hamilton-1843',
    dim: 3,
    nombre: '3D · Triplete de Hamilton (1843, sin k)',
    resumen: 'i² = -1, j² = -1, ij = ji = 0',
    nota: 'El primer intento natural de Hamilton antes de saltar a 4D: al hacer ij = 0 aparecen divisores de cero y se rompe la asociatividad.',
    table: buildTableFrom3DRules({
      ii: [-1, 0, 0],
      jj: [-1, 0, 0],
      ij: [0, 0, 0],
      ji: [0, 0, 0],
    }),
  },
  {
    id: 'ciclica-3d',
    dim: 3,
    nombre: '3D · Álgebra Cíclica ℝ[x]/(x³ - 1)',
    resumen: 'i² = j, j² = i, ij = ji = 1',
    nota: 'Conmutativa y asociativa, pero con divisores de cero: (1 + i + j)·(1 - i) = 0.',
    table: buildTableFrom3DRules({
      ii: [0, 0, 1],
      jj: [0, 1, 0],
      ij: [1, 0, 0],
      ji: [1, 0, 0],
    }),
  },
  {
    id: 'simetrica-unitaria',
    dim: 3,
    nombre: '3D · Triplete Simétrico (ij = ji = 1)',
    resumen: 'i² = -1, j² = -1, ij = ji = 1',
    nota: 'Conmutativa, pero (i - j)(i + j) = 0 y (i·i)·j = -j ≠ i·(i·j) = i.',
    table: buildTableFrom3DRules({
      ii: [-1, 0, 0],
      jj: [-1, 0, 0],
      ij: [1, 0, 0],
      ji: [1, 0, 0],
    }),
  },
  // 4D
  {
    id: 'cuaterniones-4d',
    dim: 4,
    nombre: '4D · Cuaterniones de Hamilton (ℍ)',
    resumen: 'i² = j² = k² = ijk = -1 (ij = k = -ji)',
    nota: '¡El salto milagroso a 4D! Sacrifica solo la conmutatividad y recupera asociatividad, división exacta sin divisores de cero y norma multiplicativa perfecta |q₁·q₂| = |q₁|·|q₂|.',
    table: buildQuaternions4D(),
  },
  {
    id: 'bicomplejos-4d',
    dim: 4,
    nombre: '4D · Números Bicomplejos (Conmutativos)',
    resumen: 'i² = -1, j² = -1, k = ij = ji, k² = +1',
    nota: 'Si en 4D te niegas a sacrificar la conmutatividad, mantienes asociatividad pero reaparecen divisores de cero: (1 + k)(1 - k) = 0.',
    table: buildBicomplex4D(),
  },
  // 5D
  {
    id: 'quintuplete-hamilton-5d',
    dim: 5,
    nombre: '5D · Cuaternión + 5º eje l (l² = -1, il = 0)',
    resumen: 'ℍ + eje l con l² = -1 e i·l = j·l = k·l = 0',
    nota: 'Al intentar añadir una 5ª dimensión sin llegar a 8D (octoniones), reaparecen inmediatamente los divisores de cero y se rompe la asociatividad.',
    table: buildQuintupletHamilton5D(),
  },
  {
    id: 'ciclica-5d',
    dim: 5,
    nombre: '5D · Álgebra Cíclica ℝ[x]/(x⁵ - 1)',
    resumen: 'e_a · e_b = e_(a+b mod 5)',
    nota: 'Conmutativa y asociativa en los 125 triples de la base, pero con divisores de cero: (1 + i + j + k + l)·(1 - i) = 0.',
    table: buildCyclic5D(),
  },
  {
    id: 'cuaternion-dual-5d',
    dim: 5,
    nombre: '5D · Cuaternión + eje nilpotente l (l² = 0)',
    resumen: 'ℍ + eje infinitesimal l con l² = 0',
    nota: 'Extensión 5D con l como divisor de cero (l·l = 0): no se puede dividir por l ni conservar la norma.',
    table: buildQuaternionDual5D(),
  },
];

export function cloneTable(table: number[][][]): number[][][] {
  return table.map((row) => row.map((vec) => [...vec]));
}

export function normHyper(v: HyperVec): number {
  let sum = 0;
  for (let i = 0; i < v.length; i++) sum += v[i] * v[i];
  return Math.sqrt(sum);
}

export function distHyper(u: HyperVec, v: HyperVec): number {
  let sum = 0;
  for (let i = 0; i < u.length; i++) {
    const d = u[i] - v[i];
    sum += d * d;
  }
  return Math.sqrt(sum);
}

export function multiplyHyper(x: HyperVec, y: HyperVec, table: number[][][]): HyperVec {
  const dim = table.length;
  const out = new Array<number>(dim).fill(0);
  for (let a = 0; a < dim; a++) {
    const xa = x[a];
    if (xa === 0) continue;
    for (let b = 0; b < dim; b++) {
      const yb = y[b];
      if (yb === 0) continue;
      const coeff = xa * yb;
      const basisProd = table[a][b];
      for (let c = 0; c < dim; c++) {
        out[c] += coeff * basisProd[c];
      }
    }
  }
  return out;
}

export function formatHyper(v: HyperVec, decimals = 2): string {
  const dim = (v.length as DimensionMode) in BASIS_LABELS ? (v.length as DimensionMode) : 3;
  const labels = BASIS_LABELS[dim];
  const fmt = (n: number) => {
    const clean = Math.abs(n) < 1e-9 ? 0 : n;
    return clean.toFixed(decimals);
  };
  let out = fmt(v[0]);
  for (let idx = 1; idx < v.length; idx++) {
    const sign = v[idx] >= -1e-9 ? '+' : '-';
    out += ` ${sign} ${fmt(Math.abs(v[idx]))}${labels[idx]}`;
  }
  return out;
}

/** Gaussian elimination determinant + kernel check for NxN matrix */
function analyzeMatrixSingularity(m: number[][]): { det: number; nullVec: HyperVec | null } {
  const n = m.length;
  const a = m.map((row) => [...row]);
  let det = 1;
  let pivotRow = 0;
  const pivotCols: number[] = [];

  for (let col = 0; col < n && pivotRow < n; col++) {
    let best = pivotRow;
    for (let r = pivotRow + 1; r < n; r++) {
      if (Math.abs(a[r][col]) > Math.abs(a[best][col])) best = r;
    }
    if (Math.abs(a[best][col]) < 1e-7) continue;
    if (best !== pivotRow) {
      const tmp = a[pivotRow];
      a[pivotRow] = a[best];
      a[best] = tmp;
      det = -det;
    }
    const piv = a[pivotRow][col];
    det *= piv;
    pivotCols.push(col);
    for (let r = pivotRow + 1; r < n; r++) {
      const factor = a[r][col] / piv;
      for (let c = col; c < n; c++) a[r][c] -= factor * a[pivotRow][c];
    }
    pivotRow++;
  }

  if (pivotRow < n) {
    // Singular! Find a non-zero vector in the kernel by setting the first free variable = 1
    det = 0;
    const freeCol = Array.from({ length: n }, (_, i) => i).find((c) => !pivotCols.includes(c));
    if (freeCol === undefined) return { det: 0, nullVec: null };
    const x = new Array<number>(n).fill(0);
    x[freeCol] = 1;
    for (let r = pivotRow - 1; r >= 0; r--) {
      const pCol = pivotCols[r];
      let sum = 0;
      for (let c = pCol + 1; c < n; c++) sum += a[r][c] * x[c];
      x[pCol] = -sum / a[r][pCol];
    }
    const len = normHyper(x) || 1;
    return { det: 0, nullVec: x.map((v) => v / len) };
  }

  return { det, nullVec: null };
}

function leftMulMatrix(x: HyperVec, table: number[][][]): number[][] {
  const n = table.length;
  const cols: HyperVec[] = [];
  for (let b = 0; b < n; b++) {
    const eb = new Array<number>(n).fill(0);
    eb[b] = 1;
    cols.push(multiplyHyper(x, eb, table));
  }
  const m: number[][] = [];
  for (let r = 0; r < n; r++) {
    const row: number[] = [];
    for (let c = 0; c < n; c++) row.push(cols[c][r]);
    m.push(row);
  }
  return m;
}

export function auditHyperAlgebra(table: number[][][]): AxiomReport {
  const dim = table.length as DimensionMode;
  const labels = BASIS_LABELS[dim];
  const EPS = 1e-6;

  // 1. Exact commutativity check on all basis pairs
  let commutative = true;
  let nonCommutativePair: string | null = null;
  for (let a = 1; a < dim && commutative; a++) {
    for (let b = a + 1; b < dim; b++) {
      if (distHyper(table[a][b], table[b][a]) > EPS) {
        commutative = false;
        nonCommutativePair = `${labels[a]}·${labels[b]} = (${formatHyper(table[a][b], 0)}) ≠ ${labels[b]}·${labels[a]} = (${formatHyper(table[b][a], 0)})`;
        break;
      }
    }
  }

  // 2. Exact associativity proof on all dim^3 basis triples (27, 64, or 125)
  const basisVecs: HyperVec[] = Array.from({ length: dim }, (_, idx) => {
    const v = new Array<number>(dim).fill(0);
    v[idx] = 1;
    return v;
  });
  let associative = true;
  let associativeCounterexample: string | null = null;
  for (let a = 0; a < dim && associative; a++) {
    for (let b = 0; b < dim && associative; b++) {
      for (let c = 0; c < dim; c++) {
        const left = multiplyHyper(multiplyHyper(basisVecs[a], basisVecs[b], table), basisVecs[c], table);
        const right = multiplyHyper(basisVecs[a], multiplyHyper(basisVecs[b], basisVecs[c], table), table);
        if (distHyper(left, right) > EPS) {
          associative = false;
          associativeCounterexample = `(${labels[a]}·${labels[b]})·${labels[c]} = (${formatHyper(left, 1)}) ≠ ${labels[a]}·(${labels[b]}·${labels[c]}) = (${formatHyper(right, 1)})`;
          break;
        }
      }
    }
  }

  // 3. Deterministic probes for zero divisors & multiplicative norm
  const probes: HyperVec[] = [];
  for (let i = 1; i < dim; i++) probes.push(basisVecs[i]);
  for (let i = 0; i < dim; i++) {
    for (let j = i + 1; j < dim; j++) {
      const plus = new Array<number>(dim).fill(0);
      plus[i] = 1;
      plus[j] = 1;
      probes.push(plus);
      const minus = new Array<number>(dim).fill(0);
      minus[i] = 1;
      minus[j] = -1;
      probes.push(minus);
    }
  }
  probes.push(new Array<number>(dim).fill(1));
  probes.push(Array.from({ length: dim }, (_, i) => (i % 2 === 0 ? 1 : -1)));
  probes.push(Array.from({ length: dim }, (_, i) => i + 1));

  let zeroDivisorExample: { x: HyperVec; y: HyperVec; product: HyperVec } | null = null;
  for (const x of probes) {
    const { det, nullVec } = analyzeMatrixSingularity(leftMulMatrix(x, table));
    if (Math.abs(det) < 1e-5 && nullVec) {
      const prod = multiplyHyper(x, nullVec, table);
      if (normHyper(prod) < 1e-4) {
        zeroDivisorExample = { x, y: nullVec, product: prod };
        break;
      }
    }
  }

  let maxNormError = 0;
  for (let idx = 0; idx < probes.length; idx++) {
    for (let jdx = idx; jdx < Math.min(probes.length, idx + 8); jdx++) {
      const p = multiplyHyper(probes[idx], probes[jdx], table);
      const expected = normHyper(probes[idx]) * normHyper(probes[jdx]);
      if (expected > EPS) {
        const relErr = Math.abs(normHyper(p) - expected) / expected;
        if (relErr > maxNormError) maxNormError = relErr;
      }
    }
  }

  const multiplicativeNorm = maxNormError < 1e-3;
  const hasZeroDivisors = zeroDivisorExample !== null;

  let summaryVerdict = '';
  if (dim === 4 && associative && !hasZeroDivisors && multiplicativeNorm) {
    summaryVerdict =
      '¡Éxito en 4D (Cuaterniones ℍ)! Al sacrificar únicamente la conmutatividad (ij = k = -ji), se mantienen intactas la asociatividad, la división exacta sin divisores de cero y la norma multiplicativa perfecta |q₁·q₂| = |q₁|·|q₂|.';
  } else if (dim === 5) {
    summaryVerdict =
      'En 5D vuelve a actuar el teorema de Hurwitz–Frobenius: cualquier intento de añadir un 5º eje l sin saltar a 8D (octoniones) rompe la asociatividad, introduce divisores de cero o destruye la norma multiplicativa.';
  } else if (commutative && associative && hasZeroDivisors) {
    summaryVerdict = `Álgebra ${dim}D conmutativa y asociativa válida, pero con divisores de cero (no es posible dividir por todos los elementos no nulos).`;
  } else if (!associative) {
    summaryVerdict = `Esta regla ${dim}D rompe la asociatividad: el orden de los paréntesis altera el resultado.`;
  } else {
    summaryVerdict = `Por el teorema de Hurwitz (1898), las únicas dimensiones con álgebra de división normada son 1, 2, 4 y 8 (nunca 3 ni 5).`;
  }

  return {
    dim,
    basisTriplesChecked: dim * dim * dim,
    commutative,
    nonCommutativePair,
    associative,
    associativeCounterexample,
    multiplicativeNorm,
    maxNormError,
    hasZeroDivisors,
    zeroDivisorExample,
    summaryVerdict,
  };
}

/** Project a 3D, 4D, or 5D vector smoothly onto 3D display coordinates (Real, i, j) + oblique folds for k and l */
export function projectHyperTo3D(v: HyperVec): Vec3 {
  const a = v[0] ?? 0;
  const b = v[1] ?? 0;
  const c = v[2] ?? 0;
  const d = v[3] ?? 0; // 4th axis k folded diagonally
  const e = v[4] ?? 0; // 5th axis l folded diagonally
  return [
    a + d * 0.55 - e * 0.45,
    b + d * 0.55 + e * 0.45,
    c + d * 0.55 - e * 0.55,
  ];
}
