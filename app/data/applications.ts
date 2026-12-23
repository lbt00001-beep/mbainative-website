export const categorias = [
  {
    id: "finanzas",
    nombre: "Finanzas",
    icono: "📊",
    descripcion: "Herramientas de análisis financiero y estimación de inversiones",
    apps: [
      {
        nombre: "PensionesLab España — Sostenibilidad de las Pensiones (2026–2070)",
        descripcion: "Estudio completo y simulador interactivo de la Seguridad Social española: cuentas en miles de millones de €, regla de gasto del 13,3% del PIB, impacto del Baby Boom hasta 2070, calculadora por tramos salariales (MEI, destope y Cuota de Solidaridad) y simulador de Cuentas Nocionales (modelo sueco). Incluye pop-ups explicativos y Ayuda.",
        url: "/pensiones-sostenibilidad/index.html",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Observatorio CCAA — España en perspectiva",
        descripcion: "Compara las 17 comunidades autónomas con fuentes oficiales: gasto por habitante, sanidad, educación, protección social, contexto territorial e Índice General con pesos editables. Incluye medias, series históricas, descargas y Ayuda detallada.",
        url: "/observatorio-ccaa/index.html",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "España vs UE — Dashboard",
        descripcion: "Comparativa macro y microeconómica de los 27 países de la Unión Europea. Evolución histórica de 25 años e índice ISCB.",
        url: "/aplicaciones/comparativa-ue",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Inversión con Fundamentales",
        descripcion: "Analiza los fundamentales de un ticker y estima su potencial de inversión.",
        url: "/aplicaciones/inversion-fundamentales",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "TradingAlpha — Suite Inversiones Pro",
        descripcion: "Terminal institucional: velas interactivas, radar Snowflake de 5 ejes, DCF con margen de seguridad, DuPont, auditoría contable Piotroski/Altman Z, pulso de sentimiento de mercado y tesis con IA.",
        url: "/aplicaciones/tradingalpha",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Correlaciones Financieras",
        descripcion: "Analiza correlaciones entre activos financieros para optimizar carteras.",
        url: "https://correlaciones-finanzas-mbai.web.app",
        tipo: "externo",
        estado: "disponible"
      },
      {
        nombre: "Dashboard Economía España",
        descripcion: "Cuadro de mando integral con IA para analizar la economía en tiempo real (PIB, Paro, ESIOS).",
        url: "https://dashboard-economia-mbai.web.app",
        tipo: "externo",
        estado: "disponible"
      },
      {
        nombre: "Monitor de Futuros Líquidos",
        descripcion: "Observa futuros de índices, bonos, materias primas y divisas. Detecta anomalías, genera señales y simula operaciones en tiempo real.",
        url: "/aplicaciones/futuros",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "CasaCalc — Comprar vs Alquilar",
        descripcion: "Dashboard interactivo para analizar el coste real de comprar vivienda en España: hipoteca, impuestos, coste de oportunidad frente a inversiones alternativas, simulador de reventa y análisis de inversión para alquilar.",
        url: "https://casacalc-mbai.web.app",
        tipo: "externo",
        estado: "disponible"
      }
    ]
  },
  {
    id: "lengua",
    nombre: "Lengua",
    icono: "📝",
    descripcion: "Herramientas de corrección y análisis lingüístico",
    apps: [
      {
        nombre: "Corrector Ortotipográfico RAE",
        descripcion: "Corrige documentos Word (.docx) siguiendo las normas de la Real Academia Española.",
        url: "/aplicaciones/corrector-rae",
        tipo: "interno",
        estado: "disponible"
      }
    ]
  },
  {
    id: "sondeos",
    nombre: "Sondeos",
    icono: "🗳️",
    descripcion: "Herramientas de auditoría demoscópica, análisis electoral y estimación reproducible de voto",
    apps: [
      {
        nombre: "Huelga General 11N — Seguimiento por provincias",
        descripcion: "Mapa interactivo de la huelga general del 11 de noviembre de 2026 en las 52 provincias: seguimiento según sindicatos y patronales, manifestaciones, detenidos y una estimación propia del seguimiento real. Cada ficha enlaza sus fuentes.",
        url: "/huelga-general-11n/index.html",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Observatorio Electoral",
        descripcion: "Sondeos contrastados, estimación ponderada, evolución del voto, proyección provincial y simulaciones de escaños. Incluye datos directos del CIS, fuentes y ayuda detallada.",
        url: "/aplicaciones/observatorio-electoral",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Compromisos PP 2026 — ¿Cumple el PP su programa?",
        descripcion: "Los 705 compromisos del programa electoral del PP para el 29-N, ordenados por materia, con cita y página del PDF. Cuadro de mandos con el porcentaje cumplido, en marcha, parcial e incumplido de cada materia, un radar que revisa el BOE y la prensa cada vez que abres la app y verificación con IA.",
        url: "/aplicaciones/compromisos-pp",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Programas Electorales 2026 — Cuadro de Mandos",
        descripcion: "Desglose temático cuantificado, comparativa artículo a artículo, buscador multiprograma y encuesta de afinidad programática para las Generales 2026 con exportación a PDF y Excel.",
        url: "/aplicaciones/elecciones-generales-2026",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Voto 23J — Radiografía Electoral y Brújula Parlamentaria",
        descripcion: "Auditoría de programas, promesas cumplidas e incumplimientos de las elecciones de julio 2023. Test de afinidad de 21 preguntas con puntuación de 0 a 10 para los 11 partidos (incluyendo economía, modelo territorial, aborto y derechos), y 10 razones para votar a cada fuerza política.",
        url: "/aplicaciones/voto-23j",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "CIS Abierto & Transparente — Auditoría Demoscópica y D'Hondt",
        descripcion: "Plataforma de auditoría sobre ficheros oficiales del CIS (multi_a.xlsx). Calibración por recuerdo válido 23J (BOE) con Factor K, matrices de transferencia empíricas (RV EG23), proyección D'Hondt de 350 escaños en las 52 circunscripciones con horquillas IC 95% y guía didáctica.",
        url: "/cis-transparente/index.html",
        tipo: "externo",
        estado: "disponible"
      }
    ]
  },
  {
    id: "prensa",
    nombre: "Prensa & Opinión Pública",
    icono: "📰",
    descripcion: "Herramientas de inteligencia informativa, monitorización de opinión pública y análisis periodístico",
    apps: [
      {
        nombre: "Escrutador de Artículos — Verificación y calidad periodística",
        descripcion: "Analiza un artículo por enlace, PDF (incluso escaneado) o texto: verifica sus hechos con fuentes externas y valora su calidad según su género, con nota de fiabilidad, nota de calidad y acciones editoriales para mejorarlo. Analiza lotes de artículos, compáralos y elige la IA por coste. Usa tu clave de OpenRouter.",
        url: "https://escrutador.mbainative.com",
        tipo: "externo",
        estado: "disponible"
      },
      {
        nombre: "OpinionPulse AI — Inteligencia de Opinión & Polarización",
        descripcion: "Monitor en tiempo real de sentimiento y controversia en Reddit, Prensa y Redes. Ponderación contextual bayesiana, detección de polarización bimodal e informes ejecutivos con IA.",
        url: "https://opinionpulse-ai.vercel.app",
        tipo: "externo",
        estado: "disponible"
      },
      {
        nombre: "Prensa Resumen MBAI",
        descripcion: "Unidad de inteligencia que escanea 50 medios internacionales en tiempo real, filtra noticias por tema y genera informes estratégicos con análisis de narrativa, sesgos y silencios.",
        url: "https://prensa-resumen-mbai-2266.web.app/",
        tipo: "externo",
        estado: "disponible"
      }
    ]
  },
  {
    id: "video-audio",
    nombre: "Video/Audio",
    icono: "🎬",
    descripcion: "Herramientas de creación de contenido audiovisual con IA",
    apps: [
      {
        nombre: "FotoAI Studio — Fotos y clips de vídeo",
        descripcion: "Combina fotos y clips de vídeo, recorta las escenas, añade música y frases, y exporta tu montaje. Tus archivos se procesan en tu dispositivo.",
        url: "https://fotoai-studio-mbai.web.app",
        tipo: "externo",
        estado: "disponible"
      },
      {
        nombre: "Restaurador Super 8 — Películas de 8 mm",
        descripcion: "App gratuita para Windows que limpia polvo y rayas, estabiliza, corrige parpadeo y color, y mejora resolución y fluidez con IA las películas Super 8 y 8 mm digitalizadas. Funciona en tu ordenador, con o sin GPU.",
        url: "/restaurador-super8/index.html",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Subtly Doblaje 3 — Transcripción, subtítulos y doblaje local",
        descripcion: "Aplicación gratuita para Windows que transcribe, traduce, subtitula y dobla vídeos conservando la música y el sonido ambiente originales, incluso con tu propia voz. Todo en local, sin APIs ni costes por minuto.",
        url: "/subtly-doblaje/index.html",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "EditorGravity — Del libro al documental",
        descripcion: "Convierte un libro o un documento en un documental narrado: guion, voz, música original, planos generados con IA (Muse, Google Flow o Colab), montaje con títulos y créditos, y comprobación final. Incluye un documental de 5 minutos de ejemplo.",
        url: "/editorgravity/index.html",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Scriptorium Studio — Vídeo editorial y tipografía cinética",
        descripcion: "Convierte textos, PDFs, DOCX o URLs en vídeos MP4 1080p a 60 fps con 6 estilos cinematográficos y diseño sonoro procedural. Versión portable gratuita para Windows con modo autónomo local sin API.",
        url: "/scriptorium-studio/index.html",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Avatar de Voz Excelente — Clonación y masterización vocal",
        descripcion: "Captura tu voz con 12 frases guiadas, modúlala con estilo profesional sin perder tu identidad y entrega locuciones masterizadas en WAV 24 bits o MP3 (Chatterbox, Praat y Pedalboard) 100 % en tu PC.",
        url: "/avatar-voz/index.html",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "YouTube · Audio y Transcripción (Extensión Chrome)",
        descripcion: "Convierte cualquier vídeo de YouTube en un podcast MP3 y exporta sus subtítulos o transcripción local (faster-whisper) a PDF o TXT con un solo clic desde Google Chrome.",
        url: "/youtube-audio/index.html",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "YouTube Playlist to NotebookLM (Extensión Chrome)",
        descripcion: "Extrae al instante todos los vídeos de una playlist de YouTube (100+ vídeos con auto-scroll) y crea automáticamente un cuaderno en Google NotebookLM con todas sus transcripciones como fuentes.",
        url: "/playlist-notebooklm/index.html",
        tipo: "interno",
        estado: "disponible"
      }
    ]
  },
  {
    id: "simulaciones",
    nombre: "Simulaciones",
    icono: "🌍",
    descripcion: "Simuladores interactivos de historia, demografía y ciencia",
    apps: [
      {
        nombre: "Evolución Demográfica Humana",
        descripcion: "Visualiza 300.000 años de historia: de 2 humanos a 8.100 millones, con migraciones, genética y crecimiento poblacional.",
        url: "/evolucion/index.html",
        tipo: "externo",
        estado: "disponible"
      },
      {
        nombre: "Análisis Político",
        descripcion: "Simulador de inteligencia que modela situaciones políticas nacionales e internacionales como juegos estratégicos, calculando los escenarios más probables con Teoría de Nash e IA.",
        url: "https://analisis-politico.vercel.app/",
        tipo: "externo",
        estado: "disponible"
      }
    ]
  },
  {
    id: "investigacion-ia",
    nombre: "Investigación IA",
    icono: "🔬",
    descripcion: "Monitorización y análisis de las últimas investigaciones de los principales laboratorios de inteligencia artificial",
    apps: [
      {
        nombre: "AI Research Radar",
        descripcion: "Dashboards interactivos con las investigaciones más recientes de Anthropic, OpenAI, Google y Microsoft. Vista detallada de artículos en español con gráficos y análisis.",
        url: "https://ai-research-radar-mbai.web.app/",
        tipo: "externo",
        estado: "disponible"
      },
      {
        nombre: "Comparador de Benchmarks de IA",
        descripcion: "Comparativa visual y detallada de rendimiento y costes de los modelos de IA en 2026, con resúmenes didácticos e informes descargables.",
        url: "/benchmarks-ia/index.html",
        tipo: "externo",
        estado: "disponible"
      }
    ]
  },
  {
    id: "aplicaciones-con-acreditacion",
    nombre: "Aplicaciones con acreditación",
    icono: "🏅",
    descripcion: "Aplicaciones con trazabilidad, controles y evidencias profesionales documentadas.",
    apps: [
      {
        nombre: "Aegis Security Intelligence",
        descripcion: "Dashboard profesional para analizar vulnerabilidades, superficie de ataque, configuración web e información interna autorizada, con evidencias y medidas de remediación.",
        url: "https://aegis.mbainative.com",
        tipo: "externo",
        estado: "disponible"
      }
    ]
  },
  {
    id: "educacion",
    nombre: "Educación",
    icono: "🎒",
    descripcion: "Estudio en casa con IA a partir del libro del alumno, y un curso práctico para aprender a usar la IA en 20 minutos al día",
    apps: [
      {
        nombre: "Pupitre",
        descripcion: "Los deberes, de otra manera: sube el libro de cada asignatura y Pupitre mide el nivel del alumno, le enseña con lecciones, tests, tarjetas y juegos, le ayuda con los deberes sin darle la solución y envía un informe semanal al profesor.",
        url: "https://pupitre-416251601036.europe-west1.run.app",
        tipo: "externo",
        estado: "disponible"
      },
      {
        nombre: "Aprende IA en sesiones de 20 minutos",
        descripcion: "Curso práctico y gratuito: 20 fichas de 20 minutos, una al día, para aprender a usar la IA haciendo ejercicios reales, con reloj, comprobaciones, cuaderno personal y seguimiento del progreso.",
        url: "/curso-ia/index.html",
        tipo: "interno",
        estado: "disponible"
      }
    ]
  },
  {
    id: "ventas",
    nombre: "Ventas",
    icono: "🎯",
    descripcion: "Herramientas de coaching, entrenamiento comercial y análisis de llamadas B2B",
    apps: [
      {
        nombre: "Coach Comercial IA",
        descripcion: "Entrena comerciales con simulaciones guiadas por IA, analiza llamadas reales con scorecard automático (discovery, valor, objeciones, cierre) y haz seguimiento individual por vendedor.",
        url: "https://coach-comercial-ia-416251601036.europe-west1.run.app",
        tipo: "externo",
        estado: "disponible"
      }
    ]
  },
  {
    id: "product-multi",
    nombre: "Aplicaciones que multiplican tu productividad",
    icono: "🚀",
    descripcion: "Soluciones avanzadas de inteligencia artificial para optimizar tus procesos de revisión, análisis y trabajo diario.",
    apps: [
      {
        nombre: "Buscador Segunda Mano (Wallapop, Milanuncios y Vinted)",
        descripcion: "Búsqueda multitienda simultánea con coincidencia exacta (sin aproximaciones como 3060/3070 al buscar 3090), ordenación por precio, cercanía a Madrid y fecha del anuncio.",
        url: "/aplicaciones/buscador-segundamano",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Generador Autónomo de Masterclass (MBAI Presenter)",
        descripcion: "Introduce un tema o sube un PDF y la IA investigará, redactará el guion y las notas del orador, buscará ilustraciones y generará una presentación visual interactiva. 100% en tu navegador.",
        url: "https://presentador-masterclass-mbai.web.app",
        tipo: "externo",
        estado: "disponible"
      },
      {
        nombre: "Analizador Profesional de Contenidos",
        descripcion: "Convierte videos de YouTube, PDFs, DOCX, articulos y libros en informes profesionales con ideas numeradas, visuales, conclusiones, aplicaciones derivadas y prompts listos para Codex, Claude o Gemini.",
        url: "https://analizador-de-temas-416251601036.europe-west1.run.app",
        tipo: "externo",
        estado: "disponible"
      },
      {
        nombre: "Detector de Textos IA (Doctrina MBAI)",
        descripcion: "Analiza cualquier fragmento de texto para determinar mediante 10 vectores lingüísticos si ha sido escrito por un humano o generado por Inteligencia Artificial.",
        url: "https://detector-textos-ia-mbai.web.app",
        tipo: "externo",
        estado: "disponible"
      },
      {
        nombre: "QR Poster Studio",
        descripcion: "Genera carteles profesionales con código QR listos para imprimir. 6 estilos prediseñados, colores personalizables, logo drag & drop y exportación en PNG y PDF de alta resolución.",
        url: "https://qr-poster-mbai.web.app",
        tipo: "externo",
        estado: "disponible"
      },
      {
        nombre: "PlanPro Marketing",
        descripcion: "Crea un Plan de Marketing profesional con diagnóstico, buyer personas, estrategia omnicanal, objetivos SMART, presupuesto, simulación IA y documento final en DOCX o PDF.",
        url: "/plan-de-marketing/index.html",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "MarkItDown",
        descripcion: "Conversor universal. Sube PDFs, documentos de Office, imágenes o audios y extrae su texto limpio en Markdown al instante de forma totalmente privada.",
        url: "https://markitdown-1zg1.vercel.app",
        tipo: "externo",
        estado: "disponible"
      }
    ]
  },
  {
    id: "ia-personal",
    nombre: "IA Personal",
    icono: "🧠",
    descripcion: "Clones virtuales y asistentes de IA personalizados que aprenden tu personalidad",
    apps: [
      {
        nombre: "Clonify — Clon Virtual Interactivo",
        descripcion: "Crea un clon virtual de tu personalidad que aprende de tus WhatsApp, Gmail y Calendar. Conversa por voz o texto con tu clon, que responde en tu estilo y con tu tono. 100% privado en tu navegador.",
        url: "https://clonify-dashboard.web.app",
        tipo: "externo",
        estado: "disponible"
      }
    ]
  },
  {
    id: "ideas-intuiciones",
    nombre: "Ideas e Intuiciones (Ciencia y Filosofía)",
    icono: "✦",
    descripcion: "Laboratorios interactivos para poner a prueba intuiciones propias en matemáticas, física, cosmología y filosofía, con cámara lenta, narrador en directo y ayuda a nivel de Bachillerato",
    apps: [
      {
        nombre: "Portal de Ideas e Intuiciones",
        descripcion: "Espacio abierto para explorar hipótesis propias por disciplinas (Matemáticas, Física, Cosmología y Filosofía), contrastarlas con ecuaciones explícitas y probarlas en laboratorios interactivos.",
        url: "/intuiciones",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Números en 3D, 4D (Cuaterniones) y 5D",
        descripcion: "Laboratorio hipercomplejo a cámara lenta con narrador en vivo: conmuta entre 3D, 4D y 5D, edita la tabla de Cayley y comprueba en los 27, 64 y 125 triples el teorema de Hurwitz–Frobenius.",
        url: "/intuiciones/numeros-3d",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Física Relacional — El tiempo como medida del cambio",
        descripcion: "Simulador a cámara lenta con narrador en vivo que elimina la variable tiempo t mediante diferenciales entre magnitudes observables (dx/dy) y demuestra su invariancia con la prueba del «Reloj de goma».",
        url: "/intuiciones/fisica-relacional",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Ecuación de Onda Cuántica sin Tiempo (Page–Wootters)",
        descripcion: "Reescribe la ecuación de Schrödinger eliminando t (iℏω ∂Ψ/∂θ = Ĥ_S Ψ): muestra el mapa 2D congelado del universo |Ψ(x, θ)|², la onda condicionada a cámara lenta y el efecto de un reloj cuántico finito.",
        url: "/intuiciones/cuantica-sin-tiempo",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Materia Oscura y Radiación Ultra-Gamma",
        descripcion: "Laboratorio de Cosmología a cámara lenta: pon a prueba la hipótesis de partículas oscuras ~5× más pesadas, simula atenuadores de cascada (atmósfera Cherenkov, plomo y CMB) que rebajan la energía hasta luz visible y reconstruye E₀.",
        url: "/intuiciones/radiacion-oscura",
        tipo: "interno",
        estado: "disponible"
      },
      {
        nombre: "Gravedad Cuántica sin Tiempo con Materia Oscura 5×",
        descripcion: "Simulador a cámara lenta del Rebote Cuántico (Big Bounce / Wheeler–DeWitt) sin variable t: compara el tamaño mínimo del universo con y sin materia oscura 5×, el acoplamiento cuántico 25× y una posible quinta fuerza oscura.",
        url: "/intuiciones/gravedad-cuantica-oscura",
        tipo: "interno",
        estado: "disponible"
      }
    ]
  }
];
