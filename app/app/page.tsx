import Portal from '@/components/learning/Portal';
import Link from 'next/link';
import { pageMetadata } from '@/lib/seo';
import JourneyInvitation from '@/components/home/JourneyInvitation';
import Hero from '@/components/home/Hero';
import TrainingPlatformCTA from '@/components/home/TrainingPlatformCTA';
import FeaturedApplications from '@/components/home/FeaturedApplications';
import PracticalGuide from '@/components/home/PracticalGuide';
import AINewsWidget from '@/components/AINewsWidget';
export const metadata = pageMetadata('/');
export default function Home() {
  return <>
    <Hero /><Portal /><section className="site-shell section-block"><div className="guide-banner"><div><p className="eyebrow">Centro de conocimiento · Doctrina viva 2.0</p><h2>Una nueva disciplina de dirección empresarial.</h2><p>Veinte principios históricos revisados, cuatro hipótesis nuevas, evidencia científica, currículo completo y tres laboratorios de dirección.</p></div><Link href="/mejores-practicas/doctrina-viva" className="button">Explorar la doctrina →</Link></div></section><JourneyInvitation /><FeaturedApplications /><PracticalGuide />
    <section className="site-shell section-block"><AINewsWidget limit={3} showViewAll /></section>
    <TrainingPlatformCTA />
  </>;
}
