import { pageMetadata } from '@/lib/seo';
export const metadata = pageMetadata("/mejores-practicas/retail");
import Link from "next/link";
import QuoteCard from "../../../components/QuoteCard";

const principios = [
  {
    "titulo": "Atención multicanal",
    "descripcion": "Probar consultas de producto, envío y devolución en un lote representativo.",
    "aplicacion": "Medir resolución correcta y disponibilidad de atención humana.",
    "cita": "Medir resolución correcta y disponibilidad de atención humana.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Recomendaciones",
    "descripcion": "Comparar recomendaciones con una alternativa simple y medir utilidad para clientes.",
    "aplicacion": "Controlar consentimiento, privacidad y efectos sobre grupos de clientes.",
    "cita": "Controlar consentimiento, privacidad y efectos sobre grupos de clientes.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Inventario",
    "descripcion": "Simular demanda, roturas de stock y exceso de existencias con costes explícitos.",
    "aplicacion": "Mantener una referencia y probar cambios de demanda.",
    "cita": "Mantener una referencia y probar cambios de demanda.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Experiencia omnicanal",
    "descripcion": "Diseñar continuidad entre web, tienda y soporte, con permisos y datos coherentes.",
    "aplicacion": "Medir accesibilidad y errores de transferencia.",
    "cita": "Medir accesibilidad y errores de transferencia.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Análisis de opiniones",
    "descripcion": "Clasificar comentarios con revisión humana y muestras etiquetadas.",
    "aplicacion": "No inferir emociones fiables sin validación específica.",
    "cita": "No inferir emociones fiables sin validación específica.",
    "autor": "MBAI Native",
    "empresa": "Propuesta editorial"
  },
  {
    "titulo": "Búsqueda y descubrimiento",
    "descripcion": "Ensayar búsqueda de productos con disponibilidad, precios y fuentes controladas.",
    "aplicacion": "Bloquear ofertas inventadas y medir conversión observada, no sintética.",
    "cita": "Bloquear ofertas inventadas y medir conversión observada, no sintética.",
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

export default function RetailPage() {
    return (
        <section className="py-20 px-4 bg-[--primary] text-[--foreground]">
            <div className="container mx-auto">
                <div className="mb-8">
                    <Link href="/mejores-practicas" className="text-[--accent] hover:underline">
                        ← Volver a Mejores Prácticas
                    </Link>
                </div>

                <div className="text-center mb-16">
                    <div className="text-6xl mb-4">🛒</div>
                    <h1 className="text-5xl font-extrabold mb-6">
                        Sector <span className="text-[--accent]">Retail</span>
                    </h1><p className="max-w-3xl mx-auto mt-6 text-slate-300">Propuestas docentes MBAI revisadas el 17/12/2026. Requieren validación propia; los resultados de otros sectores no se transfieren automáticamente. <Link href="/investigacion" className="text-link">Fuentes y método editorial</Link>.</p>
                    <p className="text-xl max-w-3xl mx-auto text-gray-300">
                        Automatización y personalización en comercio: desde chatbots hasta experiencias omnicanal.
                    </p>
                </div>

                <div className="mb-16">
                    <h2 className="text-3xl font-bold text-center mb-8">
                        Mejores Prácticas IA en Retail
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
                    <h2 className="text-3xl font-bold text-center mb-8">Insights del Sector</h2>
                    <div className="max-w-2xl mx-auto">
                        {citasDestacadas.map((cita, index) => (
                            <QuoteCard key={index} {...cita} />
                        ))}
                    </div>
                </div>

                <div className="bg-gradient-to-r from-[--accent]/20 to-[--dark-gray] rounded-xl p-8 mb-16">
                    <h2 className="text-2xl font-bold text-[--accent] mb-4">
                        🎯 Claves para el Éxito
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
