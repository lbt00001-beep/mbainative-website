export interface CostInput {n:number;manual:number;wage:number;input:number;output:number;inputPrice:number;outputPrice:number;cached:number;cachePrice:number;attempts:number;review:number;accept:number;fixed:number;error:number;tools:number;setup:number;months:number}
export const costDefaults:CostInput={n:1000,manual:20,wage:30,input:8000,output:2000,inputPrice:2,outputPrice:8,cached:25,cachePrice:0.2,attempts:1.2,review:4,accept:90,fixed:400,error:2,tools:0.01,setup:2400,months:12};
function finite(values:object){for(const value of Object.values(values))if(!Number.isFinite(value)||value<0)throw new RangeError('Inputs must be finite and non-negative');}
function percent(value:number){if(value>100)throw new RangeError('Percentage exceeds 100');}
export function calculateCosts(v:CostInput){
 finite(v);percent(v.cached);percent(v.accept);if(v.attempts<1||v.months<1)throw new RangeError('Attempts and months must be at least one');
 const baseline=v.n*v.manual*v.wage/60;
 const rejected=v.n*(1-v.accept/100);
 const inference=v.n*v.attempts*(v.input*((1-v.cached/100)*v.inputPrice+v.cached/100*v.cachePrice)+v.output*v.outputPrice)/1e6;
 const tools=v.n*v.attempts*v.tools;
 const review=v.n*v.review*v.wage/60;
 const fallback=rejected*(v.manual*v.wage/60+v.error);
 const overhead=v.fixed+v.setup/v.months;
 const total=inference+tools+review+fallback+overhead;
 const hours=v.n*v.manual/60-(v.n*v.review+rejected*v.manual)/60;
 return {baseline,rejected,inference,tools,review,fallback,overhead,total,hours,saving:baseline-total,perCase:v.n?total/v.n:null,breakEvenVolume:(baseline-(total-overhead))>0?overhead/((baseline-(total-overhead))/v.n):null};
}
export interface OrganisationInput {daily:number;minutes:number;delegated:number;exceptions:number;review:number;people:number;hours:number}
export const organisationDefaults:OrganisationInput={daily:100,minutes:20,delegated:70,exceptions:15,review:4,people:3,hours:6};
export function calculateOrganisation(v:OrganisationInput){
 finite(v);percent(v.delegated);percent(v.exceptions);
 const assisted=v.daily*v.delegated/100;
 const humanMinutes=(v.daily-assisted)*v.minutes+assisted*(v.review+v.exceptions/100*v.minutes);
 const capacityMinutes=v.people*v.hours*60;
 const perCase=v.daily?humanMinutes/v.daily:((1-v.delegated/100)*v.minutes+v.delegated/100*(v.review+v.exceptions/100*v.minutes));
 const capacity=perCase>0?capacityMinutes/perCase:null;
 return {humanHours:humanMinutes/60,capacityHours:capacityMinutes/60,utilisation:capacityMinutes?humanMinutes/capacityMinutes:null,capacity,backlog:Math.max(0,v.daily-(capacity??v.daily)),stable:humanMinutes===0||humanMinutes<capacityMinutes,requiredFte:v.hours?humanMinutes/(v.hours*60):null};
}
export interface AutonomyInput {mode:'draft'|'approval'|'bounded';amount:number;limit:number;identity:boolean;evidence:boolean;reversible:boolean;reserved:boolean;approved:boolean;stop:boolean}
export const autonomyDefaults:AutonomyInput={mode:'bounded',amount:250,limit:500,identity:true,evidence:true,reversible:true,reserved:false,approved:false,stop:false};
export type AutonomyDecision='stopped'|'blocked-identity'|'blocked-evidence'|'reserved'|'over-budget'|'draft'|'needs-approval'|'execute-approved'|'execute-bounded';
export function decideAutonomy(v:AutonomyInput):AutonomyDecision{
 finite({amount:v.amount,limit:v.limit});
 if(v.stop)return 'stopped';if(!v.identity)return 'blocked-identity';if(!v.evidence)return 'blocked-evidence';
 if(v.reserved)return 'reserved';if(v.amount>v.limit)return 'over-budget';
 if(v.mode==='draft')return 'draft';
 if(v.mode==='approval'||!v.reversible)return v.approved?'execute-approved':'needs-approval';
 return 'execute-bounded';
}
