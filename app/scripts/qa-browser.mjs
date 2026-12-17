const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
import fs from 'node:fs/promises';import path from 'node:path';
const base=process.argv[2]||'http://127.0.0.1:3007';const all=process.env.QA_ROUTES?JSON.parse(process.env.QA_ROUTES):JSON.parse(await fs.readFile('docs/audit-2026-12-17/browser-routes.json','utf8'));
const out=process.env.QA_OUTPUT;if(!out||!process.env.AXE_PATH)throw Error('Set QA_OUTPUT and AXE_PATH; see audit VALIDATION.md');await fs.mkdir(out,{recursive:true});const report=[];
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true,args:['--disable-dev-shm-usage']});
let cursor=0;
await Promise.all(Array.from({length:2},async()=>{while(cursor<all.length){const route=all[cursor++];for(const mode of ['desktop','mobile']){
 const context=await browser.newContext({viewport:mode==='desktop'?{width:1440,height:1000}:{width:390,height:844},isMobile:mode==='mobile',hasTouch:mode==='mobile',deviceScaleFactor:1,reducedMotion:'reduce',bypassCSP:route.startsWith('/aplicaciones/observatorio-electoral')});const page=await context.newPage();const errors=[];const network=[];const safe=s=>s.replace(/([?&](?:key|token|apikey|api_key)=)[^&\s]+/gi,'$1[redacted]');
 page.on('pageerror',e=>errors.push(safe(e.message)));page.on('response',r=>{if(r.status()>=400)network.push({status:r.status(),url:safe(r.url())});});
 const filename=mode+'-'+String(all.indexOf(route)+1).padStart(3,'0');let item={route,mode,filename};
 try{
 const response=await page.goto(base+route,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForTimeout(Number(process.env.QA_SETTLE_MS||9000));
 item={...item,status:response?.status(),title:await page.title(),...await page.evaluate(()=>({lang:document.documentElement.lang,h1:[...document.querySelectorAll('h1')].map(e=>e.textContent),overflow:document.documentElement.scrollWidth>innerWidth+2,scrollWidth:document.documentElement.scrollWidth,width:innerWidth,height:document.documentElement.scrollHeight,images:[...document.images].filter(e=>!e.complete||e.naturalWidth===0).map(e=>e.getAttribute('src')),links:[...document.querySelectorAll('a[href]')].map(e=>e.getAttribute('href')),badAnchors:[...document.querySelectorAll('a[href^="#"]')].map(e=>e.getAttribute('href')).filter(h=>h.length>1&&!document.getElementById(decodeURIComponent(h.slice(1))))}))};
 item.viewportWidth=mode==='desktop'?1440:390;item.overflow=item.scrollWidth>item.viewportWidth+2||item.width>item.viewportWidth+2;
 await page.screenshot({path:path.join(out,filename+'.png'),fullPage:false});
 await page.screenshot({path:path.join(out,filename+'-full.png'),fullPage:true,timeout:60000});
 try{await page.addScriptTag({path:process.env.AXE_PATH});const axe=await page.evaluate(async()=>{const r=await window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}});return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary})).slice(0,20)})),incomplete:r.incomplete.map(v=>v.id)};});item.axe=axe;}catch(e){item.axeError=e.message;}
 }catch(e){item.error=safe(e.message);}
 item.errors=errors;item.network=network;report.push(item);await fs.writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2));await context.close();console.log(mode+' '+route+' '+item.status+' '+(item.overflow?'OVERFLOW ':'')+(item.axe?.violations.length??'?')+' a11y');
}}}));
await browser.close();console.log('Complete: '+report.length+' page/viewports');
