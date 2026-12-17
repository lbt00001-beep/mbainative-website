import Page from '@/components/learning/DoctrinePage';
import {pageMetadata} from '@/lib/seo';
export const metadata=pageMetadata('/en/doctrine');
export default function Route(){return <Page locale="en"/>;}
