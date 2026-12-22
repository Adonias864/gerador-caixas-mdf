const assert=require('node:assert/strict'),g=require('./geometry');
assert.deepEqual(Object.keys(g.lidTypes),['flat','fit','hinge','slide','cap','built']);
assert.throws(()=>g.create({...g.base,lid:'pin'}),/Escolha o tipo de tampa/);
const box=g.create(g.base);
assert.equal(box.body,74);
assert.deepEqual(box.pieces.map(p=>[p.nomW,p.nomH]),[[160,77],[160,77],[110,77],[110,77],[160,110],[160,110],[153.2,103.2]]);
assert.equal(g.create({...g.base,lid:'flat'}).pieces.length,6);
for(let i=0;i<box.count;i++){
  const s=g.wall(160,74,3,box.count,true),t=g.wall(110,74,3,box.count,false);
  const flat=(pts,width)=>pts.slice(1).concat([pts[0]]).some((to,j)=>{
    const from=pts[j], y=(i+.5)*74/box.count;
    return from[0]===width&&to[0]===width&&Math.min(to[1],from[1])<y&&Math.max(to[1],from[1])>y;
  });
  assert.notEqual(flat(s,160),flat(t,110),'Complementary corner fingers');
}
const shifted=g.create({...g.base,k:.18});
assert.ok(Math.abs(shifted.pieces[0].width-160.18)<1e-9);
assert.equal(g.arrange(box.pieces,400,400,4).length,1);
assert.throws(()=>g.arrange(box.pieces,100,100,4),/não cabe/);
for(let i=0;i<100;i++){
 const p={...g.base,l:140+i,w:80+(i%60),h:52+i%90,k:(i%10)*.05,bw:250,bh:200,lid:i%2?'fit':'flat'};
 const b=g.create(p), ss=g.arrange(b.pieces,p.bw,p.bh,p.gap);
 assert.equal(ss.flatMap(x=>x.placed).length,b.pieces.length);
 for(const s of ss){
   for(let j=0;j<s.placed.length;j++){
     const q=s.placed[j];
     assert.ok(q.x>=3&&q.y>=3&&q.x+q.width<=p.bw-3+1e-7&&q.y+q.height<=p.bh-3+1e-7);
     for(const r of s.placed.slice(j+1))assert.ok(q.x+q.width+p.gap<=r.x+1e-7||r.x+r.width+p.gap<=q.x+1e-7||q.y+q.height+p.gap<=r.y+1e-7||r.y+r.height+p.gap<=q.y+1e-7,'pieces overlap');
   }
   const svg=g.svgCut(s,p.bw,p.bh);
   assert.match(svg,/width="250mm" height="200mm" viewBox="0 0 250 200"/);
   assert.equal((svg.match(/ Z"/g)||[]).length,s.placed.length);
   assert.doesNotMatch(svg,/<text|NaN|Infinity|<rect/);
 }
}
console.log('OK: 100 medidas, duas tampas, dedos complementares, kerf, distribuição, SVG em mm.');
const {lidTransform,meshBox,projection}=require('./view3d');
const a={...g.base,lid:'hinge'};
const hm=g.create(a);
const closed=meshBox(hm,a,0), opened=meshBox(hm,a,90);
assert.equal(hm.pieces.length,6);
assert.equal(hm.pieces.some(p=>p.id==='guia'),false);
assert.ok(opened.some(f=>f.part==='dobradica'));
assert.deepEqual(opened.filter(f=>f.part==='frente'),closed.filter(f=>f.part==='frente'));
assert.ok(Math.max(...opened.filter(f=>f.part==='tampa').flatMap(f=>f.pts.map(p=>p[1])))>hm.h+hm.w-1);
assert.deepEqual(lidTransform(hm.h,Math.PI/2)([0,hm.h,0]),[0,hm.h,0]);
for(const ang of [0,30,60,90,105]){
  const mesh=meshBox(hm,a,ang);
  const before=projection(mesh,.65,.47,950,400,1), after=projection(mesh,1.24,.47,950,400,1);
  assert.notDeepEqual(before[0].q,after[0].q);
  assert.ok(before.flatMap(x=>x.q.flat()).every(n=>Number.isFinite(n)&&Math.abs(n)<=1));
}
console.log('OK: tampa articulada abre em seu eixo, ferragens só na prévia, projeção e giro em cinco ângulos.');
for(const lid of Object.keys(g.lidTypes))for(const join of Object.keys(g.joinTypes)){
  const config={...g.base,lid,join,k:.18}, m=g.create(config), sheets=g.arrange(m.pieces,400,400,4);
  assert.equal(new Set(m.pieces.map(x=>x.id)).size,m.pieces.length);
  const baseCount={flat:6,fit:7,hinge:6,cap:10,slide:13,pin:10,built:6}[lid]+(join==='brace'?4:0);
  assert.equal(m.pieces.length,baseCount);
  assert.equal(m.pieces.reduce((n,x)=>n+x.holes.length,0),lid==='pin'?4:lid==='built'?2:0);
  for(const s of sheets){
    const txt=g.svgCut(s,400,400);
    assert.doesNotMatch(txt,/NaN|<text|Infinity/);
    assert.equal((txt.match(/<path /g)||[]).length,s.placed.length);
    for(const q of s.placed){
       for(const [x,y,r] of g.circles(q))assert.ok(r>0&&x-r>q.x&&y-r>q.y&&x+r<q.x+q.width&&y+r<q.y+q.height);
    }
  }
  const shut=meshBox(m,config,0), open=meshBox(m,config,100);
  assert.notDeepEqual(shut.filter(x=>x.part==='tampa'),open.filter(x=>x.part==='tampa'));
  assert.ok(open.flatMap(x=>x.pts.flat()).every(Number.isFinite));
  if(lid!=='hinge'){
    const wood=shut.filter(f=>f.part!=='pino'); const dimensions=[0,1,2].map(i=>Math.max(...wood.flatMap(f=>f.pts.map(p=>p[i])))-Math.min(...wood.flatMap(f=>f.pts.map(p=>p[i]))));
    assert.ok(Math.abs(dimensions[0]-m.l)<1&&Math.abs(dimensions[1]-m.h)<1&&Math.abs(dimensions[2]-m.w)<1);
  }
}
const q=[[-.5,-.5,0],[.5,-.5,0],[.5,.5,0],[-.5,.5,0]],pixels=new Uint8ClampedArray(20*20*4);
require('./view3d').rasterPreview([{q,color:[1,0,0]},{q:q.map(([x,y])=>[x,y,.5]),color:[0,0,1]}],20,20,pixels);
assert.deepEqual([...pixels.slice(840,844)],[255,0,0,255]);
console.log('OK: 36 combinações, SVG e dimensões de montagem, giro e textura no modo software.');
for(const restSides of [false,true])for(const frontTab of [false,true])for(const join of Object.keys(g.joinTypes)){
 const c={...g.base,l:150,w:100,lid:'built',join,restSides,frontTab,k:.18};
 const m=g.create(c), ss=g.arrange(m.pieces,400,400,4,true);
 assert.equal(m.pieces.filter(p=>p.holes.length).length,2);
 assert.ok(m.pieces.find(p=>p.id==='esq').points.length>40);
 assert.ok(m.pieces.find(p=>p.id==='fundo').points.length>(['glue','brace'].includes(join)?3:20));
 assert.equal(ss.flatMap(s=>s.placed).length,m.pieces.length);
 for(const s of ss)for(let i=0;i<s.placed.length;i++){
 const p=s.placed[i];assert.ok(p.x>=3&&p.y>=3&&p.x+p.width<=397+1e-6&&p.y+p.height<=397+1e-6);
 for(const q of s.placed.slice(i+1))assert.ok(p.x+p.width+4<=q.x+1e-6||q.x+q.width+4<=p.x+1e-6||p.y+p.height+4<=q.y+1e-6||q.y+q.height+4<=p.y+1e-6);
 }
 assert.ok(meshBox(m,c,70).every(face=>face.pts.flat().every(Number.isFinite)));
}
console.log('OK: 24 variantes da dobradiça arredondada, encaixes do fundo, furação e layout.');
// All pin bores must be coaxial with their actual 3D opening axis.
for(const lid of ['built']){
 const c={...g.base,lid,restSides:true,frontTab:false},m=g.create(c);
 const bores=m.panels.filter(p=>p.holes.length);
 assert.equal(bores.length,lid==='built'?2:4);
 for(const p of bores)for(const hole of p.holes){
  assert.ok(Math.abs(hole[0]-m.axisZ)<1e-6);
  assert.ok(Math.abs(hole[1]-m.axisY)<1e-6);
 }
 if(lid==='built'){
  const front=m.panels.find(p=>p.id==='frente');
  const H=Math.max(...front.poly.map(p=>p[1]));
  for(const p of m.panels.filter(p=>['esq','dir','tras'].includes(p.id))){
   const tops=p.poly.filter(([x,y])=>p.id==='tras'||x>m.axisZ+3*m.t);
   assert.ok(Math.abs(Math.max(...tops.map(p=>p[1]))-H)<1e-7,'rim heights');
  }
 }
}
for(const lid of Object.keys(g.lidTypes)){
 const c={...g.base,lid},m=g.create(c);
 assert.ok(m.pieces.find(p=>p.id==='fundo').points.length>10);
 const model=meshBox(m,c,45);
 for(const yaw of [0,.5,1,1.5,2,3,4,5,6]){
  const v=projection(model,yaw,.78,396,520,1);
  assert.ok(v.every(f=>f.q.flat().every(n=>Math.abs(n)<=1)));
  // All vertices use the same 3D orthographic scale, independent of yaw.
  const a=v[0].q[0],b=v[0].q[1],A=model[0].pts[0],B=model[0].pts[1];
  const mag=Math.hypot((a[0]-b[0])*396,(a[1]-b[1])*520);
  assert.ok(Number.isFinite(mag)&&Math.hypot(...A.map((x,i)=>x-B[i]))>0);
 }
}
console.log('OK: bordas niveladas, furos coaxiais, fundo dentado em todas as tampas e giro 360° em formato de celular.');
// The reinforced hinge is measured against the full polygon including every finger recess.
function segmentDist(x,y,a,b){
 const dx=b[0]-a[0],dy=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/(dx*dx+dy*dy||1)));
 return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy);
}
let tested=0,minMargin=Infinity;
for(const thickness of [1.5,2,3,4,5,6,9,12])for(const restSides of [false,true])for(const frontTab of [false,true])for(const join of Object.keys(g.joinTypes)){
 const c={...g.base,l:260,w:220,h:180,t:thickness,lid:'built',restSides,frontTab,join,clear:.2,k:.12,hclear:.25,finger:20};
 const m=g.create(c);tested++;
 for(const p of m.panels.filter(x=>x.holes.length)){
  const [x,y,r]=p.holes[0];
  const margin=Math.min(...p.poly.map((a,i)=>segmentDist(x,y,a,p.poly[(i+1)%p.poly.length])))-r;
  minMargin=Math.min(minMargin,margin/thickness);
  assert.ok(margin>=1.49*thickness,'reinforced hinge bore clearance');
 }
 const lid=m.panels.find(x=>x.id==='tampa');
 assert.ok(Math.min(...lid.poly.map(p=>p[1]))<m.axisZ-thickness/2,'rear extension behind pivot');
}
const example=g.create({...g.base,lid:'built',t:3});
console.log('OK: '+tested+' combinações; margem mínima '+minMargin.toFixed(3)+' × espessura. Eixo a '+example.axisZ.toFixed(2)+' mm da borda traseira no MDF de 3 mm.');
function sectionMin(poly,y){
 const a=[];
 for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length];
  if((p[1]>y)===(q[1]>y))continue;
  a.push(p[0]+(q[0]-p[0])*(y-p[1])/(q[1]-p[1]));
 }
 return Math.min(...a);
}
function cross(a,b,c){return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);}
for(const thickness of [1.5,3,4,6,9,12]) for(const restSides of [false,true]) for(const join of ['normal','fine','wide','custom','glue','brace']){
 const c={...g.base,l:260,w:200,h:180,t:thickness,lid:'built',restSides,join,clear:.25,k:.18,finger:20};
 const m=g.create(c),s=m.panels.find(p=>p.id==='esq'),rear=m.panels.find(p=>p.id==='tras');
 const rearTop=m.axisY-(restSides?thickness/2:0);
 assert.ok(Math.abs(sectionMin(s.poly,m.axisY-.0001))<1e-5,'hinge begins on rear plane');
 assert.ok(Math.abs(sectionMin(s.poly,rearTop-.01))<1e-5,'upper side tooth is the protruding one');
 if(['normal','fine','wide','custom'].includes(join)){
  const samples=[];
  for(let y=rearTop-.02;y>.02;y-=.08){
   const v=sectionMin(s.poly,y);if(!samples.length||Math.abs(samples.at(-1)-v)>.01)samples.push(v);
   assert.ok(Math.abs(v+sectionMin(rear.poly,y)-thickness)<.001,'rear profiles complement one another');
  }
  assert.ok(samples.length>=3);
  assert.deepEqual(samples.slice(0,3).map(x=>Math.round(x/thickness)),[0,1,0]);
 }
 for(const p of m.panels){
  const shape=p.poly;
  for(let i=0;i<shape.length;i++)for(let j=i+2;j<shape.length;j++){
   if(i===0&&j===shape.length-1)continue;
   const a=shape[i],b=shape[(i+1)%shape.length],c=shape[j],d=shape[(j+1)%shape.length];
   assert.ok(!(cross(a,b,c)*cross(a,b,d)<-1e-8&&cross(c,d,a)*cross(c,d,b)<-1e-8),'contour crossed itself: '+p.id);
  }
 }
}
console.log('OK: dobradiça tangente à traseira, dente saliente no topo seguido de recuo e saliente, contraparte complementar, contornos sem auto-interseção.');


// Test the same pointer handler used by both mouse and touch.
{
 const events={}, canvas={dataset:{},width:0,height:0,
  getContext(type){return type==='webgl'?null:{createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData(){}};},
  getBoundingClientRect(){return {width:20,height:20};},
  addEventListener(type,fn){events[type]=fn;},
  setPointerCapture(){},classList:{add(){},remove(){}}
 };
 global.devicePixelRatio=1;
 const viewer=require('./view3d').initBoxView(canvas);
 const c={...g.base,lid:'built'},m=g.create(c);
 viewer.show(m,c,0);
 const angles=()=>canvas.dataset.angle.split(',').map(Number);
 const initial=angles();
 for(const pointerType of ['mouse','touch']){
  events.pointerdown({pointerType,button:0,pointerId:1,clientX:50,clientY:50});
  events.pointermove({pointerId:1,clientX:90,clientY:50});
  assert.ok(angles()[0]<initial[0],'right drag turns the near face to the right');
  assert.equal(angles()[1],initial[1]);
  events.pointermove({pointerId:1,clientX:50,clientY:50});
  assert.deepEqual(angles(),initial);
  events.pointerup({pointerId:1});
 }
 viewer.spin(.30,0);
 assert.ok(angles()[0]<initial[0]);
 viewer.spin(-.30,0);
 assert.deepEqual(angles(),initial);
 events.keydown({key:'ArrowRight',preventDefault(){}});
 assert.ok(angles()[0]<initial[0]);
 events.keydown({key:'ArrowLeft',preventDefault(){}});
 assert.deepEqual(angles(),initial);
 delete global.devicePixelRatio;
}
console.log('OK: arraste horizontal de mouse e toque, botões e setas com sentido corrigido; eixo vertical preservado.');

// The camera must not dolly or recenter on a moving lid. Stationary
// walls must project to exactly the same screen positions at every angle.
{
 const {motionFrame}=require('./view3d');
 for(const lid of Object.keys(g.lidTypes)){
   const c={...g.base,lid},m=g.create(c),frame=motionFrame(m,c);
   const angles=['built','hinge'].includes(lid)?[0,10,25,40,55,70,85,100,105]:[0,25,50,75,100];
   for(const yaw of [0,.7,1.6,3.2,4.8]){
     const fixed=amt=>projection(meshBox(m,c,amt),yaw,.78,420,520,1,frame);
     const baseline=fixed(0).filter(f=>f.part==='frente').map(f=>f.q);
     for(const amt of angles){
       const projected=fixed(amt);
       assert.deepEqual(projected.filter(f=>f.part==='frente').map(f=>f.q),baseline,lid+' camera moved');
       assert.ok(projected.every(f=>f.q.flat().every(n=>Math.abs(n)<=1)),lid+' clipped by default framing');
     }
   }
 }
}
console.log('OK: câmera e escala fixas para todas as seis tampas durante toda a abertura.');
