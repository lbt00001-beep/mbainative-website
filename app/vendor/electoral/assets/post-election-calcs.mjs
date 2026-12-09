const sum=a=>a.reduce((s,v)=>s+v,0);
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
export function rankPostElection(d,records){
 const ranked=records.map(record=>({record,score:commonError(d,record)})).sort((a,b)=>(a.score===null?Infinity:a.score)-(b.score===null?Infinity:b.score)||a.record.name.localeCompare(b.record.name,'es'));
 let previous=null,position=null;return ranked.map((entry,i)=>{if(entry.score===null)return {...entry,position:null};if(previous===null||Math.abs(entry.score-previous)>1e-10)position=i+1;previous=entry.score;return {...entry,position};});
}
