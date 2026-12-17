import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata("/mejores-practicas/manufactura");
import Link from "next/link";
import {SourceLinks} from '@/components/learning/References';
import QuoteCard from "../../../components/QuoteCard";

const principios = [
  {
    "titulo": "Mantenimiento predictivo",
    "descripcion": "Diseñar un piloto con datos de fallos, referencia y coste de falsas alarmas.",
    "aplicacion": "No prometer porcentajes de reducción sin evidencia del equipo y entorno.",
    "cita": "No prometer porcentajes de reducción sin evidencia del equipo y entorno.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Inspección visual",
    "descripcion": "Comparar detección de defectos con etiquetas independientes por tipo de producto.",
    "aplicacion": "Medir defectos omitidos y falsas retiradas.",
    "cita": "Medir defectos omitidos y falsas retiradas.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Optimización de procesos",
    "descripcion": "Modelar capacidad y restricciones antes de cambiar la programación de producción.",
    "aplicacion": "Evaluar rendimiento de extremo a extremo y seguridad física.",
    "cita": "Evaluar rendimiento de extremo a extremo y seguridad física.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Robótica colaborativa",
    "descripcion": "Estudiar riesgos de interacción y límites del sistema completo.",
    "aplicacion": "Validación especializada de seguridad antes de operar.",
    "cita": "Validación especializada de seguridad antes de operar.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Gemelos digitales",
    "descripcion": "Simular una modificación y contrastar el modelo con mediciones reales.",
    "aplicacion": "Documentar qué variables y fallos no representa.",
    "cita": "Documentar qué variables y fallos no representa.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Cadena de suministro",
    "descripcion": "Proponer abastecimiento con límites de gasto, proveedores y trazabilidad.",
    "aplicacion": "Escalar sustituciones y condiciones fuera de autorización.",
    "cita": "Escalar sustituciones y condiciones fuera de autorización.",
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

export default function ManufacturaPage() {
    return (
        <section className="py-20 px-4 bg-[--primary] text-[--foreground]">
            <div className="container mx-auto">
                <div className="mb-8">
                    <Link href="/mejores-practicas" className="text-[--accent] hover:underline">
                        ← Volver a Mejores Prácticas
                    </Link>
                </div>

                <div className="text-center mb-16">
                    <div className="text-6xl mb-4">🏭</div>
                    <h1 className="text-5xl font-extrabold mb-6">
                        Sector <span className="text-[--accent]">Manufactura</span>
                    </h1><div className="max-w-3xl mx-auto"><SourceLinks ids={['manufacturing','nist','eu']}/></div><p className="max-w-3xl mx-auto mt-6 text-slate-300">Propuestas docentes MBAI revisadas el 17/12/2026. Requieren validación propia; los resultados de otros sectores no se transfieren automáticamente. <Link href="/investigacion" className="text-link">Fuentes y método editorial</Link>.</p>
                    <p className="text-xl max-w-3xl mx-auto text-gray-300">
                        Industry 4.0: Robótica, mantenimiento predictivo, gemelos digitales y optimización de cadena de suministro.
                    </p>
                </div>

                <div className="mb-16">
                    <h2 className="text-3xl font-bold text-center mb-8">
                        Mejores Prácticas IA en Manufactura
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
                    <h2 className="text-3xl font-bold text-center mb-8">Casos de Éxito</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {citasDestacadas.map((cita, index) => (
                            <QuoteCard key={index} {...cita} />
                        ))}
                    </div>
                </div>

                <div className="bg-gradient-to-r from-[--accent]/20 to-[--dark-gray] rounded-xl p-8 mb-16">
                    <h2 className="text-2xl font-bold text-[--accent] mb-4">
                        ⚙️ Roadmap de Implementación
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
