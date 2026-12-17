import Page from '@/components/learning/CurriculumPage';
import {pageMetadata} from '@/lib/seo';
export const metadata=pageMetadata('/en/curriculum');
export default function Route(){return <Page locale="en"/>;}
