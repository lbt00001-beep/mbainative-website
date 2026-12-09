import { pageMetadata } from '@/lib/seo';
import IntuitionsCatalog from '@/components/intuiciones/IntuitionsCatalog';

export const metadata = pageMetadata('/intuiciones');

export default function IntuicionesPage() {
  return (
    <section className="site-shell page-content" style={{ paddingTop: 48 }}>
      <p className="eyebrow">
        <span className="status-dot" />
        Laboratorio de Ideas e Intuiciones
      </p>
      <h1>
        Intuiciones en <span className="hero-accent">matemáticas, física, cosmología y filosofía</span>
      </h1>
      <p className="page-intro">
        Un espacio personal y abierto para plantear hipótesis propias, llevarlas a ecuaciones explícitas
        y ponerlas a prueba mediante laboratorios interactivos rigurosos. No se trata de aceptar dogmas
        ni de especular en el vacío, sino de preguntar «¿qué pasaría si…?» y comprobar qué responde la matemática.
      </p>

      <IntuitionsCatalog />
    </section>
  );
}
