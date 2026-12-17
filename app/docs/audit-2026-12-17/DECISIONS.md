# MBAI Native 2.0.1 · decisiones y alcance

Fecha de corte: 17 de diciembre de 2026. Repositorio original de Documentos, rama mbai-doctrina-viva-2026, PR 41. No se fusiona ni se despliega en producción.

- Conservar los veinte principios históricos y la autoría documentada de los ocho originales de Luis Benedicto Tuzón; enlazar commits d160c53 y 1ab2002 y mostrar la formulación previa en detalles. Las asociaciones históricas con expertos no prueban autoría ni adhesión.
- Añadir cuatro hipótesis MBAI (21–24) sobre vigencia de permisos, mantenimiento del conocimiento, aprendizaje y cartera de pruebas. Identificarlas como propuestas, no resultados científicos.
- Currículo propuesto de 240 horas, seis módulos con cuatro unidades, ejercicios, bibliografía, rúbricas, autoevaluación y defensa final. Las horas y el umbral 70/100 son decisiones de diseño. No se atribuye acreditación ni equivalencia ECTS.
- Tres motores de simulación separados de la interfaz, con pruebas de coste completo, revisión, excepciones, presupuesto, parada y reserva de acciones. Ninguna herramienta ejecuta operaciones reales.
- Inglés completo para el núcleo nuevo: portada, doctrina, principios revisados, currículo, investigación, escuelas y laboratorios. Navegación, idioma HTML, canonical, hreflang, sitemap y narrador adaptados. El archivo histórico permanece en español, identificado con lang=es. Las aplicaciones y páginas históricas no traducidas conservan su idioma y se etiquetan al enlazarlas desde inglés.
- Comparación intencional de diez instituciones, con fuentes oficiales. Diferenciar MBA, especialidad, curso y cartera ejecutiva. No es ranking ni evaluación causal de calidad o empleabilidad. No publicar precios cambiantes.
- Sustituir cifras sectoriales sin fuente precisa y citas sin documento por hipótesis didácticas con controles y métricas. El historial Git conserva los textos previos. Corregir perfiles biográficos para evitar inventores individuales, hipérboles y cargos cambiantes sin revisión.
- No se cambia el modelo de creación de aplicaciones existentes. El sitio carece de modelo de creación documentado: usar exactamente «modelo de IA desconocido» en el crédito, versión 2.0.1, año 2026. Conservar los 25 créditos propios del catálogo.
- Mantener la instantánea electoral revisada en LF: el SHA-256 coincide con el blob original; .gitattributes evita cambios de bytes al clonar en Windows. No se cambian datos ni estimaciones electorales.
- Actualizar solo dependencias compatibles con los rangos existentes mediante npm audit fix; registrar antes y después.
- Excluir social-content.json del diff del PR, restaurando su contenido de la base común 3608850. Así GitHub puede conservar las actualizaciones automáticas posteriores de master al evaluar el PR, sin conflictos recurrentes y sin fusionar master. El contenido generado no es una modificación doctrinal.
- El sandbox de Windows bloquea escrituras de subprocesos de compilación y algunas copias concurrentes del empaquetado standalone. Se mantiene una opción de compilación en el proceso principal para QA; el resultado completo de build se valida también en Linux CI. Nunca marcar una compilación parcial como aprobada.

## Inventario y límites de la auditoría

El inventario inicial registra 1.340 elementos y 95.970.204 bytes, 42 páginas Next.js y 1.870 URL únicas extraídas de código, datos y documentos. Incluye aplicaciones integradas y material histórico. Una URL encontrada no equivale a una referencia editorial ni su respuesta HTTP prueba una afirmación. Los informes distinguen inventario, enlace accesible, revisión editorial y evidencia de resultados. La biblioteca MBAI y los programas comparados tienen revisión específica; las aplicaciones heredadas e integraciones de terceros requieren sus propias auditorías temáticas. No se certifica el contenido de cada documento, vídeo o servicio externo.

Los resultados de pruebas, accesibilidad y capturas se documentan aparte al finalizar la iteración. Las comprobaciones que requieran credenciales de servicios externos no se simulan como superadas.

## Integraciones y correcciones finales

La capa de accesibilidad del sitio (public/integration-accessibility.mjs y su configuración) modifica contraste, etiquetas y distribución de las entradas HTML que se midieron. No recompila los motores ni altera sus cálculos, datos o modelos de creación. Su versión es la del sitio 2.0.1; la versión del artefacto integrado conserva su significado. El Observatorio Electoral recibe únicamente una regla de distribución de botones desde la ruta anfitriona. Los tres componentes nativos modificados sí tienen parche propio: Buscador 1.0.1, Inversión Fundamentales 0.0.2 y TradingAlpha 1.1.2. Se preserva el crédito de creación de cada uno.

El despliegue móvil de elecciones y PlanPro sitúa su navegación encima del contenido; las tablas extensas tienen regiones con desplazamiento y foco. Se retrasa la inserción de la barra y el narrador hasta después de la hidratación para evitar React 418. LocaleSync y Footer siguen el cambio de ruta del cliente, conservando el idioma correcto tras alternar ES/EN.

Se incorporan 69 guías narrativas. Las instrucciones de las integraciones se limitan a orientación pública: no leen formularios ni narran datos privados del visitante. El modo inglés selecciona voces inglesas y SSML en-GB. Las rutas que solo reciben CSS, sin cambios semánticos, conservan sus ayudas existentes.

El enlace histórico openai.com/pricing se conserva en los datos originales; la interfaz ofrece acceso vigente a developers.openai.com/api/docs/pricing, verificado el 17/12/2026. Esto no valida las antiguas afirmaciones de coste. Se sustituye un avatar inexistente por un pictograma neutro, sin inventar una fotografía.
