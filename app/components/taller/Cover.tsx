import type { Category } from '@/lib/taller';

const palette: Record<Category, [string,string,string]> = {
  industria: ['#102643','#2074a0','#77e8e4'],
  empresa: ['#222345','#5d4cb2','#c0aaff'],
  economia: ['#153c36','#248474','#a2e8b3'],
  ciencia: ['#181e47','#5143a1','#9ccaff'],
  historia: ['#41283a','#a45a4a','#ffd092'],
  educacion: ['#183653','#4279a2','#f6cc79'],
};
export function Cover({category, id}: {category: Category; id: string}) {
  const [dark, mid, light] = palette[category];
  const grad = 'g-' + id;
  const seed = [...id].reduce((n,c) => n + c.charCodeAt(0),0);
  return <svg viewBox="0 0 480 270" preserveAspectRatio="xMidYMid slice" aria-hidden="true" width="100%" height="100%">
    <defs>
      <linearGradient id={grad} x1="0" x2="1" y1="0" y2="1">
        <stop stopColor={dark}/><stop offset=".62" stopColor={mid}/><stop offset="1" stopColor={dark}/>
      </linearGradient>
      <radialGradient id={grad+'halo'}><stop stopColor={light} stopOpacity=".4"/><stop offset="1" stopColor={light} stopOpacity="0"/></radialGradient>
    </defs>
    <rect width="480" height="270" fill={'url(#'+grad+')'}/>
    <circle cx={260+seed%85} cy="85" r="155" fill={'url(#'+grad+'halo)'}/>
    <g fill="none" stroke={light} strokeWidth="1.2">
      {category === 'ciencia' && <>
        {[0,1,2,3,4,5].map(i=><ellipse key={i} cx="305" cy="135" rx={55+i*19} ry={23+i*10} transform={'rotate('+(i*18-42)+' 305 135)'} opacity={.35+i*.09}/>)}
        <circle cx="305" cy="135" r="11" fill={light}/><circle cx="402" cy="94" r="5" fill={light}/>
      </>}
      {category === 'industria' && <>
        {[0,1,2,3,4,5,6].map(i=><path key={i} d={'M '+(65+i*15)+' 250 L '+(150+i*15)+' 165 L '+(245+i*15)+' 165 L '+(315+i*15)+' 95 L '+(400+i*15)+' 95'} opacity={.25+i*.1}/>)}
        {[0,1,2,3].map(i=><rect key={i} x={226+i*15} y={68-i*9} width="104" height="104" rx="8" transform={'rotate(45 '+(278+i*15)+' '+(120-i*9)+')'} opacity=".65"/>)}
      </>}
      {category === 'historia' && <>
        {[0,1,2,3,4].map(i=><path key={i} d={'M '+(130+i*12)+' 245 V '+(137-i*7)+' A '+(54+i*6)+' '+(54+i*6)+' 0 0 1 '+(238+i*24)+' '+(137-i*7)+' V 245'} opacity={.28+i*.15}/>)}
        <path d="M75 246H450M100 253H470" opacity=".8"/>
      </>}
      {category === 'economia' && <>
        {[0,1,2,3,4,5,6].map(i=><g key={i} opacity={.36+i*.08}><rect x={100+i*42} y={223-(35+i*19+(seed%13))} width="24" height={35+i*19+(seed%13)} rx="3"/><path d={'M '+(110+i*42)+' '+(211-(35+i*19+(seed%13)))+' v '+(20+i*3)}/></g>)}
        <path d="M90 200 Q185 170 249 119 T430 51" strokeWidth="3" opacity=".8"/>
      </>}
      {category === 'empresa' && <>
        {[0,1,2,3,4].map(i=><path key={i} d={'M 116 '+(200-i*23)+' L 268 '+(149-i*23)+' L 418 '+(193-i*23)+' L 268 '+(244-i*23)+' Z'} opacity={.3+i*.14}/>)}
        <circle cx="268" cy="130" r="8" fill={light}/>
      </>}
      {category === 'educacion' && <>
        {[0,1,2,3,4].map(i=><path key={i} d={'M 110 '+(132+i*13)+' Q 185 '+(105+i*14)+' 267 '+(151+i*12)+' Q 343 '+(103+i*14)+' 420 '+(122+i*13)} opacity={.3+i*.15}/>)}
        <path d="M267 150V219" strokeWidth="2"/>
      </>}
    </g>
    <g fill={light} opacity=".7">
      {Array.from({length:17},(_,i)=><circle key={i} cx={(seed*13+i*47)%460+10} cy={(seed*7+i*31)%240+12} r={i%4===0?2:1}/>)}
    </g>
  </svg>;
}
