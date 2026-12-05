export type IntuitionDisciplineId = 'matematicas' | 'fisica' | 'cosmologia' | 'filosofia';

export interface IntuitionDiscipline {
  id: IntuitionDisciplineId;
  nombre: string;
  resumen: string;
  acento: string;
  simbolo: string;
}

export interface IntuitionEntry {
  id: string;
  disciplina: IntuitionDisciplineId;
  titulo: string;
  subtitulo: string;
  tesis: string;
  contraste: string;
  estado: 'activo' | 'en-cuaderno';
  href?: string;
  fecha: string;
  etiquetas: string[];
}

export const INTUITION_DISCIPLINES: IntuitionDiscipline[] = [
  {
    id: 'matematicas',
    nombre: 'Matemáticas',
    resumen: 'Extensiones algebraicas, geometría en dimensiones superiores y estructuras numéricas experimentales.',
    acento: '#60a5fa',
    simbolo: '∑',
  },
  {
    id: 'fisica',
    nombre: 'Física',
    resumen: 'Relectura de magnitudes fundamentales, ecuaciones diferenciales sin tiempo externo y dinámica relacional.',
    acento: '#70dfc5',
    simbolo: '∂',
  },
  {
    id: 'cosmologia',
    nombre: 'Cosmología',
    resumen: 'Origen del cambio, flecha de la entropía, escala del universo y límites de lo observable.',
    acento: '#bba4fc',
    simbolo: '✦',
  },
  {
    id: 'filosofia',
    nombre: 'Filosofía',
    resumen: 'Epistemología de la ciencia, lenguaje matemático, conciencia y fronteras entre modelo y realidad.',
    acento: '#fbbf24',
    simbolo: 'Φ',
  },
];

export const INTUITION_ENTRIES: IntuitionEntry[] = [
  {
    id: 'numeros-3d',
    disciplina: 'matematicas',
    titulo: 'Números en tres dimensiones (a + bi + cj)',
    subtitulo: '¿Qué ocurre si extendemos los números complejos del plano 2D al espacio 3D añadiendo una nueva unidad j?',
    tesis:
      'Por analogía con los números complejos (que representan el plano con una parte real y otra con i), definir números tridimensionales con tres componentes —real, i y j— debería permitir abordar problemas espaciales más ricos si escogemos adecuadamente qué significa multiplicar por j.',
    contraste:
      'En el laboratorio interactivo puedes definir tu propia tabla de multiplicación para j, visualizar las transformaciones en 3D y comprobar en directo qué axiomas algebraicos se mantienen o se rompen —reviviendo el célebre problema de Hamilton que llevó a los cuaterniones 4D y al teorema de Frobenius.',
    estado: 'activo',
    href: '/intuiciones/numeros-3d',
    fecha: '2026-12',
    etiquetas: ['Álgebra 3D', 'Tabla de Cayley', 'Cuaterniones', 'Teorema de Frobenius'],
  },
  {
    id: 'fisica-relacional',
    disciplina: 'fisica',
    titulo: 'El tiempo como medida del cambio (Física Relacional)',
    subtitulo: 'Si el tiempo no es una sustancia sino una forma de medir el cambio, ¿podemos reescribir la física sin la variable t?',
    tesis:
      'Igual que el espacio permite medir dimensiones con distintas unidades de medida, el tiempo es únicamente una forma de medir el cambio. Podemos reformular la física tomando cada parámetro físico con su diferencial respecto a la magnitud que lo hace cambiar (dx/dy en lugar de dx/dt).',
    contraste:
      'El simulador elimina el parámetro t en sistemas reales (oscilador, caída gravitatoria y dos relojes acoplados) y demuestra con un «reloj de goma» que la curva relacional dx/dy es invariante aunque deformes arbitrariamente el paso del tiempo —conectando con Mach, Barbour y Rovelli.',
    estado: 'activo',
    href: '/intuiciones/fisica-relacional',
    fecha: '2026-12',
    etiquetas: ['Física sin t', 'Diferenciales dx/dy', 'Invariancia', 'Mecánica relacional'],
  },
  {
    id: 'cosmologia-entropia-cambio',
    disciplina: 'cosmologia',
    titulo: 'Relojes cósmicos, entropía y dirección del cambio',
    subtitulo: 'Cuaderno abierto para explorar cómo emerge la asimetría del cambio a escala cosmológica sin un reloj externo al universo.',
    tesis:
      'Si el universo entero no tiene un reloj exterior que marque segundos, toda noción de evolución cósmica debe surgir de correlaciones internas entre subsistemas y gradientes de entropía.',
    contraste:
      'Próximo laboratorio planificado: mapa interactivo de horizontes cosmológicos y relación entre expansión del factor de escala y entropía.',
    estado: 'en-cuaderno',
    fecha: 'Próximamente',
    etiquetas: ['Cosmología', 'Entropía', 'Escala cósmica'],
  },
  {
    id: 'filosofia-modelos-realidad',
    disciplina: 'filosofia',
    titulo: '¿Describimos la realidad o las unidades con que la medimos?',
    subtitulo: 'Cuaderno abierto sobre la frontera entre las herramientas matemáticas inventadas y las leyes físicas descubiertas.',
    tesis:
      'Muchas paradojas científicas nacen al confundir una coordenada útil de cálculo (como el tiempo absoluto o un sistema de ejes) con un objeto físico independiente.',
    contraste:
      'Próximo ensayo interactivo: análisis comparado entre realismo matemático, instrumentalismo y epistemología de las magnitudes físicas.',
    estado: 'en-cuaderno',
    fecha: 'Próximamente',
    etiquetas: ['Epistemología', 'Filosofía de la ciencia', 'Modelos'],
  },
];
