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
   let compactPattern=false, simplePattern=false;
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
   const waveStops=[[0,0],[.10,.15],[.18,.08],[.39,1],[.50,.64],[.61,1],[.82,.08],[.90,.15],[1,0]];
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
     // Closed, independent stencil holes: no loose MDF islands. Two open heart ribbons
     // keep their centres connected to the wall, while the heart-shaped holes and
     // curved foliage are independent cuts. Scale as a group to maintain ligaments.
     const bez=(seg,n=14)=>seg.flatMap(([a,b,c,d])=>Array.from({length:n},(_,i)=>{const u=i/n,v=1-u;return [0,1].map(j=>v*v*v*a[j]+3*v*v*u*b[j]+3*v*u*u*c[j]+u*u*u*d[j]);}));
     const heartShape=bez([[[0,-1],[-.36,-.65],[-1,-.12],[-1,.42]],[[-1,.42],[-1,1.12],[-.37,1.15],[0,.50]],[[0,.50],[.37,1.15],[1,1.12],[1,.42]],[[1,.42],[1,-.12],[.36,-.65],[0,-1]]],18);
     const heart=(x,y,w,h)=>heartShape.map(q=>[x+q[0]*w/2,y+q[1]*h/2]);
     // Open at the upper right/left: leaving a material bridge to the heart centre.
     function ribbon(x,y,w,h,flip=false){
       let outer=heart(x,y,w,h),inner=heart(x,y,w-9,h-9);
       let ids=Array.from({length:outer.length-8},(_,i)=>(i+49)%outer.length);
       let a=ids.map(i=>outer[i]),b=ids.slice().reverse().map(i=>inner[i]);
       let pts=[...a,...b];
       if(flip)pts=pts.map(([u,v])=>[2*x-u,v]);
       return pts;
     }
     const leaf=(x,y,w,h,tilt)=>{const p=bez([[[0,-1],[-.62,-.44],[-1,.24],[0,1]],[[0,1],[1,.24],[.62,-.44],[0,-1]]],18);const c=Math.cos(tilt),sn=Math.sin(tilt);return p.map(([u,v])=>{u*=w/2;v*=h/2;return [x+u*c-v*sn,y+u*sn+v*c];});};
     function scroll(){
       // The long tapered flourish has rounded turns and is cut as a single opening.
       return bez([[[43,8],[52,4],[59,4],[66,7]],[[66,7],[76,12],[78,21],[71,23]],[[71,23],[65,25],[61,19],[65,16]],[[65,16],[68,14],[69,17],[67,18]],[[67,18],[70,20],[72,17],[70,14]],[[70,14],[64,8],[56,9],[43,8]]],12);
     }
     const half=[heart(64,36,14,14),leaf(45,29,6,17,-.40),leaf(55,26,5,9,.5),scroll()];
     const pattern=[ribbon(-18,27,36,40),ribbon(22,23,30,33,true),...half,...half.map(q=>q.map(([x,y])=>[-x,y]))];
     const margin=Math.max(1.7*t,4)+k;
     const s0=Math.min((len-2*margin)/162,(H-2*margin-t)/54,(sideH-margin-t)/46);
     if(s0<.32)throw Error('Aumente as medidas para manter o desenho vazado resistente.');
     // Maintain width of the panel with gentle horizontal stretching on wide faces.
     // Check clearances against the real outline and every other opening before export.
     const dist=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],u=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy||1)));return Math.hypot(p[0]-a[0]-u*dx,p[1]-a[1]-u*dy);};
     const nearest=(a,b)=>{let d=Infinity;for(const p of a)for(let i=0;i<b.length;i++)d=Math.min(d,dist(p,b[i],b[(i+1)%b.length]));return d;};
     // On unusually small/thick boxes it is safer to use a simpler four-heart
     // pattern rather than leave brittle tiny ornamental bridges.
     for(const style of ['full','flourish','hearts']){
       const simple=style==='hearts';
       const template=simple?[heart(-39,26,28,28),heart(39,26,28,28),heart(-71,22,14,14),heart(71,22,14,14)]:style==='flourish'?pattern.filter((_,i)=>[0,1,2,5,6,9].includes(i)):pattern;
       for(const factor of [1,.93,.86,.79]){
         const sy=s0*factor,sx=Math.min((len-2*margin)/162,sy*1.55)*factor;
         const hmax=Math.max(...template.flat().map(p=>p[1]))*sy;
         const dy=Math.max(t+margin,(sideH-hmax)/2+t*.4);
         const holes=template.map(q=>q.map(([x,y])=>[len/2+x*sx,dy+y*sy]));
         if(!simple&&Math.min(sx,sy)*4<Math.max(k*2.5,1.5))continue;
         try{
           validateCut('Arabescos',outline,holes,[]);
           // A kerf offset may pinch a very fine flourish; reject instead of exporting an invalid loop.
           for(const q of holes){validateCut('Vazado',q,[],[]);validateCut('Vazado compensado',offset(orient(q),-k/2),[],[]);}
           validateCut('Arabescos compensados',offset(orient(outline),k/2),holes.map(q=>offset(orient(q),-k/2)),[]);
         }catch{continue;}
         if(holes.some(q=>nearest(q,outline)<margin))continue;
         let safe=true;for(let i=0;i<holes.length;i++)for(let j=0;j<i;j++)if(Math.min(nearest(holes[i],holes[j]),nearest(holes[j],holes[i]))<Math.max(t*1.35,2)+k)safe=false;
         if(safe){if(style!=='full')compactPattern=true;if(simple)simplePattern=true;return holes;}
       }
     }
     throw Error('O MDF é espesso demais para estes vazados. Aumente as dimensões ou reduza a espessura.');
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
   hint=`${romantic?'Os recortes são vazados; as fitas abertas mantêm o centro do coração unido ao MDF. '+(simplePattern?'Em paredes menores, o desenho é simplificado para corações inteiros, preservando o material. ':compactPattern?'As paredes mais estreitas usam menos arabescos para preservar o material. ':''):''}Monte as cinco peças pelos dentes alternados nas quinas e no fundo. Segmentos efetivos: quinas ${n} (${+(sideH/n).toFixed(2)} mm), frente/fundo ${nx} (${+((L-2*t)/nx).toFixed(2)} mm), laterais/fundo ${nz} (${+((W-2*t)/nz).toFixed(2)} mm). Alturas incluem a espessura do fundo. Faça o teste de encaixe em retalho.`;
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
