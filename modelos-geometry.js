'use strict';
const modelInfo={
 tray:['Bandeja com alças','Laterais baixas e extremidades altas, com pegadores recortados.'],
 toolbox:['Caixa de ferramentas','Paredes altas nas pontas, alça central e divisória opcional.'],
 round:['Caixa redonda','Discos circulares e aduelas com encaixes na base e no anel superior.'],
 organizer:['Organizadora inclinada','Frente baixa e laterais inclinadas para acesso rápido.'],
 stack:['Caixa empilhável','Bandeja com linguetas superiores que entram em rasgos próprios da base de outra caixa igual.'],
 carrier:['Caixa com alça e divisórias','Separador central alto com alça e repartições com encaixes.'],
 tissue:['Caixa de lenços','Tampa removível com abertura oval e guias internas.'],
 drawer:['Caixa tipo gaveta','Gaveta com puxador e corpo externo, com folga de deslizamento.'],
 flap:['Caixa com aba articulada','Frente basculante com pinos de MDF integrados e furos nas laterais.'],
 bird:['Casinha para pássaros','Casinha com entrada circular e telhado de uma água removível.'],
 letters:['Caixa em forma de letra','Paredes com linguetas embaixo e em cima, presas por anéis de contorno.'],
 numbers:['Caixa em forma de número','Paredes com linguetas embaixo e em cima, presas por anéis de contorno.'],
 divider:['Divisórias cruzadas','Grade de separadores com rasgos complementares até meia altura.'],
 hinge:['Dobradiça avulsa','Duas bases de fixação e orelhas intercaladas para eixo metálico.'],
 decor:['Bandeja decorativa com coração','Como na referência: frente e traseira curvas, recortes de coração e quatro quinas com dentes de encaixe.'],
 romantic:['Bandeja romântica vazada','Quatro paredes onduladas com corações vazados, arabescos e dentes de encaixe na base e nas quinas.']
};
const R=(w,h)=>[[0,0],[w,0],[w,h],[0,h]], translate=(p,x,y)=>p.map(([u,v])=>[u+x,v+y]);
const circle=(x,y,r,n=64,ry=r)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*2*Math.PI/n),y+ry*Math.sin(i*2*Math.PI/n)]);
const area=p=>p.reduce((s,a,i)=>{let b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0)/2;
function offset(poly,d){if(Math.abs(d)<1e-9)return poly;return poly.map((p,i)=>{const a=poly[(i+poly.length-1)%poly.length],b=poly[(i+1)%poly.length];let v=[p[0]-a[0],p[1]-a[1]],w=[b[0]-p[0],b[1]-p[1]],vl=Math.hypot(...v),wl=Math.hypot(...w);v=[v[1]/vl,-v[0]/vl];w=[w[1]/wl,-w[0]/wl];const q=1+v[0]*w[0]+v[1]*w[1];return q>1e-6?[p[0]+d*(v[0]+w[0])/q,p[1]+d*(v[1]+w[1])/q]:p;});}
function orient(poly){return area(poly)<0?poly.slice().reverse():poly;}
function validateCut(label,outer,holes,round){
 const inside=(p,a)=>{let c=false;for(let i=0,j=a.length-1;i<a.length;j=i++){let u=a[i],v=a[j];if((u[1]>p[1])!==(v[1]>p[1])&&p[0]<(v[0]-u[0])*(p[1]-u[1])/(v[1]-u[1])+u[0])c=!c;}return c;};
 const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const intersects=(a,b,c,d)=>cross(a,b,c)*cross(a,b,d)<-1e-7&&cross(c,d,a)*cross(c,d,b)<-1e-7;
 const crossing=(a,b)=>a.some((p,i)=>b.some((q,j)=>intersects(p,a[(i+1)%a.length],q,b[(j+1)%b.length])));
 const all=[...holes,...round.map(([x,y,r])=>circle(x,y,r,32))];
 for(let i=0;i<all.length;i++){const p=all[i];if(p.some(pt=>!inside(pt,outer))||crossing(p,outer))throw Error(label+': abertura fora da peça. Aumente as medidas ou reduza os recortes.');for(let j=0;j<i;j++)if(crossing(p,all[j])||inside(p[0],all[j])||inside(all[j][0],p))throw Error(label+': aberturas sobrepostas. Ajuste as dimensões e espessura.');}
 for(let i=0;i<outer.length;i++)for(let j=i+2;j<outer.length;j++){if(j===outer.length-1&&i===0)continue;if(intersects(outer[i],outer[(i+1)%outer.length],outer[j],outer[(j+1)%outer.length]))throw Error(label+': contorno cruzado. Ajuste as medidas.');}
}
const alphabet={A:['01110','11011','11011','11111','11011','11011','11011'],B:['11110','11011','11011','11110','11011','11011','11110'],C:['01111','11000','11000','11000','11000','11000','01111'],D:['11110','11011','11011','11011','11011','11011','11110'],E:['11111','11000','11000','11110','11000','11000','11111'],F:['11111','11000','11000','11110','11000','11000','11000'],G:['01111','11000','11000','11011','11011','11011','01111'],H:['11011','11011','11011','11111','11011','11011','11011'],I:['11111','00100','00100','00100','00100','00100','11111'],J:['00111','00011','00011','00011','11011','11011','01110'],K:['11011','11011','11110','11100','11110','11011','11011'],L:['11000','11000','11000','11000','11000','11000','11111'],M:['11011','11111','11111','11011','11011','11011','11011'],N:['11001','11101','11101','11111','10111','10111','10011'],O:['01110','11011','11011','11011','11011','11011','01110'],P:['11110','11011','11011','11110','11000','11000','11000'],Q:['01110','11011','11011','11011','11011','11111','01111'],R:['11110','11011','11011','11110','11110','11011','11011'],S:['01111','11000','11000','01110','00011','00011','11110'],T:['11111','00100','00100','00100','00100','00100','00100'],U:['11011','11011','11011','11011','11011','11011','01110'],V:['11011','11011','11011','11011','11011','11111','01110'],W:['11011','11011','11011','11011','11111','11111','11011'],X:['11011','11011','11111','01110','11111','11011','11011'],Y:['11011','11011','11111','01110','00100','00100','00100'],Z:['11111','00011','00110','01100','11000','11000','11111'],0:['01110','11011','11011','11011','11011','11011','01110'],1:['01100','11100','01100','01100','01100','01100','11110'],2:['11110','00011','00011','01110','11000','11000','11111'],3:['11110','00011','00011','01110','00011','00011','11110'],4:['11011','11011','11011','11111','00011','00011','00011'],5:['11111','11000','11000','11110','00011','00011','11110'],6:['01111','11000','11000','11110','11011','11011','01110'],7:['11111','00011','00011','00110','00110','01100','01100'],8:['01110','11011','11011','01110','11011','11011','01110'],9:['01110','11011','11011','01111','00011','00011','11110']};
// Orthogonal polyomino outlines, with diagonally touching corners avoided by using edge-connected glyphs.
function glyphLoops(ch,L,W){const rows=alphabet[ch];if(!rows)throw Error('Escolha um caractere.');const occ=(x,y)=>rows[y]?.[x]==='1';const edges=[];for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(occ(x,y)){
 if(!occ(x,y-1))edges.push([[x,y],[x+1,y]]);if(!occ(x+1,y))edges.push([[x+1,y],[x+1,y+1]]);if(!occ(x,y+1))edges.push([[x+1,y+1],[x,y+1]]);if(!occ(x-1,y))edges.push([[x,y+1],[x,y]]);
 }const key=p=>p.join(',');const loops=[];while(edges.length){let [start,end]=edges.shift();let loop=[start],guard=0;while(key(end)!==key(start)){loop.push(end);const j=edges.findIndex(e=>key(e[0])===key(end));if(j<0||guard++>200)throw Error('Contorno inválido');end=edges.splice(j,1)[0][1];}loop=loop.filter((p,i)=>{let a=loop[(i+loop.length-1)%loop.length],b=loop[(i+1)%loop.length];return (p[0]-a[0])*(b[1]-p[1])!==(p[1]-a[1])*(b[0]-p[0]);});loops.push(loop.map(([x,y])=>[x*L/5,y*W/7]));}const all=loops.flat(),ax=Math.min(...all.map(p=>p[0])),bx=Math.max(...all.map(p=>p[0])),ay=Math.min(...all.map(p=>p[1])),by=Math.max(...all.map(p=>p[1]));return loops.map(poly=>poly.map(([x,y])=>[(x-ax)*L/(bx-ax),(y-ay)*W/(by-ay)])).sort((a,b)=>Math.abs(area(b))-Math.abs(area(a)));}
function generate(cfg){
 const {kind,L,W,H,t,k,clear,N,M,top,character}=cfg;
 if(!modelInfo[kind])throw Error('Modelo inválido.');
 if(![L,W,H,t,k,clear,N,M].every(Number.isFinite)||t<1.5||t>12||k<0||k>=t/2||L<30||W<30||H<12||Math.max(L,W,H)>1000||clear<0||clear>3)throw Error('Confira dimensões, espessura, kerf e folga.');
 if(Math.min(L,W,H)<4*t)throw Error('Use dimensões de pelo menos quatro espessuras de MDF.');
 const pieces=[],panels=[],blocks=[];let seq=0;
 const pMap=(x,y,z,plane)=>plane==='xz'?([u,v],d)=>[x+u,y+d,z+v]:plane==='xy'?([u,v],d)=>[x+u,y+v,z+d]:([u,v],d)=>[x+d,y+v,z+u];
 function part(label,poly,map,cutouts=[],holes=[],color='wood',motion='fixed'){
   poly=orient(poly);cutouts=cutouts.map(orient);const compensated=offset(poly,k/2);const minX=Math.min(...compensated.map(p=>p[0])),minY=Math.min(...compensated.map(p=>p[1]));const move=(p)=>p.map(([x,y])=>[x-minX,y-minY]);const out=move(compensated);const maxX=Math.max(...compensated.map(p=>p[0])),maxY=Math.max(...compensated.map(p=>p[1]));
   const id='p'+(++seq);const cut=cutouts.map(p=>move(offset(p,-k/2)));const hs=holes.map(([x,y,r])=>[x-minX,y-minY,r-k/2]);
   if(hs.some(h=>h[2]<=0)||cut.some(p=>Math.abs(area(p))<.01))throw Error('A compensação de corte eliminou um recorte.');
   validateCut(label,out,cut,hs);
   pieces.push({id,label,points:out,cutouts:cut,holes:hs,width:maxX-minX,height:maxY-minY,nomW:maxX-minX,nomH:maxY-minY});
   panels.push({id,poly,cutouts,holes,map,plane:'xz',position:0,color,motion});
 }
 function plate(label,a,b,x,y,z,plane='xz',cutouts=[],holes=[],color='wood',motion='fixed'){part(label,R(a,b),pMap(x,y,z,plane),cutouts,holes,color,motion);}
 const baseY=t, low=H*.45, innerL=L-4*t,innerW=W-4*t;let hint='';let motion='none',axisY=0,axisZ=0;let dims=[L,W,H];
 const tabRanges=(len)=>{const n=Math.max(1,Math.min(6,Math.floor(len/(8*t)))),p=len/n,tw=Math.min(p*.45,5*t);return Array.from({length:n},(_,i)=>[(i+.5)*p-tw/2,(i+.5)*p+tw/2]);};
 function wallTabs(len,shape){return [[0,0],...tabRanges(len).flatMap(([a,b])=>[[a,0],[a,-t],[b,-t],[b,0]]),[len,0],...shape];}
 function frame({x=0,y=0,z=0,a=L,b=W,front=H-t,back=H-t,left=H-t,right=H-t,frontHole=[],backHole=[],sideHole=[],frontCut=[],backCut=[],sideCut=[],floorCut=[],roofSide=false,frontOmit=false,externalFloor=true,topLock=false,sideRetain=0,stackLock=false}={}){
   // One-thickness outer rim: walls share complementary corner fingers and bottom tabs.
   const lx=a-2*t,sz=b-2*t;if(lx<6*t||sz<6*t)throw Error('Aumente a base para acomodar os encaixes.');
   const slots=[],topSlots=[],sideRange=sideRetain>0?[[sz/2-sideRetain/2,sz/2+sideRetain/2]]:[];
   function slotsFor(ranges,axis,U,V,target){for(const [s,e] of ranges)target.push(axis==='x'?translate(R(e-s,t),U+s,V):translate(R(t,e-s),U,V+s));}
   const frontTabs=tabRanges(lx),sideTabs=tabRanges(sz);
   function stackRanges(len,tabs){if(!stackLock)return [];const g=[];let s=2*t;for(const [a,b] of tabs){if(a>s)g.push([s,a]);s=b;}if(len-2*t>s)g.push([s,len-2*t]);const best=g.sort((a,b)=>(b[1]-b[0])-(a[1]-a[0]))[0];if(!best||best[1]-best[0]<2.4*t)throw Error('Aumente a base para separar os encaixes de empilhamento dos encaixes das paredes.');const center=(best[0]+best[1])/2,half=Math.min(2*t,(best[1]-best[0]-t)/2);return [[center-half,center+half]];}
   const frontStack=stackRanges(lx,frontTabs),sideStack=stackRanges(sz,sideTabs);
   if(!frontOmit)slotsFor(frontTabs,'x',t,b-2*t,slots);slotsFor(frontTabs,'x',t,t,slots);slotsFor(sideTabs,'z',t,t,slots);slotsFor(sideTabs,'z',a-2*t,t,slots);
   if(stackLock){slotsFor(frontStack,'x',t,b-2*t,slots);slotsFor(frontStack,'x',t,t,slots);slotsFor(sideStack,'z',t,t,slots);slotsFor(sideStack,'z',a-2*t,t,slots);}
   if(topLock){if(!frontOmit)slotsFor(frontTabs,'x',t,b-2*t,topSlots);slotsFor(frontTabs,'x',t,t,topSlots);slotsFor(sideTabs,'z',t,t,topSlots);slotsFor(sideTabs,'z',a-2*t,t,topSlots);}
   if(sideRetain){slotsFor(sideRange,'z',t,t,topSlots);slotsFor(sideRange,'z',a-2*t,t,topSlots);}
   function edge(len,right,h,common,outer){const origin=right?len:0;if(!common)return [[origin,0],[origin,h]];if(common<3*t)throw Error('Aumente a altura da parede mais baixa para encaixar as quinas.');const max=Math.floor(common/(1.5*t)),count=Math.max(1,Math.min(45,max%2?max:max-1)),n=Math.max(common>=4.5*t?3:1,Math.min(count,2*Math.round((common/(3*t)-1)/2)+1));const value=i=>origin+(right?-1:1)*((i%2===0)===outer?0:t);const p=[[value(0),0]];for(let i=1;i<n;i++)p.push([value(i-1),common*i/n],[value(i),common*i/n]);p.push([value(n-1),common]);if(h>common+1e-8)p.push([origin,common],[origin,h]);return p;}
   function poly(len,hL,hR,cL,cR,outer,bottom,upper=[],rise=t){const le=edge(len,false,hL,cL,outer),re=edge(len,true,hR,cR,outer);if(upper.length&&hL!==hR)throw Error('Não é possível travar uma tampa horizontal em paredes inclinadas.');const shape=[le[0],...bottom.flatMap(([s,e])=>[[s,0],[s,-t],[e,-t],[e,0]]),...re,...upper.slice().reverse().flatMap(([s,e])=>[[e,hR],[e,hR+rise],[s,hR+rise],[s,hR]]),...le.slice().reverse()];if(Math.hypot(shape[0][0]-shape.at(-1)[0],shape[0][1]-shape.at(-1)[1])<1e-8)shape.pop();return shape.filter((q,i)=>i===0||q[0]!==shape[i-1][0]||q[1]!==shape[i-1][1]);}
   const lBack=roofSide?back:left,lFront=roofSide?front:left,rBack=roofSide?back:right,rFront=roofSide?front:right;
   if(!frontOmit)part('Frente',poly(lx,front,front,Math.min(front,lFront),Math.min(front,rFront),true,frontTabs,topLock?frontTabs:frontStack),pMap(x+t,y+t,z+b-2*t,'xy'),frontCut,frontHole,'wood');
   part('Traseira',poly(lx,back,back,Math.min(back,lBack),Math.min(back,rBack),true,frontTabs,topLock?frontTabs:frontStack),pMap(x+t,y+t,z+t,'xy'),backCut,backHole,'wood');
   for(const [pos,name,hL,hR] of [[x+t,'Esquerda',lBack,lFront],[x+a-2*t,'Direita',rBack,rFront]]){
     part('Lateral '+name,poly(sz,hL,hR,Math.min(hL,back),frontOmit?0:Math.min(hR,front),false,sideTabs,topLock?sideTabs:stackLock?sideStack:sideRange,sideRetain?2*t:t),pMap(pos,y+t,z+t,'zy'),sideCut,sideHole,'side');
   }
   if(externalFloor)plate('Fundo',a,b,x,y,z,'xz',[...slots,...floorCut],[],'floor');return {topSlots};
 }
 const slot=(len,height,pos,fromTop)=>{let xs=pos.map(x=>[x-t/2,x+t/2]).filter(([a,b])=>a>0&&b<len).sort((a,b)=>a[0]-b[0]);return fromTop?[[0,0],[len,0],[len,height],...xs.reverse().flatMap(([a,b])=>[[b,height],[b,height/2],[a,height/2],[a,height]]),[0,height]]:[[0,0],...xs.flatMap(([a,b])=>[[a,0],[a,height/2],[b,height/2],[b,0]]),[len,0],[len,height],[0,height]];};
 function dividers(x,y,z,a,b,h,n,m){n=Math.max(1,Math.min(9,Math.round(n)));m=Math.max(1,Math.min(9,Math.round(m)));if(a/n<3*t||b/m<3*t)throw Error('Há divisórias demais para as medidas.');const xp=Array.from({length:n-1},(_,i)=>a*(i+1)/n),zp=Array.from({length:m-1},(_,i)=>b*(i+1)/m);for(const zz of zp)part('Divisória transversal',slot(a,h,xp,true),pMap(x,y,z+zz-t/2,'xy'),[],[],'inset');for(const xx of xp)part('Divisória longitudinal',slot(b,h,zp,false),pMap(x+xx-t/2,y,z,'zy'),[],[],'inset');}
 const oval=(x,y,rx,ry)=>circle(x,y,rx,48,ry);
 function grip(w,h){let rx=Math.min(w*.27,45),ry=Math.min(h*.13,8);if(h<6*t||rx<2*t||ry<.6*t)throw Error('Aumente a altura da alça.');return oval(w/2,h*.77,rx,ry);}
 if(kind==='tray'){frame({front:low,back:low,left:H-t,right:H-t,sideCut:[grip(W-2*t,H-t)]});hint='Encaixe as quatro paredes pelos dentes nas quinas e pelas linguetas nos rasgos do fundo. Cole as uniões fixas. As duas laterais altas têm alças vazadas.';}
 else if(kind==='decor'||kind==='romantic'){
   const romantic=kind==='romantic';
   let compactPattern=false;
   const {sideH=37,tooth=10,heart=28}=cfg;
   if(![sideH,tooth,heart].every(Number.isFinite)||sideH<Math.max(3*t,12)||sideH>=H||H-sideH<2||tooth<2*t||heart<0)throw Error('A altura lateral precisa ser menor que a altura total, e a largura dos dentes deve ter pelo menos duas espessuras.');
   if(Math.min(L,W)<8*t)throw Error('Aumente a largura e a profundidade para os encaixes.');
   // A shared odd count places alternating fingers at precisely the same positions on mating edges.
   const count=len=>{const max=Math.min(99,Math.floor(len/(2*t)));const cap=max%2?max:max-1;if(cap<3)throw Error('Aumente as medidas ou diminua a espessura para formar os dentes.');return Math.max(3,Math.min(cap,2*Math.round((len/tooth-1)/2)+1));};
   const n=count(sideH),nx=count(L-2*t),nz=count(W-2*t);
   const spans=(len,n)=>Array.from({length:(n-1)/2},(_,i)=>[t+(2*i+1)*(len-2*t)/n,t+(2*i+2)*(len-2*t)/n]);
   const xs=spans(L,nx),zs=spans(W,nz);
   // Front and rear have matching curved crowns and the heart cutout from the reference.
   const smooth=x=>x*x*(3-2*x),crest=x=>{const u=2*Math.min(x/L,1-x/L);const rise=u<.14?.14*smooth(u/.14):.14+.86*smooth((u-.14)/.86);return sideH+(H-sideH)*rise;};
   const trimDuplicates=p=>p.filter((q,i)=>i===0||Math.hypot(q[0]-p[i-1][0],q[1]-p[i-1][1])>1e-8);
   const waveStops=[[0,0],[.045,.18],[.08,-.07],[.15,.40],[.25,-.03],[.40,1],[.50,.12],[.57,.54],[.70,-.14],[.82,.59],[.90,.05],[.96,.38],[1,0]];
   function wave(x,len){
     const u=Math.max(0,Math.min(1,(x-t)/(len-2*t)));
     let i=1;while(i<waveStops.length-1&&u>waveStops[i][0])i++;
     const [a,h]=waveStops[i-1],[b,j]=waveStops[i];
     return sideH+(H-sideH)*(h+(j-h)*smooth((u-a)/(b-a)));
   }
   function wallShape(len,outer,slots,curved){
     const edge=(i,right)=>(right?len:0)+(right?-1:1)*((i%2===0)===outer?0:t);
     const p=[[edge(0,false),0],...slots.flatMap(([a,b])=>[[a,0],[a,t],[b,t],[b,0]]),[edge(0,true),0]];
     for(let i=1;i<n;i++)p.push([edge(i-1,true),sideH*i/n],[edge(i,true),sideH*i/n]);
     p.push([edge(n-1,true),sideH]);
     if(curved){
       if(romantic){
         // Preserve the shared corner height; both top crowns begin inside the corner joint.
         const xx=[...new Set([...Array.from({length:81},(_,i)=>i/80),...waveStops.map(q=>q[0])])].sort((a,b)=>b-a);
         p.push(...xx.map(u=>{const x=t+(len-2*t)*u;return [x,wave(x,len)];}));
       }else p.push(...Array.from({length:79},(_,i)=>{const x=L*(79-i)/80;return [x,crest(x)];}));
     }
     p.push([edge(n-1,false),sideH]);
     for(let i=n-1;i>0;i--)p.push([edge(i,false),sideH*i/n],[edge(i-1,false),sideH*i/n]);
     return trimDuplicates(p);
   }
   function heartPoly(){
     if(heart===0)return [];
     if(heart<3*t||heart>L-6*t)throw Error('O coração deve ter pelo menos três espessuras do MDF e caber na largura.');
     const segments=[[[.5,0],[.80,.24],[1,.48],[1,.70]],[[1,.70],[1,1.12],[.68,1.12],[.5,.78]],[[.5,.78],[.32,1.12],[0,1.12],[0,.70]],[[0,.70],[0,.48],[.20,.24],[.5,0]]];
     const sample=segments.flatMap(([a,b,c,d])=>Array.from({length:24},(_,i)=>{const u=i/24,v=1-u;return [0,1].map(j=>v*v*v*a[j]+3*v*v*u*b[j]+3*v*u*u*c[j]+u*u*u*d[j]);}));
     const ymax=Math.max(...sample.map(p=>p[1])),height=heart*.83,y0=H-Math.max(2*t+2,H*.16)-height;
     const loop=sample.map(([x,y])=>[L/2+(x-.5)*heart,y0+y/ymax*height]);
     // Minimum material ligament between the cutout and the curved top, teeth and bottom.
     function dist(p,a,b){let u=b[0]-a[0],v=b[1]-a[1],q=Math.max(0,Math.min(1,((p[0]-a[0])*u+(p[1]-a[1])*v)/(u*u+v*v||1)));return Math.hypot(p[0]-a[0]-q*u,p[1]-a[1]-q*v);}
     const outline=wallShape(L,true,xs,true);let margin=Math.min(...loop.map(p=>Math.min(...outline.map((q,i)=>dist(p,q,outline[(i+1)%outline.length])))));
     if(y0<t+2*t||margin<2*t)throw Error('Coração muito grande para esta altura. Reduza a largura do coração ou aumente a altura da bandeja.');
     return [loop];
   }
   function romanticCuts(len,outline){
     // Vector contours redrawn from the front face of the supplied reference,
     // with the openings individually separated and smoothed. No raster is embedded.
     const pattern=[[[-14.85,51.333],[-12.15,51.0],[-10.0,50.542],[-8.4,49.958],[-6.7,49.125],[-4.9,48.042],[-3.1,46.708],[-1.3,45.125],[-0.4,44.208],[-0.4,43.958],[-1.4,43.083],[-3.4,41.583],[-4.55,40.833],[-4.85,40.833],[-5.9,41.625],[-7.7,43.208],[-10.0,44.542],[-12.8,45.625],[-15.35,46.208],[-17.65,46.292],[-19.95,46.0],[-22.25,45.333],[-24.2,44.417],[-25.8,43.25],[-27.05,42.0],[-27.95,40.667],[-28.65,39.167],[-29.15,37.5],[-29.35,35.375],[-29.25,32.792],[-28.85,30.542],[-28.15,28.625],[-27.0,26.542],[-25.4,24.292],[-23.15,21.875],[-20.25,19.292],[-16.6,16.292],[-12.2,12.875],[-9.45,10.583],[-8.35,9.417],[-7.3,8.0],[-6.3,6.333],[-5.6,5.375],[-5.2,5.125],[-5.2,4.625],[-5.6,3.875],[-6.15,3.667],[-6.85,4.0],[-7.75,5.167],[-8.85,7.167],[-10.5,9.208],[-12.7,11.292],[-13.95,12.667],[-14.25,13.333],[-14.75,13.958],[-15.45,14.542],[-16.6,15.125],[-18.2,15.708],[-20.95,17.458],[-24.85,20.375],[-27.2,22.625],[-28.0,24.208],[-29.15,25.542],[-30.65,26.625],[-31.95,28.542],[-33.05,31.292],[-33.65,33.458],[-33.75,35.042],[-33.6,36.833],[-33.2,38.833],[-32.5,40.792],[-31.5,42.708],[-30.55,44.208],[-29.65,45.292],[-27.9,46.792],[-25.3,48.708],[-23.05,50.0],[-21.15,50.667],[-19.2,51.125],[-17.2,51.375]],[[14.85,49.0],[16.95,48.667],[18.75,48.125],[20.25,47.375],[21.75,46.292],[23.25,44.875],[24.25,43.583],[24.75,42.417],[25.0,40.542],[25.0,37.958],[24.8,36.083],[24.4,34.917],[23.9,33.917],[23.3,33.083],[23.0,32.25],[23.0,31.417],[22.3,30.667],[20.9,30.0],[20.0,29.667],[19.6,29.667],[19.15,29.958],[18.65,30.542],[18.7,32.333],[19.3,35.333],[19.5,37.417],[19.3,38.583],[18.9,39.75],[18.3,40.917],[17.3,42.167],[15.9,43.5],[14.1,44.542],[11.9,45.292],[10.5,46.0],[9.9,46.667],[9.6,47.125],[9.6,47.375],[10.0,47.875],[10.8,48.625],[11.85,49.042],[13.15,49.125]],[[61.2,47.667],[61.6,47.667],[62.05,47.417],[62.55,46.917],[62.95,46.25],[63.25,45.417],[63.4,44.375],[63.4,43.125],[63.2,41.792],[62.8,40.375],[61.4,37.417],[59.0,32.917],[58.1,30.458],[58.7,30.042],[59.8,30.375],[61.4,31.458],[63.15,32.083],[65.05,32.25],[66.45,32.042],[67.35,31.458],[67.7,30.583],[67.5,29.417],[67.05,28.458],[66.35,27.708],[65.55,27.125],[64.65,26.708],[62.85,26.292],[60.15,25.875],[58.05,25.292],[56.55,24.542],[55.45,24.25],[54.75,24.417],[53.55,23.625],[51.85,21.875],[50.35,20.708],[49.05,20.125],[48.65,20.333],[49.15,21.333],[50.05,22.292],[51.35,23.208],[52.25,24.542],[52.75,26.292],[53.05,28.75],[53.15,31.917],[52.95,34.125],[52.45,35.375],[51.9,36.375],[51.3,37.125],[51.05,38.167],[51.15,39.5],[51.65,40.583],[52.55,41.417],[53.35,41.792],[54.05,41.708],[54.85,41.292],[55.75,40.542],[56.45,40.375],[56.95,40.792],[57.2,41.75],[57.2,43.25],[57.35,44.333],[57.65,45.0],[58.2,45.75],[59.0,46.583],[59.8,47.167],[60.6,47.5]],[[-62.7,45.708],[-61.7,45.458],[-60.85,45.042],[-60.15,44.458],[-59.55,43.667],[-59.05,42.667],[-58.85,41.458],[-58.95,40.042],[-58.75,39.125],[-58.25,38.708],[-57.3,39.0],[-55.9,40.0],[-54.9,40.458],[-54.3,40.375],[-53.7,40.0],[-53.1,39.333],[-52.75,38.333],[-52.65,37.0],[-53.15,35.458],[-54.25,33.708],[-54.9,32.458],[-55.1,31.708],[-55.05,29.833],[-54.75,26.833],[-54.75,25.375],[-55.05,25.458],[-56.0,26.625],[-57.6,28.875],[-59.1,30.542],[-60.5,31.625],[-61.95,33.458],[-63.45,36.042],[-64.4,38.042],[-64.8,39.458],[-65.0,40.875],[-65.0,42.292],[-64.75,43.542],[-64.25,44.625],[-63.8,45.333],[-63.4,45.667]],[[73.4,43.042],[75.0,42.792],[76.3,42.208],[77.3,41.292],[78.5,41.292],[79.9,42.208],[81.3,42.667],[82.7,42.667],[84.0,42.25],[85.2,41.417],[85.9,40.792],[86.1,40.375],[86.2,39.5],[86.2,38.167],[85.85,36.958],[85.15,35.875],[82.9,33.833],[79.1,30.833],[76.85,29.5],[76.15,29.833],[75.75,30.167],[75.65,30.5],[74.45,31.667],[72.15,33.667],[70.5,35.458],[69.5,37.042],[69.0,38.458],[69.0,39.708],[69.2,40.667],[69.6,41.333],[70.1,41.917],[70.7,42.417],[71.4,42.792],[72.2,43.042]],[[6.2,41.958],[7.8,41.875],[9.3,41.542],[10.7,40.958],[11.9,40.208],[12.9,39.292],[13.7,38.042],[14.3,36.458],[14.5,35.542],[14.3,35.292],[13.45,35.292],[11.95,35.542],[9.95,35.583],[7.45,35.417],[5.65,35.083],[4.55,34.583],[3.35,33.708],[2.05,32.458],[1.1,31.167],[0.5,29.833],[0.1,27.833],[-0.1,25.167],[0.05,22.958],[0.55,21.208],[1.25,19.75],[2.15,18.583],[1.9,17.5],[0.5,16.5],[-0.4,15.5],[-0.8,14.5],[-1.6,13.375],[-2.8,12.125],[-3.75,11.333],[-4.45,11.0],[-5.8,12.0],[-7.8,14.333],[-11.2,17.5],[-16.0,21.5],[-19.3,24.542],[-21.1,26.625],[-22.45,28.708],[-23.35,30.792],[-23.85,32.417],[-23.95,33.583],[-23.85,34.875],[-23.55,36.292],[-23.0,37.583],[-22.2,38.75],[-21.35,39.667],[-20.45,40.333],[-19.25,40.917],[-17.75,41.417],[-16.25,41.667],[-14.75,41.667],[-13.15,41.417],[-11.45,40.917],[-9.05,39.375],[-5.95,36.792],[-4.05,35.875],[-3.35,36.625],[-2.8,37.042],[-2.4,37.125],[-1.65,37.625],[-0.55,38.542],[0.45,39.5],[1.35,40.5],[2.7,41.25],[4.5,41.75]],[[-73.75,41.5],[-72.85,41.5],[-72.05,41.375],[-71.35,41.125],[-70.65,40.667],[-69.95,40.0],[-69.45,39.042],[-69.15,37.792],[-69.3,36.542],[-69.9,35.292],[-71.95,33.167],[-75.45,30.167],[-77.4,28.667],[-77.8,28.667],[-79.7,30.167],[-83.1,33.167],[-85.05,35.208],[-85.55,36.292],[-85.75,37.417],[-85.65,38.583],[-85.2,39.583],[-84.4,40.417],[-83.7,40.958],[-83.1,41.208],[-82.1,41.292],[-80.7,41.208],[-79.45,40.75],[-78.35,39.917],[-77.65,39.5],[-77.35,39.5],[-76.8,39.875],[-76.0,40.625],[-75.25,41.125],[-74.55,41.375]],[[43.85,37.958],[45.55,37.542],[46.7,37.083],[47.3,36.583],[48.0,35.625],[48.8,34.208],[49.25,32.458],[49.35,30.375],[48.9,28.333],[47.9,26.333],[47.25,25.375],[46.95,25.458],[46.75,25.917],[46.65,26.75],[46.25,27.75],[45.55,28.917],[44.1,30.375],[41.9,32.125],[40.65,33.292],[40.35,33.875],[40.15,34.583],[40.05,35.417],[40.15,36.125],[40.45,36.708],[40.85,37.208],[41.35,37.625],[41.95,37.917],[42.65,38.083]],[[-44.2,35.875],[-42.6,35.625],[-41.6,35.333],[-41.2,35.0],[-40.95,34.417],[-40.85,33.583],[-41.05,32.625],[-41.55,31.542],[-43.05,29.958],[-45.55,27.875],[-47.05,26.375],[-47.55,25.458],[-47.85,24.417],[-47.95,23.25],[-48.2,22.583],[-48.6,22.417],[-49.45,23.667],[-50.75,26.333],[-51.35,28.458],[-51.25,30.042],[-50.8,31.625],[-50.0,33.208],[-49.2,34.292],[-48.4,34.875],[-47.25,35.375],[-45.75,35.792]],[[28.7,32.667],[30.5,32.667],[32.25,32.458],[33.95,32.042],[35.3,31.583],[36.3,31.083],[37.7,30.083],[39.5,28.583],[40.8,27.125],[41.6,25.708],[42.1,23.75],[42.3,21.25],[42.2,19.292],[41.8,17.875],[41.25,16.583],[40.55,15.417],[39.3,14.0],[37.5,12.333],[35.55,11.042],[33.45,10.125],[30.7,9.333],[27.3,8.667],[25.7,8.5],[25.9,8.833],[26.85,9.292],[28.55,9.875],[29.95,10.5],[31.05,11.167],[32.35,12.125],[33.85,13.375],[35.15,14.792],[36.25,16.375],[37.05,18.083],[37.55,19.917],[37.7,21.833],[37.5,23.833],[37.0,25.542],[36.2,26.958],[35.05,28.292],[33.55,29.542],[31.55,30.542],[29.05,31.292],[27.8,31.917],[27.8,32.417]],[[9.45,32.0],[10.35,32.0],[11.4,31.833],[12.6,31.5],[13.3,31.125],[13.5,30.708],[12.25,28.792],[9.55,25.375],[7.55,23.167],[6.25,22.167],[5.25,22.625],[4.55,24.542],[4.25,26.125],[4.35,27.375],[4.65,28.458],[5.15,29.375],[5.8,30.167],[6.6,30.833],[7.5,31.375],[8.5,31.792]],[[-67.05,31.167],[-65.95,31.167],[-64.85,30.958],[-63.75,30.542],[-62.4,28.917],[-60.8,26.083],[-62.0,25.125],[-66.0,26.042],[-68.2,26.667],[-68.6,27.0],[-69.05,27.75],[-69.55,28.917],[-69.25,29.917],[-68.15,30.75]],[[26.3,27.917],[28.5,27.417],[30.35,26.583],[31.85,25.417],[32.85,24.167],[33.35,22.833],[33.4,21.5],[33.0,20.167],[32.35,18.875],[31.45,17.625],[30.25,16.375],[28.75,15.125],[24.55,12.708],[17.65,9.125],[13.45,8.583],[11.95,11.083],[10.55,13.208],[9.25,14.958],[8.35,16.0],[7.85,16.333],[7.55,16.792],[7.45,17.375],[8.25,18.292],[9.95,19.542],[11.7,21.167],[13.5,23.167],[14.85,24.917],[15.75,26.417],[16.55,27.0],[17.25,26.667],[17.65,26.25],[17.75,25.75],[18.1,25.292],[18.7,24.875],[19.25,24.917],[19.75,25.417],[20.6,25.792],[21.8,26.042],[22.85,26.583],[23.75,27.417],[24.45,27.917],[24.95,28.083]],[[-36.75,25.208],[-35.05,24.958],[-33.7,24.167],[-32.7,22.833],[-31.75,21.792],[-30.85,21.042],[-30.35,20.417],[-30.25,19.917],[-30.4,19.125],[-30.8,18.042],[-31.2,17.333],[-31.6,17.0],[-32.1,16.792],[-32.7,16.708],[-33.15,16.833],[-33.45,17.167],[-33.6,17.75],[-33.6,18.583],[-33.9,19.25],[-34.5,19.75],[-35.55,20.0],[-37.05,20.0],[-38.1,19.75],[-38.7,19.25],[-39.2,18.5],[-39.6,17.5],[-39.75,16.625],[-39.65,15.875],[-39.25,14.875],[-38.55,13.625],[-37.55,12.542],[-36.25,11.625],[-34.4,10.833],[-32.0,10.167],[-29.4,9.875],[-26.6,9.958],[-23.6,10.458],[-20.4,11.375],[-18.65,11.75],[-18.35,11.583],[-18.2,11.333],[-18.2,11.0],[-18.95,10.375],[-20.45,9.458],[-20.85,8.708],[-20.15,8.125],[-19.95,7.583],[-20.25,7.083],[-21.6,6.458],[-24.0,5.708],[-27.15,5.333],[-31.05,5.333],[-34.4,5.667],[-37.2,6.333],[-40.55,7.542],[-44.45,9.292],[-46.6,9.958],[-47.0,9.542],[-48.15,9.333],[-50.05,9.333],[-51.5,9.208],[-52.5,8.958],[-53.65,8.375],[-54.95,7.458],[-56.05,6.5],[-56.95,5.5],[-57.9,4.833],[-58.9,4.5],[-60.05,4.333],[-61.35,4.333],[-62.45,4.667],[-63.35,5.333],[-63.9,6.208],[-64.1,7.292],[-64.0,8.25],[-63.6,9.083],[-62.95,9.917],[-62.05,10.75],[-61.05,11.417],[-59.95,11.917],[-58.85,12.25],[-57.75,12.417],[-56.1,12.417],[-53.9,12.25],[-52.35,12.0],[-51.45,11.667],[-50.75,11.75],[-50.25,12.25],[-50.95,13.167],[-52.85,14.5],[-55.1,15.833],[-57.7,17.167],[-60.05,18.208],[-62.15,18.958],[-64.6,19.583],[-67.4,20.083],[-70.0,20.292],[-72.4,20.208],[-74.45,19.917],[-76.15,19.417],[-77.85,18.542],[-79.55,17.292],[-80.75,15.833],[-81.45,14.167],[-81.7,12.625],[-81.5,11.208],[-80.9,9.958],[-79.9,8.875],[-78.9,8.125],[-77.9,7.708],[-76.7,7.5],[-75.3,7.5],[-74.25,7.625],[-73.55,7.875],[-72.85,8.458],[-72.15,9.375],[-72.55,10.333],[-74.05,11.333],[-74.85,12.167],[-74.95,12.833],[-74.85,13.458],[-74.55,14.042],[-74.0,14.583],[-73.2,15.083],[-72.15,15.333],[-70.85,15.333],[-69.95,15.208],[-69.45,14.958],[-68.7,14.25],[-67.7,13.083],[-67.15,11.917],[-67.05,10.75],[-67.35,9.458],[-68.05,8.042],[-69.0,6.833],[-70.2,5.833],[-71.8,5.0],[-73.8,4.333],[-75.85,4.042],[-77.95,4.125],[-79.8,4.458],[-81.4,5.042],[-82.8,5.833],[-84.0,6.833],[-84.9,7.792],[-85.5,8.708],[-85.95,9.625],[-86.25,10.542],[-86.35,12.0],[-86.25,14.0],[-85.85,15.708],[-85.15,17.125],[-84.35,18.333],[-83.45,19.333],[-81.75,20.542],[-79.25,21.958],[-77.15,22.875],[-75.45,23.292],[-73.5,23.542],[-71.3,23.625],[-69.3,23.292],[-67.5,22.542],[-65.45,22.042],[-63.15,21.792],[-61.1,21.333],[-59.3,20.667],[-58.0,20.083],[-57.2,19.583],[-56.2,18.708],[-55.0,17.458],[-54.1,16.708],[-53.5,16.458],[-52.75,16.333],[-51.85,16.333],[-49.75,15.208],[-46.45,12.958],[-43.1,11.042],[-39.7,9.458],[-37.75,8.917],[-37.25,9.417],[-38.2,10.542],[-40.6,12.292],[-42.15,13.667],[-42.85,14.667],[-43.4,15.708],[-43.8,16.792],[-44.0,18.0],[-44.0,19.333],[-43.7,20.667],[-43.1,22.0],[-42.15,23.167],[-40.85,24.167],[-39.55,24.833],[-38.25,25.167]],[[70.7,24.083],[73.3,23.917],[75.8,23.417],[78.2,22.583],[80.15,21.625],[81.65,20.542],[83.0,19.25],[84.2,17.75],[85.05,16.292],[85.55,14.875],[85.7,13.125],[85.5,11.042],[85.0,9.25],[84.2,7.75],[82.95,6.333],[81.25,5.0],[79.55,4.042],[77.85,3.458],[75.65,3.208],[72.95,3.292],[70.8,3.708],[69.2,4.458],[67.75,5.542],[66.45,6.958],[65.65,8.083],[65.35,8.917],[65.3,10.167],[65.5,11.833],[66.05,13.167],[66.95,14.167],[67.8,14.833],[68.6,15.167],[69.6,15.333],[70.8,15.333],[72.0,14.833],[73.2,13.833],[73.75,12.833],[73.65,11.833],[72.75,10.875],[71.05,9.958],[70.3,9.208],[70.5,8.625],[70.9,8.083],[71.5,7.583],[72.15,7.208],[72.85,6.958],[74.0,6.833],[75.6,6.833],[76.8,7.0],[77.6,7.333],[78.65,8.208],[79.95,9.625],[80.65,11.25],[80.75,13.083],[80.4,14.708],[79.6,16.125],[78.55,17.333],[77.25,18.333],[75.2,19.25],[72.4,20.083],[69.9,20.5],[67.7,20.5],[64.95,20.125],[61.65,19.375],[58.6,18.375],[55.8,17.125],[53.0,15.583],[50.2,13.75],[49.05,12.583],[49.55,12.083],[50.3,12.0],[51.3,12.333],[52.7,12.542],[54.5,12.625],[56.35,12.375],[58.25,11.792],[59.75,11.0],[60.85,10.0],[61.6,9.0],[62.0,8.0],[62.05,7.0],[61.75,6.0],[61.2,5.208],[60.4,4.625],[59.25,4.292],[57.75,4.208],[56.65,4.292],[55.95,4.542],[54.5,5.708],[52.3,7.792],[50.9,8.917],[50.3,9.083],[48.75,9.083],[46.25,8.917],[44.85,9.0],[44.55,9.333],[42.25,8.458],[37.95,6.375],[34.65,5.083],[32.35,4.583],[30.35,4.375],[28.65,4.458],[27.9,4.625],[28.1,4.875],[28.85,5.083],[30.15,5.25],[32.05,5.833],[34.55,6.833],[37.85,8.583],[41.95,11.083],[44.9,13.042],[46.7,14.458],[48.55,15.458],[50.45,16.042],[52.2,17.125],[53.8,18.708],[55.25,19.833],[56.55,20.5],[58.9,21.458],[62.3,22.708],[65.35,23.542],[68.05,23.958]],[[4.6,14.083],[5.0,13.917],[5.8,12.958],[7.0,11.208],[8.15,9.167],[9.25,6.833],[10.35,5.125],[11.45,4.042],[11.8,3.208],[11.4,2.625],[10.85,2.458],[10.15,2.708],[9.5,3.708],[8.9,5.458],[7.4,8.0],[5.0,11.333],[3.95,13.292],[4.25,13.875]]];
     const margin=Math.max(1.6*t,4)+k;
     const by=Math.min((H-t-2*margin)/54,(sideH-t-margin)/43);
     const dist=(p,a,b)=>{let dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-u*dx,p[1]-a[1]-u*dy);};
     const nearest=(a,b)=>{let d=Infinity;for(const p of a)for(let i=0;i<b.length;i++)d=Math.min(d,dist(p,b[i],b[(i+1)%b.length]));return d;};
     // Scale the original pattern as a whole. Never swap it for an unrelated
     // template. At small sizes, warn rather than silently change the motifs.
     for(const compact of [false,true])for(const fx of [1,.97,.94,.91])for(const fy of [1,.97,.94,.91,.88,.85,.82]){
       const motif=compact?pattern.filter((_,i)=>[0,1,5,7,8,9,10,12,15].includes(i)):pattern;
       const bx=(len-2*margin)/(compact?108:178),sx=bx*fx,sy=Math.min(by,bx*1.24)*fy,dy=t+margin+1;
       if(Math.min(sx,sy)<.45)continue;
       const raw=motif.map(q=>orient(q.map(([u,v])=>[len/2+u*sx,dy+v*sy])));
       for(const inset of [0,.18,.34,.49]){
         const holes=inset?raw.map(q=>offset(q,-inset)):raw;
         if(holes.some(q=>Math.abs(area(q))<1||nearest(q,outline)<margin))continue;
         let safe=true;for(let i=0;i<holes.length&&safe;i++)for(let j=0;j<i;j++)if(Math.min(nearest(holes[i],holes[j]),nearest(holes[j],holes[i]))<Math.max(.85*t,2)+k){safe=false;break;}
         if(!safe)continue;
         try{
           validateCut('Arabescos',outline,holes,[]);
           const compensated=holes.map(q=>offset(orient(q),-k/2));
           for(let i=0;i<holes.length;i++){validateCut('Vazado',holes[i],[],[]);validateCut('Vazado compensado',compensated[i],[],[]);}
           validateCut('Arabescos compensados',offset(orient(outline),k/2),compensated,[]);
         }catch{continue;}
         if(compact)compactPattern=true;
         return holes;
       }
     }
     throw Error('Os vazados da referência precisam de mais espaço para manter as pontes de MDF. Aumente as dimensões ou reduza a espessura.');
   }
   const hearts=romantic?null:heartPoly();
   for(const [label,pos] of [['Traseira curva',0],['Frente curva',W-t]]){
     const outline=wallShape(L,true,xs,true);
     part(label,outline,pMap(0,0,pos,'xy'),romantic?romanticCuts(L,outline):hearts,[],'wood');
   }
   for(const [label,pos] of [['Lateral esquerda',0],['Lateral direita',L-t]]){
     const outline=wallShape(W,false,zs,romantic);
     part(label,outline,pMap(pos,0,0,'zy'),romantic?romanticCuts(W,outline):[],[],'side');
   }
   const floor=[];
   function floorEdge(a,b,normal,slots,axis){floor.push(a);for(const [u,v] of slots){const f=q=>axis===0?[q,a[1]]:[a[0],q],p=f(u),r=f(v);floor.push(p,[p[0]+normal[0]*t,p[1]+normal[1]*t],[r[0]+normal[0]*t,r[1]+normal[1]*t],r);}floor.push(b);}
   floorEdge([t,t],[L-t,t],[0,-1],xs,0);floorEdge([L-t,t],[L-t,W-t],[1,0],zs,1);floorEdge([L-t,W-t],[t,W-t],[0,1],xs.slice().reverse().map(([a,b])=>[b,a]),0);floorEdge([t,W-t],[t,t],[-1,0],zs.slice().reverse().map(([a,b])=>[b,a]),1);
   const fp=trimDuplicates(floor);if(Math.hypot(fp[0][0]-fp.at(-1)[0],fp[0][1]-fp.at(-1)[1])<1e-8)fp.pop();part('Fundo dentado',fp,pMap(0,0,0,'xz'),[],[],'floor');
   hint=`${romantic?'Desenho vetorial extraído da referência, com pontes de MDF e recortes independentes. '+(compactPattern?'Nas paredes menores, preservei os corações entrelaçados e os ramos centrais, retirando os arabescos externos para manter material suficiente. ':''):''}Monte as cinco peças pelos dentes alternados nas quinas e no fundo. Segmentos efetivos: quinas ${n} (${+(sideH/n).toFixed(2)} mm), frente/fundo ${nx} (${+((L-2*t)/nx).toFixed(2)} mm), laterais/fundo ${nz} (${+((W-2*t)/nz).toFixed(2)} mm). Alturas incluem a espessura do fundo. Faça o teste de encaixe em retalho.`;
 }
 else if(kind==='toolbox'||kind==='carrier'){
   const endH=H-t,centerZ=W/2-t,centerX=innerL;
   // Divisórias com linguetas inteiras no MDF: as aberturas são geradas a partir
   // das mesmas posições, e cada face é usada tanto no SVG quanto no modelo 3D.
   const subdivisions=[],frontSlots=[],backSlots=[],centralSlots=[],floorSlots=[];
   const count=kind==='toolbox'?(N>1?2:1):Math.max(1,Math.min(9,Math.round(N)));
   const n=count-1;
   if(n&&innerL/count<3*t)throw Error('Reduza o número de compartimentos ou aumente a largura.');
   function verticalTabs(h,half){
     if(h<5*t)throw Error('Aumente a altura das divisórias para encaixes firmes.');
     const span=Math.min(2*t,h*.2),center=h*(half===0?.25:half===1?.75:.5);
     return [[center-span/2,center+span/2]];
   }
   function partitionShape(len,h,baseTabs,leftTabs,rightTabs){
     return [[0,0],...baseTabs.flatMap(([a,b])=>[[a,0],[a,-t],[b,-t],[b,0]]),[len,0],
       ...rightTabs.flatMap(([a,b])=>[[len,a],[len+t,a],[len+t,b],[len,b]]),[len,h],[0,h],
       ...leftTabs.slice().reverse().flatMap(([a,b])=>[[0,b],[-t,b],[-t,a],[0,a]])];
   }
   // Keep the opposite half-dividers' tenons at different heights so they cannot collide.
   function addPartition(x,z,len,h,half){
     if(len<4*t)throw Error('Aumente a profundidade para os encaixes das divisórias.');
     const bottom=tabRanges(len);
     let left=verticalTabs(h,half),right=verticalTabs(h,half);
     if(half!==null){
       // 4 staggered slots in the central plate: 2 from each side.
       // Each has at least one thickness in height and at least one thickness of solid MDF between all slots and edges.
       if(h<9*t-1e-7)throw Error('Para dois dentes reforçados por ponta, aumente a altura da caixa para pelo menos '+Math.ceil(9*t/.45)+' mm ou use MDF mais fino.');
       const span=Math.min(2.5*t,(h-5*t)/4),gap=(h-4*span)/5;
       const all=Array.from({length:4},(_,i)=>[gap+i*(gap+span),gap+i*(gap+span)+span]);
       const central=half===0?[all[0],all[2]]:[all[1],all[3]];
       const outerSpan=Math.min(2*t,h*.2),outer=[[t,t+outerSpan],[h-t-outerSpan,h-t]];
       left=half===0?outer:central;right=half===0?central:outer;
     }
     for(const [a,b] of bottom)floorSlots.push(translate(R(t,b-a),x,z+a));
     const mortises=(ranges,offset)=>ranges.map(([a,b])=>translate(R(t,b-a),offset,a));
     if(half===null||half===0)backSlots.push(...mortises(left,x-t));
     if(half===null||half===1)frontSlots.push(...mortises(right,x-t));
     if(half===0)centralSlots.push(...mortises(right,x-t));if(half===1)centralSlots.push(...mortises(left,x-t));
     subdivisions.push({poly:partitionShape(len,h,bottom,left,right),map:pMap(x,t,z,'zy')});
   }
   if(kind==='toolbox'){
     const r=Math.min(16,Math.max(2*t,H*.08)),barH=2*r,slotY=endH-t-barH;
     if(slotY<2*t)throw Error('Aumente a altura das laterais para a alça.');
     if(n){if(low>slotY)throw Error('Aumente a altura para separar a divisória da travessa.');addPartition(L/2-t/2,2*t,innerW,low,null);}
     frame({front:low,back:low,left:endH,right:endH,sideCut:[translate(R(t,barH),centerZ-t/2,slotY)],frontCut:frontSlots,backCut:backSlots,floorCut:floorSlots});
     part('Travessa encaixada',[[0,0],[centerX+2*t,0],[centerX+2*t,barH],[0,barH]],pMap(t,t+slotY,W/2-t/2,'xy'),[],[],'wood');
     for(const d of subdivisions)part('Divisória com dentes',d.poly,d.map,[],[],'inset');
     hint='Encaixe a travessa nas laterais altas. A divisória possui dentes no fundo e nas duas pontas, com rasgos correspondentes no fundo, frente e traseira. Monte os encaixes a seco antes de colar.';
   }else{
     const ranges=[[2*t,4*t],[endH*.47,endH*.47+2*t]];if(ranges[1][1]>endH*.64||ranges[0][1]>=ranges[1][0])throw Error('Aumente a altura para encaixes firmes da alça.');
     const upper=[endH-4*t,endH-2*t];if(upper[0]-ranges[1][1]>=t)ranges.push(upper);
     const cuts=ranges.map(([a,b])=>translate(R(t,b-a),centerZ-t/2,a));
     const halfLen=innerW/2-t/2;
     for(let i=1;i<count;i++){const px=2*t+innerL*i/count-t/2;addPartition(px,2*t,halfLen,low,0);addPartition(px,W/2+t/2,halfLen,low,1);}
     const midTabs=tabRanges(centerX);
     for(const [a,b] of midTabs)floorSlots.push(translate(R(b-a,t),2*t+a,W/2-t/2));
     frame({front:low,back:low,left:endH,right:endH,sideCut:cuts,frontCut:frontSlots,backCut:backSlots,floorCut:floorSlots});
     const p=[[t,0],...midTabs.flatMap(([a,b])=>[[t+a,0],[t+a,-t],[t+b,-t],[t+b,0]]),[t+centerX,0],...ranges.flatMap(([a,b])=>[[t+centerX,a],[centerX+2*t,a],[centerX+2*t,b],[t+centerX,b]]),[t+centerX,endH],[t,endH],...ranges.slice().reverse().flatMap(([a,b])=>[[t,b],[0,b],[0,a],[t,a]])];
     part('Divisória com alça encaixada',p,pMap(t,t,W/2-t/2,'xy'),[translate(grip(centerX,endH),t,0),...centralSlots],[],'inset');
     for(const d of subdivisions)part('Separador com dentes',d.poly,d.map,[],[],'inset');
     hint='A divisória central encaixa nas laterais e no fundo. Cada separador menor tem dentes no fundo e dois em cada ponta, próximos da base e da borda superior. Os quatro rasgos da divisória central alternam os encaixes das duas faces. Monte a seco antes de colar.';
   }
 }
 else if(kind==='organizer'){frame({front:Math.max(3*t,low),back:H-t,roofSide:true});hint='A frente baixa vai voltada para o acesso. As laterais seguem a inclinação até a traseira.';}
 else if(kind==='stack'){frame({stackLock:true});dims=[L,W,H+t];hint='Quatro linguetas sobressaem no topo das paredes e entram em rasgos exclusivos no fundo da caixa acima, separados dos encaixes de montagem do fundo. Empilhe caixas de mesmas dimensões, com MDF e kerf iguais. Cole as uniões fixas.';}
 else if(kind==='tissue'){
   const hold=Math.min((W-2*t)*.34,Math.max(8*t,35));const body=frame({front:H-2*t,back:H-2*t,left:H-2*t,right:H-2*t,sideRetain:hold});
   const loosen=Math.min(t*.35,Math.max(.15,clear));const lock=body.topSlots.map(p=>offset(p,loosen/2));
   plate('Tampa oval com rasgos de retenção',L,W,0,H-t,0,'xz',[oval(L/2,W/2,L*.32,W*.14),...lock],[],'lid','lift');motion='lift';hint='As quinas são dentadas; duas linguetas nas laterais atravessam os rasgos da tampa e a mantêm centralizada. Cole somente o corpo. A tampa sai para reabastecer.';dims=[L,W,H+t];
 }
 else if(kind==='divider'){dividers(0,0,0,L,W,H,N,M);if(!pieces.length)throw Error('Escolha pelo menos duas repartições em um sentido.');hint='Passe as peças com rasgos superiores pelas peças com rasgos inferiores. A grade fica removível.';}
 else if(kind==='drawer'){const a=L-4*t-2*clear,b=W-2*t-clear,h=H-3*t-2*clear;if(Math.min(a,b,h)<6*t)throw Error('Aumente as dimensões da gaveta.');const cab=frame({frontOmit:true,front:H-2*t,back:H-2*t,left:H-2*t,right:H-2*t,topLock:true});plate('Tampo externo com rasgos',L,W,0,H-t,0,'xz',cab.topSlots);const hold=panels.length;frame({x:2*t+clear,y:t+clear,z:2*t+clear,a,b,front:h-t,back:h-t,left:h-t,right:h-t,frontCut:[oval((a-2*t)/2,(h-t)*.72,Math.min(28,(a-2*t)*.28),Math.min(5,(h-t)*.12))]});for(const p of panels.slice(hold))p.motion='slide';motion='slide';hint='Monte a estrutura externa sem frente e a gaveta separadamente. A folga lateral é aplicada em cada lado. Teste o deslizamento sem cola.';}
 else if(kind==='flap'){
   // Integral square pins on the moving panel turn in circular bores on the side walls.
   axisY=4*t;axisZ=W-4*t;const r=Math.hypot(t/2,t/2)+Math.max(.16,clear)/2,play=Math.max(clear,t*.18),yBase=t+play,pivot=axisY-yBase,bodyH=H-yBase-play,a=L-4*t-2*play,reach=t+play;
   if(bodyH<pivot+3*t||a<6*t||axisZ<6*t||3*t-r<1.5*t)throw Error('Aumente a altura/profundidade ou reduza a folga do eixo.');
   frame({frontOmit:true,back:H-t,left:H-t,right:H-t,sideHole:[[axisZ-t,axisY-t,r]]});
   const b=pivot-t/2,e=pivot+t/2;const poly=[[reach,0],[reach+a,0],[reach+a,b],[a+2*reach,b],[a+2*reach,e],[reach+a,e],[reach+a,bodyH],[reach,bodyH],[reach,e],[0,e],[0,b],[reach,b]];
   part('Aba com pinos integrados',poly,pMap(t,yBase,axisZ-t/2,'xy'),[],[],'lid','flap');motion='flap';hint='Monte a aba com os dois pinos quadrados nos furos circulares das laterais antes de colar o corpo. Não cole os pinos. Teste a rotação em retalho; o eixo é de MDF, sem ferragens.';
 }
 else if(kind==='bird'){const front=H*.75,back=H-t,r=Math.min(L*.18,28,front*.24);frame({front,back,roofSide:true,frontHole:[[(L-2*t)/2,front*.65,r]]});const slope=(back-front)/(W-2*t),ang=Math.atan(slope),roofDepth=W/Math.cos(ang)+4*t;part('Telhado removível',R(L+4*t,roofDepth),([u,v],d)=>[u-2*t,t+back+3*t*slope-v*Math.sin(ang)+d*Math.cos(ang),-2*t+v*Math.cos(ang)+d*Math.sin(ang)],[],[],'lid','lift');motion='lift';hint='Monte a caixa e fixe o telhado com parafusos removíveis adequados ao MDF. Confira o diâmetro de entrada para a espécie. Para exterior, use madeira apropriada resistente à água.';}
 else if(kind==='round'){
   const n=Math.max(8,Math.min(36,Math.round(N))),rad=Math.min(L,W)/2,over=cfg.rim??Math.max(2*t,3),web=cfg.web??Math.max(2*t,6),staveGap=cfg.staveGap??.3;
   if(![over,web,staveGap].every(Number.isFinite)||over<t||web<t||staveGap<0||H<4*t)throw Error('Use avanço e faixa do anel com pelo menos a espessura do MDF.');
   const outerR=rad-over,innerR=outerR*Math.cos(Math.PI/n)-t-web;if(innerR<3*t)throw Error('Aumente o diâmetro ou reduza o avanço/faixa do anel.');
   const path=circle(rad,rad,outerR,n),centers=offset(path,-t/2),outline=circle(rad,rad,rad,Math.max(120,n*4)),ringHole=circle(rad,rad,innerR,Math.max(120,n*4)),slots=[];
   for(let i=0;i<n;i++){
     const a=centers[i],b=centers[(i+1)%n],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),u=[dx/len,dz/len],inw=[-u[1],u[0]],trim=t*.5*Math.tan(Math.PI/n)+staveGap/2,usable=len-2*trim;
     if(usable<3*t)throw Error('Aduelas estreitas: reduza a quantidade ou aumente o diâmetro.');
     const start=[a[0]+u[0]*trim-inw[0]*t/2,a[1]+u[1]*trim-inw[1]*t/2],xy=(x,d)=>[start[0]+u[0]*x+inw[0]*d,start[1]+u[1]*x+inw[1]*d];
     const tw=Math.min(usable*.55,8*t),s=(usable-tw)/2,e=s+tw,body=H-2*t;
     slots.push([xy(s,0),xy(e,0),xy(e,t),xy(s,t)]);
     const poly=[[0,0],[s,0],[s,-t],[e,-t],[e,0],[usable,0],[usable,body],[e,body],[e,body+t],[s,body+t],[s,body],[0,body]];
     part('Aduela '+(i+1),poly,([x,y],d)=>{const p=xy(x,d);return [p[0],t+y,p[1]]},[],[],'side');
   }
   part('Base com rasgos',outline,pMap(0,0,0,'xz'),slots,[],'floor');
   part('Anel superior com rasgos',outline,pMap(0,H-t,0,'xz'),[ringHole,...slots],[],'wood');
   let pullHeight=0;
   if(top){
     const r=innerR-Math.max(clear,.2);if(r<2*t)throw Error('A abertura ficou pequena para o guia da tampa.');
     // Curved, raised MDF handle, cut as one piece. Its tabs pass through
     // the upper disc and end flush against the lower glued centering disc.
     pullHeight=Math.max(14,4*t);
     const pw=Math.min(rad*1.3,Math.max(36,7*t)),offsetX=rad-pw/2;
     const tw=Math.max(2*t,5),sep=Math.min(pw*.25,r*.4);
     const two=2*sep>tw+t&&Math.hypot(sep+tw/2,t/2)<r-t*.3;
     const tabs=two?[[pw/2-sep-tw/2,pw/2-sep+tw/2],[pw/2+sep-tw/2,pw/2+sep+tw/2]]:[[pw/2-1.5*t,pw/2+1.5*t]];
     const pullSlots=tabs.map(([a,b])=>translate(R(b-a,t),offsetX+a,rad-t/2));
     part('Tampa removível',outline,pMap(0,H,0,'xz'),pullSlots,[],'lid','lift');
     part('Guia de encaixe da tampa',circle(rad,rad,r,Math.max(120,n*4)),pMap(0,H-t,0,'xz'),[],[],'inset','lift');
     // Rounded upper crown; a broad, straight lower shoulder rests on the lid.
     const shoulder=pullHeight*.38,crown=Array.from({length:33},(_,i)=>[pw/2+pw/2*Math.cos(Math.PI*i/32),shoulder+(pullHeight-shoulder)*Math.sin(Math.PI*i/32)]);
     const grip=[[0,0],...tabs.flatMap(([a,b])=>[[a,0],[a,-t],[b,-t],[b,0]]),[pw,0],...crown];
     part('Puxador arredondado com encaixe',grip,pMap(offsetX,H+t,rad-t/2,'xy'),[],[],'wood','lift');
     motion='lift';
   }
   dims=[2*rad,2*rad,H+(top?t+pullHeight:0)];hint='Cada aduela possui duas linguetas idênticas. Insira todas na base, pressione o anel superior sobre as linguetas e cole somente as uniões fixas. '+(top?'Encaixe e cole o puxador nos rasgos da tampa. Cole o disco menor por baixo; ele centraliza a tampa sem prendê-la à caixa. A altura externa inclui o puxador. ':'A caixa fica aberta no centro. ');

 }
 else if(kind==='letters'||kind==='numbers'){
   const loops=glyphLoops(character,L,W),outline=orient(loops[0]),inner=loops.slice(1).map(orient),rim=3*t;
   if(Math.min(L/5,W/7)<7*t||H<4*t)throw Error('Aumente a letra/número para deixar material suficiente nos anéis superiores.');
   const contours=[outline,...inner.map(p=>p.slice().reverse())],slots=[],byContour=[];let nwall=0;
   for(const path of contours){const local=[],centers=offset(path,-1.5*t);for(let i=0;i<path.length;i++){
     const a=centers[i],b=centers[(i+1)%path.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),u=[dx/len,dz/len],inw=[-u[1],u[0]],trim=Math.abs(dx)>Math.abs(dz)?-t/2:t/2,usable=len-2*trim;
     if(usable<3*t)throw Error('Segmentos estreitos: aumente as medidas.');
     const start=[a[0]+u[0]*trim-inw[0]*t/2,a[1]+u[1]*trim-inw[1]*t/2],xy=(x,d)=>[start[0]+u[0]*x+inw[0]*d,start[1]+u[1]*x+inw[1]*d],ranges=tabRanges(usable),body=H-2*t;
     for(const [s,e] of ranges){const q=[xy(s,0),xy(e,0),xy(e,t),xy(s,t)];slots.push(q);local.push(q);}
     const poly=[[0,0],...ranges.flatMap(([s,e])=>[[s,0],[s,-t],[e,-t],[e,0]]),[usable,0],[usable,body],...ranges.slice().reverse().flatMap(([s,e])=>[[e,body],[e,body+t],[s,body+t],[s,body]]),[0,body]];
     part('Parede '+(++nwall),poly,([x,y],d)=>{const p=xy(x,d);return [p[0],t+y,p[1]]},[],[],'side');
   }byContour.push(local);}
   part('Base com rasgos',outline,pMap(0,0,0,'xz'),[...inner,...slots],[],'floor');
   const topInner=offset(outline,-rim);part('Anel externo com rasgos',outline,pMap(0,H-t,0,'xz'),[topInner,...byContour[0]],[],'wood');
   inner.forEach((hole,i)=>part('Anel interno '+(i+1),offset(hole,rim),pMap(0,H-t,0,'xz'),[hole,...byContour[i+1]],[],'wood'));
   if(top){part('Tampa removível',outline,pMap(0,H,0,'xz'),inner,[],'lid','lift');motion='lift';}
   dims=[L,W,H+(top?t:0)];hint='As paredes têm linguetas iguais embaixo e em cima. Encaixe-as na base e nos anéis de contorno; letras com vazados têm anéis internos separados. Cole somente as partes fixas. A tampa, se escolhida, permanece removível.';
 }
 else if(kind==='hinge'){
   const a=L,b=Math.max(10*t,W/2),r=Math.min(t*.65,3.5),pinR=r+clear/2,earH=Math.max(6*t,4*pinR),count=Math.max(3,Math.min(11,Math.round(N)|1)),step=a/count;
   if(step<3*t||H<earH)throw Error('Aumente altura e comprimento ou reduza a quantidade de orelhas.');
   for(let i=0;i<2;i++){let cuts=[];const zz=i? t: b-4*t;for(let j=i;j<count;j+=2)cuts.push(translate(R(t,2*t),j*step+(step-t)/2,zz));plate('Base '+(i+1),a,b-t,0,0,i?b+t:0,'xz',cuts,[[a*.15,(b-t)*.25,r],[a*.85,(b-t)*.25,r]],'wood',i?'leaf':'fixed');}
   for(let j=0;j<count;j++){
     const side=j%2,start=side?b-2*t:b-4*t,axis=side?2*t:4*t,tab=side?4*t:0;
     const x=j*step+(step-t)/2,poly=[[0,0],[tab,0],[tab,-t],[tab+2*t,-t],[tab+2*t,0],[6*t,0],[6*t,earH],[0,earH]].filter((p,i,a)=>!i||p[0]!==a[i-1][0]||p[1]!==a[i-1][1]);
     part('Orelha '+(j+1),poly,([u,v],d)=>[x+d,t+v,start+u],[],[[axis,earH-2*t,pinR]],'side',side?'leaf':'fixed');
   }
   hint='Dobradiça com orelhas intercaladas e furo comum para haste metálica. Confirme alinhamento e diâmetro em retalho; a haste e os parafusos são externos.';dims=[a,2*b,earH+t];axisY=t+earH-2*t;axisZ=b;motion='leaf';
 }
 if(!pieces.length)throw Error('Nenhuma peça gerada.');
 return {pieces,panels,blocks,l:dims[0],w:dims[1],h:dims[2],t,body:H-t,count:1,lid:'fit',join:'glue',static:motion==='none',motion,hint,dims,axisY,axisZ};
}
if(typeof module!=='undefined')module.exports={generate,modelInfo,glyphLoops,area};
