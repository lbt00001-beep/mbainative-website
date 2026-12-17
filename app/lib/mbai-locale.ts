export type Locale = 'es'|'en';
export const learningRoutes = {
 home:['/','/en'],doctrine:['/mejores-practicas/doctrina-viva','/en/doctrine'],principles:['/mejores-practicas/doctrinas','/en/principles'],curriculum:['/formacion','/en/curriculum'],research:['/investigacion','/en/research'],schools:['/escuelas-de-negocios','/en/business-schools'],labs:['/laboratorios','/en/labs']
} as const;
export function route(key:keyof typeof learningRoutes,locale:Locale){return learningRoutes[key][locale==='en'?1:0];}
export function alternateRoute(path:string){const entry=Object.values(learningRoutes).find(pair=>pair.includes(path as never));return entry?entry[path.startsWith('/en')?0:1]:path.startsWith('/en')?'/':'/en';}
