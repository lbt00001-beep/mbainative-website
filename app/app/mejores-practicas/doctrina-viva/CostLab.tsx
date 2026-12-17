'use client';
import { useState } from 'react';
const fields=[['n','Expedientes al mes',1000],['manual','Minutos humanos por expediente',20],['wage','Coste humano por hora (€)',30],['tokens','Tokens por intento',10000],['price','Coste combinado por millón de tokens (€)',5],['attempts','Intentos medios por expediente',1.2],['review','Minutos de supervisión por expediente',4],['accept','Aceptados tras IA (%)',90],['fixed','Otros costes mensuales (€)',400],['error','Coste adicional por expediente fallido (€)',2]] as const;
type Key=typeof fields[number][0];
const initial=Object.fromEntries(fields.map(([k,,v])=>[k,v])) as Record<Key,number>;
const money=(n:number)=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR'}).format(n);
export default function CostLab(){
 const [v,setV]=useState(initial);
 const baseline=v.n*v.manual*v.wage/60;
 const failures=v.n*(1-v.accept/100);
 const inference=v.n*v.tokens*v.attempts*v.price/1e6;
 const total=inference+v.n*v.review*v.wage/60+failures*(v.manual*v.wage/60+v.error)+v.fixed;
 const per=v.n>0?total/v.n:null;
 return <div className="source-card"><h3 className="text-xl font-semibold">Simulador de economía unitaria</h3><p className="mt-3">Escenario hipotético, editable. Supone que los expedientes rechazados por IA se completan manualmente con la misma calidad de referencia; los costes adicionales de fallo no incluyen riesgos catastróficos ni externalidades.</p>
 <div className="grid gap-4 sm:grid-cols-2 mt-6">{fields.map(([key,label])=><label key={key} className="flex flex-col gap-2 text-sm"><span>{label}</span><input type="number" min={0} max={key==='accept'?100:1000000000} step={key==='attempts'||key==='price'||key==='error'?0.1:1} value={v[key]} onChange={e=>{const x=Number(e.target.value);setV(prev=>({...prev,[key]:Number.isFinite(x)?Math.max(0,Math.min(key==='accept'?100:1000000000,x)):0}))}} className="rounded border border-slate-500 bg-slate-900 p-3 text-white w-full"/></label>)}</div>
 <div aria-live="polite" className="grid gap-4 sm:grid-cols-2 mt-6">{[['Base manual / mes',money(baseline)],['Flujo híbrido / mes',money(total)],['Coste híbrido por expediente',per===null?'No aplicable':money(per)],['Ahorro (+) o sobrecoste (−)',money(baseline-total)]].map(([label,value])=><div key={label} className="rounded bg-slate-900 p-4"><p>{label}</p><strong className="text-2xl text-blue-300">{value}</strong></div>)}</div>
 <p className="mt-4">Inferencia: {money(inference)}. Rechazos previstos: {new Intl.NumberFormat('es-ES',{maximumFractionDigits:1}).format(failures)}. Ahorro de tiempo no equivale automáticamente a ahorro de caja.</p><button className="button button-outline mt-4" onClick={()=>setV(initial)}>Restablecer ejemplo</button></div>
}
