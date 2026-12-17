# Validación de MBAI Native 2.0.1

Revisión: 17/12/2026. Trabajo sobre la copia original de Documentos y la rama mbai-doctrina-viva-2026. PR: https://github.com/lbt00001-beep/mbainative-website/pull/41. Se mantiene borrador; no se fusiona ni se despliega.

## Resultados locales

| Comprobación | Resultado |
|---|---|
| Instalación limpia npm ci | Aprobada; npm-ci.log |
| Lint, sin avisos permitidos | Aprobado; lint.log |
| TypeScript sin emisión | Aprobado; typecheck.log |
| Pruebas automatizadas | 199 aprobadas, 0 fallos; test.log |
| npm audit, incluidas dependencias de desarrollo | 0 vulnerabilidades; npm-audit-after.json |
| Navegador | 78 entradas × escritorio y móvil = 156 casos |
| axe WCAG 2 A/AA y 2.1 A/AA | 0 infracciones detectadas en los estados comprobados |
| Errores JS y desbordamiento de página | 0 en los 156 casos finales |
| Interacciones | 19 escenarios aprobados en total; browser-interactions.json |
| Enlaces locales renderizados | 88 rutas o descargas accesibles; internal-link-checks.json |
| Biblioteca y escuelas | 46 URL: 41 respuestas 2xx/3xx; 5 bloqueos 403 documentados |
| Narración pública | 69 páginas, 1.676 fragmentos; assistant-prepare.log |

Los informes de navegador incluyen estados de error HTML exportados que se sirven como archivos 200. No se confunden con enlaces rotos. Axe marca comprobaciones incompletas que requieren juicio manual; el resultado no es una certificación universal de accesibilidad ni cubre todos los estados posibles de cada aplicación. Se inspeccionaron las capturas de las 78 entradas en ambos tamaños y se volvieron a capturar los defectos corregidos.

## Compilación y CI

El primer commit de esta iteración, 56f34106dce1bee01d5f1ee0fc90c58bccb8f88b, supera en Linux instalación, lint, tipos, pruebas, build standalone completo y auditoría: https://github.com/lbt00001-beep/mbainative-website/actions/runs/50104406890. El último commit debe comprobarse en https://github.com/lbt00001-beep/mbainative-website/pull/41/checks; la entrega final registra su resultado.

El sandbox Windows produce EPERM al crear directorios desde subprocesos y al copiar concurrentemente el empaquetado standalone. Con MBAI_BUILD_IN_PROCESS=1 se completan compilación, tipos y generación estática, pero esa ejecución local no se presenta como un build completo aprobado. build.log conserva el fallo. La CI Linux valida el build completo. El build inicial mide 103 kB compartidos de First Load JS, 106 kB en las páginas principales y 112 kB en laboratorios; no son mediciones Lighthouse ni Core Web Vitals de producción.

La limpieza de checkout advierte sobre un gitlink histórico sin entrada .gitmodules. No impide validar; se conserva el artefacto y no se inventa una URL de origen. Actions checkout y setup-node se actualizan a v6 con Node 24.

## Reproducir

Desde app: npm ci; npm run lint; npm run typecheck; npm test; npm run build; npm audit --audit-level=low. Ejecutar por separado, sin ocultar códigos de salida. En Windows, TEMP y TMP pueden apuntar a una carpeta de trabajo autorizada para las pruebas de escritura atómica.

Para el navegador, arrancar en local con MBAI_DEV=1, ELECTORAL_DATA_DIR a una carpeta temporal autorizada y ELECTORAL_PUBLIC_ORIGIN=http://127.0.0.1:3007; ejecutar npm run dev -- --hostname 127.0.0.1 --port 3007. No usar almacenamiento productivo para QA.

Los scripts scripts/qa-browser.mjs y scripts/qa-interactions.mjs aceptan la URL local como primer argumento. Requieren Playwright externo al árbol de producción: PLAYWRIGHT_MODULE puede ser su importación file:// absoluta; CHROME_PATH el ejecutable instalado. Para la captura, definir QA_OUTPUT a una carpeta temporal y AXE_PATH a axe-core 4.11.0 (SHA-256 e9e5863c33a874f09bc01acd9234b7e3c871479f5eef8802fa582544465e6d01). QA_ROUTES permite una matriz JSON de rutas; QA_SETTLE_MS controla la espera por contenido asíncrono (9.000 ms por defecto). QA_INTERACTIONS_OUTPUT define el JSON de interacciones. La inyección de axe usa bypass de CSP únicamente en el contexto de QA del Observatorio; la política de la aplicación permanece intacta. Las pruebas de voz usan un stub del navegador y no consumen servicios de pago.

## Alcance editorial y servicios externos

La investigación se corta el 17 de diciembre de 2026: no anticipa las publicaciones del resto del mes. Se conservan las formulaciones y autorías históricas, con una capa revisada de 20 principios y 4 propuestas nuevas. Las 240 horas y la evaluación son un diseño docente propuesto, sin atribuir acreditación.

La pasada general de 187 enlaces externos renderizados obtuvo 158 respuestas HEAD 2xx/3xx y 29 incidencias de acceso: 401 de aplicaciones protegidas, 405 que rechazan HEAD, 403 de protección automatizada o tiempos de espera. Se corrigió el único 404 identificado (precios de OpenAI) y se comprobó su nuevo acceso oficial. Las fuentes científicas y escuelas se revisaron además mediante sus publicaciones primarias; source-http-checks.json separa disponibilidad técnica de respaldo editorial. El acceso a un enlace no prueba una afirmación. No se certifican íntegramente vídeos, herramientas y bases externas históricas.

El contraste, responsive, idioma, SEO, voz y dependencias se revisan dentro de este alcance. No se ha realizado una prueba de penetración, una validación de acreditación ni una prueba real de servicios que requieren credenciales.
