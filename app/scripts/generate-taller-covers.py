"""Generate original, topic-specific editorial illustrations for the Taller.
No external assets or fonts are fetched. Run from app/: python3 scripts/generate-taller-covers.py
"""
from pathlib import Path
import json, math, re, html, colorsys, hashlib
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/taller-covers'
OUT.mkdir(parents=True,exist_ok=True)
CAT=json.loads((ROOT/'data/taller-catalog.json').read_text())
PALETTES={
 'industria':[('#102438','#16516a','#70e7df','#f3be75'),('#18213c','#364d81','#84b8ff','#ffc77d')],
 'empresa':[('#211d3c','#4b3b73','#c4aaff','#f8c77d'),('#142942','#285880','#87d9ff','#ffbf86')],
 'economia':[('#102e2d','#246052','#95e8c1','#f6c982'),('#172940','#31567a','#83d9ec','#f5bd79')],
 'ciencia':[('#181a3e','#383c78','#a8b8ff','#ffd289'),('#10253b','#264e73','#89dbff','#eeb2db')],
 'historia':[('#362336','#73474d','#ffcb88','#9dcde6'),('#28263a','#544a69','#eac189','#a0e3db')],
 'educacion':[('#17334a','#346b83','#97e7e0','#ffd485'),('#262743','#524c84','#c0b9ff','#ffd087')],
}
def col(c):return {'M':'url(#metal)','A':'url(#accent)','W':'url(#warm)','G':'url(#glass)','S':'#102035','L':'var(--l)','H':'var(--h)','D':'var(--d)','B':'var(--b)'}.get(c,c)
def P(d,f='none',s='L',w=1.5,op=1):
 return f'<path d="{d}" fill="{col(f)}" stroke="{col(s)}" stroke-width="{w}" opacity="{op}"/>'
def R(x,y,w,h,f='none',s='none',r=0,op=1):
 return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{col(f)}" stroke="{col(s)}" opacity="{op}"/>'
def C(x,y,r,f='none',s='none',op=1):
 return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{col(f)}" stroke="{col(s)}" opacity="{op}"/>'
def E(x,y,rx,ry,f='none',s='none',op=1):
 return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{col(f)}" stroke="{col(s)}" opacity="{op}"/>'
def G(x,y,a,scale=1,rot=0):
 return f'<g transform="translate({x} {y}) rotate({rot}) scale({scale})">{a}</g>'
def shadow(x=260,y=234,rx=128,ry=13):return E(x,y,rx,ry,'#071323','none',.35)
def line(x,y,a,b,s='L',w=1.4,op=1):return P(f'M{x} {y}L{a} {b}','none',s,w,op)
def poly(pts,f='M',s='L',w=1.2,op=1):return P('M'+'L'.join(f'{x:.2f} {y:.2f}' for x,y in pts)+'Z',f,s,w,op)
def cube(x,y,w,h,d,f='M'):
 return poly([(x,y),(x+d,y-d*.48),(x+w+d,y-d*.48),(x+w,y)],'G')+poly([(x+w,y),(x+w+d,y-d*.48),(x+w+d,y+h-d*.48),(x+w,y+h)],'D')+R(x,y,w,h,f,'L',2)
def ball(x,y,r,f='G'):
 return C(x,y,r,f,'L')+E(x-r*.28,y-r*.35,r*.23,r*.12,'#ffffff','none',.32)
def ring(x,y,r,th=6):
 return C(x,y,r,'none','H')+C(x,y,r-th,'none','L',.65)
def gear(x,y,r,teeth=12):
 pts=[]
 for i in range(teeth*4):
  a=math.tau*i/(teeth*4);rr=r*(1 if i%4 in (1,2) else .83)
  pts.append((x+rr*math.cos(a),y+rr*math.sin(a)))
 return poly(pts,'M','L')+C(x,y,r*.54,'D','H')+C(x,y,r*.23,'G','L')
def chip(x,y,w=98,h=72):
 a=''
 for i in range(8):
  xx=x+8+i*(w-16)/7;a+=line(xx,y-8,xx,y,'H',3)+line(xx,y+h,xx,y+h+8,'H',3)
 for i in range(5):
  yy=y+9+i*(h-18)/4;a+=line(x-8,yy,x,yy,'H',3)+line(x+w,yy,x+w+8,yy,'H',3)
 return a+R(x,y,w,h,'M','L',5)+R(x+12,y+12,w-24,h-24,'G','H',3)+P(f'M{x+18} {y+h-18}l14 -18 13 9 18 -20','none','L',1)
def book(x,y,w=82,h=50):
 return poly([(x,y),(x+w*.48,y+9),(x+w*.48,y+h),(x,y+h-9)],'M')+poly([(x+w*.48,y+9),(x+w,y),(x+w,y+h-9),(x+w*.48,y+h)],'G')+''.join(line(x+7,y+10+i*7,x+w*.4,y+17+i*7,'L',.8,.7)+line(x+w*.56,y+16+i*7,x+w-7,y+8+i*7,'L',.8,.7) for i in range(3))
def coin(x,y,r=17):
 return E(x,y+5,r,r*.75,'D','H')+E(x,y,r,r*.75,'W','L')+E(x,y,r*.67,r*.5,'none','L',.8)
def paper(x,y,w=70,h=90):
 return R(x+4,y+5,w,h,'D','none',4)+R(x,y,w,h,'M','L',4)+''.join(line(x+9,y+15+i*10,x+w-9-(i%3)*6,y+15+i*10,'D',1.2,.7) for i in range(5))
def lens(x,y,r=30):
 return line(x+r*.68,y+r*.68,x+r*1.65,y+r*1.65,'H',7)+C(x,y,r,'G','L')+C(x,y,r-5,'none','H',.7)+P(f'M{x-r*.55} {y-r*.1}q2 -12 12 -16','none','#ffffff',2,.65)
def node(x,y,r=6):return C(x,y,r+3,'D','none',.8)+C(x,y,r,'A','L',.95)
def wave(x,y,w,h,cycles=2,s='L',op=1):
 pts=[(x+i*w/100,y+h*math.sin(math.tau*cycles*i/100)) for i in range(101)]
 return P('M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in pts),'none',s,2,op)
def arch(x,y,w=70,h=90):
 return P(f'M{x} {y+h}V{y+w/2}a{w/2} {w/2} 0 0 1 {w} 0V{y+h}h-12V{y+w/2}a{w/2-12} {w/2-12} 0 0 0 {-w+24} 0V{y+h}Z','M','L')
def sat(x,y):
 return G(x,y, R(-18,-12,36,24,'M','L',4)+R(-65,-14,40,28,'G','L',2)+R(25,-14,40,28,'G','L',2)+''.join(line(i,-14,i,14,'L',.8,.7) for i in [-55,-45,-35,35,45,55])+line(-25,0,-18,0,'H',3)+line(18,0,25,0,'H',3)+P('M-8 -12l8 -13 8 13','W','L'))
def moon(x,y,r,phase=0):
 return ball(x,y,r,'G')+C(x-r*.25,y-r*.15,r*.13,'D','L',.45)+C(x+r*.35,y+r*.28,r*.18,'D','L',.45)+C(x+r*.05,y-r*.52,r*.1,'D','L',.5)+('' if phase==0 else P(f'M{x} {y-r}A{r} {r} 0 0 {0 if phase>0 else 1} {x} {y+r}Q{x+phase*r} {y} {x} {y-r}Z','D','none',1,.85))
def stars(n=35,seed=1):
 return ''.join(C(30+(i*79+seed*31)%420,15+(i*47+seed*17)%230,1+(i%5==0)*1.2,'L','none',.35+(i%4)*.15) for i in range(n))
def graph(x=90,y=50,w=290,h=160):
 return P(f'M{x} {y}v{h}h{w}','none','L',1.6)+''.join(line(x,y+i*h/4,x+w,y+i*h/4,'L',.7,.18) for i in range(1,4))
def network(pts,edges):
 return ''.join(line(*pts[a],*pts[b],'L',1.5,.65) for a,b in edges)+''.join(node(x,y,5+(i%3)) for i,(x,y) in enumerate(pts))
def arrow(x,y,a,b,s='H'):
 ang=math.atan2(b-y,a-x);q=8
 return line(x,y,a,b,s,2)+poly([(a,b),(a-q*math.cos(ang-.5),b-q*math.sin(ang-.5)),(a-q*math.cos(ang+.5),b-q*math.sin(ang+.5))],s,'none')
def coil(x,y):
 return R(x,y,78,100,'D','L',5)+R(x+12,y+10,54,80,'M','L',3)+''.join(E(x+39,y+16+i*10,31,7,'none','H') for i in range(8))
def pylon(x,y,h=150):
 return P(f'M{x-28} {y+h}L{x-8} {y}h16l20 {h}M{x-20} {y+h*.7}h40M{x-16} {y+h*.45}h32M{x-11} {y+h*.2}h22M{x-20} {y+h*.7}l36 -{h*.25} -32 -{h*.25} 24 -{h*.2}M{x-26} {y+h*.24}h52','none','L',2)
def scene(k):
 if k=='t001':return shadow()+network([(80,160),(149,95),(220,155),(285,80),(354,146),(411,75)],[(0,1),(0,2),(1,2),(1,3),(2,3),(2,4),(3,4),(4,5)])+G(280,104,chip(0,0,56,38),.8)
 if k=='t003':return stars(50,3)+''.join(E(245,135,34+i*22,15+i*10,'none','L',.22+i*.035) for i in range(7))+''.join(ball(75+(i*71)%320,52+(i*39)%160,3+i%3,'W') for i in range(8))
 if k=='t004':return shadow()+cube(155,113,85,76,31)+cube(265,87,68,61,26,'G')+P('M120 111Q190 35 284 63','none','H',3)+arrow(282,63,306,76)+P('M355 153Q305 220 225 210','none','L',3)+arrow(225,210,207,197)
 if k=='t006':return shadow()+pylon(140,46,157)+pylon(325,62,143)+P('M114 85Q225 134 299 98M166 85Q233 113 351 98','none','H',2)+C(225,118,6,'W','L')
 if k=='t007':return shadow()+E(245,134,100,64,'G','L')+C(245,134,44,'M','H')+C(245,134,25,'D','L')+C(245,134,9,'W','none')+''.join(line(115+i*13,211,148+i*13,226,'H',1,.5) for i in range(16))
 if k=='t008':return stars(28,8)+E(240,209,225,48,'W','none')+P('M15 210Q140 160 230 193T466 190','none','H',2)+G(190,138,cube(0,0,67,34,22)+C(8,41,12,'D','L')+C(68,41,12,'D','L')+line(45,0,51,-28,'L',3)+R(43,-34,22,10,'G','H',2),1.25)
 if k=='t009':return shadow()+''.join(G(104+i*43,157-i*12,cube(0,0,31,25,12,'G')) for i in range(6))+P('M108 97Q200 46 350 57','none','H',2)+''.join(C(119+i*43,97-i*7,3,'W') for i in range(6))
 if k=='t014':return stars(45,14)+G(245,135,E(0,0,98,57,'none','L',.5)+E(0,0,81,46,'none','H',.75)+E(0,0,65,38,'none','L')+ball(0,0,23,'W'),1, -22)+C(112,66,4,'W')+C(376,199,5,'A')
 if k=='t015':return shadow()+''.join(C(125+(i*37)%140,64+(i*53)%136,3+(i%3),'A','none',.7) for i in range(40))+lens(274,124,43)
 if k=='t016':return shadow()+G(135,82,coil(0,0),1.15)+G(242,82,coil(0,0),1.15)+line(142,78,325,78,'H',8)+R(155,206,186,12,'M','L',3)
 if k=='t018':return shadow()+graph(107,48,265,165)+''.join(R(242-(i+1)*(9+i*1.6),59+i*16,(i+1)*(9+i*1.6),11,'A','none',2,.8)+R(247,59+i*16,(i+1)*(8+i*1.5),11,'W','none',2,.8) for i in range(9))
 if k=='t019':return stars(25,19)+P('M149 48Q236 88 325 48L270 136l55 85Q236 181 149 221l55 -85Z','G','L',2,.9)+E(237,48,88,17,'M','H')+E(237,221,88,17,'M','H')+line(237,51,237,218,'H',1,.55)
 if k=='t020':return shadow()+cube(182,107,81,86,24)+R(195,123,14,18,'G','L',2)+R(218,123,14,18,'G','L',2)+network([(101,84),(143,62),(296,57),(359,90),(375,157)],[(0,1),(1,2),(2,3),(3,4)])
 if k=='t021':return shadow()+line(240,70,240,211,'H',5)+P('M135 105L345 88','none','L',5)+C(240,96,10,'W','L')+P('M135 105l-34 60h68Z M345 88l-32 58h64Z','none','L',1.7)+E(135,165,37,8,'M','L')+E(345,146,37,8,'M','L')+G(119,139,coin(0,0),.7)+G(328,118,coin(0,0),.8)+R(195,208,90,9,'M','L',4)
 if k=='t024':return shadow()+''.join(G(120+i*38,82+(i%2)*7,R(0,0,31,115,'M','L',3)+R(5,12,21,6,'W','none',1)+line(7,95,24,95,'H',2)) for i in range(5))+lens(327,138,29)
 if k=='t025':return shadow()+G(105,79,book(0,0,118,75),1,-7)+G(258,102,book(0,0,105,66),1,8)+arrow(221,91,262,94,'H')+P('M121 61Q225 32 346 69','none','L',1,.6)
 if k=='t026':return shadow()+E(230,161,101,41,'M','L')+E(230,155,97,37,'G','H')+''.join(line(147+i*18,133,147+i*18,177,'L',.8,.45) for i in range(10))+''.join(E(230,145+i*7,85-i*4,16,'none','L',.42) for i in range(4))+P('M332 55q-29 37 0 44q29 -7 0 -44Z','A','L',2)
 if k=='t027':return stars(22,27)+G(240,133,C(0,0,12,'W','L')+''.join(E(0,0,70,24,'none','L',.75) if i==0 else f'<g transform="rotate({i*60})">{E(0,0,70,24,"none","L",.75)}</g>' for i in range(3))+C(69,0,6,'A','L'),1.25,12)
 if k=='t028':return shadow()+G(145,74,paper(0,0,80,105),1,-9)+G(200,63,paper(0,0,80,105),1,6)+G(281,133,coin(0,0,28),1)+G(285,161,coin(0,0,28),1)+G(286,189,coin(0,0,28),1)
 if k=='t029':return shadow()+G(160,115,R(-35,-35,70,70,'M','L',10)+''.join(C(a,b,5,'D','H') for a,b in [(-19,-19),(19,-19),(0,0),(-19,19),(19,19)]),1,16)+wave(225,110,143,20,2,'H')+arrow(231,171,365,171)
 if k=='t031':return shadow()+''.join(G(92+i*85,127,cube(0,0,51,58,14)+P('M-5 0L25 -23 57 0Z','W','L'),.88) for i in range(3))+P('M101 104Q235 52 367 82','none','H',2)+node(237,72)
 if k=='t033':return shadow()+cube(98,145,60,55,18)+cube(191,115,60,55,18,'G')+cube(285,79,60,55,18,'W')+arrow(158,147,190,126)+arrow(250,118,283,94)
 if k=='t034':return graph(92,45,285,175)+''.join(C(105+(i*47)%255,56+(i*31)%140,2+(i%4)*.7,['H','L','A'][i%3],'none',.9) for i in range(37))+P('M120 66Q216 76 331 199','none','H',1,.7)
 if k=='t035':return shadow()+poly([(118,80),(207,52),(287,80),(358,65),(385,145),(326,199),(229,211),(140,169)],'G','L')+''.join(P(d,'none','L',1,.65) for d in ['M118 80l102 49 67 -49','M140 169l80 -40 9 82','M220 129l106 70','M287 80l-5 60 103 5','M282 140l44 59'])+node(220,129,8)+node(282,140,6)
 if k=='t036':return graph(102,49,280,167)+P('M109 65Q175 173 245 184T371 204','none','H',3)+G(271,112,coin(0,0,21),1)+G(270,131,coin(0,0,21),1)+G(268,150,coin(0,0,21),1)
 if k=='t038':return shadow()+network([(235,129),(145,66),(117,155),(169,206),(320,57),(365,133),(329,207)],[(0,1),(0,2),(0,3),(0,4),(0,5),(0,6),(1,2),(4,5)])+G(218,110,chip(0,0,36,30),1)
 if k=='t039':return shadow()+G(239,131,gear(0,0,78,14),1,12)+C(239,131,45,'G','L')+''.join(P(f'M239 131q-12 -21 3 -43q22 9 24 24Z','W','L',1,.85) if i==0 else f'<g transform="rotate({i*45} 239 131)">{P("M239 131q-12 -21 3 -43q22 9 24 24Z","W","L",1,.85)}</g>' for i in range(8))+C(239,131,11,'D','H')
 if k=='t040':return shadow()+G(143,135,R(-24,-24,48,48,'M','L',7)+''.join(C(a,b,4,'D') for a,b in [(-12,-12),(12,-12),(0,0),(-12,12),(12,12)]),1,20)+lens(260,112,38)+G(330,173,R(-17,-17,34,34,'W','L',5)+C(0,0,4,'D'),1,-15)
 if k=='t041':return graph(95,49,280,165)+''.join(R(121+i*37,194-i*15,20,20+i*15,'M','L',2) for i in range(6))+P('M112 92Q199 111 282 97T373 75','none','H',2.5)
 if k=='t042':return shadow()+arch(110,80,105,125)+arch(265,80,105,125)+G(200,80,book(0,0,78,48),.9,-8)+P('M120 68Q238 25 357 68','none','H',1.5,.7)
 if k=='t043':return C(173,112,58,'W','H')+C(202,107,18,'D','L')+graph(244,152,132,57)+P('M250 166h27l5 22h39l5 -22h48','none','H',2.5)+stars(15,43)
 if k=='t044':return shadow()+paper(137,66,90,120)+''.join(P(f'M149 {91+i*23}l5 5 10 -12','none','H',2.4) for i in range(3))+G(288,119,ring(0,0,34,6)+P('M0 0l17 -17','none','H',3)+C(0,0,4,'W'),1)
 if k=='t047':return shadow()+''.join(G(155,168-i*22,cube(0,0,106,14,32,'G'),1) for i in range(4))+G(185,65,chip(0,0,62,40),1)+line(142,218,320,218,'H',2)
 if k=='t049':return stars(24,49)+ball(164,132,48,'W')+moon(278,132,35,1)+ball(377,132,23,'G')+line(109,186,401,186,'L',1,.6)+P('M208 109L352 122M208 155l144 -12','none','H',1,.6)
 if k=='t050':return shadow()+G(160,132,P('M-35 -19l18 13 15 -7 -12 -18 11 -16 22 17 2 17 -8 16 -45 48 -13 -13 43 -46Z','M','L',2),1,15)+coil(270,91)
 if k=='t052':return shadow()+network([(97,81),(97,132),(97,183),(185,130),(274,130),(352,92),(352,169)],[(0,3),(1,3),(2,3),(3,4),(4,5),(4,6)])+R(248,105,48,50,'G','H',5)
 if k=='t053':return shadow()+''.join(G(111+i*50,187-i*23,coin(0,0,21),1) for i in range(5))+P('M91 214h54v-23h50v-23h50v-23h50v-23h60','none','L',2)+paper(350,73,43,59)
 if k=='t054':return shadow()+P('M115 154L340 97','none','H',12)+poly([(206,211),(239,150),(274,211)],'M','L')+ball(134,148,19,'W')+ball(329,100,24,'G')+line(107,216,370,216,'L',2)
 if k=='t055':return shadow()+ball(160,132,32,'G')+P('M193 132Q240 132 259 87T344 69M193 132Q243 132 268 159T356 184','none','L',2)+arrow(304,69,346,69,'H')+arrow(319,183,356,184,'A')+ring(363,69,14,4)+ring(372,184,14,4)
 if k=='t056':return shadow()+''.join(P(f'M80 {85+i*24}C180 {85+i*24} 215 {170-i*20} 350 {110+i*8}S405 {96+i*5} 424 {93+i*4}','none',['L','H','A'][i%3],3,.8) for i in range(5))+''.join(C(82,85+i*24,5,'W','L') for i in range(5))
 if k=='t058':return stars(45,58)+graph(102,58,270,151)+P('M106 204Q134 201 163 151T213 90T273 122T354 195','none','H',3)+P('M106 206Q145 197 174 163T216 101T271 126T354 202','none','L',1.5,.8)
 if k=='t059':return shadow()+''.join(C(240+(40+j*23)*math.cos(math.pi+i*math.pi/14),200+(40+j*23)*math.sin(math.pi+i*math.pi/14),5,'A' if i<8 else 'W','L') for j in range(5) for i in range(15))+line(111,213,369,213,'L',1)
 if k=='t062':return shadow()+G(120,72,paper(0,0,65,92),1,-8)+R(229,77,125,94,'D','L',7)+''.join(R(239+i*16,85,10,75,'G','H',2) for i in range(7))+C(291,185,23,'M','L')+C(291,185,8,'D','H')
 if k=='t063':return shadow()+P('M98 99Q175 71 221 116T349 98L380 170Q293 204 226 165T105 180Z','G','L',1.5)+P('M125 148Q208 95 324 143','none','H',2)+''.join(node(x,y,5) for x,y in [(125,148),(195,124),(264,127),(324,143)])+G(207,133,P('M-16 0h32l-7 9h-18Z','W','L')+P('M0 -23v23h16Z','M','L'),1)
 if k=='t064':return shadow()+G(148,130,gear(0,0,47,10),1)+G(226,162,gear(0,0,29,9),1)+G(295,94,chip(0,0,61,45),1)+P('M108 96v-29h63v29M119 67v-15h40v15','none','H',5)+arrow(252,102,283,102)
 if k=='t065':return graph(87,48,295,160)+wave(94,128,280,8,2,'L',.45)+P('M94 128Q155 130 200 126T265 125q18 -2 27 -12t18 24q9 -42 16 -28t11 30q6 -44 11 -36t7 26q7 -52 13 -46t8 39','none','H',2.6)
 if k=='t066':return shadow()+paper(115,72,78,108)+network([(229,93),(281,126),(229,169),(339,126)],[(0,1),(2,1),(1,3)])+C(340,126,17,'G','H')+P('M331 126l6 6 11 -14','none','H',2.5)
 if k=='t067lab':return graph(105,54,260,153)+P('M151 191L184 86 244 191Z','none','H',2)+P('M244 191l48 -88 59 88Z','none','L',2)+line(184,86,292,103,'L',1,.6)+C(184,86,5,'W')
 if k=='t068':return shadow()+chip(121,117,78,54)+P('M115 130H92V80h155v93h87v-70','none','A',8)+P('M115 130H92V80h155v93h87v-70','none','L',1.2)+G(315,75,coil(0,0),.75)+''.join(C(112+i*24,80,3,'H') for i in range(5))
 if k=='t069':return shadow()+R(149,100,177,104,'M','L',12)+P('M193 100v-19q0 -13 14 -13h59q14 0 14 13v19','none','H',6)+R(170,108,13,87,'G','H',3)+R(291,108,13,87,'G','H',3)+C(241,147,14,'W','L')+P('M234 147l5 5 10 -12','none','D',2)
 if k=='t070':return shadow()+''.join(G(108+i*63,91+(i%2)*20,cube(0,0,38,95-(i%2)*20,13,'M')+''.join(R(7+j*11,12+k*16,6,9,'G','none',1) for j in range(3) for k in range(4)),1) for i in range(4))+G(316,193,coin(0,0,20),1)
 if k=='t071':return shadow()+P('M155 215V119Q155 77 236 42Q317 77 317 119v96Z','M','L',2)+P('M173 207v-87q0 -32 63 -62q63 30 63 62v87Z','G','H',2)+''.join(line(236,122,236+52*math.cos(i*math.tau/12),122+52*math.sin(i*math.tau/12),'H',1,.85) for i in range(12))+ring(236,122,28,5)
 if k=='t072':return shadow()+sat(340,62)+C(183,139,61,'M','L')+C(183,139,50,'G','H')+P('M183 139l0 -32M183 139l28 12','none','H',3)+C(183,139,4,'W')+P('M242 94Q301 62 363 101','none','L',1.5,.65)
 if k=='r61':return graph(92,47,290,168)+P('M102 164l31 -20 27 15 26 -41 26 12 27 -26 26 10 34 -44 34 8 34 -32','none','H',3)+G(112,63,R(-7,-27,14,52,'M','L',7)+C(0,28,12,'W','L')+R(-3,-8,6,34,'W','none',3),1)
 if k=='r62':return shadow()+C(203,112,48,'G','L',.8)+C(263,112,48,'A','L',.65)+C(233,162,48,'W','L',.55)+C(233,130,5,'#fff','none')
 if k=='r63':return graph(93,49,285,164)+wave(104,133,261,23,3,'L',.7)+wave(104,133,261,41,3,'H',.8)+network([(125,213),(196,214),(267,214),(337,213)],[(0,1),(1,2),(2,3)])
 if k=='r65':return shadow()+poly([(119,127),(173,79),(227,127)],'W','L')+R(129,126,88,63,'M','L',3)+R(164,150,19,39,'G','H',2)+G(264,137,coin(0,0,30),1)+G(279,163,coin(0,0,30),1)+G(291,190,coin(0,0,30),1)
 if k=='r66':return stars(18,66)+''.join(moon(95+i*67,136,25,ph) for i,ph in enumerate([0,1,2,-1,-2]))+P('M89 191Q230 222 380 187','none','H',1.4,.8)
 if k=='r67':return shadow()+G(147,73,paper(0,0,147,132),1,-5)+''.join(C(166+i*17,87,4,'D','H') for i in range(7))+''.join(moon(166+i*17,135,5,i%3) for i in range(7))
 if k=='r68':return shadow()+R(107,95,134,93,'M','L',8)+''.join(R(119+i*29,105,23,72,'G','H',3) for i in range(4))+P('M241 117h35v-34h58v96h-58v-29h-35','none','H',6)+P('M241 117h35v-34h58v96h-58v-29h-35','none','L',1.5)
 if k=='r69':return graph(90,49,285,165)+P('M100 92q31 0 48 9t33 1q14 30 28 3t34 4q12 39 29 4t41 2q20 16 50 4','none','H',3)+R(186,65,28,129,'A','none',2,.18)+R(263,65,27,129,'W','none',2,.2)
 if k=='r71':return graph(95,48,280,165)+''.join(R(110+i*27,199-i*13,17,14+i*13,'M','L',2) for i in range(9))+P('M110 174Q223 151 358 69','none','H',2.5)
 if k=='r72':return shadow()+paper(115,64,78,109)+G(265,134,C(0,0,42,'G','L')+''.join(P(f'M{-29+i*5} 14q-10 -25 6 -41q22 -16 39 2','none','H',1,.75) for i in range(7)),1)+P('M294 159l10 10 22 -28','none','W',4)
 if k=='r73':return stars(48,73)+G(224,129,''.join(E(0,0,20+i*15,6+i*5,'none','H' if i%2 else 'L',.45+i*.07) for i in range(7))+ball(0,0,13,'W'),1,-20)+P('M112 162Q170 87 240 129T344 105','none','A',2)
 if k=='r74':return shadow()+P('M110 191Q170 188 230 124T352 65M230 124Q271 174 363 192','none','L',3)+arrow(314,73,353,65,'H')+arrow(326,188,363,192,'A')+C(170,168,18,'G','L')+P('M170 168v-10m0 10 9 4','none','H',1.8)
 if k=='r75':return shadow()+G(162,92,chip(0,0,106,76),1)+lens(291,118,34)+''.join(line(120+i*12,194,120+i*12,203+(i%3)*4,'H',1.5,.8) for i in range(15))
 if k=='t067':return graph(95,45,280,170)+P('M142 189L195 88 247 189ZM247 189l45 -83 47 83Z','none','H',2)+line(195,88,292,106,'L',1,.7)+C(195,88,5,'W')
 if k=='r77':
  globe=ball(197,134,74,'G')+''.join(E(197,134,r,72,'none','L',.65) for r in (22,45,64))+''.join(E(197,y,70*math.sqrt(1-((y-134)/74)**2),12,'none','L',.6) for y in (90,111,134,157,178))+P('M197 61V207','none','H',2.2)
  clock=C(299,124,48,'M','H')+C(299,124,41,'G','L')+''.join(line(299+34*math.sin(i*math.tau/12),124-34*math.cos(i*math.tau/12),299+39*math.sin(i*math.tau/12),124-39*math.cos(i*math.tau/12),'H',1.8) for i in range(12))+P('M299 124V94M299 124l22 10','none','H',3)+C(299,124,3,'W','L')
  return shadow(253,222,115,10)+globe+clock+P('M111 199Q214 221 357 179','none','H',1.8,.85)+arrow(333,190,357,179,'H')
 if k=='r78':
  dome=P('M127 173Q139 101 238 58Q337 101 351 173Z','M','L',2.2)
  dome+=P('M127 173Q149 113 190 96Q171 130 170 175Z','G','H',1.2)+P('M170 175Q174 109 238 58Q202 112 202 175Z','A','L',1.2)+P('M202 175Q207 105 238 58Q270 105 274 175Z','W','H',1.4)+P('M274 175Q270 107 238 58Q303 100 315 175Z','M','L',1.2)+P('M315 175Q307 112 286 96Q331 116 351 173Z','G','H',1.2)
  dome+=P('M127 173Q139 101 238 58Q337 101 351 173M170 175Q173 108 238 58M202 175Q207 107 238 58M274 175Q270 107 238 58M315 175Q307 111 238 58','none','H',2.2)
  lantern=R(224,45,28,21,'M','L',2)+P('M221 45l17 -12 17 12Z','W','H',1.4)+line(238,33,238,25,'H',2)+C(238,24,2.5,'W','L')
  drum=poly([(124,174),(148,163),(330,163),(354,174),(334,185),(145,185)],'G','L')+R(129,178,220,31,'M','L',2)+R(125,175,228,6,'W','H',1)+R(125,207,228,5,'M','H',1)
  drum+=''.join(P(f'M{x} 203v-10q5 -9 10 0v10Z','G','L',.9) for x in range(139,337,20))
  return shadow(240,219,127,11)+dome+lantern+drum
 if k=='r79':
  bars=''.join(cube(223+i*30,184-i*19,18,24+i*19,9,'A' if i%2 else 'W') for i in range(5))
  trend=P('M218 165Q292 154 362 64','none','H',2.4)+arrow(345,83,362,64,'H')
  chipart=G(116,118,chip(0,0,92,65),.9,-12)+P('M171 104l-11 20h15l-9 20 26 -28h-17l8 -13Z','W','H',1)
  return shadow(242,218,139,12)+graph(207,53,164,151)+bars+trend+chipart
 if k=='r80':
  orbits=G(239,135,E(0,0,133,61,'none','L',.65)+E(0,0,94,42,'none','H',.75)+E(0,0,63,27,'none','L',.5),1,-16)
  aim=P('M182 136Q246 115 320 86','none','H',1.8,.85)+P('M182 136L287 160','none','L',1.3,.7)
  pencil=G(111,194,P('M0 0L53 -38L61 -27L8 10Z','W','H',1.2)+P('M0 0L-8 15L8 10Z','M','L',1)+P('M-8 15l4 -6 3 3Z','D','L',.8)+P('M48 -35l8 11','none','L',2),1)
  return stars(35,80)+orbits+aim+ball(182,136,18,'W')+ball(287,160,11,'A')+ball(320,86,24,'G')+P('M300 83q20 -8 42 -1M301 94q20 -7 38 -2','none','L',1.4,.7)+pencil
 if k=='r81':
  sea=wave(90,208,290,5,4,'L',.7)+wave(105,220,260,3,4,'H',.45)
  def vessel(x,y,scale,shade):
   hull=P('M-63 2Q-53 34 -35 40Q9 48 53 24L66 -1Q8 10 -63 2Z',shade,'L',1.8)
   hull+=P('M-55 13Q0 24 61 8M-49 23Q0 35 56 18M-38 34Q4 44 43 29','none','H',1.3,.8)
   sail=P('M-3 -64L-3 -1H-57Q-23 -29 -3 -64Z','W','H',1.4)+P('M4 -61Q39 -40 52 -6H4Z','M','L',1.3)+line(0,-71,0,10,'H',2)+P('M0 -70l21 6 -21 5Z','A','L',1)
   return G(x,y,hull+sail,scale)
  return sea+vessel(176,143,.95,'M')+vessel(308,151,.9,'A')+P('M231 88Q246 69 264 86','none','H',1.6)+arrow(254,79,264,86,'H')
 if k=='r82':
  # Suspension bridge, seen in perspective, with a visibly twisting deck.
  water=wave(58,217,365,3,7,'L',.42)+wave(83,228,330,3,5,'H',.48)
  towers=''
  for x,y,sc in [(130,132,.78),(345,145,1)]:
   t=poly([(-13,15),(-13,-70),(-4,-75),(-4,15)],'M','L')+poly([(16,13),(16,-73),(25,-77),(25,12)],'M','L')
   t+=poly([(-13,-70),(16,-73),(25,-77),(-4,-75)],'W','H')+line(-5,-52,17,-55,'H',4)+line(-5,-31,17,-34,'H',3)
   t+=line(-4,-51,17,-34,'L',1)+line(16,-54,-4,-34,'L',1)
   towers+=G(x,y,t,sc)
  cables=''
  for off in [0,13]:
   cables+=P(f'M63 {151+off}Q95 {133+off} 122 {73+off}Q229 {218+off} 337 {68+off}Q374 {123+off} 411 {155+off}','none','H',2)
   for x in range(143,330,13):
    t=(x-122)/215; cy=(1-t)**2*73+2*(1-t)*t*218+t*t*68+off
    deck=148+(x-122)*.028
    cables+=line(x,cy,x,deck,'L',.85,.75)
  top=[];bottom=[]
  for i in range(35):
   t=i/34;x=64+t*350;y=151+12*t;tw=13*math.sin(3*math.pi*t)
   top.append((x,y-6+tw));bottom.append((x+8,y+7-tw))
  deck=poly(top+bottom[::-1],'M','L',1.5)
  deck+=''.join(line(*a,*b,'H',1,.75) for a,b in zip(top[::2],bottom[::2]))
  wind=''.join(arrow(x,y,x+29,y-5,'H') for x,y in [(62,82),(83,96),(55,111),(249,52),(271,63)])
  return water+towers+cables+deck+wind
 if k=='r83':
  # Requests wait in a queue before a single processor.
  base=poly([(51,217),(264,240),(424,162),(217,149)],'D','H',1.3,.65)
  machine=cube(296,80,74,112,25,'M')+R(306,91,54,86,'G','L',4)
  machine+=''.join(R(315,101+i*15,37,8,'D','H',2)+C(345,105+i*15,2,'A') for i in range(5))
  queue=''
  for j in range(5):
   x=81+j*36;y=191-j*8
   queue+=G(x,y,cube(0,0,20,19,9,'A'),.95)
  flow=arrow(69,166,260,124,'H')
  curve=P('M65 107V48M65 107H244','none','L',1.2,.8)+P('M70 101Q170 99 201 85Q221 72 237 44','none','H',2.4)
  curve+=C(236,44,3,'H','L')+line(225,45,225,107,'L',.7,.45)
  return base+machine+queue+flow+curve
 if k=='r84':
  # Original editorial diagram, not a reconstruction of the surviving mechanism.
  back=E(239,149,168,88,'D','H',.82)+E(239,149,157,79,'none','L',.58)
  back+=E(239,149,145,72,'none','H',.65)
  for j in range(32):
   a=math.tau*j/32
   back+=line(239+148*math.cos(a),149+73*math.sin(a),239+156*math.cos(a),149+78*math.sin(a),'L',1,.65)
  gears=G(194,145,gear(0,0,72,24),1,-7)+G(297,110,gear(0,0,43,14),1,12)
  spokes=''.join(line(194+21*math.cos(a),145+21*math.sin(a),194+50*math.cos(a),145+50*math.sin(a),'H',3,.8) for a in [math.tau*j/6 for j in range(6)])
  phase=moon(354,172,26,1)+P('M327 194Q355 206 381 184','none','L',1.2,.7)
  return back+gears+spokes+C(194,145,11,'W','L')+phase+stars(14,84)
 if k=='r85':
  rail=poly([(47,192),(289,232),(424,149),(178,115)],'D','H',1.8,.85)
  cells=''
  for j in range(7):
   x=66+j*42;y=177+j*5.2
   cells+=G(x,y,cube(0,0,33,24,12,'A' if j==3 else 'M'))
   cells+=G(x+10,y+6,P('M0 0h8v12h-8Z','G','L',1) if j%3 else P('M4 0v12','none','L',2.4))
  head=cube(193,71,55,50,24,'M')+R(201,80,40,32,'G','H',4)
  head+=P('M211 121v27l10 12 10 -12v-27','M','L',1.8)+C(221,145,5,'W','L')
  state=ring(351,76,23,4)+C(351,76,5,'A','L')+arrow(309,98,335,83,'H')
  return rail+cells+head+state+P('M106 217Q178 240 246 230','none','H',1.2,.7)+arrow(228,232,248,230,'H')
 if k=='r86':
  # Original editorial cutaway: steamship, descending cable, ocean floor, enlarged layers.
  water=P('M35 126Q99 119 160 128T290 125T448 128','none','L',2,.8)
  water+=''.join(P(f'M{48+(i%3)*13} {140+i*9}q32 -7 67 0t69 0t72 0t69 0','none','L',.8,.12+(i%3)*.035) for i in range(10))
  bed=P('M30 239Q83 223 134 239T232 232T330 238T450 222L450 263H30Z','D','H',1.2,.9)
  ship=poly([(89,111),(229,111),(214,130),(117,131)],'M','L',1.6)+poly([(89,111),(105,103),(239,103),(229,111)],'W','H',1.1)
  ship+=R(117,93,76,15,'M','L',2)+R(136,82,40,12,'G','H',2)+R(148,68,10,16,'D','H',2)
  ship+=P('M151 68q-7 -13 -25 -11t-33 -9','none','L',3,.32)+line(181,104,181,70,'L',2)+line(181,76,207,96,'H',1,.8)
  ship+=''.join(C(128+i*12,116,2.1,'W','D') for i in range(7))
  cable=P('M224 110C252 120 249 179 289 204S346 228 412 236','none','D',5)+P('M224 110C252 120 249 179 289 204S346 228 412 236','none','H',2.2)
  detail=G(349,81, C(0,0,38,'D','H')+C(0,0,32,'M','L')+C(0,0,23,'G','H')+C(0,0,12,'W','L')+''.join(C(28*math.cos(i*math.tau/12),28*math.sin(i*math.tau/12),2.7,'H','D') for i in range(12))+C(0,0,4,'D','H'),1)
  return water+bed+cable+ship+detail+P('M322 111Q302 137 278 165','none','L',1,.7)+C(278,165,3,'W','L')
 if k=='r87':
  # Original editorial still life: abstract silver coin, wheat and a price comparison.
  base=shadow(244,224,145,15)+poly([(87,209),(262,240),(401,186),(219,161)],'D','H',1.2,.7)
  stacks=''
  for x,y,n in [(145,179,5),(199,189,3),(247,200,2)]:
   for j in range(n):
    stacks+=E(x,y-j*7+3,28,10,'D','H')+E(x,y-j*7,28,10,'M','L')
   stacks+=E(x,y-(n-1)*7,21,6,'none','H',.75)
  coinface=G(257,102,E(0,0,49,60,'D','H')+E(-4,-2,46,57,'M','L')+E(-4,-2,38,48,'G','H')+''.join(C(-4+34*math.cos(j*math.tau/28),-2+44*math.sin(j*math.tau/28),1.4,'H') for j in range(28))+P('M-16 -23v40M-25 -4h26M-15 17l-12 8M-16 17l12 8','none','L',3),1,-16)
  grain=''
  for a in range(3):
   x=326+a*16; y=218-a*3
   grain+=P(f'M{x} {y}Q{x+25} 145 {x+12} {69-a*9}','none','H',2)
   for j in range(5):
    yy=77-a*9+j*10;xx=x+13+5*math.sin(j/4*math.pi)
    grain+=G(xx-4,yy,E(0,0,4,8,'W','H'),1,-30)+G(xx+5,yy+3,E(0,0,4,8,'W','H'),1,35)
  return base+stacks+grain+coinface+P('M89 142L115 130 133 138 161 105 185 115','none','L',1.4,.65)+arrow(164,104,188,112,'L')
 if k=='r88':
  # Original editorial spacetime diagram and rail carriage.
  grid=graph(92,36,293,191)+line(236,30,236,230,'L',1,.4)+line(89,137,383,137,'L',1,.4)
  rays=P('M109 222L356 40M109 40L356 222','none','H',1.8,.65)+P('M145 202L324 64','none','L',2.2,.9)
  events=C(145,202,7,'W','L')+C(324,64,7,'A','H')
  carriage=G(149,161,poly([(0,14),(17,-1),(119,-1),(102,14)],'W','H')+poly([(102,14),(119,-1),(119,26),(102,41)],'D','H')+R(0,14,102,27,'M','L',3)+''.join(R(7+j*19,19,14,13,'G','H',2) for j in range(5))+C(17,44,6,'D','L')+C(85,44,6,'D','L'),1,-8)
  clocks=''
  for x,y,a in [(118,82,30),(369,147,-35)]:
   clocks+=C(x,y,21,'D','H')+C(x,y,17,'G','L')+line(x,y,x+12*math.cos(math.radians(a)),y+12*math.sin(math.radians(a)),'H',2)+line(x,y,x,y-9,'L',2)
  return grid+rays+events+carriage+clocks
 if k=='r89':
  # Original impossible corridor, nested perspective doors and vanishing point.
  vp=(240,125)
  out=poly([(24,20),vp,(24,250)],'D','H',1.2,.95)+poly([(456,20),vp,(456,250)],'D','H',1.2,.95)
  out+=poly([(24,250),vp,(456,250)],'G','L',1.1,.8)+poly([(24,20),vp,(456,20)],'M','L',1,.6)
  def side(x,sign):
   def at(y,t):return (x+(240-x)*t,y+(125-y)*t)
   a=''
   for j in reversed(range(10)):
    t0=1-.72**j;t1=1-.72**(j+1)
    u=t0+(t1-t0)*.16;v=t0+(t1-t0)*.79
    pts=[at(49,u),at(49,v),at(219,v),at(219,u)]
    a+=poly(pts,'M','H',1.2,.95)
    pts2=[at(58,u+(v-u)*.13),at(58,v-(v-u)*.13),at(210,v-(v-u)*.13),at(210,u+(v-u)*.13)]
    a+=poly(pts2,'G','L',.85,.85)
    xx,yy=at(147,v-(v-u)*.19);a+=C(xx,yy,max(.8,2.4*(1-t0)),'W','L')
    xx,yy=at(55,(u+v)/2);a+=C(xx,yy,max(.7,3*(1-t0)),'A','H')
    a+=P('M'+'L'.join(f'{u:.1f} {v:.1f}' for u,v in [at(232,t0),at(232,t1)]),'none','L',.9,.55)
   return a
  return out+side(24,1)+side(456,-1)+C(240,125,5,'W','L')+P('M203 235Q240 195 277 235M173 253Q240 212 307 253','none','H',1.5,.75)
 if k=='r90':
  out=shadow(253,232,174,16)+P('M49 190 Q240 261 431 190 L422 211 Q240 273 58 211Z','M','L',1.3)+P('M48 190 Q240 122 432 190 Q240 254 48 190Z','G','H',1.4)
  for i in range(9):
   t=(i-4)/4
   x=240+t*163;y=102+abs(t)**1.5*39
   a=R(-18,-28,36,50,'M','L',4)+R(-13,-22,26,34,'G','H',2)
   a+=P('M-8 -4l5 6 11 -14' if i%3 else 'M-8 -12l16 16M8 -12l-16 16','none','W' if i%3==0 else 'L',2.4)
   a+=C(0,17,1.8,'H')+P('M-5 22v13h10V22','D','H',1)
   out+=G(x,y,a,.92+(.08*(1-abs(t))))
  out+=P('M79 203 Q240 241 403 203','none','H',1.6,.7)
  out+=G(255,199,paper(-22,-19,44,37),.85,-8)+G(281,197,lens(0,0,14),1,-30)
  return out
 if k=='r91':
  a=shadow(245,238,181,15)+poly([(64,91),(247,37),(425,91)],'M','L',2)+poly([(95,86),(247,47),(395,86)],'G','H',1)
  a+=R(67,92,357,12,'M','L',2)+R(84,105,322,102,'D','H',2)
  a+=C(246,153,49,'M','L')+C(246,153,42,'G','H')+C(246,153,34,'D','L')
  for i in range(12):
   t=math.tau*i/12;a+=C(246+37*math.cos(t),153+37*math.sin(t),2.3,'W','L',.95)
  for i in range(6):
   t=math.tau*i/6;a+=line(246,153,246+24*math.cos(t),153+24*math.sin(t),'H',3)
  a+=C(246,153,7,'W','L')
  for x in [91,131,353,393]:
   a+=R(x,108,14,92,'M','L',3)+line(x+5,113,x+5,196,'H',1,.75)+R(x-4,103,22,6,'G','H',2)+R(x-4,199,22,6,'G','H',2)
  a+=P('M65 207L422 207 443 226 39 226Z','M','L',1.5)+P('M39 226H443V232H39Z','D','H',1)
  for i in range(5):
   x=57+i*29;y=224-i*3
   a+=G(x,y,C(0,-16,5.4,'W','L')+P('M-7 0v-7q0 -5 7 -5t7 5v7Z','G','L',1)+line(-3,0,-4,7,'H',2)+line(3,0,4,7,'H',2),1-i*.045)
  a+=G(384,213,coin(0,0,12)+coin(3,-7,12)+coin(5,-14,12),.9)
  return a
 if k=='r92':
  a=shadow(245,231,173,16)+E(245,139,177,99,'M','L')+E(245,132,169,89,'G','H')
  a+=P('M77 143Q106 220 243 222Q384 224 414 144','none','L',2.2,.7)
  for i in range(50):
   t=math.tau*i/50;a+=C(245+172*math.cos(t),137+94*math.sin(t),1.6,'W' if i%4==0 else 'L','none',.85)
  for i in range(4):
   y=108+i*10
   a+=P(f'M113 {y}Q132 {y-26} 174 {y-15}T216 {y+1}','none','H',3,.8)
   for j in range(7):
    x=119+j*12;yy=y-5-9*math.sin(j*math.pi/6)
    a+=C(x,yy,1.8,'W','L',.95)
  a+=E(232,124,58,50,'M','L')+E(232,120,51,43,'G','H')
  a+=P('M193 111Q213 86 237 105T269 117M194 130Q216 109 231 130T266 136','none','L',2,.7)+ball(237,119,15,'W')
  for x,y,rot in [(129,174,-20),(315,76,15),(364,157,-22),(278,192,12)]:
   b=E(0,0,23,10,'W','L')+P('M-16 0q5 -9 9 0t9 0 9 0 7 0','none','D',2)
   a+=G(x,y,b,1,rot)
  for i in range(5):
   y=111+i*7
   a+=P(f'M305 {y}Q322 {y+10} 341 {y-1}','none','H',3.3,.9)
  for x,y,r in [(318,150,4),(344,138,3),(300,161,4),(168,188,4),(288,78,3),(390,124,4)]:
   a+=C(x,y,r,'W','L')
  a+=P('M155 194Q215 162 300 183T392 168','none','L',1.3,.65)
  return a
 if k=='r93':return shadow()+G(238,127,P('M-80 0h160','none','H',5)+ball(-73,0,13,'W')+ball(73,0,13,'W'),1,-15)+ball(135,91,28,'G')+ball(343,159,28,'G')+line(238,43,238,119,'L',2)+C(238,127,7,'W','L')
 if k=='r94':return stars(40,94)+E(241,130,134,52,'none','L',.8)+E(241,130,91,34,'none','H',.6)+ball(153,143,32,'W')+ball(329,107,19,'G')+C(241,130,4,'H')+P('M153 143L241 130 329 107','none','L',1,.6)
 if k=='r95':return shadow()+pylon(163,48,165)+pylon(315,79,133)+P('M135 87Q230 129 288 103M190 87Q251 113 342 111','none','H',1.8)+wave(90,216,300,9,3,'L')
 if k=='r96':return stars(25,96)+ball(184,132,64,'G')+P('M184 68A64 64 0 0 1 184 196Z','W','L',1.5)+P('M184 84A48 48 0 0 1 184 180Z','M','L')+P('M184 101A31 31 0 0 1 184 163Z','W','H')+G(309,113,poly([(0,0),(24,-17),(47,5),(39,34),(8,31)],'M'),1)+P('M247 84l43 15M251 171l48 -22','none','H',1,.7)
 if k=='r97':return shadow()+''.join(cube(111+i*34,114+(i%2)*18,25,66-(i%2)*18,11,'G') for i in range(3))+ring(296,106,38,5)+P('M296 106V81M296 106l20 10','none','H',3)+arrow(272,175,350,175,'H')+arrow(272,175,332,209,'L')
 if k=='r98':return stars(28,98)+C(169,130,62,'W','H')+C(169,130,37,'M','L')+C(169,130,14,'W','L')+''.join(arrow(231,130,350+i*12,77+i*32,'L' if i%2 else 'H') for i in range(4))+''.join(C(275+i*22,112+i*7,3,'A') for i in range(5))
 if k=='r99':return shadow()+network([(99,135),(210,65),(210,204),(361,135)],[(0,1),(0,2),(1,3),(2,3)])+arrow(210,81,210,187,'H')+P('M99 135Q160 81 210 65L361 135','none','H',2,.7)
 if k=='r100':return shadow()+ball(147,131,40,'G')+cube(263,106,67,65,28,'M')+P('M103 65Q148 31 195 65Q148 98 103 65Z','G','L',1.5)+C(148,65,13,'W','H')+P('M192 187Q219 164 247 184','none','H',2)
 if k=='r101':return shadow()+''.join(R(105+i*35,201-i*21,39,20+i*21,'M','L',2) for i in range(7))+''.join(G(123+i*35,190-i*21,C(0,-8,5,'W','L')+P('M-6 4v-6q6 -7 12 0v6Z','G','L'),.9) for i in range(6))
 if k=='r102':return shadow()+G(131,70,paper(0,0,99,131),1,-7)+G(252,98,graph(0,0,100,83)+P('M5 72l25 -19 20 9 23 -41 22 -12','none','H',2),1)
 if k=='r103':return shadow()+E(241,154,112,49,'M','L')+''.join(G(155+i*85,96+(i%2)*43,C(0,-9,10,'W','L')+P('M-13 13v-10q13 -13 26 0v10Z','G','L'),1) for i in range(3))+G(209,143,book(0,0,63,38),1)
 if k=='r104':return shadow()+G(126,65,book(0,0,140,130),1,-5)+G(300,94,paper(0,0,63,93),1,9)+C(315,170,11,'W','L')
 if k=='r105':
  a=shadow()
  for x,y,label in [(190,47,1),(102,150,2),(290,150,3)]:
   a+=R(x,y,82,57,'D','L',6)+R(x+4,y+29,74,24,'G','none',3,.9)+line(x+8,y+28,x+74,y+28,'H',1)
  return a+P('M231 104v20h-88v26M231 124h100v26M143 207v20h188v-20','none','H',3)+C(230,124,7,'W','L')+arrow(250,124,277,124)
 if k=='r106':
  return stars(35,106)+E(242,132,78,78,'D','H')+C(242,132,54,'G','L')+C(242,132,40,'none','H')+C(242,132,30,'D','none')+''.join(line(45+(i*67)%395,35+(i*41)%190,242,132,'L',.7,.45) for i in range(7))+C(242,132,4,'W','L')
 if k=='r107':
  a=shadow()+P('M72 71h335M121 71v49M203 71v49M285 71v49M367 71v49','none','H',4)
  for x in (94,176,258,340):
   a+=R(x,120,54,76,'D','L',4)+''.join(C(x+9+q*12,132+r*13,3,'W','L') for q in range(4) for r in range(5))
  return a+arrow(78,71,111,71)+arrow(213,71,248,71)
 if k=='r108':
  return shadow()+C(139,122,57,'G','L')+''.join(E(139,122,abs(57*math.cos(j*math.pi/6)),57,'none','L',.52) for j in (1,2,3))+''.join(E(139,122,57,abs(57*math.cos(j*math.pi/6)),'none','H',.48) for j in (1,2))+R(271,76,125,94,'G','L',4)+''.join(line(271+i*25,76,271+i*25,170,'L',1,.6) for i in range(1,5))+''.join(line(271,76+i*19,396,76+i*19,'L',1,.6) for i in range(1,5))+arrow(201,122,264,122)
 if k=='r109':
  return graph(94,57,278,151)+P('M101 163L203 131 299 104 369 78','none','H',3)+P('M101 121L202 139 300 154 369 172','none','L',3)+''.join(C(x,y,4,'W','L') for x,y in [(101,163),(203,131),(299,104),(369,78)])+C(228,135,9,'none','W')
 if k=='r110':
  return shadow()+R(132,208,223,13,'M','L',3)+R(151,58,18,151,'M','L',3)+R(310,58,18,151,'M','L',3)+R(151,53,177,17,'M','L',3)+R(227,40,22,82,'D','H',4)+''.join(line(224,y,251,y-6,'L',2) for y in range(48,108,9))+R(176,143,128,19,'G','L',3)+R(185,163,111,27,'W','L',2)+''.join(R(190+i*17,173,13,13,'M','H',1) for i in range(6))
 if k=='r111':
  return shadow()+R(111,94,105,73,'M','L',8)+R(264,94,89,73,'G','L',8)+R(125,105,39,50,'W','H',3)+R(299,105,36,50,'G','L',3)+line(166,129,244,129,'H',5)+ring(251,127,33,5)+line(251,127,268,107,'H',3)+P('M167 106Q211 62 299 107M167 151Q223 197 299 153','none','L',2,.8)+arrow(212,84,241,87)
 if k=='r112':
  return graph(89,49,287,156)+line(89,139,376,139,'H',1.8)+P('M101 83H164V108H223V151H290V179H369','none','L',3)+C(290,179,6,'W','L')+G(115,76,C(0,0,12,'W','H')+''.join(line(18*math.cos(i*math.pi/4),18*math.sin(i*math.pi/4),24*math.cos(i*math.pi/4),24*math.sin(i*math.pi/4),'H',1.6) for i in range(8)))
 if k=='r113':
  return shadow()+C(241,70,25,'G','L')+C(154,178,25,'M','L')+C(328,178,25,'W','H')+arrow(221,91,173,155,'H')+arrow(183,178,297,178,'H')+arrow(312,153,259,92,'H')+C(241,70,8,'W','L')+C(154,178,8,'W','L')+C(328,178,8,'D','L')
 if k=='r114':
  return stars(52,114)+''.join(C(240,136,r,'none','H' if i==2 else 'L',.4+i*.12) for i,r in enumerate((38,68,101)))+C(240,136,9,'W','L')+''.join(ball(240+r*math.cos(a),136+r*math.sin(a),3,'G') for r,a in [(38,.8),(68,2.1),(101,5.5)])
 if k=='r115':
  return shadow()+G(110,67,paper(0,0,87,122),1,-7)+G(237,62,paper(0,0,87,122),1,7)+C(326,173,24,'G','H')+P('M315 173l8 8 15 -18','none','H',3)+P('M173 195Q239 221 286 193','none','L',2)+arrow(262,201,285,194)
 if k=='r116':
  return shadow()+network([(97,131),(182,63),(191,198),(280,92),(312,186),(395,124)],[(0,1),(0,2),(1,3),(2,4),(3,5),(4,5),(2,3)])+C(245,132,13,'W','H')+P('M97 131Q185 113 245 132T395 124','none','H',2,.8)
 if k=='r117':
  return shadow()+R(108,96,98,68,'G','L',12)+R(270,96,98,68,'M','L',12)+C(151,130,17,'W','H')+C(320,130,17,'W','H')+arrow(209,130,266,130)+''.join(wave(278,70-i*10,74,3,2,'H',.8) for i in range(3))
 if k=='r118':
  return shadow()+R(104,91,72,93,'G','L',8)+R(302,91,72,93,'M','H',8)+P('M139 91V63h199v28M139 184v24h199v-24','none','L',3)+C(240,63,16,'W','H')+C(240,208,14,'G','L')+arrow(184,63,219,63)+arrow(283,208,251,208)+''.join(line(115,y,165,y,'L',1,.7)+line(313,y,363,y,'H',1,.7) for y in range(104,175,10))
 if k=='r119':
  return graph(94,53,275,155)+P('M104 79L355 194M104 188L355 70','none','L',2.4)+P('M104 164L355 48','none','H',2.4)+line(231,124,231,207,'H',1.2)+C(231,137,5,'W','L')+R(222,107,18,30,'W','H',2,.85)
 if k=='r120':
  return shadow()+R(283,85,79,97,'M','L',7)+C(322,133,26,'G','H')+P('M322 133v-18M322 133l15 9','none','H',2)+''.join(R(95+i*34,114,25,37,'G','L',3) for i in range(5))+P('M87 176h177','none','H',3)+arrow(241,176,277,176)
 if k=='r121':
  return stars(47,121)+E(240,132,156,62,'none','H',.7)+E(240,132,119,43,'none','L',.8)+E(240,132,73,25,'none','H',.9)+ball(240,132,17,'W')+P('M101 149Q151 59 241 100T374 113Q348 199 252 166T101 149','none','L',2,.8)+arrow(335,95,364,110)
 if k=='r122':
  return shadow()+P('M66 183H414','none','L',2)+C(128,148,34,'W','H')+C(233,148,34,'W','H')+P('M315 183a34 34 0 0 1 68 0','none','H',2)+P('M349 97v42','none','H',1.6,.7)+C(349,83,9,'none','H')+arrow(169,115,193,115)+arrow(271,115,301,115)
 if k=='r123':
  return stars(34,123)+P('M81 148C130 38 205 43 245 132S357 228 399 110M87 105C155 205 197 194 240 108S341 35 396 149','none','L',2,.8)+P('M91 166C171 103 196 85 245 138S349 183 386 81','none','H',2)+ball(165,88,12,'G')+ball(245,132,15,'W')+ball(337,163,10,'M')
 if k=='r124':
  return shadow()+R(86,78,110,100,'M','L',7)+R(285,78,110,100,'G','L',7)+line(96,111,186,111,'H',2)+line(295,111,385,111,'H',2)+arrow(199,125,280,125)+coin(234,104,13)+coin(247,151,12)+P('M102 143h78M302 143h75','none','L',1,.7)
 if k=='r125':
  return shadow()+R(203,61,24,144,'M','L',5)+''.join(line(x,68,x,198,'H',1.5,.9) for x in range(206,225,5))+P('M82 100h110M82 138h110M82 177h110M231 124h149','none','L',2)+arrow(128,100,184,100)+arrow(240,124,304,124)+''.join(C(x,y,2,'W','H') for x,y in [(90,91),(111,114),(145,150),(172,178),(280,135),(324,110)])+P('M182 194Q255 227 357 183','none','H',2)+arrow(316,201,355,183)
 if k=='r126':
  return stars(25,126)+''.join(C(144,132,r,'none','L',.6) for r in (16,29,44))+C(144,132,6,'W','H')+''.join(R(260+i*27,192-i*28,28,12,'M','L',2) for i in range(5))+P('M95 185Q183 206 249 172','none','H',2)+arrow(211,188,249,172)
 if k=='r127':
  a=shadow()
  for x,f in [(106,'G'),(269,'M')]:
   a+=G(x,123,P('M0 23l12 -20h53l21 20h15v23H0Z',f,'L',2)+C(20,46,9,'D','H')+C(80,46,9,'D','H')+P('M17 7h43l13 16H8Z','D','L',1.4))
  return a+P('M181 83Q238 45 293 82','none','H',2)+arrow(223,64,263,66)+C(238,193,11,'W','L')
 raise ValueError('No scene: '+k)
def key(x):
 if x['slug'].endswith('-laboratorio'):return 't067lab'
 m=re.search(r'-(t\d{3}|r\d+)$',x['slug'])
 if not m:raise ValueError(x['slug'])
 return m.group(1)
def varied(hexcolor,shift,brightness):
 rgb=[int(hexcolor[j:j+2],16)/255 for j in (1,3,5)]
 hue,sat,val=colorsys.rgb_to_hsv(*rgb)
 rgb=colorsys.hsv_to_rgb((hue+shift)%1,sat,min(1,val*brightness))
 return '#'+''.join(f'{round(v*255):02x}' for v in rgb)
def artwork(x,i):
 k=key(x);d,b,l,h=PALETTES[x['category']][i%2]
 seed=int(hashlib.sha256(x['slug'].encode()).hexdigest()[:8],16)
 shift=((seed%101)-50)/1250
 d=varied(d,shift,1.05);b=varied(b,shift,1.04+(seed%7)*.035)
 l=varied(l,shift,1);h=varied(h,-shift*.45,1)

 defs=f'''<defs>
 <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1"><stop stop-color="{d}"/><stop offset=".62" stop-color="{b}"/><stop offset="1" stop-color="{d}"/></linearGradient>
 <radialGradient id="glow"><stop stop-color="{l}" stop-opacity=".32"/><stop offset="1" stop-color="{l}" stop-opacity="0"/></radialGradient>
 <linearGradient id="metal" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="{l}"/><stop offset=".22" stop-color="{b}"/><stop offset=".55" stop-color="{d}"/><stop offset=".85" stop-color="{b}"/><stop offset="1" stop-color="{l}"/></linearGradient>
 <linearGradient id="accent" x1="0" y1="0" x2="1" y2="1"><stop stop-color="{l}"/><stop offset="1" stop-color="{b}"/></linearGradient>
 <linearGradient id="warm" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff0bd"/><stop offset=".45" stop-color="{h}"/><stop offset="1" stop-color="{b}"/></linearGradient>
 <radialGradient id="glass" cx=".28" cy=".2" r=".9"><stop stop-color="{l}"/><stop offset=".4" stop-color="{b}"/><stop offset="1" stop-color="{d}"/></radialGradient>
 </defs>'''
 grid=''.join(line(a,0,a,270,'L',.65,.085) for a in range(20,480,22))+''.join(line(0,a,480,a,'L',.65,.075) for a in range(18,270,22))
 deco=E(266,135,195,103,'url(#glow)')+''.join(E(263,135,90+j*25,48+j*15,'none','L',.045) for j in range(5))
 if seed%4==1:
  grid=''.join(P(f'M{v-50} 270Q{v+20} 135 {v+100} 0','none','L',.7,.095) for v in range(-40,500,22))
 elif seed%4==2:
  grid=''.join(C(a,c,.8,'L','none',.16) for a in range(12,480,17) for c in range(12,270,17))
 elif seed%4==3:
  grid=''.join(E(390,25,35+j*26,20+j*18,'none','L',.085) for j in range(13))
 body=f'<g transform="translate(240 135) scale({1.12+(seed%5)*.025:.3f}) translate(-240 -135)">{scene(k)}</g>'
 out=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 270" style="--l:{l};--h:{h};--d:{d};--b:{b}"><title>{html.escape(x["title"])}</title>{defs}<rect width="480" height="270" fill="url(#bg)"/>{grid}{deco}<g stroke-linecap="round" stroke-linejoin="round">{body}</g><rect x=".5" y=".5" width="479" height="269" rx="3" fill="none" stroke="{l}" stroke-opacity=".16"/></svg>'
 return out.replace('var(--l)',l).replace('var(--h)',h).replace('var(--d)',d).replace('var(--b)',b)
for i,x in enumerate(CAT):
 if x['kind']=='video':continue
 (OUT/(x['slug']+'.svg')).write_text(artwork(x,i),encoding='utf8')
print('Portadas editoriales:',len(list(OUT.glob('*.svg'))))
