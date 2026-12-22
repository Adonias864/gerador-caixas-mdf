'use strict';
const base={l:160,w:110,h:80,t:3,lid:'fit',join:'normal',clear:.4,skirt:14,pin:3,hclear:.25,over:0,restSides:true,frontTab:false,finger:9,minf:3,k:0,bw:400,bh:400,gap:4};
const limits={hclear:[.1,1,'Folga do eixo'],over:[0,25,'Avanço da tampa'],finger:[3,90,'Largura do dente'],minf:[3,23,'Mínimo de segmentos'],skirt:[5,150,'Altura da saia'],pin:[1,10,'Diâmetro do pino'],l:[28,1100,'Comprimento'],w:[28,1100,'Largura'],h:[18,900,'Altura'],t:[1.5,18,'MDF'],clear:[.1,3,'Folga'],k:[0,.9,'Kerf'],bw:[45,1200,'Largura da chapa'],bh:[45,1200,'Altura da chapa'],gap:[2,12,'Espaço entre peças']};
const n3=n=>Number(n.toFixed(3));
function rect(w,h){return [[0,0],[w,0],[w,h],[0,h]];}
function wall(w,h,t,count,outer){
  const edge=(i,right)=>(right?w:0)+(right?-1:1)*((i%2===0)===outer?0:t);
  const p=[[edge(0,false),0],[edge(0,true),0]];
  for(let i=1;i<count;i++)p.push([edge(i-1,true),h*i/count],[edge(i,true),h*i/count]);
  p.push([edge(count-1,true),h],[edge(count-1,false),h]);
  for(let i=count-1;i>0;i--)p.push([edge(i,false),h*i/count],[edge(i-1,false),h*i/count]);
  return p;
}
function outset(points,d){
  if(!d)return points;
  return points.map(([x,y],i)=>{
    const [px,py]=points[(i+points.length-1)%points.length], [nx,ny]=points[(i+1)%points.length];
    const a=Math.hypot(x-px,y-py)||1,b=Math.hypot(nx-x,ny-y)||1;
    const u=[(y-py)/a,-(x-px)/a],v=[(ny-y)/b,-(nx-x)/b],den=1+u[0]*v[0]+u[1]*v[1];
    if(den<1e-7)return [x,y];
    return [x+d*(u[0]+v[0])/den,y+d*(u[1]+v[1])/den];
  });
}
const lidTypes={
 flat:['Plana solta','Tampa simplesmente apoiada nas quatro paredes.'],
 fit:['De encaixe','Tampa removível com guia colada na face interna.'],
 hinge:['Com dobradiças externas','A tampa gira com dobradiças fixadas na traseira (ferragens à parte).'],
 slide:['Deslizante com trilhos','A tampa corre para a frente sobre duas guias.'],
 cap:['Sobreposta com saia','A tampa veste a parte de cima da caixa como uma tampa de sapato.'],
 built:['Dobradiça integrada','As duas linguetas da tampa giram em furos nas laterais, sem ferragens.']
};
const joinTypes={normal:'Dentes médios',fine:'Dentes finos',wide:'Dentes largos',custom:'Dentes sob medida',glue:'Canto reto colado',brace:'Canto colado com reforços'};
function create(cfg){
  cfg={...base,...cfg};
  for(const [key,[lo,hi,label]] of Object.entries(limits)){
    if((key==='clear'&&!['fit','slide','cap','pin','built'].includes(cfg.lid))||
       (['hclear','over'].includes(key)&&cfg.lid!=='built')||(['finger','minf'].includes(key)&&cfg.join!=='custom')||
       (key==='skirt'&&cfg.lid!=='cap')||(key==='pin'&&cfg.lid!=='pin'))continue;
    const v=cfg[key];
    if(!Number.isFinite(v)||v<lo||v>hi)throw Error(label+': informe um valor entre '+lo+' e '+hi+' mm.');
  }
  const {l,w,h,t,k,lid,join,clear,skirt,pin,hclear,over}=cfg;
  if(!Object.hasOwn(lidTypes,lid)||!Object.hasOwn(joinTypes,join))throw Error('Escolha o tipo de tampa e de união.');
  if(k>=t/2)throw Error('A compensação da largura de corte está grande demais para este MDF.');
  if(lid==='pin'&&(pin+2*clear>=1.6*t||t<2.5))throw Error('Para usar pino, escolha MDF de pelo menos 2,5 mm e reduza o diâmetro do pino ou a folga, para sobrar material ao redor do furo.');
  const lip=lid==='cap'?t+clear:0, ox=lid==='pin'?t:lip,oz=lid==='pin'?2.5*t:lip;
  const bl=l-2*ox,bw=w-(lid==='pin'?oz:2*oz);
  const top= h-(lid==='built'?2*t:lid==='slide'?2*t+clear:lid==='pin'?3*t:t);
  const body=top-t, il=bl-2*t,iw=bw-2*t;
  if(body<Math.max(12,6*t)||Math.min(il,iw)<Math.max(12,2*t))throw Error('Aumente a caixa ou reduza a espessura. Falta espaço para montar as peças.');
  if(lid==='cap'&&(skirt<Math.max(5,2*t)||skirt>=body))throw Error('A saia da tampa deve ter pelo menos duas espessuras de MDF e ser menor que a parede da caixa.');
  if(lid==='pin'&&(bl<8*t||bw<8*t||body<6*t))throw Error('As laterais são pequenas demais para os quatro suportes do pino.');
  if(lid==='fit'&&Math.min(il,iw)-2*clear<8)throw Error('A caixa está pequena demais para o encaixe interno da tampa.');
  const pitch={normal:3,fine:2,wide:5}[join];
  const teeth=!!pitch||join==='custom';
  function customCount(H){
    const max=Math.min(23,Math.floor(H/Math.max(2,t))), maxOdd=max%2?max:max-1;
    const min=Math.ceil(cfg.minf);const oddMin=min%2?min:min+1;
    if(oddMin>maxOdd)throw Error('Reduza o mínimo de segmentos ou aumente a altura para que os dentes não fiquem mais estreitos que o MDF.');
    const target=Math.round((H/cfg.finger-1)/2)*2+1;
    return Math.max(oddMin,Math.min(maxOdd,target));
  }
  function countFor(height,f){
    const ideal=Math.min(23,Math.max(3,Math.floor(height/Math.max(3.2,t*f))));
    return ideal%2?ideal:ideal-1;
  }
  const count=join==='custom'?customCount(body):teeth?countFor(body,pitch):1;
  const pieces=[], blocks=[], panels=[];
  function block(x,y,z,a,b,c,color,part='body',motion='fixed'){
    blocks.push({x,y,z,a,b,c,color,part,motion});
  }
  function add(id,label,points,a,b,holes=[]){
    pieces.push({id,label,width:a+k,height:b+k,nomW:a,nomH:b,points:outset(points,k/2).map(([x,y])=>[x+k/2,y+k/2]),
      holes:holes.map(([x,y,r])=>[x+k/2,y+k/2,r-k/2])});
  }
  function plate(id,label,a,b){add(id,label,rect(a,b),a,b);}
  function slab(poly,holes,plane,position,color,id,motion='fixed'){
    panels.push({poly,holes,plane,position,color,id,motion});
  }
  function previewRect(id,x,y,z,a,b,c,color,motion='fixed',plane='xz'){
    const q=plane==='xz'?[[x,z],[x+a,z],[x+a,z+c],[x,z+c]]:
      plane==='xy'?[[x,y],[x+a,y],[x+a,y+b],[x,y+b]]:
      [[z,y],[z+c,y],[z+c,y+b],[z,y+b]];
    slab(q,[],plane,plane==='xz'?y:plane==='xy'?z:x,color,id,motion);
  }
  // Front, rear, left and right derive from the same baseline. The tooth
  // pattern of the floor remains complementary for every lid model.
  function walls(x,z,L,W,y,H,N,prefix='',mov='fixed',floorJoints=false){
    const short=teeth?W:W-2*t;
    const spans=(length)=>{
      if(!floorJoints||!teeth)return [];
      const n=join==='custom'?customCount(length-2*t):countFor(length-2*t,pitch||3);
      return Array.from({length:(n-1)/2},(_,i)=>[t+(2*i+1)*(length-2*t)/n,t+(2*i+2)*(length-2*t)/n]);
    };
    const xs=spans(L),zs=spans(W);
    for(const [id,plane,pos,u,len,outer,color] of [
      ['tras','xy',z,x,L,true,'wood'],['frente','xy',z+W-t,x,L,true,'wood'],
      ['esq','zy',x,z+(teeth?0:t),short,false,'side'],['dir','zy',x+L-t,z+(teeth?0:t),short,false,'side']]){
      const key=prefix+id, names={frente:'Frente',tras:'Traseira',esq:'Lateral esquerda',dir:'Lateral direita'};
      const label=prefix?'Saia '+names[id].toLowerCase():names[id];
      let poly=teeth?wall(len,H,t,N,outer):rect(len,H);
      if(floorJoints&&teeth){
        const slots=plane==='xy'?xs:zs;
        poly=[poly[0],...slots.flatMap(([a,b])=>[[a,0],[a,t],[b,t],[b,0]]),...poly.slice(1)];
      }
      add(key,label,poly,len,H);
      slab(poly.map(([a,b])=>[a+u,b+y]),[],plane,pos,color,key,mov);
    }
    if(floorJoints&&teeth){
      const floor=[];
      const edge=(a,b,norm,slots,vary)=>{
        floor.push(a);
        for(const [u,v] of slots){const f=q=>vary===0?[q,a[1]]:[a[0],q],p=f(u),r=f(v);floor.push(p,[p[0]+norm[0]*t,p[1]+norm[1]*t],[r[0]+norm[0]*t,r[1]+norm[1]*t],r);}
        floor.push(b);
      };
      edge([t,t],[L-t,t],[0,-1],xs,0);edge([L-t,t],[L-t,W-t],[1,0],zs,1);
      edge([L-t,W-t],[t,W-t],[0,1],xs.slice().reverse().map(([a,b])=>[b,a]),0);
      edge([t,W-t],[t,t],[-1,0],zs.slice().reverse().map(([a,b])=>[b,a]),1);
      const poly=floor.filter((p,i)=>i===0||p[0]!==floor[i-1][0]||p[1]!==floor[i-1][1]);
      if(poly[0][0]===poly.at(-1)[0]&&poly[0][1]===poly.at(-1)[1])poly.pop();
      add('fundo','Fundo com encaixes',poly,L,W);
      slab(poly.map(([a,b])=>[a+x,b+z]),[],'xz',0,'floor','fundo');
    }
  }
  let axisZ,axisY, builtFloor=false;
  if(lid==='built'){
    // Keep a continuous material allowance around the bore, even beside a recessed corner finger.
    // This is a geometric margin, not a tested mechanical rating for MDF.
    const r=Math.hypot(t/2,t/2)+hclear/2,R=r+1.5*t;
    axisZ=R;axisY=h-R;
    const low=axisY-t/2, sideTop=low+(cfg.restSides?0:t), rearTop=low+(cfg.restSides?0:t*.5), frontTop=low+(cfg.frontTab?t:0);
    const tabHalf=Math.min(l*.19,Math.max(3*t,(l-2*t)/5)), a=t+clear, rear=axisZ-t/2;
    if(r<=k/2||clear>t*.65||w<8*t||l<8*t||low<6*t||axisZ+R+clear+2*t>=w-t)throw Error('Para a dobradiça integrada, aumente a caixa ou reduza as folgas.');
    const N=H=>join==='custom'?customCount(H):countFor(H,pitch||3);
    const teethX=N(l-2*t), teethZ=N(w-2*t);
    // Alternating complementary ledges at the bottom; tabs reserved away from corner joints.
    function intervals(D,n){return Array.from({length:(n-1)/2},(_,i)=>[t+(2*i+1)*(D-2*t)/n,t+(2*i+2)*(D-2*t)/n]);}
    const xslots=teeth?intervals(l,teethX):[],zslots=teeth?intervals(w,teethZ):[];
    function lower(start,end,slots){
      return [[start,0],...slots.flatMap(([a,b])=>[[a,0],[a,t],[b,t],[b,0]]),[end,0]];
    }
    function sideEdge(u,H,outer,right,reserve=0){
      let n=teeth?N(H):1;
      const sign=right?-1:1;
      // The upper rear finger remains solid from the pivot down through a full radius.
      // Both touching panels use identical band heights and opposite phases.
      let topLen=Math.max(H/n,reserve);
      while(n>3&&(H-topLen)/(n-1)<t){n-=2;topLen=Math.max(H/n,reserve);}
      if(n>1&&(H-topLen)/(n-1)<t)throw Error('Altura insuficiente para o dente reforçado da dobradiça.');
      const at=j=>reserve&&n>1?(H-topLen)*j/(n-1):H*j/n;
      let loc=i=>u+sign*(teeth&&((i%2===0)!==outer)?t:0);
      const pts=[[loc(0),0]];
      for(let j=1;j<n;j++)pts.push([loc(j-1),at(j)],[loc(j),at(j)]);
      pts.push([loc(n-1),H]);return pts;
    }
    function clean(points){
      const p=points.filter(([x,y],i,a)=>i===0||Math.hypot(x-a[i-1][0],y-a[i-1][1])>1e-7);
      if(Math.hypot(p[0][0]-p.at(-1)[0],p[0][1]-p.at(-1)[1])<1e-7)p.pop();
      return p.filter(([x,y],i,a)=>{const q=a[(i+a.length-1)%a.length],r=a[(i+1)%a.length];return Math.abs((x-q[0])*(r[1]-y)-(y-q[1])*(r[0]-x))>1e-7;});
    }
    function addShape(id,label,poly,holes=[]){
      poly=clean(poly);
      const off=outset(poly,k/2);
      const minX=Math.min(...off.map(p=>p[0])),minY=Math.min(...off.map(p=>p[1]));
      const width=Math.max(...off.map(p=>p[0]))-minX,height=Math.max(...off.map(p=>p[1]))-minY;
      pieces.push({id,label,width,height,nomW:Math.max(...poly.map(p=>p[0]))-Math.min(...poly.map(p=>p[0])),nomH:Math.max(...poly.map(p=>p[1]))-Math.min(...poly.map(p=>p[1])),points:off.map(([x,y])=>[x-minX,y-minY]),holes:holes.map(([x,y,r])=>[x-minX,y-minY,r-k/2])});
      return poly;
    }
    for(const [id,label,z,H] of [['frente','Frente',w-t,frontTop],['tras','Traseira',0,rearTop]]){
      const isRear=id==='tras',edgeH=isRear?rearTop:low;
      // Rear panel nests between the projecting side fingers at the top.
      const inset=!teeth&&isRear?t:0;
      const left=sideEdge(inset,edgeH,!isRear,false,isRear?R:0),right=sideEdge(l-inset,edgeH,!isRear,true,isRear?R:0);
      const top=id==='frente'&&cfg.frontTab?[[l,H],[l/2+tabHalf+clear,H],[l/2+tabHalf+clear,low],[l/2-tabHalf-clear,low],[l/2-tabHalf-clear,H],[0,H]]:[[l-inset,H],[inset,H]];
      // For rear teeth the panel's last segment is inset — no top overhang crossing the side wall.
      if(isRear){top[0][0]=right.at(-1)[0];top[1][0]=left.at(-1)[0];}
      const poly=addShape(id,label,[...lower(left[0][0],right[0][0],xslots),...right,...top,...left.slice().reverse()]);
      slab(poly,[],'xy',z,'wood',id);
    }
    for(const [id,label,x] of [['esq','Lateral esquerda',0],['dir','Lateral direita',l-t]]){
      const e=teeth?w:w-t;
      const left=sideEdge(0,rearTop,true,false,R),right=sideEdge(e,low,false,true);
      // Top rear outline is perfectly tangent to the rear edge (z=0).
      const theta=Math.asin((sideTop-axisY)/R);
      const angles=[...Array.from({length:41},(_,j)=>theta+(Math.PI-theta)*j/40),Math.PI/2].sort((a,b)=>a-b);
      const arc=angles.map(ang=>[Math.max(0,axisZ+R*Math.cos(ang)),axisY+R*Math.sin(ang)]);
      const poly=addShape(id,label,[...lower(left[0][0],right[0][0],zslots),...right,[right.at(-1)[0],sideTop],...arc,...left.slice().reverse()],[[axisZ,axisY,r]]);
      const distance=(p,q)=>{
        const dx=q[0]-p[0],dy=q[1]-p[1],seg=dx*dx+dy*dy;
        const u=Math.max(0,Math.min(1,((axisZ-p[0])*dx+(axisY-p[1])*dy)/(seg||1)));
        return Math.hypot(axisZ-p[0]-u*dx,axisY-p[1]-u*dy);
      };
      const material=Math.min(...poly.map((p,i)=>distance(p,poly[(i+1)%poly.length])))-r;
      if(material<1.49*t)throw Error('O furo da dobradiça ficou muito perto de um encaixe. Aumente a caixa ou reduza a espessura.');
      slab(poly,[[axisZ,axisY,r]],'zy',x,'side',id);
    }
    const floor=[];
    function floorEdge(a,b,norm,slots,vary){
      floor.push(a);
      for(const [u,v] of slots){const f=q=>vary===0?[q,a[1]]:[a[0],q];const p=f(u),q=f(v);floor.push(p,[p[0]+norm[0]*t,p[1]+norm[1]*t],[q[0]+norm[0]*t,q[1]+norm[1]*t],q);}
      floor.push(b);
    }
    floorEdge([t,t],[l-t,t],[0,-1],xslots,0);
    floorEdge([l-t,t],[l-t,w-t],[1,0],zslots,1);
    floorEdge([l-t,w-t],[t,w-t],[0,1],xslots.slice().reverse().map(([u,v])=>[v,u]),0);
    floorEdge([t,w-t],[t,t],[-1,0],zslots.slice().reverse().map(([u,v])=>[v,u]),1);
    const floorPoly=addShape('fundo','Fundo com encaixes',floor);
    slab(floorPoly,[],'xz',0,'floor','fundo');builtFloor=true;
    const d=cfg.frontTab?w-t:w+over, zstep=axisZ+R+clear+t, bodyL=cfg.restSides?0:a,bodyR=l-bodyL;
    // Independent rear extension keeps the top covered even though the stronger pivot sits forward.
    const backEdge=Math.min(rear,t+clear+.35*t);
    const lidPoly=[[a,backEdge],[l-a,backEdge],[l-a,rear],[l,rear],[l,rear+t],[l-a,rear+t],[l-a,zstep],[bodyR,zstep],[bodyR,d]];
    if(cfg.frontTab)lidPoly.push([l/2+tabHalf,d],[l/2+tabHalf,w+over],[l/2-tabHalf,w+over],[l/2-tabHalf,d]);
    lidPoly.push([bodyL,d],[bodyL,zstep],[a,zstep],[a,rear+t],[0,rear+t],[0,rear],[a,rear]);
    const p=addShape('tampa','Tampa com eixo integrado',lidPoly);
    slab(p,[],'xz',low,'lid','tampa','built');
  }else if(teeth){walls(ox,oz,bl,bw,0,body+t,join==='custom'?customCount(body+t):countFor(body+t,pitch), '', 'fixed',true);builtFloor=true;}else walls(ox,oz,bl,bw,t,body,count);
  if(!builtFloor){plate('fundo','Fundo',bl,bw);previewRect('fundo',ox,0,oz,bl,t,bw,'floor');}
  if(join==='brace'){
    for(let i=0;i<4;i++){
      const braceH=lid==='built'?axisY-1.5*t:body;
      plate('reforco'+(i+1),'Reforço '+(i+1),2*t,braceH);
      previewRect('reforco'+(i+1),ox+(i%2?bl-3*t:t),t,oz+(i>1?bw-2*t:t),2*t,braceH,t,'inset','fixed','xy');
    }
  }
  if(lid==='built'){
    // The lid was built together with the bored side walls.
  }else if(lid==='slide'){
    const runW=l-2*t-2*clear, runD=w-t-clear;
    const over=clampDim(t*.8,1.3,5), railTop=top+t+clear;
    plate('tampa','Tampa deslizante',runW,runD);
    previewRect('tampa',t+clear,top,t+clear,runW,t,runD,'lid','slide');
    for(let i=0;i<2;i++){
      plate('guialat'+i,'Guia vertical '+(i+1),w,t+clear);
      previewRect('guialat'+i,i===0?0:l-t,top,0,t,t+clear,w,'side','fixed','zy');
      const ledge=Math.max(2*t,clear+over),supportLength=w-2*t;
      plate('apoio'+i,'Apoio da tampa '+(i+1),ledge,supportLength);
      previewRect('apoio'+i,i===0?t:l-t-ledge,top-t,t,ledge,t,supportLength,'inset');
      plate('pestana'+i,'Pestana '+(i+1),t+over,w);
      previewRect('pestana'+i,i===0?0:l-t-over,railTop,0,t+over,t,w,'wood');
    }
    plate('batente','Batente traseiro',l-2*t,t+clear);
    previewRect('batente',t,top,0,l-2*t,t+clear,t,'side','fixed','xy');
  }else if(lid==='pin'){
    plate('tampa','Tampa articulada',bl,bw);
    previewRect('tampa',ox,top,oz,bl,t,bw,'lid','pin');
    const fixedH=7*t,fixedW=6*t,movH=3*t,movW=5.5*t;
    axisY=h-t;axisZ=2.5*t;
    const fd=(pin+Math.max(.12,clear*.55))/2,md=(pin+clear)/2;
    const movingLeft=t+Math.min(clear,t*.3), movingRight=l-2*t-Math.min(clear,t*.3);
    for(let i=0;i<2;i++){
      add('sup'+i,'Suporte fixo '+(i+1),rect(fixedW,fixedH),fixedW,fixedH,[[axisZ,fixedH-t,fd]]);
      add('eixo'+i,'Orelha da tampa '+(i+1),rect(movW,movH),movW,movH,[[axisZ,movH-t,md]]);
      const fp=rect(fixedW,fixedH).map(([u,v])=>[u,v+h-fixedH]),mp=rect(movW,movH).map(([u,v])=>[u,v+h-movH]);
      slab(fp,[[axisZ,axisY,fd]],'zy',i?l-t:0,'side','sup'+i);
      slab(mp,[[axisZ,axisY,md]],'zy',i?movingRight:movingLeft,'wood','eixo'+i,'pin');
    }
  }else{
    plate('tampa','Tampa',l,w);
    const motion=lid==='hinge'?'hinge':'lift';
    previewRect('tampa',0,h-t,0,l,t,w,'lid',motion);
    if(lid==='fit'){
      const a=il-2*clear,b=iw-2*clear,m=t+clear;
      plate('guia','Encaixe da tampa',a,b);
      previewRect('guia',m,h-2*t,m,a,t,b,'inset','lift');
    }
    if(lid==='cap')walls(0,0,l,w,h-t-skirt,skirt,join==='custom'?customCount(skirt):teeth?countFor(skirt,pitch):1,'saia-','lift');
  }
  return {pieces,blocks,panels,l,w,h,t,body,il,iw,count,lid,join,pin,axisY,axisZ};
}
function clampDim(x,lo,hi){return Math.min(hi,Math.max(lo,x));}
function innerDelta(cfg){
  const t=cfg.t, c=cfg.clear;
  return cfg.lid==='cap'?[4*t+2*c,4*t+2*c,2*t]:cfg.lid==='pin'?[4*t,4.5*t,4*t]:[2*t,2*t,cfg.lid==='slide'?3*t+c:cfg.lid==='built'?t+Math.hypot(t/2,t/2)+(cfg.hclear||.25)/2+1.5*t+t/2:2*t];
}
function arrange(pieces,bw,bh,gap,logical=false){
  if(logical){
    // Workbench arrangement: lid, rear wall, bottom with the side walls beside it, then front.
    const M=Object.fromEntries(pieces.map(p=>[p.id,p]));
    if(pieces.length===6&&M.tampa&&M.tampa.label.includes('eixo integrado')&&M.esq&&M.dir&&M.fundo){
      const m=3, midW=Math.max(M.tampa.width,M.tras.width,M.fundo.width,M.frente.width), cx=m+M.esq.width+gap;
      const rowY=m+M.tampa.height+gap+M.tras.height+gap, rowH=Math.max(M.fundo.height,M.esq.height,M.dir.height);
      const placements=[[M.tampa,cx+(midW-M.tampa.width)/2,m],[M.tras,cx+(midW-M.tras.width)/2,m+M.tampa.height+gap],[M.fundo,cx+(midW-M.fundo.width)/2,rowY+(rowH-M.fundo.height)/2],[M.esq,m,rowY+(rowH-M.esq.height)/2],[M.dir,cx+midW+gap,rowY+(rowH-M.dir.height)/2],[M.frente,cx+(midW-M.frente.width)/2,rowY+rowH+gap]];
      if(placements.every(([p,x,y])=>x+p.width<=bw-m&&y+p.height<=bh-m))return [{placed:placements.map(([p,x,y])=>({p,x,y,width:p.width,height:p.height,rot:false}))}];
    }
    let x=3,y=3,row=0;const sheets=[{placed:[]}];
    for(const p of pieces){
      const rot=p.width>bw-6||p.height>bh-6;
      const width=rot?p.height:p.width,height=rot?p.width:p.height;
      if(width>bw-6||height>bh-6)throw Error(p.label+' não cabe na chapa.');
      if(x+width>bw-3){x=3;y+=row+gap;row=0;}
      if(y+height>bh-3){x=3;y=3;row=0;sheets.push({placed:[]});}
      sheets.at(-1).placed.push({p,x,y,width,height,rot});x+=width+gap;row=Math.max(row,height);
    }
    return sheets;
  }
  const margin=3, sheets=[];
  const sorted=pieces.slice().sort((a,b)=>Math.max(b.width,b.height)-Math.max(a.width,a.height)||b.width*b.height-a.width*a.height);
  function candidates(sheet,p){
    return sheet.free.flatMap((r,index)=>[false,true].map(rot=>{
      const a=rot?p.height:p.width,b=rot?p.width:p.height;
      return a<=r.w+1e-7&&b<=r.h+1e-7?{index,r,rot,a,b,score:r.w*r.h-a*b,minor:Math.min(r.w-a,r.h-b)}:null;
    }).filter(Boolean)).sort((a,b)=>a.score-b.score||a.minor-b.minor);
  }
  for(const p of sorted){
    let sh,opt;
    for(const s of sheets){opt=candidates(s,p)[0];if(opt){sh=s;break;}}
    if(!sh){
      sh={placed:[],free:[{x:margin,y:margin,w:bw-2*margin,h:bh-2*margin}]};
      opt=candidates(sh,p)[0];if(!opt)throw Error(p.label+' não cabe na chapa, mesmo girando a peça. Aumente a área da chapa ou reduza a caixa.');
      sheets.push(sh);
    }
    const {r,index,rot,a,b}=opt;
    sh.placed.push({p,x:r.x,y:r.y,width:a,height:b,rot});
    sh.free.splice(index,1);
    const rw=r.w-a-gap,bh2=r.h-b-gap;
    if(rw>0)sh.free.push({x:r.x+a+gap,y:r.y,w:rw,h:r.h});
    if(bh2>0)sh.free.push({x:r.x,y:r.y+b+gap,w:a,h:bh2});
  }
  return sheets;
}
function pathD(q){
  const pts=q.p.points.map(([x,y])=>q.rot?[q.x+q.p.height-y,q.y+x]:[q.x+x,q.y+y]);
  return pts.map(([x,y],i)=>(i?'L':'M')+n3(x)+' '+n3(y)).join(' ')+' Z';
}
function circles(q){
  return (q.p.holes||[]).map(([x,y,r])=>q.rot?[q.x+q.p.height-y,q.y+x,r]:[q.x+x,q.y+y,r]);
}
function svgCut(sheet,bw,bh){
  const lines=sheet.placed.map(q=>circles(q).map(([x,y,r])=>'<circle cx="'+n3(x)+'" cy="'+n3(y)+'" r="'+n3(r)+'"/>').join('')).join('')+
    sheet.placed.map(q=>'<path id="'+q.p.id+'" d="'+pathD(q)+'"/>').join('\n');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="'+n3(bw)+'mm" height="'+n3(bh)+'mm" viewBox="0 0 '+n3(bw)+' '+n3(bh)+'">\n<g fill="none" stroke="#000000" stroke-width="0.1" stroke-linejoin="miter">\n'+lines+'\n</g>\n</svg>\n';
}
if(typeof module!=='undefined')module.exports={base,limits,innerDelta,n3,wall,outset,create,arrange,pathD,svgCut,circles,lidTypes,joinTypes};
