import {BLOC_DEFINITIONS} from './blocs.mjs';
const sum=a=>a.reduce((s,v)=>s+v,0);
export function compareActualBlocs(d){
 const definitions=BLOC_DEFINITIONS.map(b=>({...b,ids:[...b.ids],label:b.id==='investiture'?'Espacios de la investidura de 2023':b.label}));
 // The official count publishes these territorial coalitions separately from FA.
 definitions.find(b=>b.id==='investiture').ids.push('compromis','arames','nc');
 const used=new Set(definitions.flatMap(b=>b.ids));
 definitions.push({id:'other',label:'Resto de candidaturas',ids:d.result.rows.filter(r=>!used.has(r.id)).map(r=>r.id)});
 const rows=definitions.map(b=>{const members=d.result.rows.filter(r=>b.ids.includes(r.id)),votes=sum(members.map(r=>r.votes)),seats=sum(members.map(r=>r.seats));return {...b,members,votes,seats,share:100*votes/d.result.validVotes,toMajority:Math.max(0,176-seats),hasMajority:seats>=176};});
 return {rows,blank:d.result.blankVotes,blankShare:100*d.result.blankVotes/d.result.validVotes,totalSeats:sum(rows.map(r=>r.seats)),voteGap:rows[0].votes-rows[1].votes,shareGap:rows[0].share-rows[1].share,seatGap:rows[0].seats-rows[1].seats};
}
export const POST_CATEGORIES={pp:'PP',psoe:'PSOE / PSC',vox:'Vox',frentes:'Frentes · agrupación de El País',sumar:'Frente Amplio',podemos:'Podemos en solitario',salf:'SALF',aa:'Adelante Andalucía',erc:'ERC',junts:'Junts',bildu:'EH Bildu',pnv:'PNV',bng:'BNG',cc:'Coalición Canaria',upn:'UPN · estimación separada',compromis:'Compromís: Front Valencià',arames:'Aramés',nc:'NC-BC, Podemos, IU, Sumar',blank:'Blanco',ac:'Aliança Catalana · hipótesis',others:'Otras candidaturas · residuo'};
export function validatePostElection(d){
 if(d?.schemaVersion!==1||d.electionDate!=='2026-11-29'||!d.result||!Array.isArray(d.records)||!Array.isArray(d.result.rows))throw Error('Informe no reconocido.');
 const r=d.result,ids=new Set();for(const p of r.rows){if(!p.id||ids.has(p.id)||!Number.isSafeInteger(p.votes)||p.votes<0||!Number.isInteger(p.seats)||p.seats<0||p.seats>350)throw Error('Resultado inválido.');ids.add(p.id);}
 if(!Number.isSafeInteger(r.validVotes)||r.validVotes<=0||sum(r.rows.map(p=>p.seats))!==350||sum(r.rows.map(p=>p.votes))!==r.candidateVotes||r.candidateVotes+r.blankVotes!==r.validVotes||r.validVotes+r.nullVotes!==r.voters)throw Error('Los totales del resultado no cuadran.');
 const recordIds=new Set();for(const f of d.records){if(!f.id||recordIds.has(f.id)||!f.values||Object.values(f.values).some(v=>typeof v!=='number'||!Number.isFinite(v)||v<0||v>100)||f.referenceDate>d.electionDate||!/^https:\/\//.test(f.url))throw Error('Estimación inválida.');recordIds.add(f.id);}
 return d;
}
export function observed(d,ids,kind='votes'){
 if(!Array.isArray(ids)||!ids.length)return null;
 if(ids.includes('blank'))return kind==='seats'?null:d.result.blankVotes/d.result.validVotes*100;
 const rows=ids.map(id=>d.result.rows.find(r=>r.id===id));if(rows.some(r=>!r))return null;
 return kind==='seats'?sum(rows.map(r=>r.seats)):sum(rows.map(r=>r.votes))/d.result.validVotes*100;
}
export function comparePostElection(d,f,key){
 const seatFields={expectedSeats:f.seats?.[key]??null,actualSeats:null,seatError:null};
 const estimate=f.values[key];if(!Number.isFinite(estimate))return {...seatFields,estimate:null,actual:null,error:null,note:'Sin cifra publicada.'};
 const scope=f.scopes?.[key];
 if(scope?.alternatives){const vals=scope.alternatives.map(ids=>observed(d,ids));if(vals.some(v=>v===null))throw Error('Ámbito de comparación inexistente.');const low=Math.min(...vals),high=Math.max(...vals);return {...seatFields,estimate,actual:null,error:null,actualLow:low,actualHigh:high,errorLow:estimate-high,errorHigh:estimate-low,note:scope.note||'Ámbito electoral no documentado.'};}
 const ids=scope?.ids;if(!ids)return {...seatFields,estimate,actual:null,error:null,note:scope?.note||'Agrupación no comparable: no se fuerza una equivalencia.'};
 const actual=observed(d,ids);if(actual===null)return {estimate,actual:null,error:null,note:'Sin resultado homologable.'};
 const expectedSeats=f.seats?.[key],actualSeats=observed(d,ids,'seats');return {estimate,actual,error:estimate-actual,expectedSeats:expectedSeats??null,actualSeats,seatError:Number.isFinite(expectedSeats)&&actualSeats!==null?expectedSeats-actualSeats:null,note:scope.note||''};
}
export function commonError(d,f){const errors=['psoe','vox'].map(k=>comparePostElection(d,f,k).error);return errors.every(Number.isFinite)?sum(errors.map(Math.abs))/errors.length:null;}
export function predictedPartyIds(d){const own=d.records.find(r=>r.id==='own-mean-20261129');return Object.keys(own.values).filter(k=>!['others','blank'].includes(k));}
export function comparePredictedParty(d,f,key){
 let estimate=f.namedPartyValues?.[key]??f.values[key];
 const row=d.result.rows.find(r=>r.id===key),actual=row?row.votes/d.result.validVotes*100:null;
 const base={key,estimate:Number.isFinite(estimate)?estimate:null,actual,error:null,expectedSeats:f.seats?.[key]??null,actualSeats:row?.seats??null,seatError:null,note:''};
 if(key==='upn')return {...base,actual:null,actualSeats:null,note:'Nuestra predicción separaba UPN; el resultado publica UPN-PP. No se inventa un resultado de UPN por separado.'};
 if(key==='ac'||actual===null)return {...base,note:'No figura una candidatura con esa denominación en la tabla de resultados. No se sustituye por cero.'};
 if(key==='pp'&&f.scopes?.pp?.ids?.includes('upn'))return {...base,estimate:null,note:'Esta fuente publica PP junto con UPN; falta una cifra de PP por separado.'};
 if(!Number.isFinite(estimate))return {...base,note:key==='sumar'&&Number.isFinite(f.values.frentes)?'La fuente publica Frentes agrupados y no ofrece aquí Frente Amplio por separado.':'Sin dato publicado para este partido en la entrada consultada.'};
 return {...base,error:estimate-actual,seatError:Number.isFinite(base.expectedSeats)?base.expectedSeats-row.seats:null,note:key==='pp'&&f.scopes?.pp?.alternatives?'Se compara la cifra etiquetada PP con PP, sin sumar UPN. La fuente no documenta el desglose de UPN.':f.namedPartyValues?.[key]!==undefined?'Cifra separada publicada para el partido; no se usa el total de Frentes.':key==='sumar'?'Se conserva exactamente la cifra que figuraba como Frente Amplio, sin reagruparla después del resultado.':''};
}
export const GESOP_PARTY_IDS=Object.freeze(['pp','psoe','vox','podemos','salf']);
export function predictedPartyError(d,f,keys=predictedPartyIds(d)){const rows=keys.map(k=>comparePredictedParty(d,f,k)),included=rows.filter(r=>Number.isFinite(r.error)),total=included.reduce((s,r)=>s+Math.abs(r.error),0);return {rows,count:included.length,universe:rows.length,totalAbsolute:total,mae:included.length?total/included.length:null};}
export function rankPostElection(d,records,{keys=predictedPartyIds(d),requireComplete=false}={}){
 const ranked=records.map(record=>{const evaluation=predictedPartyError(d,record,keys);return {record,evaluation,score:(requireComplete?evaluation.count===keys.length:evaluation.count>=3)?evaluation.mae:null};}).sort((a,b)=>(a.score===null?Infinity:a.score)-(b.score===null?Infinity:b.score)||a.record.name.localeCompare(b.record.name,'es'));
 let previous=null,position=null;return ranked.map((entry,i)=>{if(entry.score===null)return {...entry,position:null};if(previous===null||Math.abs(entry.score-previous)>1e-10)position=i+1;previous=entry.score;return {...entry,position};});
}
