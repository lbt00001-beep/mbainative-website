// MBAI educational proposal, 2026-12-17. Workload and pass criteria are design choices, not accreditation.
export const CURRICULUM = [
  {
    "id": "fundamentos",
    "title": {
      "es": "0 · Fundamentos de decisión y sistemas",
      "en": "0 · Decision and systems foundations"
    },
    "competency": {
      "es": "Separar evidencia causal, correlación, predicción e hipótesis; medir incertidumbre y calidad.",
      "en": "Distinguish causal evidence, correlation, prediction and hypotheses; measure uncertainty and quality."
    },
    "units": [
      {
        "es": "Probabilidad, tasas base, muestreo, intervalos y sesgo de selección.",
        "en": "Probability, base rates, sampling, intervals and selection bias."
      },
      {
        "es": "Experimentos A/B, contrafactual, potencia y métricas de protección.",
        "en": "A/B experiments, counterfactuals, power and guardrail metrics."
      },
      {
        "es": "Modelos generativos, contexto, recuperación, herramientas y límites de benchmarks.",
        "en": "Generative models, context, retrieval, tools and benchmark limitations."
      },
      {
        "es": "Datos: procedencia, permisos, calidad, caducidad y trazabilidad.",
        "en": "Data: provenance, access, quality, expiry and traceability."
      }
    ],
    "exercise": {
      "es": "Con 100 expedientes sintéticos, diseña una muestra estratificada de 30: 20 habituales, 5 incompletos y 5 adversariales. Compara humano, regla y asistente con el mismo criterio de aceptación. No uses la muestra de prueba para ajustar instrucciones.",
      "en": "From 100 synthetic cases, design a stratified test set of 30: 20 routine, 5 incomplete and 5 adversarial. Compare human, rule and assistant using the same acceptance criterion. Keep the test set separate from prompt tuning."
    },
    "assessment": {
      "es": "Entregar protocolo preregistrado, diccionario de datos, resultados por estrato e intervalo de incertidumbre. Defender por qué el resultado puede no transferirse a otro proceso.",
      "en": "Submit a preregistered protocol, data dictionary, results by stratum and uncertainty interval. Defend why results may not transfer to another process."
    },
    "rubric": {
      "es": "Pregunta y línea base 25 · muestreo 25 · medición 30 · límites y réplica 20.",
      "en": "Question and baseline 25 · sampling 25 · measurement 30 · limitations and replication 20."
    },
    "refs": [
      "stats",
      "writing",
      "support",
      "frontier",
      "metr",
      "metr2"
    ],
    "question": {
      "es": "Si el asistente mejora el tiempo medio, ¿puede ampliarse sin medir calidad?",
      "en": "If the assistant reduces average time, can it be scaled without measuring quality?"
    },
    "answer": {
      "es": "No. Debe alcanzar el umbral de calidad, separar tipos de caso, contar retrabajo y estimar la incertidumbre antes de decidir.",
      "en": "No. It must meet the quality threshold, separate case types, count rework and estimate uncertainty before a decision."
    },
    "hours": 40,
    "guidedHours": 12,
    "practiceHours": 20,
    "readingHours": 8,
    "readingGuide": {
      "es": "Seleccionar muestreo, probabilidad e inferencia; después leer los diseños de dos estudios de productividad. Preparar una ficha de método y límites.",
      "en": "Select sampling, probability and inference; then read the designs of two productivity studies. Prepare a method and limitations sheet."
    }
  },
  {
    "id": "estrategia",
    "title": {
      "es": "1 · Estrategia, economía y empresa",
      "en": "1 · Strategy, economics and the firm"
    },
    "competency": {
      "es": "Construir una tesis de valor y una decisión de inversión que incluya alternativas y costes completos.",
      "en": "Build a value thesis and investment decision including alternatives and full costs."
    },
    "units": [
      {
        "es": "Microeconomía, costes de transacción, ventaja competitiva y dependencia de proveedores.",
        "en": "Microeconomics, transaction costs, competitive advantage and vendor dependency."
      },
      {
        "es": "Contabilidad: cuenta de resultados, balance, caja y capital circulante.",
        "en": "Accounting: income statement, balance sheet, cash and working capital."
      },
      {
        "es": "Finanzas: valor actual neto, coste de capital, escenarios y opciones de esperar.",
        "en": "Finance: net present value, cost of capital, scenarios and the option to wait."
      },
      {
        "es": "Economía de inferencia: entrada, salida, caché, reintentos, herramientas, supervisión, energía, protección, recuperación y pérdidas esperadas bajo escenarios.",
        "en": "Inference economics: input, output, caching, retries, tools, review, energy, protection, recovery and expected losses under scenarios."
      }
    ],
    "exercise": {
      "es": "Usa el laboratorio de costes con 1.000 expedientes al mes. Compara un proceso manual y uno híbrido; duplica intentos, reduce aceptación y añade amortización. Separa capacidad liberada y ahorro realizable de caja. Compara además los gastos incrementales de ciberdefensa y tres escenarios hipotéticos de pérdida; evita contar dos veces incidentes y retrabajo.",
      "en": "Use the cost lab with 1,000 monthly cases. Compare manual and hybrid processes; double attempts, reduce acceptance and add amortisation. Separate released capacity from realisable cash savings. Also compare incremental cyber defence expenses and three hypothetical loss scenarios; avoid double counting incidents and rework."
    },
    "assessment": {
      "es": "Memoria de inversión con estados financieros básicos, VAN a tres escenarios, presupuesto de riesgo y regla de abandono. Incluir tabla de sensibilidad y supuestos editables.",
      "en": "Investment memo with basic financial statements, NPV under three scenarios, risk budget and an abandonment rule. Include sensitivity analysis and editable assumptions."
    },
    "rubric": {
      "es": "Coherencia financiera 30 · alternativas 20 · sensibilidad 25 · decisión argumentada 25.",
      "en": "Financial consistency 30 · alternatives 20 · sensitivity 25 · reasoned decision 25."
    },
    "refs": [
      "economics",
      "accounting",
      "finance",
      "cost",
      "roi",
      "macro",
      "energy"
    ],
    "question": {
      "es": "¿Un ahorro de 200 horas equivale a reducir la nómina en 200 horas?",
      "en": "Does saving 200 hours mean reducing payroll by 200 hours?"
    },
    "answer": {
      "es": "No. Puede liberar capacidad sin reducir pagos. Hay que documentar cómo se convierte en más producción, calidad, menor gasto o una combinación.",
      "en": "No. It may release capacity without reducing payments. Document how it becomes more output, quality, lower expenditure or a combination."
    },
    "hours": 40,
    "guidedHours": 12,
    "practiceHours": 20,
    "readingHours": 8,
    "readingGuide": {
      "es": "Seleccionar costes y alternativas, estados financieros y valor temporal del dinero. Aplicar cada concepto a la memoria de inversión; no se exige leer íntegros los tres manuales en ocho horas.",
      "en": "Select costs and alternatives, financial statements and time value of money. Apply each concept to the investment memo; reading all three textbooks in eight hours is not required."
    }
  },
  {
    "id": "operaciones",
    "title": {
      "es": "2 · Arquitectura y operaciones",
      "en": "2 · Architecture and operations"
    },
    "competency": {
      "es": "Diseñar un flujo ejecutable, observable y reversible con contratos de tareas y cuellos de botella explícitos.",
      "en": "Design an executable, observable and reversible workflow with task contracts and explicit bottlenecks."
    },
    "units": [
      {
        "es": "Operaciones: flujo, colas, variabilidad, calidad, capacidad y ley de Little en régimen estable.",
        "en": "Operations: flow, queues, variability, quality, capacity and Little’s law in steady state."
      },
      {
        "es": "ERP y APIs; automatización determinista, RAG y agentes; cuándo elegir cada arquitectura.",
        "en": "ERP and APIs; deterministic automation, RAG and agents; architecture selection."
      },
      {
        "es": "Identidad, mínimo privilegio, idempotencia, presupuesto y límite de pasos.",
        "en": "Identity, least privilege, idempotency, budgets and step limits."
      },
      {
        "es": "Observabilidad: trazas, latencia p95, evaluación, contingencia; segmentación, aislamiento y recuperación ensayada con objetivos RTO/RPO.",
        "en": "Observability: traces, p95 latency, evaluation, fallback; segmentation, isolation and tested recovery with RTO/RPO targets."
      }
    ],
    "exercise": {
      "es": "Mapea recepción, validación, decisión y cierre. Simula la carga humana con el laboratorio organizativo. Inyecta un documento incompleto, un duplicado, caída del proveedor y una orden maliciosa en una factura ficticia.",
      "en": "Map intake, validation, decision and closure. Simulate human load in the organisation lab. Inject an incomplete document, a duplicate, a vendor outage and a malicious instruction in a fictional invoice."
    },
    "assessment": {
      "es": "Diagrama, contrato de tarea, matriz de permisos y registro de pruebas con parada y restauración demostradas en sandbox.",
      "en": "Diagram, task contract, permission matrix and test log demonstrating stop and recovery in a sandbox."
    },
    "rubric": {
      "es": "Flujo y capacidad 25 · arquitectura 25 · excepciones 25 · observabilidad y recuperación 25.",
      "en": "Flow and capacity 25 · architecture 25 · exceptions 25 · observability and recovery 25."
    },
    "refs": [
      "operations",
      "agents",
      "nist",
      "standards",
      "security",
      "dataSecurity",
      "manufacturing",
      "csf"
    ],
    "question": {
      "es": "¿Qué sucede cuando la llegada de trabajo supera la capacidad de revisión?",
      "en": "What happens when incoming work exceeds review capacity?"
    },
    "answer": {
      "es": "La cola no puede mantenerse estable con esos supuestos. Limitar entradas, cambiar el proceso o ampliar capacidad; añadir agentes no resuelve por sí solo el cuello humano.",
      "en": "The queue cannot remain stable under those assumptions. Limit intake, change the process or add capacity; adding agents alone does not resolve a human bottleneck."
    },
    "hours": 40,
    "guidedHours": 12,
    "practiceHours": 20,
    "readingHours": 8,
    "readingGuide": {
      "es": "Seleccionar análisis de procesos, capacidad y restricciones. Reproducir un ejemplo de flujo antes de leer la guía de agentes y diseñar el propio contrato de tarea.",
      "en": "Select process analysis, capacity and constraints. Reproduce a flow example before reading the agent guide and designing a task contract."
    }
  },
  {
    "id": "mercado",
    "title": {
      "es": "3 · Mercado, cliente y crecimiento",
      "en": "3 · Markets, customers and growth"
    },
    "competency": {
      "es": "Validar una propuesta de valor con clientes y experimentos que respeten privacidad y no confundan datos sintéticos con demanda.",
      "en": "Validate a value proposition with customers and experiments that respect privacy and distinguish synthetic data from demand."
    },
    "units": [
      {
        "es": "Segmentación, investigación cualitativa y cuantitativa, demanda y disposición a pagar.",
        "en": "Segmentation, qualitative and quantitative research, demand and willingness to pay."
      },
      {
        "es": "Producto y servicio: experiencia, accesibilidad, canal humano y resolución de reclamaciones.",
        "en": "Product and service: experience, accessibility, human channels and complaints."
      },
      {
        "es": "Marketing y ventas: posicionamiento, adquisición, retención y contribución por cohorte.",
        "en": "Marketing and sales: positioning, acquisition, retention and cohort contribution."
      },
      {
        "es": "Experimentación comercial: consentimiento, sesgo, alucinaciones y límites de personas sintéticas.",
        "en": "Commercial experiments: consent, bias, hallucinations and limits of synthetic personas."
      }
    ],
    "exercise": {
      "es": "Realiza cinco entrevistas con consentimiento o utiliza transcripciones ficticias etiquetadas si no hay acceso. Diseña dos propuestas, una prueba de precio y un experimento con métrica de satisfacción y reclamaciones. No presentes simulaciones como validación de mercado.",
      "en": "Conduct five interviews with consent, or use labelled fictional transcripts when access is unavailable. Design two propositions, a pricing test and an experiment with satisfaction and complaint guardrails. Do not present simulations as market validation."
    },
    "assessment": {
      "es": "Informe que separe datos observados, sintéticos e inferencias; embudo, contribución por cliente y decisión de producto con criterios de parada.",
      "en": "Report separating observed data, synthetic data and inferences; funnel, customer contribution and product decision with stop criteria."
    },
    "rubric": {
      "es": "Investigación 30 · diseño de prueba 25 · economía comercial 20 · privacidad y límites 25.",
      "en": "Research 30 · test design 25 · commercial economics 20 · privacy and limitations 25."
    },
    "refs": [
      "marketing",
      "support",
      "frontier",
      "klarna",
      "oecd"
    ],
    "question": {
      "es": "¿Cien entrevistas generadas por IA prueban que hay demanda?",
      "en": "Do one hundred AI-generated interviews prove market demand?"
    },
    "answer": {
      "es": "No. Ayudan a formular hipótesis; la demanda requiere evidencia de clientes reales y comportamiento observado.",
      "en": "No. They help generate hypotheses; demand requires evidence from real customers and observed behaviour."
    },
    "hours": 40,
    "guidedHours": 12,
    "practiceHours": 20,
    "readingHours": 8,
    "readingGuide": {
      "es": "Seleccionar investigación de mercados, segmentación y propuesta de valor. Contrastar el ejercicio de entrevistas con los límites de los casos de atención al cliente.",
      "en": "Select market research, segmentation and value propositions. Compare the interview exercise with the limitations of customer-service cases."
    }
  },
  {
    "id": "gobernanza",
    "title": {
      "es": "4 · Personas, derecho y gobernanza",
      "en": "4 · People, law and governance"
    },
    "competency": {
      "es": "Asignar responsabilidad y permisos por riesgo, anticipar efectos laborales y documentar obligaciones aplicables.",
      "en": "Assign responsibility and permissions by risk, anticipate workforce effects and document applicable obligations."
    },
    "units": [
      {
        "es": "Liderazgo, incentivos, negociación, participación de trabajadores y gestión del cambio.",
        "en": "Leadership, incentives, negotiation, worker participation and change management."
      },
      {
        "es": "Diseño de puestos, aprendizaje sin IA, supervisión efectiva y dependencia cognitiva.",
        "en": "Job design, learning without AI, effective review and cognitive dependency."
      },
      {
        "es": "AI Act, protección de datos, propiedad intelectual y controles sectoriales: análisis por caso y jurisdicción.",
        "en": "AI Act, data protection, intellectual property and sector controls: analysis by use case and jurisdiction."
      },
      {
        "es": "Amenazas agénticas: inyección, identidad, memoria y cadena de herramientas; confianza cero, respuesta y recuperación acotadas, autoridad humana y economía de la defensa.",
        "en": "Agentic threats: injection, identity, memory and tool chains; zero trust, bounded response and recovery, human authority and defence economics."
      }
    ],
    "exercise": {
      "es": "Redacta una matriz RACI y un registro de riesgos. Con el laboratorio de autonomía, intenta una operación fuera de presupuesto, con identidad no verificada y una acción reservada. Ensaya quién detiene, comunica y restaura. En un entorno aislado con datos ficticios, simula indisponibilidad, una alerta errónea y una orden no autorizada; documenta el tiempo de contención y restauración frente a objetivos acordados.",
      "en": "Write a RACI matrix and risk register. In the autonomy lab, attempt an over-budget action, an unverified identity and a reserved action. Rehearse who stops, communicates and restores. In an isolated environment with fictional data, simulate an outage, a false alert and an unauthorised instruction; document containment and restoration times against agreed targets."
    },
    "assessment": {
      "es": "Expediente de gobernanza con revisión de jurisdicción, derechos, controles, plan de formación, reclamación y acta de incidente. Adjuntar evidencias de revocación, recuperación y autorización de reanudación; ningún control crítico puede compensarse con una nota alta.",
      "en": "Governance dossier with jurisdiction review, rights, controls, training plan, complaint pathway and incident record. Attach evidence of revocation, recovery and authorised resumption; no high score can compensate for a failed critical control."
    },
    "rubric": {
      "es": "Responsables 20 · riesgos y derechos 30 · eficacia de controles 30 · transición laboral 20.",
      "en": "Accountability 20 · risks and rights 30 · control effectiveness 30 · workforce transition 20."
    },
    "refs": [
      "management",
      "nist",
      "eu",
      "ilo",
      "oecd",
      "security",
      "health",
      "csf",
      "nadellaCyber"
    ],
    "question": {
      "es": "¿Un humano que acepta automáticamente todas las propuestas constituye control efectivo?",
      "en": "Does a human who automatically accepts every proposal provide effective control?"
    },
    "answer": {
      "es": "No. Necesita competencia, información, tiempo y autoridad para rechazar o detener; se debe comprobar en pruebas de excepción.",
      "en": "No. Reviewers need competence, information, time and authority to reject or stop; verify this with exception tests."
    },
    "hours": 40,
    "guidedHours": 12,
    "practiceHours": 20,
    "readingHours": 8,
    "readingGuide": {
      "es": "Seleccionar organización, motivación, liderazgo y cambio. Después relacionar un riesgo del caso con NIST, OCDE y el texto normativo correspondiente. Contrastar la opinión de Nadella con las seis funciones del CSF 2.0 y sus límites.",
      "en": "Select organisation, motivation, leadership and change. Then connect a case risk with NIST, OECD and the relevant legal text. Contrast Nadella’s views with the six CSF 2.0 functions and their limitations."
    }
  },
  {
    "id": "laboratorio",
    "title": {
      "es": "5 · Laboratorio de transformación",
      "en": "5 · Transformation capstone"
    },
    "competency": {
      "es": "Integrar estrategia, finanzas, operaciones, personas y seguridad en una decisión reproducible de ampliar, corregir o detener.",
      "en": "Integrate strategy, finance, operations, people and safety into a reproducible scale, revise or stop decision."
    },
    "units": [
      {
        "es": "Selección de caso, alcance, ética y protocolo antes de experimentar.",
        "en": "Case selection, scope, ethics and protocol before experimentation."
      },
      {
        "es": "Simulación y piloto reversible: controles, datos sintéticos y límites de validez.",
        "en": "Simulation and reversible pilot: controls, synthetic data and validity limits."
      },
      {
        "es": "Medición contra línea base: calidad, tiempo, coste, aprendizaje y distribución del valor.",
        "en": "Baseline comparison: quality, time, cost, learning and distribution of value."
      },
      {
        "es": "Defensa ante comité, revisión independiente, réplica y plan de seguimiento.",
        "en": "Committee defence, independent review, replication and follow-up plan."
      }
    ],
    "exercise": {
      "es": "Elige uno de seis sectores. Entrega un lote de 30 casos sintéticos con soluciones de referencia, prueba las tres herramientas y documenta fallos. Si se autoriza un piloto real por su organización, usa un entorno separado y datos autorizados.",
      "en": "Choose one of six sectors. Submit 30 synthetic cases with reference answers, test the three tools and document failures. If the organisation authorises a real pilot, use a separate environment and authorised data."
    },
    "assessment": {
      "es": "Expediente reproducible con supuestos, registro de versiones, resultados por estrato, costes y acta de decisión. Defensa oral de 15 minutos y revisión cruzada por otro alumno.",
      "en": "Reproducible dossier with assumptions, version log, stratified results, costs and decision record. Fifteen-minute oral defence and peer review by another learner."
    },
    "rubric": {
      "es": "Valor y línea base 20 · arquitectura 20 · evaluación y evidencia 25 · seguridad y responsabilidad 25 · defensa y aprendizaje 10.",
      "en": "Value and baseline 20 · architecture 20 · evaluation and evidence 25 · safety and accountability 25 · defence and learning 10."
    },
    "refs": [
      "teammate",
      "work",
      "metr2",
      "nist",
      "roi"
    ],
    "question": {
      "es": "¿Debe aprobarse un caso con 90/100 si deja un incidente crítico sin mitigar?",
      "en": "Should a 90/100 project pass if a critical incident remains unmitigated?"
    },
    "answer": {
      "es": "No. Los controles críticos son una condición obligatoria independiente de la nota; corregir y repetir la prueba.",
      "en": "No. Critical controls are a mandatory condition independent of the score; fix the issue and repeat the test."
    },
    "hours": 40,
    "guidedHours": 12,
    "practiceHours": 20,
    "readingHours": 8,
    "readingGuide": {
      "es": "Releer la bibliografía necesaria para el caso elegido. Preparar una matriz que relacione cada decisión con evidencia, supuesto, prueba y limitación.",
      "en": "Revisit the readings needed for the chosen case. Map each decision to evidence, assumptions, tests and limitations."
    }
  }
] as const;
