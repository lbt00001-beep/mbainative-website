import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata("/mejores-practicas/finanzas");
import Link from "next/link";
import QuoteCard from "../../../components/QuoteCard";

const principios = [
  {
    "titulo": "Detección de fraude",
    "descripcion": "Probar alertas sobre transacciones sintéticas y medir falsos positivos y negativos; no prometer una reducción de pérdidas sin evaluación propia.",
    "aplicacion": "Validación independiente y segregación de funciones.",
    "cita": "Validación independiente y segregación de funciones.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Riesgo crediticio",
    "descripcion": "Comparar propuestas con un criterio de referencia y analizar sesgos, derechos y vías de reclamación.",
    "aplicacion": "Sin concesión autónoma de crédito no validada.",
    "cita": "Sin concesión autónoma de crédito no validada.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Atención al cliente",
    "descripcion": "Ensayar consultas rutinarias y casos ambiguos con una salida humana accesible.",
    "aplicacion": "Medir resolución correcta y reclamaciones, además del tiempo.",
    "cita": "Medir resolución correcta y reclamaciones, además del tiempo.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Operaciones administrativas",
    "descripcion": "Clasificar documentos y reconciliar datos con registros de procedencia.",
    "aplicacion": "Bloquear pagos y cambios de cuenta fuera de alcance.",
    "cita": "Bloquear pagos y cambios de cuenta fuera de alcance.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Aprendizaje y empleo",
    "descripcion": "Estudiar tareas y carga de supervisión antes de cambiar responsabilidades.",
    "aplicacion": "Evaluar aprendizaje y calidad del trabajo; exposición no equivale a despido.",
    "cita": "Evaluar aprendizaje y calidad del trabajo; exposición no equivale a despido.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Gobernanza y cumplimiento",
    "descripcion": "Identificar jurisdicción, finalidad, responsables y obligaciones aplicables al uso concreto.",
    "aplicacion": "Conservar revisión jurídica y auditoría independiente cuando corresponda.",
    "cita": "Conservar revisión jurídica y auditoría independiente cuando corresponda.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  }
];

const citasDestacadas = [
  {
    "quote": "La utilidad se demuestra con una línea base, calidad verificada y controles eficaces.",
    "author": "MBAI Native",
    "title": "Propuesta editorial",
    "company": "Doctrina viva",
    "sourceUrl": "/investigacion"
  }
];

export default function FinanzasPage() {
    return (
        <section className="py-20 px-4 bg-[--primary] text-[--foreground]">
            <div className="container mx-auto">
                <div className="mb-8">
                    <Link href="/mejores-practicas" className="text-[--accent] hover:underline">
                        ← Volver a Mejores Prácticas
                    </Link>
                </div>

                <div className="text-center mb-16">
                    <div className="text-6xl mb-4">💰</div>
                    <h1 className="text-5xl font-extrabold mb-6">
                        Sector <span className="text-[--accent]">Financiero</span>
                    </h1><p className="max-w-3xl mx-auto mt-6 text-slate-300">Propuestas docentes MBAI revisadas el 17/12/2026. Requieren validación propia; los resultados de otros sectores no se transfieren automáticamente. <Link href="/investigacion" className="text-link">Fuentes y método editorial</Link>.</p>
                    <p className="text-xl max-w-3xl mx-auto text-gray-300">
                        Transformación digital en banca y servicios financieros: desde detección de fraude hasta gestión de riesgo con IA.
                    </p>
                </div>

                <div className="mb-16">
                    <h2 className="text-3xl font-bold text-center mb-8">
                        Hipótesis de aplicación y controles
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {principios.map((principio, index) => (
                            <div
                                key={index}
                                className="bg-[--dark-gray] rounded-xl p-6 hover:shadow-xl transition-all duration-300"
                            >
                                <div className="text-3xl font-bold text-[--accent] mb-2">
                                    {String(index + 1).padStart(2, "0")}
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">
                                    {principio.titulo}
                                </h3>
                                <p className="text-gray-400 mb-4">{principio.descripcion}</p>
                                <div className="text-sm text-[--accent] font-medium">
                                    ✓ {principio.aplicacion}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="mb-16">
                    <h2 className="text-3xl font-bold text-center mb-8">Criterio editorial MBAI</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {citasDestacadas.map((cita, index) => (
                            <QuoteCard key={index} {...cita} />
                        ))}
                    </div>
                </div>

                <div className="bg-gradient-to-r from-[--accent]/20 to-[--dark-gray] rounded-xl p-8 mb-16">
                    <h2 className="text-2xl font-bold text-[--accent] mb-4">
                        Criterios del piloto sectorial
                    </h2>
                    <ul className="space-y-3 text-gray-200"><li>Casos didácticos e hipótesis; no son resultados empresariales observados.</li><li>Definir línea base, calidad, responsable y criterio de parada.</li><li>Contar errores, revisión y efectos sobre personas.</li><li><Link href="/investigacion" className="text-link">Consultar fuentes y límites de la evidencia →</Link></li></ul>
                </div>

                <div className="text-center">
                    <Link
                        href="/mejores-practicas"
                        className="bg-[--accent] hover:bg-[--accent]/90 text-[--primary] font-bold py-3 px-8 rounded-lg transition-colors inline-block"
                    >
                        Explorar Otros Sectores
                    </Link>
                </div>
            </div>
        </section>
    );
}
