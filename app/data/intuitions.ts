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
    titulo: 'Números en 3D, 4D (Cuaterniones) y 5D',
    subtitulo: '¿Qué ocurre si extendemos los complejos a 3D (i, j), saltamos a 4D (i, j, k) y probamos en 5D (i, j, k, l)?',
    tesis:
      'Por analogía con los números complejos en 2D, podemos añadir nuevos ejes imaginarios en 3D, 4D y 5D definiendo sus reglas de multiplicación para explorar qué problemas más complejos se pueden resolver en cada dimensión.',
    contraste:
      'El laboratorio conmuta entre 3D, 4D y 5D a cámara lenta con narrador en vivo: comprueba exactamente en los 27, 64 y 125 triples por qué 3D y 5D chocan con divisores de cero o pérdida de asociatividad, mientras 4D (cuaterniones ℍ) logra el milagro de la división exacta sacrificando solo la conmutatividad.',
    estado: 'activo',
    href: '/intuiciones/numeros-3d',
    fecha: '2026-12',
    etiquetas: ['3D · 4D · 5D', 'Cuaterniones ℍ', 'Tabla de Cayley', 'Teorema de Hurwitz'],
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
    id: 'cuantica-sin-tiempo',
    disciplina: 'fisica',
    titulo: 'Ecuación de Onda Cuántica sin variable tiempo (Page–Wootters)',
    subtitulo: '¿Cómo queda la ecuación de Schrödinger si quitamos t y expresamos la evolución mediante diferenciales entre dos variables físicas (x frente a θ)?',
    tesis:
      'Si el tiempo no existe como sustancia externa sino como relación entre cambios, incluso la ecuación de onda de la mecánica cuántica puede escribirse sin t: el universo compuesto (sistema + reloj físico) es estático y la evolución surge del cambio de la onda respecto a otro observable físico (∂Ψ/∂θ frente a ∂²Ψ/∂x²).',
    contraste:
      'El laboratorio visualiza el mecanismo real de Page–Wootters y la ecuación de Wheeler–DeWitt (Ĥ_total Ψ = 0): muestra en cámara lenta el mapa estático 2D |Ψ(x, θ)|² mientras la onda condicionada ψ(x|θ) oscila sin usar t, y permite probar la borrosidad cuántica cuando el reloj físico tiene niveles de energía finitos.',
    estado: 'activo',
    href: '/intuiciones/cuantica-sin-tiempo',
    fecha: '2026-12',
    etiquetas: ['Schrödinger sin t', 'Page–Wootters', 'Wheeler–DeWitt', 'Reloj cuántico'],
  },
  {
    id: 'radiacion-oscura',
    disciplina: 'cosmologia',
    titulo: 'Materia Oscura y Radiación Ultra-Gamma',
    subtitulo: '¿Y si la materia oscura estuviera formada por partículas ~5× más pesadas que emitieran radiación por encima de los gamma, reducible con filtros atenuadores?',
    tesis:
      'Dado que hay unas cinco veces más masa de materia oscura que de materia ordinaria, sus partículas podrían ser mucho más pesadas y energéticas, emitiendo radiación electromagnética a frecuencias tan altas (por encima de los gamma) que escaparan a nuestros sensores —salvo si diseñamos filtros atenuadores que rebajen su energía hasta hacerla visible.',
    contraste:
      'El laboratorio simula a cámara lenta un atenuador de cascada electromagnética (atmósfera Cherenkov, conversor de plomo/centelleador, fondo CMB y filtro óptico común) demostrando cómo rebajar 1 fotón ultra-gamma a millones de fotones visibles reconstruyendo su energía original E₀, y contrasta la hipótesis con la Materia Oscura Asimétrica (~5 GeV) y la estabilidad de halos.',
    estado: 'activo',
    href: '/intuiciones/radiacion-oscura',
    fecha: '2026-12',
    etiquetas: ['Materia Oscura', 'Ultra-Gamma', 'Cascada Cherenkov', 'Atenuador calorimétrico'],
  },
  {
    id: 'gravedad-cuantica-oscura',
    disciplina: 'cosmologia',
    titulo: 'Gravedad Cuántica sin Tiempo con Materia Oscura 5× (Rebote Cósmico)',
    subtitulo: '¿Qué ocurre en la ecuación atemporal de Wheeler–DeWitt si incluimos además la gravedad de una materia oscura 5× más pesada?',
    tesis:
      'Al sumar la materia oscura (~5,3× más densa y 5× más pesada por partícula) a la ecuación atemporal de la gravedad cuántica, el sector oscuro domina en un 84% la curvatura cuántica del espacio y modifica el radio mínimo del Rebote Cuántico (Big Bounce), además de multiplicar por 25× el acoplamiento gravitatorio individual.',
    contraste:
      'El simulador a cámara lenta compara el Rebote Cuántico a(φ) frente al reloj físico interno φ (sin t), contrastándolo con la singularidad clásica de Einstein, la curva sin materia oscura y una posible quinta fuerza oscura.',
    estado: 'activo',
    href: '/intuiciones/gravedad-cuantica-oscura',
    fecha: '2026-12',
    etiquetas: ['Gravedad Cuántica', 'Rebote Cósmico', 'Wheeler–DeWitt', 'Materia Oscura 5×'],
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
