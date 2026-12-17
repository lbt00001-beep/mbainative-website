import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata("/mejores-practicas/tecnologia");
import Link from "next/link";
import QuoteCard from "../../../components/QuoteCard";

const principios = [
  {
    "titulo": "Estructura y coordinación",
    "descripcion": "Comparar dos diseños de tareas y derechos de decisión con la misma demanda.",
    "aplicacion": "La reducción de capas es una hipótesis; medir sus efectos.",
    "cita": "La reducción de capas es una hipótesis; medir sus efectos.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Información con permisos",
    "descripcion": "Dar acceso por finalidad, identidad y necesidad a fuentes versionadas.",
    "aplicacion": "La horizontalidad no implica acceso universal.",
    "cita": "La horizontalidad no implica acceso universal.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Estrategia y aprendizaje",
    "descripcion": "Formular hipótesis y revisar inversiones según resultados observados.",
    "aplicacion": "Conservar criterios de abandono y alternativas.",
    "cita": "Conservar criterios de abandono y alternativas.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Responsabilidad de proceso",
    "descripcion": "Nombrar propietario, aprobador y responsable de incidentes.",
    "aplicacion": "La responsabilidad no se delega a un programa.",
    "cita": "La responsabilidad no se delega a un programa.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Equipos humano-IA",
    "descripcion": "Repartir tareas entre personas, reglas y agentes según calidad y riesgo.",
    "aplicacion": "Evaluar la carga de revisión y el aprendizaje.",
    "cita": "Evaluar la carga de revisión y el aprendizaje.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Liderazgo y formación",
    "descripcion": "Enseñar a evaluar, cuestionar y detener propuestas de IA.",
    "aplicacion": "Comprobar capacidad humana independiente.",
    "cita": "Comprobar capacidad humana independiente.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  }
];

const citasAdicionales = [{quote:"Cada permiso requiere un alcance, un responsable y una prueba de control.",author:"MBAI Native",title:"Propuesta editorial",company:"Doctrina viva",sourceUrl:"/mejores-practicas/doctrina-viva"}];

export default function TecnologiaPage() {
    return (
        <section className="py-20 px-4 bg-[--primary] text-[--foreground]">
            <div className="container mx-auto">
                {/* Breadcrumb */}
                <div className="mb-8">
                    <Link href="/mejores-practicas" className="text-[--accent] hover:underline">
                        ← Volver a Mejores Prácticas
                    </Link>
                </div>

                {/* Header */}
                <div className="text-center mb-16">
                    <div className="text-6xl mb-4">💻</div>
                    <h1 className="text-5xl font-extrabold mb-6">
                        Sector <span className="text-[--accent]">Tecnológico</span>
                    </h1><p className="max-w-3xl mx-auto mt-6 text-slate-300">Propuestas docentes MBAI revisadas el 17/12/2026. Requieren validación propia; los resultados de otros sectores no se transfieren automáticamente. <Link href="/investigacion" className="text-link">Fuentes y método editorial</Link>.</p>
                    <p className="text-xl max-w-3xl mx-auto text-gray-300">
                        Hipótesis de gestión MBAI para equipos tecnológicos:
                        Propuestas para diseñar tareas, coordinación y responsabilidad en organizaciones humano-IA.
                    </p>
                </div>

                {/* Video Destacado */}
                <div className="mb-16 bg-[--dark-gray] rounded-xl p-8 text-center">
                    <h2 className="text-2xl font-bold text-[--accent] mb-4">📺 Fuente Principal</h2>
                    <p className="text-gray-300 mb-4">
                        Conferencias de NVIDIA: material corporativo, sin atribuirle los principios MBAI.
                    </p>
                    <a
                        href="https://www.youtube.com/@NVIDIA"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-8 rounded-lg inline-flex items-center gap-2 transition-colors"
                    >
                        🎥 Ver canal de NVIDIA
                    </a>
                </div>

                {/* Principios de Jensen Huang */}
                <div className="mb-16">
                    <h2 className="text-3xl font-bold text-center mb-8">
                        Seis propuestas MBAI para equipos tecnológicos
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
                                <blockquote className="text-sm italic text-[--accent] border-l-2 border-[--accent] pl-4">
                                    &ldquo;{principio.cita}&rdquo;
                                </blockquote>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Otras voces */}
                <div className="mb-16">
                    <h2 className="text-3xl font-bold text-center mb-8">
                        Criterios de responsabilidad
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {citasAdicionales.map((cita, index) => (
                            <QuoteCard key={index} {...cita} />
                        ))}
                    </div>
                </div>

                {/* Resumen */}
                <div className="bg-gradient-to-r from-[--accent]/20 to-[--dark-gray] rounded-xl p-8 mb-16">
                    <h2 className="text-2xl font-bold text-[--accent] mb-4">
                        💡 Conclusión para Empresas Tecnológicas
                    </h2>
                    <ul className="space-y-3 text-gray-200"><li>Casos didácticos e hipótesis; no son resultados empresariales observados.</li><li>Definir línea base, calidad, responsable y criterio de parada.</li><li>Contar errores, revisión y efectos sobre personas.</li><li><Link href="/investigacion" className="text-link">Consultar fuentes y límites de la evidencia →</Link></li></ul>
                </div>

                {/* CTA */}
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
