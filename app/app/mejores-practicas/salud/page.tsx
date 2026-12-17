import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata("/mejores-practicas/salud");
import Link from "next/link";
import {SourceLinks} from '@/components/learning/References';
import QuoteCard from "../../../components/QuoteCard";

const principios = [
  {
    "titulo": "Apoyo al diagnóstico",
    "descripcion": "Si se estudia un caso clínico, definir indicación, población y validación profesional antes de cualquier uso.",
    "aplicacion": "No presentar precisión genérica ni usar el simulador para decidir tratamientos.",
    "cita": "No presentar precisión genérica ni usar el simulador para decidir tratamientos.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Medicina personalizada",
    "descripcion": "Analizar un caso docente de apoyo profesional con datos sintéticos y límites explícitos.",
    "aplicacion": "Evaluación clínica y protección de datos específicas.",
    "cita": "Evaluación clínica y protección de datos específicas.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Robótica y procedimientos",
    "descripcion": "Estudiar cómo se verifica un sistema completo en su entorno de uso.",
    "aplicacion": "No inferir seguridad clínica a partir de una simulación empresarial.",
    "cita": "No inferir seguridad clínica a partir de una simulación empresarial.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Asistencia administrativa",
    "descripcion": "Probar citas y preguntas administrativas con escalado a personal cualificado.",
    "aplicacion": "No usar como canal autónomo de diagnóstico ni de urgencias.",
    "cita": "No usar como canal autónomo de diagnóstico ni de urgencias.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Predicción y seguimiento",
    "descripcion": "Diseñar una evaluación retrospectiva con población, comparador y umbral de error.",
    "aplicacion": "Validación externa y supervisión profesional antes de aplicar.",
    "cita": "Validación externa y supervisión profesional antes de aplicar.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Documentación y facturación",
    "descripcion": "Preparar borradores con fuentes y comprobar exactitud antes de incorporarlos al registro.",
    "aplicacion": "Medir errores y tiempo de corrección, no solo velocidad.",
    "cita": "Medir errores y tiempo de corrección, no solo velocidad.",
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

export default function SaludPage() {
    return (
        <section className="py-20 px-4 bg-[--primary] text-[--foreground]">
            <div className="container mx-auto">
                <div className="mb-8">
                    <Link href="/mejores-practicas" className="text-[--accent] hover:underline">
                        ← Volver a Mejores Prácticas
                    </Link>
                </div>

                <div className="text-center mb-16">
                    <div className="text-6xl mb-4">🏥</div>
                    <h1 className="text-5xl font-extrabold mb-6">
                        Sector <span className="text-[--accent]">Salud</span>
                    </h1><div className="max-w-3xl mx-auto"><SourceLinks ids={['health','nist','eu']}/></div><p className="max-w-3xl mx-auto mt-6 text-slate-300">Propuestas docentes MBAI revisadas el 17/12/2026. Requieren validación propia; los resultados de otros sectores no se transfieren automáticamente. <Link href="/investigacion" className="text-link">Fuentes y método editorial</Link>.</p>
                    <p className="text-xl max-w-3xl mx-auto text-gray-300">
                        IA en diagnóstico, tratamiento personalizado, cirugía robótica y gestión hospitalaria.
                    </p>
                </div>

                <div className="mb-16">
                    <h2 className="text-3xl font-bold text-center mb-8">
                        Mejores Prácticas IA en Salud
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
                    <h2 className="text-3xl font-bold text-center mb-8">Directrices Éticas</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {citasDestacadas.map((cita, index) => (
                            <QuoteCard key={index} {...cita} />
                        ))}
                    </div>
                </div>

                <div className="bg-gradient-to-r from-[--accent]/20 to-[--dark-gray] rounded-xl p-8 mb-16">
                    <h2 className="text-2xl font-bold text-[--accent] mb-4">
                        ⚕️ Consideraciones Éticas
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
