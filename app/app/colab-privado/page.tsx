import type { Metadata } from 'next';
import ColabPrivadoClient from './ColabPrivadoClient';

export const metadata: Metadata = {
  title: 'Modo Privado · Estudio Google Colab',
  description: 'Panel privado de uso personal para preparar proyectos de vídeo en Google Drive y lanzarlos en Google Colab con apagado automático.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function ColabPrivadoPage() {
  return <ColabPrivadoClient />;
}
