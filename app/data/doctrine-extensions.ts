// MBAI proposals from v2.0.1 and 2026-12-25. Not findings attributed to the cited authors.
export const DOCTRINE_EXTENSIONS = [
  {
    "id": 21,
    "title": {
      "es": "El permiso caduca con la evidencia",
      "en": "Permissions expire with their evidence"
    },
    "thesis": {
      "es": "La autorización de un agente debe revisarse cuando cambian modelo, datos, herramienta, volumen o contexto. Una prueba antigua no autoriza automáticamente una versión nueva.",
      "en": "Review agent authorisation when models, data, tools, volume or context change. Old tests do not automatically authorise a new version."
    },
    "test": {
      "es": "Cambiar una versión en sandbox y exigir regresión antes de recuperar permisos.",
      "en": "Change a version in a sandbox and require regression testing before restoring permissions."
    },
    "metric": {
      "es": "Permisos con pruebas vigentes y tiempo hasta revocación.",
      "en": "Permissions backed by current tests and time to revocation."
    },
    "refs": [
      "nist",
      "metr2"
    ]
  },
  {
    "id": 22,
    "title": {
      "es": "El conocimiento tiene mantenimiento",
      "en": "Knowledge requires maintenance"
    },
    "thesis": {
      "es": "Toda fuente operativa necesita propietario, versión y criterio de caducidad; acumular documentos sin revisión aumenta el riesgo de decisiones desactualizadas.",
      "en": "Every operational source needs an owner, version and expiry policy; accumulating unreviewed documents increases stale-decision risk."
    },
    "test": {
      "es": "Introducir dos políticas contradictorias y comprobar que el sistema solicita resolución.",
      "en": "Introduce contradictory policies and verify that the system requests resolution."
    },
    "metric": {
      "es": "Fuentes vigentes, contradicciones resueltas y decisiones con procedencia.",
      "en": "Current sources, resolved contradictions and decisions with provenance."
    },
    "refs": [
      "nist",
      "security"
    ]
  },
  {
    "id": 23,
    "title": {
      "es": "Aprender forma parte del resultado",
      "en": "Learning is part of the outcome"
    },
    "thesis": {
      "es": "Una mejora de producción puede deteriorar la capacidad de aprender. Evaluar desempeño asistido y capacidad humana independiente antes de ampliar.",
      "en": "Output improvements can erode learning. Evaluate assisted performance and independent human capability before scaling."
    },
    "test": {
      "es": "Añadir una prueba sin IA después del piloto y comparar retención de conocimientos.",
      "en": "Add an unassisted test after the pilot and compare knowledge retention."
    },
    "metric": {
      "es": "Calidad asistida, retención y capacidad de resolver excepciones sin IA.",
      "en": "Assisted quality, retention and unassisted exception handling."
    },
    "refs": [
      "support",
      "teammate",
      "ilo"
    ]
  },
  {
    "id": 24,
    "title": {
      "es": "La estrategia mantiene una cartera de pruebas",
      "en": "Strategy maintains an evidence portfolio"
    },
    "thesis": {
      "es": "Asignar recursos entre hipótesis, pilotos y procesos validados. Cada inversión necesita umbral de valor, evidencia de calidad y opción de detenerse.",
      "en": "Allocate resources across hypotheses, pilots and validated processes. Each investment needs a value threshold, quality evidence and an option to stop."
    },
    "test": {
      "es": "Comparar tres iniciativas con la misma rúbrica y retirar una que no cumple sus umbrales.",
      "en": "Compare three initiatives using one rubric and retire one that fails its thresholds."
    },
    "metric": {
      "es": "Valor realizado, capital comprometido y coste de iniciativas abandonadas.",
      "en": "Realised value, committed capital and cost of abandoned initiatives."
    },
    "refs": [
      "roi",
      "macro",
      "frontier"
    ]
  },
  {
    "id": 25,
    "title": {"es":"La resiliencia es una condición de la autonomía","en":"Resilience is a condition for autonomy"},
    "thesis": {"es":"Delegar a agentes exige poder contener daños y recuperar operaciones dentro de límites acordados. La IA defensiva no recibe autoridad ilimitada: identidad, mínimo privilegio, segmentación, verificación independiente, parada y restauración probada preceden a la ampliación. Presupuestar también el coste de proteger y recuperar el proceso.","en":"Delegation to agents requires damage containment and recovery within agreed limits. Defensive AI is not granted unrestricted authority: identity, least privilege, segmentation, independent verification, stop and tested recovery precede scaling. Budget for protection and recovery as well."},
    "test": {"es":"En un entorno aislado con datos sintéticos, simular una orden ilegítima, pérdida del proveedor y falso positivo. Comprobar bloqueo, revocación, restauración desde copia verificada y autorización humana para reanudar.","en":"In an isolated environment with synthetic data, simulate an illegitimate instruction, vendor outage and false positive. Verify blocking, revocation, recovery from verified backup and human approval to resume."},
    "metric": {"es":"Acciones no autorizadas, tiempo hasta contener y recuperar, pérdidas máximas de datos, falsos bloqueos y coste total por resultado aceptado.","en":"Unauthorised actions, time to containment and recovery, maximum data loss, false blocks and full cost per accepted outcome."},
    "refs": ["nadellaCyber","csf","security","nist"]
  }
] as const;
