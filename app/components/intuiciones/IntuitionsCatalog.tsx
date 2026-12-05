'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  INTUITION_DISCIPLINES,
  INTUITION_ENTRIES,
  type IntuitionDisciplineId,
} from '@/data/intuitions';

export default function IntuitionsCatalog() {
  const [selected, setSelected] = useState<'todas' | IntuitionDisciplineId>('todas');

  const visibleEntries =
    selected === 'todas'
      ? INTUITION_ENTRIES
      : INTUITION_ENTRIES.filter((entry) => entry.disciplina === selected);

  const activeEntries = visibleEntries.filter((entry) => entry.estado === 'activo');
  const notebookEntries = visibleEntries.filter((entry) => entry.estado === 'en-cuaderno');

  const getDiscipline = (id: IntuitionDisciplineId) =>
    INTUITION_DISCIPLINES.find((d) => d.id === id)!;

  return (
    <div>
      <div className="catalog-controls" role="region" aria-label="Filtrar intuiciones por disciplina">
        <div className="category-links">
          <button
            type="button"
            aria-pressed={selected === 'todas'}
            onClick={() => setSelected('todas')}
          >
            Todas ({INTUITION_ENTRIES.length})
          </button>
          {INTUITION_DISCIPLINES.map((disc) => {
            const count = INTUITION_ENTRIES.filter((e) => e.disciplina === disc.id).length;
            return (
              <button
                key={disc.id}
                type="button"
                aria-pressed={selected === disc.id}
                onClick={() => setSelected(disc.id)}
              >
                <span aria-hidden="true" style={{ marginRight: 6, color: selected === disc.id ? '#0d1524' : disc.acento }}>
                  {disc.simbolo}
                </span>
                {disc.nombre} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {activeEntries.length > 0 && (
        <section className="section-block" style={{ paddingTop: 0 }}>
          <div className="section-heading">
            <div>
              <p className="eyebrow">
                <span className="status-dot" />
                Laboratorios interactivos activos
              </p>
              <h2>Intuiciones puestas a prueba</h2>
            </div>
            <p className="catalog-count">
              {activeEntries.length} {activeEntries.length === 1 ? 'laboratorio disponible' : 'laboratorios disponibles'}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {activeEntries.map((entry) => {
              const disc = getDiscipline(entry.disciplina);
              return (
                <article
                  key={entry.id}
                  className="operating-card flex flex-col justify-between"
                  style={{ borderTop: `3px solid ${disc.acento}` }}
                >
                  <div>
                    <div className="card-kicker" style={{ marginBottom: 16 }}>
                      <span style={{ color: disc.acento }}>
                        {disc.simbolo} {disc.nombre.toUpperCase()}
                      </span>
                      <span>LABORATORIO INTERACTIVO · {entry.fecha}</span>
                    </div>

                    <h3 className="text-2xl font-bold tracking-tight text-white mb-3">
                      {entry.titulo}
                    </h3>
                    <p className="text-base text-[#d2ddec] mb-5 leading-relaxed">
                      {entry.subtitulo}
                    </p>

                    <div className="space-y-3 mb-5 text-sm leading-relaxed">
                      <div className="rounded-lg bg-[#0d1524]/70 border border-[#2c3c54] p-4">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#93c5fd] mb-1">
                          Intuición original
                        </div>
                        <p className="text-[#c5d0e2] m-0">{entry.tesis}</p>
                      </div>
                      <div className="rounded-lg bg-[#0d1524]/45 border border-[#253149] p-4">
                        <div className="text-xs font-bold uppercase tracking-wider text-[#70dfc5] mb-1">
                          Qué puedes experimentar
                        </div>
                        <p className="text-[#b6c4d8] m-0">{entry.contraste}</p>
                      </div>
                    </div>

                    <div className="task-flow" style={{ margin: '16px 0 22px' }}>
                      {entry.etiquetas.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </div>

                  {entry.href && (
                    <div className="pt-2">
                      <Link href={entry.href} className="button button-small">
                        Abrir laboratorio interactivo <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {notebookEntries.length > 0 && (
        <section className="section-block">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Cuaderno abierto · Próximas líneas</p>
              <h2>Cosmología, Filosofía y nuevas hipótesis</h2>
            </div>
            <p className="catalog-count">Espacio listo para incorporar nuevas ideas</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {notebookEntries.map((entry) => {
              const disc = getDiscipline(entry.disciplina);
              return (
                <article key={entry.id} className="feature-card">
                  <div className="flex items-center justify-between w-full mb-3">
                    <span className="eyebrow" style={{ marginBottom: 0, color: disc.acento }}>
                      {disc.simbolo} {disc.nombre}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded border border-[#344964] text-[#a8bad4]">
                      En cuaderno
                    </span>
                  </div>
                  <h3>{entry.titulo}</h3>
                  <p className="mb-3">{entry.tesis}</p>
                  <p className="text-sm text-[#9badc5]">{entry.contraste}</p>
                  <div className="task-flow" style={{ marginTop: 18, marginBottom: 0 }}>
                    {entry.etiquetas.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <section className="section-block">
        <div className="guide-banner">
          <div>
            <p className="eyebrow">Arquitectura extensible</p>
            <h2>Un cuaderno vivo que crece con cada nueva intuición</h2>
            <p>
              Cada hipótesis entra primero como planteamiento claro, se formaliza con matemáticas o física
              verificable y evoluciona hacia un simulador interactivo donde cualquiera puede cambiar supuestos
              y comprobar sus consecuencias por sí mismo.
            </p>
          </div>
          <Link href="/aplicaciones" className="button button-outline">
            Ver todas las apps <span aria-hidden="true">↗</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
