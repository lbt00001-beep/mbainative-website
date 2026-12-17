// MBAI website integration v2.0.1. Compiled embedded application versions and creation credits remain unchanged.
export const luminance=rgb=>rgb.map(v=>v/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0);
export const contrast=(a,b)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
export function accessibleColor(fg,bg,minimum=5.4){if(contrast(fg,bg)>=minimum)return fg;const end=contrast([0,0,0],bg)>contrast([255,255,255],bg)?[0,0,0]:[255,255,255];let low=0,high=1;for(let i=0;i<16;i++){const m=(low+high)/2;const color=fg.map((v,j)=>v+(end[j]-v)*m);if(contrast(color,bg)>=minimum)high=m;else low=m;}return fg.map((v,j)=>Math.round(v+(end[j]-v)*high));}
let colorContext;const colorCache=new Map();
function rgba(text){if(colorCache.has(text))return colorCache.get(text);if(!colorContext){const canvas=document.createElement('canvas');canvas.width=canvas.height=1;colorContext=canvas.getContext('2d',{willReadFrequently:true});}colorContext.clearRect(0,0,1,1);colorContext.fillStyle=text;colorContext.fillRect(0,0,1,1);const values=[...colorContext.getImageData(0,0,1,1).data];const result=[...values.slice(0,3),values[3]/255];colorCache.set(text,result);return result;}
const blend=(top,bottom)=>top.slice(0,3).map((v,i)=>v*top[3]+bottom[i]*(1-top[3]));
function background(el){const chain=[];for(let p=el;p;p=p.parentElement)chain.unshift(rgba(getComputedStyle(p).backgroundColor));return chain.reduce((base,c)=>blend(c,base),[255,255,255]);}
const mobileRules={
 benchmarks:'.app-container{min-width:0;padding:16px}header{flex-wrap:wrap;gap:14px}.header-actions,.nav-tabs{flex-wrap:wrap;min-width:0;max-width:100%}.table-responsive{min-width:0;max-width:100%}',
 evolution:'input[type=range]{min-width:0!important}.flex.items-center.gap-4:has(>input[type=range]){flex-wrap:wrap}.flex.items-center.gap-4>input[type=range]{flex:1 1 100%;width:100%}',
 vote:'header .h-16{height:auto;min-height:64px;flex-wrap:wrap;gap:12px;padding-block:10px}header nav{width:100%;max-width:100%;min-width:0;overflow-x:auto}header nav>*{flex-shrink:0}',
 pensions:'.app-shell{grid-template-columns:minmax(0,1fr)!important;max-width:100%;width:100%}.menubar{min-width:0;overflow-x:auto}.menu-left,.menu-right{flex-shrink:0}.workspace{width:100%;min-width:0;grid-template-columns:minmax(0,1fr)!important}.workspace>*,.panel,.right-canvas,.mid-grid,.bottom-grid,.kpi-row{min-width:0!important;max-width:100%}.statusbar{min-width:0;max-width:100%;overflow-x:auto}'
};
export function applyIntegration(document,settings){
 if(settings.responsive&&mobileRules[settings.responsive]&&!document.getElementById('mbai-responsive-integration')){const style=document.createElement('style');style.id='mbai-responsive-integration';style.textContent=(settings.responsive==='benchmarks'?'#settingsSidebar:not(.open){display:none}':'')+'@media(max-width:760px){'+mobileRules[settings.responsive]+'}';document.head.append(style);}
 if(settings.wrapTables){[...document.querySelectorAll('table')].forEach((table,i)=>{if(table.parentElement.classList.contains('mbai-table-scroll'))return;const wrap=document.createElement('div');wrap.className='mbai-table-scroll';wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Tabla del estudio '+(i+1)+': desplazamiento horizontal');wrap.style.cssText='max-width:100%;overflow:auto;';table.before(wrap);wrap.append(table);});}
 if(settings.mobileStack){const sidebar=document.querySelector(settings.mobileStack);if(sidebar){sidebar.setAttribute('data-mbai-stacked-nav','');sidebar.parentElement?.setAttribute('data-mbai-stacked-layout','');if(!document.getElementById('mbai-mobile-stack-style')){const style=document.createElement('style');style.id='mbai-mobile-stack-style';style.textContent='@media(max-width:760px){[data-mbai-stacked-layout]{flex-direction:column!important}[data-mbai-stacked-nav]{width:100%!important;max-height:210px!important;flex-basis:210px!important;overflow:auto!important;border-right:0!important;border-bottom:1px solid #cbd5e1}[data-mbai-stacked-layout]>main{width:100%!important;min-width:0!important}}';document.head.append(style);}}}
 for(const [selector,label] of Object.entries(settings.labels??{}))for(const el of document.querySelectorAll(selector))el.setAttribute('aria-label',label);
 for(const selector of settings.underline??[])for(const el of document.querySelectorAll(selector)){el.style.textDecoration='underline';el.style.textUnderlineOffset='3px';}
 for(const selector of settings.scroll??[])for(const el of document.querySelectorAll(selector)){if(!el.hasAttribute('tabindex'))el.setAttribute('tabindex','0');}
 for(const selector of settings.contrast??[])for(const el of document.querySelectorAll(selector)){
  const style=getComputedStyle(el);if(style.display==='none'||style.visibility==='hidden')continue;
  if(Number(style.opacity)<1)el.style.setProperty('opacity','1','important');
  const bg=background(el);const fg=rgba(style.color).slice(0,3);const min=Number.parseFloat(style.fontSize)>=24||(Number.parseFloat(style.fontSize)>=18.66&&Number.parseInt(style.fontWeight)>=700)?3.6:5.4;
  if(contrast(fg,bg)<min){el.style.setProperty('color','rgb('+accessibleColor(fg,bg,min).join(',')+')','important');el.style.setProperty('opacity','1','important');}
 }
}
if(typeof window!=='undefined'){
 const mount=async()=>{const response=await fetch('/integration-accessibility.json');if(!response.ok)return;const data=await response.json();const settings=data.pages[location.pathname];if(!settings)return;let timer;const apply=()=>applyIntegration(document,settings);apply();const observer=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(apply,120);});observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});window.addEventListener('pagehide',()=>{observer.disconnect();clearTimeout(timer);},{once:true});};
 const afterHydration=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>mount().catch(()=>{})));
 if(document.readyState==='complete')afterHydration();else window.addEventListener('load',afterHydration,{once:true});
}
