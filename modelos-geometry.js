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
 const intersects=(a,b,c,d)=>{if(Math.max(a[0],b[0])<Math.min(c[0],d[0])||Math.max(c[0],d[0])<Math.min(a[0],b[0])||Math.max(a[1],b[1])<Math.min(c[1],d[1])||Math.max(c[1],d[1])<Math.min(a[1],b[1]))return false;return cross(a,b,c)*cross(a,b,d)<-1e-7&&cross(c,d,a)*cross(c,d,b)<-1e-7;};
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
 const baseY=t, low=H*.45, innerL=L-4*t,innerW=W-4*t;let hint='',lowProfile=false;let motion='none',axisY=0,axisZ=0;let dims=[L,W,H];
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
   // Broad symmetric scallops, with their valleys raised to soften the silhouette.
   const crownStops=len=>len>=Math.max(L,W)*.82&&len-2*t>=12*t
     ? [[0,0],[.11,.76],[.22,.22],[.30,.80],[.38,.27],[.50,1],[.62,.27],[.70,.80],[.78,.22],[.89,.76],[1,0]]
     : [[0,0],[.17,.78],[.32,.24],[.50,1],[.68,.24],[.83,.78],[1,0]];
   function wave(x,len,waveStops){
     const u=Math.max(0,Math.min(1,(x-t)/(len-2*t)));
     let i=1;while(i<waveStops.length-1&&u>waveStops[i][0])i++;
     const [a,h]=waveStops[i-1],[b,j]=waveStops[i];
     return sideH+(H-sideH)*(h+(j-h)*smooth((u-a)/(b-a)));
   }
   function wallShape(len,outer,slots,curved,legacyCrown=false){
     const edge=(i,right)=>(right?len:0)+(right?-1:1)*((i%2===0)===outer?0:t);
     const p=[[edge(0,false),0],...slots.flatMap(([a,b])=>[[a,0],[a,t],[b,t],[b,0]]),[edge(0,true),0]];
     for(let i=1;i<n;i++)p.push([edge(i-1,true),sideH*i/n],[edge(i,true),sideH*i/n]);
     p.push([edge(n-1,true),sideH]);
     if(curved){
       if(romantic){
         // Preserve the shared corner height; both top crowns begin inside the corner joint.
         const waveStops=legacyCrown?[[0,0],[.045,.18],[.08,-.07],[.15,.40],[.25,-.03],[.40,1],[.50,.12],[.57,.54],[.70,-.14],[.82,.59],[.90,.05],[.96,.38],[1,0]]:crownStops(len);
         const samples=legacyCrown?80:100;
         const xx=[...new Set([...Array.from({length:samples+1},(_,i)=>i/samples),...waveStops.map(q=>q[0])])].sort((a,b)=>b-a);
         p.push(...xx.map(u=>{const x=t+(len-2*t)*u;return [x,wave(x,len,waveStops)];}));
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
   function romanticCuts(len,outline,previousOutline=outline){
     // Clean cubic Bézier contours redrawn manually from the front face of the supplied reference,
     // with the openings individually separated and smoothed. No raster is embedded.
     const pattern=[[[-6.6475,5.277],[-7.5702,6.4384],[-8.6024,7.5858],[-9.7318,8.7237],[-10.9465,9.857],[-12.2343,10.9903],[-13.5831,12.1283],[-14.9809,13.2756],[-16.4155,14.437],[-17.8748,15.6172],[-19.3469,16.8208],[-20.8194,18.0525],[-22.2805,19.317],[-23.7179,20.619],[-25.1196,21.9633],[-26.4735,23.3544],[-27.7675,24.797],[-29.2537,26.6363],[-30.4776,28.4867],[-31.4467,30.3366],[-32.1685,32.1745],[-32.6507,33.989],[-32.9009,35.7686],[-32.9266,37.5017],[-32.7355,39.177],[-32.3351,40.7829],[-31.7331,42.308],[-30.937,43.7406],[-29.9545,45.0695],[-28.7931,46.2831],[-27.4604,47.3698],[-25.964,48.3183],[-24.3115,49.117],[-22.7662,49.6765],[-21.2279,50.0976],[-19.6991,50.3847],[-18.1825,50.542],[-16.6805,50.5737],[-15.1956,50.4839],[-13.7304,50.2769],[-12.2875,49.957],[-10.8693,49.5283],[-9.4784,48.9951],[-8.1172,48.3616],[-6.7885,47.632],[-5.4946,46.8105],[-4.2381,45.9014],[-3.0216,44.9088],[-1.8475,43.837],[-3.4795,42.157],[-5.1115,40.477],[-6.1346,41.4183],[-7.1852,42.2623],[-8.2595,43.0093],[-9.3535,43.6595],[-11.5847,44.6705],[-13.8475,45.297],[-16.1102,45.5411],[-18.3415,45.4045],[-20.5097,44.8892],[-22.5835,43.997],[-23.8599,43.2243],[-24.9561,42.3526],[-25.8762,41.3919],[-26.6245,40.352],[-27.2051,39.2427],[-27.6224,38.0739],[-27.8804,36.8554],[-27.9835,35.597],[-27.9358,34.3087],[-27.7416,33.0001],[-27.4051,31.6813],[-26.9305,30.362],[-26.322,29.0521],[-25.5839,27.7614],[-24.7203,26.4997],[-23.7355,25.277],[-22.5941,24.0454],[-21.4086,22.8117],[-20.1888,21.5775],[-18.9445,20.3445],[-17.6856,19.1143],[-16.4219,17.8886],[-15.1632,16.6689],[-13.9195,15.457],[-12.7005,14.2545],[-11.5161,13.063],[-10.3762,11.8841],[-9.2905,10.7195],[-8.2689,9.5709],[-7.3214,8.4398],[-6.4576,7.328],[-5.6875,6.237],[-5.6755,5.877],[-5.8315,5.597],[-6.1555,5.397]],[[10.2928,47.6558],[11.3654,48.1029],[12.4213,48.428],[13.4568,48.6363],[14.4688,48.7333],[16.4083,48.6148],[18.2127,48.1158],[19.8552,47.2792],[21.3087,46.1483],[22.5463,44.7661],[23.5408,43.1758],[24.1633,41.3848],[24.3447,39.6183],[24.1483,37.8855],[23.6367,36.1958],[22.8732,34.5586],[21.9208,32.9833],[20.8422,31.4792],[19.7007,30.0558],[18.5488,31.3358],[17.3967,32.6158],[18.3384,34.5492],[18.9898,36.3833],[19.3306,38.1086],[19.3407,39.7158],[18.9999,41.1955],[18.2877,42.5383],[17.1841,43.7348],[15.6687,44.7758],[14.0727,45.6083],[12.5488,46.2758],[11.2408,46.9133]],[[-4.633,34.6599],[-5.7084,35.6929],[-6.7735,36.6318],[-7.8275,37.4759],[-8.869,38.2249],[-10.9105,39.4355],[-12.889,40.2599],[-14.7955,40.6943],[-16.621,40.7349],[-18.3565,40.378],[-19.993,39.6199],[-20.9125,39.0136],[-21.6607,38.3393],[-22.2463,37.604],[-22.678,36.8149],[-22.9647,35.9789],[-23.1149,35.103],[-23.041,33.2599],[-22.5262,31.3418],[-21.64,29.4049],[-20.4524,27.5055],[-19.033,25.6999],[-18.1922,24.7808],[-17.3283,23.8821],[-16.4453,23.0017],[-15.547,22.1374],[-14.6376,21.2872],[-13.7208,20.449],[-12.8006,19.6206],[-11.881,18.7999],[-10.0593,17.1733],[-8.287,15.5524],[-6.5958,13.9202],[-5.017,12.2599],[-3.577,13.8599],[-2.137,15.4599],[-0.697,17.0599],[0.743,18.6599],[-0.0792,19.7836],[-0.7492,20.9293],[-1.2723,22.089],[-1.654,23.2549],[-1.8996,24.4189],[-2.0144,25.573],[-2.0038,26.7093],[-1.873,27.8199],[-1.2727,29.9318],[-0.256,31.8449],[1.1341,33.4955],[1.9559,34.2025],[2.855,34.8199],[4.0152,35.3986],[5.189,35.8199],[6.3717,36.0911],[7.559,36.2199],[8.7462,36.2136],[9.929,36.0799],[11.1027,35.8261],[12.263,35.4599],[11.8205,36.7165],[11.099,37.8324],[10.1435,38.7871],[8.999,39.5599],[7.7105,40.1302],[6.323,40.4774],[4.8815,40.5808],[3.431,40.4199],[2.1158,40.1133],[0.902,39.6774],[-0.2174,39.1177],[-1.249,38.4399],[-2.1997,37.6496],[-3.076,36.7524],[-3.8849,35.754]],[[25.8904,31.3678],[27.3454,31.7033],[28.7554,31.8771],[30.1159,31.9],[31.4224,31.7828],[32.6704,31.5361],[33.8554,31.1709],[34.9729,30.6978],[36.0184,30.1278],[37.8754,28.7396],[39.3904,27.0928],[40.5274,25.2734],[41.2504,23.3678],[41.5225,21.877],[41.5556,20.4643],[41.3626,19.129],[40.9564,17.8703],[40.3499,16.6875],[39.5561,15.5799],[38.588,14.5469],[37.4584,13.5878],[36.1803,12.7017],[34.7666,11.8881],[33.2303,11.1462],[31.5844,10.4753],[29.8416,9.8747],[28.0151,9.3437],[26.1177,8.8816],[24.1624,8.4878],[25.3511,9.05],[26.535,9.6556],[27.7048,10.3029],[28.8514,10.9903],[29.9653,11.7161],[31.0372,12.4787],[32.058,13.2765],[33.0184,14.1078],[33.9089,14.9709],[34.7205,15.8643],[36.0694,17.7353],[36.9907,19.7074],[37.2679,20.7274],[37.4104,21.7678],[37.2986,23.4453],[36.8404,24.9878],[36.0671,26.3803],[35.0104,27.6078],[33.7016,28.6553],[32.1724,29.5078],[30.4541,30.1503],[28.5784,30.5678],[27.1384,30.9278]],[[7.2625,22.6847],[6.0411,23.8885],[5.2315,25.0847],[4.7954,26.251],[4.6945,27.3647],[4.8906,28.4035],[5.3455,29.3447],[6.0209,30.166],[6.8785,30.8447],[7.7485,31.2375],[8.6185,31.4672],[9.4705,31.5506],[10.2865,31.5047],[11.0485,31.3463],[11.7385,31.0922],[12.3385,30.7594],[12.8305,30.3647],[12.1502,29.2931],[11.4205,28.2422],[10.6637,27.2175],[9.9025,26.2247],[8.4565,24.3572]],[[18.0814,24.2454],[19.5473,25.5401],[21.1684,26.5329],[22.8841,27.207],[24.6334,27.5454],[26.3558,27.5314],[27.9904,27.1479],[28.7559,26.8124],[29.4766,26.3782],[30.145,25.8433],[30.7534,25.2054],[31.3906,24.1924],[31.7284,23.1389],[31.7828,22.053],[31.5694,20.9429],[31.1041,19.8169],[30.4024,18.6832],[29.4803,17.55],[28.3534,16.4254],[27.0376,15.3177],[25.5484,14.2351],[23.9018,13.1858],[22.1134,12.1779],[20.1991,11.2198],[18.1744,10.3195],[16.0553,9.4853],[13.8574,8.7254],[13.2559,10.0685],[12.6094,11.3404],[11.9269,12.5448],[11.2174,13.6854],[10.4899,14.766],[9.7534,15.7904],[9.0169,16.7623],[8.2894,17.6854],[9.1534,18.6054],[10.0174,19.5254],[10.8814,20.4454],[11.7454,21.3654],[12.6094,22.2854],[13.4734,23.2054],[14.3374,24.1254],[15.2014,25.0454],[16.0294,24.1554],[16.7854,23.7254],[17.1364,23.6829],[17.4694,23.7554]],[[4.548,13.47],[5.124,13.99],[5.7,14.27],[6.5228,13.0213],[7.386,11.69],[8.2583,10.2988],[9.108,8.87],[9.9037,7.4262],[10.614,5.99],[11.2072,4.5838],[11.652,3.23],[11.0239,3.5847],[10.299,4.2675],[9.4886,5.2466],[8.604,6.49],[7.6564,7.9659],[6.657,9.6425],[5.6171,11.4878]],[[-77.6,38.3273],[-78.7251,39.3463],[-79.8778,40.0241],[-81.0008,40.3748],[-82.0362,40.4127],[-82.9267,40.152],[-83.6145,39.607],[-84.0422,38.7918],[-84.152,37.7206],[-84.0869,36.5286],[-83.6657,35.3508],[-82.9587,34.2015],[-82.0362,33.0948],[-80.9688,32.045],[-79.8267,31.0663],[-78.6803,30.1728],[-77.6,29.379],[-76.5197,30.1728],[-75.3733,31.0663],[-74.2312,32.045],[-73.1637,33.0948],[-72.2413,34.2015],[-71.5343,35.3508],[-71.1131,36.5286],[-71.048,37.7206],[-71.1578,38.7918],[-71.5855,39.607],[-72.2733,40.152],[-73.1637,40.4127],[-74.1992,40.3748],[-75.3222,40.0241],[-76.4749,39.3463]],[[-53.5124,21.6401],[-54.7285,23.0051],[-55.9128,24.4193],[-57.0551,25.8718],[-58.1448,27.3513],[-59.1716,28.8469],[-60.1251,30.3474],[-60.9949,31.8416],[-61.7706,33.3185],[-62.4418,34.7669],[-62.998,36.1759],[-63.429,37.5341],[-63.7243,38.8306],[-63.8734,40.0542],[-63.8661,41.1939],[-63.6919,42.2384],[-63.3404,43.1768],[-62.7194,44.0199],[-61.9896,44.5181],[-61.2129,44.6964],[-60.4511,44.5797],[-59.7661,44.1929],[-59.2198,43.5607],[-58.8739,42.7082],[-58.7904,41.6601],[-58.8291,40.6055],[-58.8099,39.4936],[-58.7348,38.331],[-58.6055,37.1244],[-58.424,35.8804],[-58.1921,34.6059],[-57.9117,33.3073],[-57.5846,31.9914],[-57.2127,30.6648],[-56.798,29.3343],[-56.3421,28.0064],[-55.8471,26.6878],[-55.3147,25.3852],[-54.7469,24.1053],[-54.1455,22.8547]],[[-48.6492,21.9991],[-49.7245,23.7771],[-50.4948,25.5585],[-50.9623,27.3045],[-51.129,28.9758],[-50.9971,30.5333],[-50.5688,31.938],[-49.8461,33.1508],[-48.8312,34.1325],[-47.7083,34.8816],[-46.5705,35.3197],[-45.488,35.4628],[-44.5315,35.3268],[-43.7711,34.9278],[-43.2774,34.2817],[-43.1206,33.4046],[-43.3712,32.3125],[-44.4266,31.0731],[-45.3988,29.8479],[-46.2729,28.6227],[-47.034,27.3833],[-47.6671,26.1154],[-48.1573,24.805],[-48.4896,23.4376]],[[-60.9863,24.8476],[-62.8866,25.0988],[-64.723,25.4922],[-66.4313,25.9993],[-67.9478,26.5918],[-69.2083,27.2411],[-70.1488,27.9189],[-70.7055,28.5966],[-70.8199,28.9266],[-70.8143,29.246],[-70.6299,29.6848],[-70.3547,30.0336],[-69.9957,30.2914],[-69.5602,30.4569],[-69.0554,30.5292],[-68.4884,30.507],[-67.197,30.1749],[-65.7435,29.4518],[-64.1855,28.3288],[-62.5806,26.7971],[-61.7785,25.8751]],[[-22.0518,7.6241],[-23.7641,7.0505],[-25.4871,6.6326],[-27.2186,6.3627],[-28.9565,6.233],[-30.6986,6.2357],[-32.4429,6.363],[-34.1872,6.6072],[-35.9293,6.9605],[-37.6672,7.4151],[-39.3987,7.9632],[-41.1217,8.5971],[-42.834,9.309],[-44.5334,10.091],[-46.218,10.9355],[-47.8855,11.8347],[-49.5338,12.7807],[-51.4255,13.9007],[-53.278,14.9793],[-55.0905,16.0073],[-56.8622,16.9753],[-58.5923,17.8739],[-60.28,18.6939],[-61.9245,19.426],[-63.5251,20.0607],[-65.0808,20.5888],[-66.591,21.0009],[-68.0548,21.2878],[-69.4714,21.4399],[-70.84,21.4482],[-72.1598,21.3031],[-73.43,20.9954],[-74.6498,20.5157],[-76.4862,19.4437],[-77.9088,18.1957],[-78.9304,16.8233],[-79.5638,15.378],[-79.8219,13.9114],[-79.7174,12.475],[-79.2631,11.1204],[-78.4718,9.8991],[-77.5593,9.0397],[-76.4954,8.399],[-75.3334,7.9822],[-74.1266,7.7947],[-72.9283,7.8418],[-71.7919,8.1288],[-70.7706,8.6611],[-69.9178,9.4441],[-69.5922,10.0661],[-69.4287,10.6669],[-69.4187,11.225],[-69.5538,11.7191],[-69.8254,12.1278],[-70.225,12.43],[-70.7439,12.6042],[-71.3738,12.6291],[-71.9284,12.5754],[-72.3635,12.4276],[-72.6791,12.2052],[-72.8753,11.9276],[-72.9521,11.6145],[-72.9095,11.2854],[-72.7474,10.9598],[-72.4658,10.6574],[-73.4896,10.9459],[-74.2403,11.4299],[-74.7181,12.049],[-74.9228,12.7428],[-74.8546,13.4508],[-74.5133,14.1125],[-73.8991,14.6677],[-73.0118,15.0557],[-71.7894,15.2717],[-70.6032,15.2477],[-69.4895,14.9997],[-68.4846,14.5438],[-67.6247,13.896],[-66.9461,13.0722],[-66.4851,12.0884],[-66.2778,10.9607],[-66.3311,9.5181],[-66.7385,8.2639],[-67.4615,7.2016],[-68.4618,6.3349],[-69.701,5.6672],[-71.1406,5.2021],[-72.7424,4.9432],[-74.4678,4.8941],[-76.837,5.1805],[-78.8842,5.7922],[-79.7823,6.2106],[-80.5943,6.6989],[-81.3184,7.2535],[-81.9526,7.8705],[-82.944,9.2767],[-83.5536,10.8873],[-83.7665,12.672],[-83.5678,14.6007],[-83.3325,15.6291],[-82.9735,16.6073],[-82.4993,17.5313],[-81.9185,18.3971],[-81.2395,19.2007],[-80.471,19.9381],[-78.6993,21.1982],[-76.6717,22.1455],[-74.4565,22.7481],[-73.2998,22.91],[-72.1217,22.9738],[-70.9309,22.9354],[-69.7358,22.7907],[-68.4706,22.5566],[-67.1985,22.2546],[-65.9168,21.8876],[-64.6228,21.4589],[-63.3138,20.9715],[-61.9873,20.4286],[-60.6405,19.8333],[-59.2708,19.1886],[-57.8755,18.4978],[-56.452,17.7638],[-54.9975,16.9898],[-53.5094,16.179],[-51.985,15.3344],[-50.4218,14.4591],[-48.8169,13.5563],[-47.1678,12.6291],[-45.4621,11.7314],[-43.7596,10.9148],[-42.0635,10.1787],[-40.377,9.5223],[-38.7032,8.945],[-37.0455,8.4461],[-35.407,8.025],[-33.7908,7.6809],[-32.2003,7.4133],[-30.6385,7.2215],[-29.1088,7.1047],[-27.6142,7.0624],[-26.158,7.0938],[-24.7434,7.1984],[-23.3736,7.3753]],[[-20.5351,13.1461],[-22.6701,12.2649],[-25.0567,11.6698],[-26.3164,11.4801],[-27.6054,11.3626],[-28.9125,11.3175],[-30.2266,11.3451],[-31.5364,11.4456],[-32.8308,11.6191],[-34.0985,11.866],[-35.3283,12.1864],[-37.6296,13.0487],[-38.6787,13.591],[-39.6451,14.2078],[-41.3112,15.6412],[-42.4974,17.1724],[-43.2187,18.7427],[-43.4899,20.2934],[-43.326,21.766],[-42.742,23.1016],[-42.2971,23.6998],[-41.7527,24.2418],[-41.1108,24.7202],[-40.3731,25.1278],[-38.7884,25.7439],[-37.2166,26.0188],[-35.7215,25.9809],[-34.3671,25.6586],[-33.2175,25.0804],[-32.3367,24.2747],[-31.7886,23.2699],[-31.6371,22.0945],[-31.8469,21.1934],[-32.1888,20.4309],[-32.6417,19.8177],[-33.1841,19.3645],[-33.7948,19.0819],[-34.4524,18.9806],[-35.1356,19.0712],[-35.8231,19.3645],[-35.2178,19.8017],[-34.7681,20.3029],[-34.4763,20.8468],[-34.3444,21.412],[-34.3746,21.9772],[-34.569,22.521],[-34.9298,23.0222],[-35.4591,23.4595],[-36.298,23.8973],[-37.154,24.0898],[-37.9929,24.062],[-38.7806,23.8386],[-39.483,23.4447],[-40.066,22.9049],[-40.4954,22.2444],[-40.7371,21.4878],[-40.9405,20.2665],[-40.7599,19.1109],[-40.238,18.03],[-39.4176,17.0326],[-38.3413,16.1276],[-37.0516,15.324],[-35.5914,14.6305],[-34.0031,14.0561],[-32.0957,13.5194],[-30.2096,13.1461],[-28.3661,12.9151],[-26.5866,12.8049],[-24.8925,12.7942],[-23.3049,12.8618],[-21.8454,12.9862]],[[-48.3414,7.2811],[-49.9332,8.256],[-51.5548,9.0229],[-53.185,9.5872],[-54.8024,9.9542],[-56.3856,10.1293],[-57.9134,10.1178],[-59.3645,9.9249],[-60.7174,9.5561],[-61.8012,8.9865],[-62.5971,8.3262],[-63.1072,7.6126],[-63.3336,6.883],[-63.2785,6.1747],[-62.944,5.5251],[-62.3323,4.9715],[-61.4454,4.5511],[-60.1803,4.3882],[-59.0708,4.5274],[-58.051,4.887],[-57.0546,5.3853],[-54.8678,6.4707],[-53.5451,6.8943],[-51.9814,7.1295],[-50.1614,7.2053]],[[76.4749,39.3463],[75.3222,40.0241],[74.1992,40.3748],[73.1637,40.4127],[72.2733,40.152],[71.5855,39.607],[71.1578,38.7918],[71.048,37.7206],[71.1131,36.5286],[71.5343,35.3508],[72.2413,34.2015],[73.1637,33.0948],[74.2312,32.045],[75.3733,31.0663],[76.5197,30.1728],[77.6,29.379],[78.6803,30.1728],[79.8267,31.0663],[80.9688,32.045],[82.0362,33.0948],[82.9587,34.2015],[83.6657,35.3508],[84.0869,36.5286],[84.152,37.7206],[84.0422,38.7918],[83.6145,39.607],[82.9267,40.152],[82.0362,40.4127],[81.0008,40.3748],[79.8778,40.0241],[78.7251,39.3463],[77.6,38.3273]],[[54.1455,22.8547],[54.7469,24.1053],[55.3147,25.3852],[55.8471,26.6878],[56.3421,28.0064],[56.798,29.3343],[57.2127,30.6648],[57.5846,31.9914],[57.9117,33.3073],[58.1921,34.6059],[58.424,35.8804],[58.6055,37.1244],[58.7348,38.331],[58.8099,39.4936],[58.8291,40.6055],[58.7904,41.6601],[58.8739,42.7082],[59.2198,43.5607],[59.7661,44.1929],[60.4511,44.5797],[61.2129,44.6964],[61.9896,44.5181],[62.7194,44.0199],[63.3404,43.1768],[63.6919,42.2384],[63.8661,41.1939],[63.8734,40.0542],[63.7243,38.8306],[63.429,37.5341],[62.998,36.1759],[62.4418,34.7669],[61.7706,33.3185],[60.9949,31.8416],[60.1251,30.3474],[59.1716,28.8469],[58.1448,27.3513],[57.0551,25.8718],[55.9128,24.4193],[54.7285,23.0051],[53.5124,21.6401]],[[48.4896,23.4376],[48.1573,24.805],[47.6671,26.1154],[47.034,27.3833],[46.2729,28.6227],[45.3988,29.8479],[44.4266,31.0731],[43.3712,32.3125],[43.1206,33.4046],[43.2774,34.2817],[43.7711,34.9278],[44.5315,35.3268],[45.488,35.4628],[46.5705,35.3197],[47.7083,34.8816],[48.8312,34.1325],[49.8461,33.1508],[50.5688,31.938],[50.9971,30.5333],[51.129,28.9758],[50.9623,27.3045],[50.4948,25.5585],[49.7245,23.7771],[48.6492,21.9991]],[[61.7785,25.8751],[62.5806,26.7971],[64.1855,28.3288],[65.7435,29.4518],[67.197,30.1749],[68.4884,30.507],[69.0554,30.5292],[69.5602,30.4569],[69.9957,30.2914],[70.3547,30.0336],[70.6299,29.6848],[70.8143,29.246],[70.8199,28.9266],[70.7055,28.5966],[70.1488,27.9189],[69.2083,27.2411],[67.9478,26.5918],[66.4313,25.9993],[64.723,25.4922],[62.8866,25.0988],[60.9863,24.8476]],[[32.7402,7.3753],[33.4251,7.1984],[34.1324,7.0938],[34.8605,7.0624],[35.6078,7.1047],[36.3727,7.2215],[37.1536,7.4133],[37.9488,7.6809],[38.7569,8.025],[39.5762,8.4461],[40.405,8.945],[41.2419,9.5223],[42.536,10.1787],[44.2321,10.9148],[45.9346,11.7314],[47.6403,12.6291],[49.2894,13.5563],[50.8943,14.4591],[52.4575,15.3344],[53.9819,16.179],[55.47,16.9898],[56.9245,17.7638],[58.348,18.4978],[59.7433,19.1886],[61.113,19.8333],[62.4598,20.4286],[63.7863,20.9715],[65.0953,21.4589],[66.3893,21.8876],[67.671,22.2546],[68.9431,22.5566],[70.2083,22.7907],[71.4034,22.9354],[72.5942,22.9738],[73.7723,22.91],[74.929,22.7481],[77.1442,22.1455],[79.1718,21.1982],[80.9435,19.9381],[81.712,19.2007],[82.391,18.3971],[82.9718,17.5313],[83.446,16.6073],[83.805,15.6291],[84.0403,14.6007],[84.239,12.672],[84.0261,10.8873],[83.4165,9.2767],[82.4251,7.8705],[81.7909,7.2535],[81.0668,6.6989],[80.2548,6.2106],[79.3567,5.7922],[77.3095,5.1805],[74.9403,4.8941],[73.2149,4.9432],[71.6131,5.2021],[70.1735,5.6672],[68.9343,6.3349],[67.934,7.2016],[67.211,8.2639],[66.8036,9.5181],[66.7503,10.9607],[66.9576,12.0884],[67.4186,13.0722],[68.0972,13.896],[68.9571,14.5438],[69.962,14.9997],[71.0757,15.2477],[72.2619,15.2717],[73.4843,15.0557],[74.3716,14.6677],[74.9858,14.1125],[75.3271,13.4508],[75.3953,12.7428],[75.1906,12.049],[74.7128,11.4299],[73.9621,10.9459],[72.9383,10.6574],[73.2199,10.9598],[73.382,11.2854],[73.4246,11.6145],[73.3478,11.9276],[73.1516,12.2052],[72.836,12.4276],[72.4009,12.5754],[71.8463,12.6291],[71.2164,12.6042],[70.6975,12.43],[70.2979,12.1278],[70.0263,11.7191],[69.8912,11.225],[69.9012,10.6669],[70.0647,10.0661],[70.3903,9.4441],[71.2431,8.6611],[72.2644,8.1288],[73.4008,7.8418],[74.5991,7.7947],[75.8059,7.9822],[76.9679,8.399],[78.0318,9.0397],[78.9443,9.8991],[79.7356,11.1204],[80.1899,12.475],[80.2944,13.9114],[80.0363,15.378],[79.4029,16.8233],[78.3813,18.1957],[76.9587,19.4437],[75.1223,20.5157],[73.9025,20.9954],[72.6323,21.3031],[71.3125,21.4482],[69.9439,21.4399],[68.5273,21.2878],[67.0635,21.0009],[65.5533,20.5888],[63.9976,20.0607],[62.397,19.426],[60.7525,18.6939],[59.0648,17.8739],[57.3347,16.9753],[55.563,16.0073],[53.7505,14.9793],[51.898,13.9007],[50.0063,12.7807],[48.358,11.8347],[46.6905,10.9355],[45.0059,10.091],[43.3065,9.309],[41.6142,8.5971],[40.7528,7.9632],[39.887,7.4151],[39.0181,6.9605],[38.147,6.6072],[37.2749,6.363],[36.4027,6.2357],[35.5316,6.233],[34.6627,6.3627],[33.797,6.6326],[32.9355,7.0505],[32.0793,7.6241]],[[50.1614,7.2053],[51.9814,7.1295],[53.5451,6.8943],[54.8678,6.4707],[57.0546,5.3853],[58.051,4.887],[59.0708,4.5274],[60.1803,4.3882],[61.4454,4.5511],[62.3323,4.9715],[62.944,5.5251],[63.2785,6.1747],[63.3336,6.883],[63.1072,7.6126],[62.5971,8.3262],[61.8012,8.9865],[60.7174,9.5561],[59.3645,9.9249],[57.9134,10.1178],[56.3856,10.1293],[54.8024,9.9542],[53.185,9.5872],[51.5548,9.0229],[49.9332,8.256],[48.3414,7.2811]]];
     const margin=Math.max(1.6*t,4)+k;
     const by=Math.min((H-t-2*margin)/54,(sideH-t-margin)/43);
     const dist=(p,a,b)=>{let dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-u*dx,p[1]-a[1]-u*dy);};
     // Threshold-only distance test; skip bounding boxes and segments that cannot be close.
     // Uses the same exact point-to-segment distance and the same strict minimum as before.
     const boundsCache=new WeakMap(),edgesCache=new WeakMap();
     const bounds=p=>{let q=boundsCache.get(p);if(!q){q=[Infinity,Infinity,-Infinity,-Infinity];for(const [x,y] of p){q[0]=Math.min(q[0],x);q[1]=Math.min(q[1],y);q[2]=Math.max(q[2],x);q[3]=Math.max(q[3],y);}boundsCache.set(p,q);}return q;};
     const edges=p=>{let e=edgesCache.get(p);if(!e){e=p.map((a,i)=>{const b=p[(i+1)%p.length];return [a,b,Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];});edgesCache.set(p,e);}return e;};
     const tooClose=(a,b,limit)=>{const A=bounds(a),B=bounds(b);if(A[2]+limit<B[0]||B[2]+limit<A[0]||A[3]+limit<B[1]||B[3]+limit<A[1])return false;const ee=edges(b);for(const p of a){for(const [u,v,x0,y0,x1,y1] of ee){if(p[0]<x0-limit||p[0]>x1+limit||p[1]<y0-limit||p[1]>y1+limit)continue;if(dist(p,u,v)<limit)return true;}}return false;};
     // Scale the original pattern as a whole. Never swap it for an unrelated
     // template. At small sizes, warn rather than silently change the motifs.
     for(const compact of [false,true])for(const fx of [1,.97,.94,.91])for(const fy of [1,.97,.94,.91,.88,.85,.82]){
       const motif=compact?pattern.filter((_,i)=>[0,1,2,3,4,5,6,9,16].includes(i)):pattern;
       const bx=(len-2*margin)/(compact?108:184),sx=bx*fx,sy=Math.min(by,bx*1.24)*fy,dy=t+margin+1;
       if(Math.min(sx,sy)<.45)continue;
       const raw=motif.map(q=>orient(q.map(([u,v])=>[len/2+u*sx,dy+v*sy])));
       for(const inset of [0,.18,.34,.49]){
         const holes=inset?raw.map(q=>offset(q,-inset)):raw;
         if(holes.some(q=>Math.abs(area(q))<1||tooClose(q,previousOutline,margin)||tooClose(q,outline,margin)))continue;
         let safe=true;for(let i=0;i<holes.length&&safe;i++)for(let j=0;j<i;j++)if((tooClose(holes[i],holes[j],Math.max(.85*t,2)+k)||tooClose(holes[j],holes[i],Math.max(.85*t,2)+k))){safe=false;break;}
         if(!safe)continue;
         try{
           validateCut('Arabescos',previousOutline,holes,[]);
           validateCut('Arabescos',outline,holes,[]);
           const compensated=holes.map(q=>offset(orient(q),-k/2));
           for(let i=0;i<holes.length;i++){validateCut('Vazado',holes[i],[],[]);validateCut('Vazado compensado',compensated[i],[],[]);}
           validateCut('Arabescos compensados',offset(orient(outline),k/2),compensated,[]);
         }catch{continue;}
         if(compact)compactPattern=true;
         return holes;
       }
     }
     // Preserve the original multi-part hearts and scrollwork on shallow walls.
     // Each original contour is kept intact and moved a few millimetres at most
     // when necessary to preserve the same material-bridge and perimeter limits.
     const webMin=Math.max(.85*t,2)+k;
     const ordered=[0,2,5,3,1,4,6,11,18,7,14,8,15,9,16,10,17,12,13,19];
     const variants=[];
     for(const scale of [1,.94,.88,.82,.76,.70])for(const dx of [0,-1,1,-2,2,-3,3,-4,4])for(const dy of [0,-1,1,-2,2,-3,3]){
       if(Math.hypot(dx,dy)>4.1)continue;
       variants.push({scale,dx,dy,cost:Math.hypot(dx,dy)+(1-scale)*10});
     }
     variants.sort((a,b)=>a.cost-b.cost);
     const boxOverlap=(a,b)=>{const A=bounds(a),B=bounds(b);return !(A[2]<B[0]||B[2]<A[0]||A[3]<B[1]||B[3]<A[1]);};
     const compOutline=offset(orient(outline),k/2),compCache=new WeakMap();
     const compensated=q=>{let cp=compCache.get(q);if(!cp){cp=offset(q,-k/2);compCache.set(q,cp);}return cp;};
     const safeCut=(q,placed)=>{
       if(Math.abs(area(q))<1||tooClose(q,outline,margin)||placed.some(p=>tooClose(q,p,webMin)||tooClose(p,q,webMin)))return false;
       try{
         validateCut('Vazados ajustados',outline,[...placed.filter(p=>boxOverlap(p,q)),q],[]);
         const cp=compensated(q);
         if(Math.abs(area(cp))<1)return false;
         validateCut('Vazado compensado',cp,[],[]);
         validateCut('Vazados ajustados compensados',compOutline,[...placed.map(compensated).filter(p=>boxOverlap(p,cp)),cp],[]);
       }catch{return false;}
       return true;
     };
     let best=null,bestScore=-Infinity;
     const baseX=(len-2*margin)/184,maxY=(H-t-2*margin)/54;
     for(const fx of [1,.95,.90])for(const fy of [1,.92,.84]) {
       const sx=baseX*fx,sy=Math.min(maxY,baseX*1.24)*fy;
       if(Math.min(sx,sy)<.38)continue;
       const chosen=[],indices=[];
       for(const idx of ordered){
         const raw=orient(pattern[idx].map(([u,v])=>[len/2+u*sx,t+margin+v*sy]));
         const b=bounds(raw),cx=(b[0]+b[2])/2,cy=(b[1]+b[3])/2;
         for(const opt of variants){
           const q=raw.map(([x,y])=>[cx+(x-cx)*opt.scale+opt.dx,cy+(y-cy)*opt.scale+opt.dy]);
           if(safeCut(q,chosen)){chosen.push(q);indices.push(idx);break;}
         }
       }
       const major=[0,2,5,3].filter(i=>indices.includes(i)).length;
       const side=[11,18].filter(i=>indices.includes(i)).length;
       const score=chosen.length+major*4+side*3;
       if(major>=3&&side>=1&&chosen.length>=12&&score>bestScore){best=chosen;bestScore=score;}
       if(chosen.length===20&&major===4&&side===2){if(lowProfile!=='simple')lowProfile='detail';return chosen;}
     }
     if(best){if(lowProfile!=='simple')lowProfile='detail';return best;}
     // Shallow walls: keep recognizable hearts and arabesques using the original
     // vector motifs, spaced independently rather than squeezing overlapping slits.
     // The original outline and all finger joints are unchanged.
     const bridge=Math.max(.85*t,2)+k,availableH=sideH-t-2*margin,availableW=len-2*(t+margin);
     if(availableH>=Math.max(8,2.5*t)&&availableW>=Math.max(40,12*t)){
       const fit=(i,cx,cy,w,h)=>{const q=pattern[i],b=bounds(q),sx=w/(b[2]-b[0]),sy=h/(b[3]-b[1]);return orient(q.map(([x,y])=>[cx+(x-(b[0]+b[2])/2)*sx,cy+(y-(b[1]+b[3])/2)*sy]));};
       const selected=[];
       const add=q=>{
         if(Math.abs(area(q))<1||tooClose(q,outline,margin)||selected.some(p=>tooClose(q,p,bridge)||tooClose(p,q,bridge)))return false;
         try{
           validateCut('Vazado compacto',outline,[...selected,q],[]);
           const comp=[...selected,q].map(p=>offset(p,-k/2));
           for(const p of comp){if(Math.abs(area(p))<1)return false;validateCut('Vazado compensado',p,[],[]);}
           validateCut('Vazados compactos compensados',offset(orient(outline),k/2),comp,[]);
         }catch{return false;}
         selected.push(q);return true;
       };
       const heartW=Math.min(availableW*.19,availableH*1.02,30),heartH=heartW*.84,heartGap=bridge+2;
       const cy=t+margin+heartH/2+Math.min(3,availableH*.14),center=len/2;
       const leftHeart=add(fit(7,center-(heartW+heartGap)/2,cy,heartW,heartH));
       const rightHeart=add(fit(14,center+(heartW+heartGap)/2,cy+Math.min(2,availableH*.10),heartW,heartH));
       if(leftHeart&&rightHeart){
         const cluster=2*heartW+heartGap,swirlW=Math.min(62,(availableW-cluster-2*bridge-2)/2),swirlH=Math.min(availableH*.57,swirlW*.30);
         if(swirlW>=10&&swirlH>=4){
           const x=t+margin+swirlW/2+1,y=t+margin+swirlH/2+.8;
           add(fit(11,x,y,swirlW,swirlH));add(fit(18,len-x,y,swirlW,swirlH));
           const smallW=Math.min(heartW*.52,swirlW*.32),smallH=smallW*.84,smallY=y+swirlH/2+bridge+1+smallH/2;
           if(smallW>=5){add(fit(7,x,smallY,smallW,smallH));add(fit(14,len-x,smallY,smallW,smallH));const leafW=Math.min(smallW*.55,5),leafH=Math.min(smallH*1.25,10),leafX=x+swirlW*.29; if(leafW>=2.5){add(fit(8,leafX,smallY,leafW,leafH));add(fit(15,len-leafX,smallY,leafW,leafH));}}
         }
         lowProfile='simple';return selected;
       }
     }
     throw Error('Os vazados da referência precisam de mais espaço para manter as pontes de MDF. Aumente as dimensões ou reduza a espessura.');
   }
   const hearts=romantic?null:heartPoly();
   const frontOutline=wallShape(L,true,xs,true),frontCuts=romantic?romanticCuts(L,frontOutline,wallShape(L,true,xs,true,true)):hearts;
   for(const [label,pos] of [['Traseira curva',0],['Frente curva',W-t]])part(label,frontOutline,pMap(0,0,pos,'xy'),frontCuts,[],'wood');
   const sideOutline=wallShape(W,false,zs,romantic),sideCuts=romantic?romanticCuts(W,sideOutline,wallShape(W,false,zs,true,true)):[];
   for(const [label,pos] of [['Lateral esquerda',0],['Lateral direita',L-t]])part(label,sideOutline,pMap(pos,0,0,'zy'),sideCuts,[],'side');
   const floor=[];
   function floorEdge(a,b,normal,slots,axis){floor.push(a);for(const [u,v] of slots){const f=q=>axis===0?[q,a[1]]:[a[0],q],p=f(u),r=f(v);floor.push(p,[p[0]+normal[0]*t,p[1]+normal[1]*t],[r[0]+normal[0]*t,r[1]+normal[1]*t],r);}floor.push(b);}
   floorEdge([t,t],[L-t,t],[0,-1],xs,0);floorEdge([L-t,t],[L-t,W-t],[1,0],zs,1);floorEdge([L-t,W-t],[t,W-t],[0,1],xs.slice().reverse().map(([a,b])=>[b,a]),0);floorEdge([t,W-t],[t,t],[-1,0],zs.slice().reverse().map(([a,b])=>[b,a]),1);
   const fp=trimDuplicates(floor);if(Math.hypot(fp[0][0]-fp.at(-1)[0],fp[0][1]-fp.at(-1)[1])<1e-8)fp.pop();part('Fundo dentado',fp,pMap(0,0,0,'xz'),[],[],'floor');
   hint=`${romantic?'Desenho vetorial redesenhado em curvas suaves a partir da referência, com pontes de MDF e recortes independentes. '+(compactPattern?'Nas paredes menores, preservei os corações entrelaçados e os ramos centrais, retirando os arabescos externos para manter material suficiente. ':''):''}Monte as cinco peças pelos dentes alternados nas quinas e no fundo. Segmentos efetivos: quinas ${n} (${+(sideH/n).toFixed(2)} mm), frente/fundo ${nx} (${+((L-2*t)/nx).toFixed(2)} mm), laterais/fundo ${nz} (${+((W-2*t)/nz).toFixed(2)} mm). Alturas incluem a espessura do fundo. Faça o teste de encaixe em retalho.`;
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
 return {...(lowProfile?{lowProfile:true,lowProfileMode:lowProfile}:{}),pieces,panels,blocks,l:dims[0],w:dims[1],h:dims[2],t,body:H-t,count:1,lid:'fit',join:'glue',static:motion==='none',motion,hint,dims,axisY,axisZ};
}
if(typeof module!=='undefined')module.exports={generate,modelInfo,glyphLoops,area};
