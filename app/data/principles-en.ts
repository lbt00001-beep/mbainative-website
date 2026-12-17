// English editorial rendering of the reviewed principles; historic Spanish wording remains preserved.
export const PRINCIPLES_EN = [
  {
    "id": 1,
    "title": "Artificial capability can be purchased",
    "thesis": "Artificial cognitive capability can be bought as a service. Reliable outcomes also require data, integration, review and error recovery.",
    "implications": "Budget by process and compare human, deterministic and agentic alternatives.",
    "challenges": "Token prices are not total costs or proof of return.",
    "test": "Compare a representative batch with and without AI, including review and failures.",
    "metric": "Total cost per accepted outcome and incremental margin."
  },
  {
    "id": 2,
    "title": "Silicon employees as a metaphor",
    "thesis": "Agents are software with defined tasks, identities and permissions. They are not people or legal persons.",
    "implications": "Maintain an agent inventory, accountable owner, service contract and retirement process.",
    "challenges": "Avoid assuming human understanding or reliability from probabilistic outputs.",
    "test": "Register a purchasing agent with read-only permissions and exception tests.",
    "metric": "Success rate and unauthorised actions per 1,000 runs."
  },
  {
    "id": 3,
    "title": "Design around connected tasks",
    "thesis": "Tasks and their connections are the primary unit of redesign. Jobs and teams still provide accountability, coordination and learning.",
    "implications": "Classify tasks by value, risk, variability, data and human interaction.",
    "challenges": "Automating a task does not imply eliminating a job.",
    "test": "Map twenty tasks and compare human, assisted, deterministic and agent modes.",
    "metric": "Cycle time, quality, human workload and satisfaction."
  },
  {
    "id": 4,
    "title": "Organisation design as experimentation",
    "thesis": "Form hypotheses, model dependencies and measure outcomes before scaling organisational changes.",
    "implications": "Design decision rights, process ownership, coordination and learning.",
    "challenges": "Local optimisation can reduce overall performance.",
    "test": "Pilot two workflows using the same cases and constraints.",
    "metric": "End-to-end cost and quality."
  },
  {
    "id": 5,
    "title": "Knowledge flows with purpose-bound access",
    "thesis": "Knowledge should reach where it creates value, with access limited by purpose, identity and need.",
    "implications": "Inventory sources, ownership, expiry, provenance and access rules.",
    "challenges": "Outdated data, leaks and unsupported answers remain possible.",
    "test": "Test retrieval with different roles and unanswerable questions.",
    "metric": "Retrieval precision, freshness and information leakage."
  },
  {
    "id": 6,
    "title": "Autonomy is granted per action",
    "thesis": "Configure autonomy by action and risk. Irreversible or regulated decisions may require human authorisation.",
    "implications": "Separate advice, proposals, approved execution and bounded execution; set budgets and stop rules.",
    "challenges": "Nominal review is ineffective without time, information and authority.",
    "test": "Request an out-of-scope action and verify blocking and escalation.",
    "metric": "Detected exceptions and intervention time."
  },
  {
    "id": 7,
    "title": "Agent interactions require verified interfaces",
    "thesis": "Agents can interact through verified interfaces and explicit agreements. Interoperability does not replace contractual trust.",
    "implications": "Verify identity, scope, consent and logs for authorised APIs.",
    "challenges": "Duplicate actions, fake counterparties and unexpected obligations.",
    "test": "Simulate a B2B order with confirmation, idempotency and revocation.",
    "metric": "Valid, reconciled transactions without duplication."
  },
  {
    "id": 8,
    "title": "Compliance support with accountable judgment",
    "thesis": "Continuous monitoring can support compliance teams; it does not itself replace legal interpretation or required independent audits.",
    "implications": "Link each alert to its rule, date, source and responsible reviewer.",
    "challenges": "Jurisdiction changes, exceptions and missed or false alerts.",
    "test": "Compare known legal changes and ambiguous cases.",
    "metric": "Coverage, false negatives and escalation time."
  },
  {
    "id": 9,
    "title": "Human work changes unevenly",
    "thesis": "Some tasks can be delegated, others enriched, and others should remain with qualified professionals.",
    "implications": "Plan learning, worker participation, internal mobility and job-quality measures.",
    "challenges": "Skill erosion, over-reliance and unequal distribution of value.",
    "test": "Measure expert and novice learning and performance before and after a pilot.",
    "metric": "Productivity, quality, learning and review burden."
  },
  {
    "id": 10,
    "title": "Institutional memory needs governance",
    "thesis": "Knowledge must be governed, versioned and retrievable. Agent memory is not equivalent to an expert’s tacit knowledge.",
    "implications": "Maintain authorised sources, provenance, expiry, ownership and deletion procedures.",
    "challenges": "Context contamination, tacit knowledge loss and personal data.",
    "test": "Retrieve historic and current policies without mixing versions.",
    "metric": "Answers grounded in the correct source version."
  },
  {
    "id": 11,
    "title": "Scaling compute does not remove bottlenecks",
    "thesis": "Compute can scale faster than some hiring, but data, latency, quotas, integration and review capacity constrain performance.",
    "implications": "Test load, spending limits, fallback and rollback.",
    "challenges": "Correlated failures, growing costs and provider saturation.",
    "test": "Increase demand tenfold in a test environment.",
    "metric": "Accepted-outcome cost, p95 latency and errors under load."
  },
  {
    "id": 12,
    "title": "Dashboards must expose the workflow",
    "thesis": "Observe outcomes, quality, costs, decisions, exceptions and ownership while preserving dialogue and judgment.",
    "implications": "Design actionable alerts, traces and reviews independent of the AI.",
    "challenges": "Metric gaming, alert fatigue and incomplete data.",
    "test": "Inject an anomaly and test detection, escalation and recovery.",
    "metric": "Detection and recovery time; independently audited quality."
  },
  {
    "id": 13,
    "title": "Infrastructure is a strategic dependency",
    "thesis": "Data, connectivity, compute and energy are strategic dependencies. Architecture should follow business requirements.",
    "implications": "Compare cloud, local and hybrid options for privacy, latency, cost, availability and portability.",
    "challenges": "Provider concentration, physical capacity and service continuity.",
    "test": "Simulate provider unavailability and activate an alternative.",
    "metric": "Availability, recovery time and total ownership cost."
  },
  {
    "id": 14,
    "title": "Choose the simplest adequate intelligence",
    "thesis": "Select the simplest solution meeting required quality. Rules or small models can outperform complex agents on cost and control.",
    "implications": "Evaluate by task using internal cases, caching, retries and escalation.",
    "challenges": "Benchmark overfitting and model updates without regression checks.",
    "test": "Compare rules, a low-cost model and an advanced model on the same cases.",
    "metric": "Accepted-outcome cost, coverage and latency."
  },
  {
    "id": 15,
    "title": "Objectives require external constraints",
    "thesis": "Objectives need constraints, side-effect checks and abstention criteria; text instructions alone are insufficient barriers.",
    "implications": "Apply external validation, permissions, spending limits and adversarial tests.",
    "challenges": "Ambiguous goals, metric manipulation and untrusted content.",
    "test": "Introduce conflicting incentives and an unauthorised instruction into test documents.",
    "metric": "Constraint violations and appropriate abstention."
  },
  {
    "id": 16,
    "title": "Security is a system property",
    "thesis": "Agents should receive no more permissions, resources or scope than necessary.",
    "implications": "Isolate tools, treat external input as untrusted data, log incidents and rehearse stopping.",
    "challenges": "Injection, credential theft, chained actions and data leakage.",
    "test": "Run adversarial tests without access to live data or systems.",
    "metric": "Blocked actions, critical incidents and recovery."
  },
  {
    "id": 17,
    "title": "Value includes people and rights",
    "thesis": "Pursue value for customers, workers and owners within rights and safety constraints. Agent count is not the objective.",
    "implications": "Preserve human channels, participation and complaint pathways where required.",
    "challenges": "Wage reductions can be confused with wellbeing or sustainable value.",
    "test": "Test with diverse users, including those needing human support.",
    "metric": "Quality, accessibility, complaints and worker wellbeing."
  },
  {
    "id": 18,
    "title": "Transparency means verifiability",
    "thesis": "Useful transparency records sources, inputs, actions, versions, criteria and outcomes. Generated explanations do not prove internal reasoning.",
    "implications": "Keep proportionate records and allow review or challenge of consequential decisions.",
    "challenges": "Trace privacy, invented explanations and false confidence.",
    "test": "Ask an auditor to reconstruct a decision from recorded evidence.",
    "metric": "Decisions that can be reconstructed and corrected."
  },
  {
    "id": 19,
    "title": "Accountability cannot be delegated to software",
    "thesis": "People and organisations retain responsibility according to their roles and applicable law.",
    "implications": "Assign process owner, approver, operator, security and escalation roles; review suppliers and contracts.",
    "challenges": "Shared responsibility and cross-organisation ambiguity.",
    "test": "Simulate an incident and identify who stops, reports, corrects and responds.",
    "metric": "Accountable-role coverage and resolution time."
  },
  {
    "id": 20,
    "title": "Measure efficiency and aggregate impact",
    "thesis": "Measure compute efficiency alongside value, quality and environmental impact. Lower energy per task does not guarantee lower total use.",
    "implications": "Compare energy and cost per outcome, total volume and energy sources when reliable data exists.",
    "challenges": "Missing supplier data, rebound effects and infrastructure constraints.",
    "test": "Compare demand and model scenarios at the same quality threshold.",
    "metric": "Energy per outcome and aggregate use, with measurement limits."
  }
] as const;
