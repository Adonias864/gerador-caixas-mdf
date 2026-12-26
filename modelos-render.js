'use strict';
const n3=n=>Number(n.toFixed(3));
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
function cutoutPolys(q){return (q.p.cutouts||[]).map(poly=>poly.map(([x,y])=>q.rot?[q.x+q.p.height-y,q.y+x]:[q.x+x,q.y+y]));}
function polyD(poly){return poly.map(([x,y],i)=>(i?'L':'M')+n3(x)+' '+n3(y)).join(' ')+' Z';}
function svgCut(sheet,bw,bh){
  const lines=sheet.placed.map(q=>circles(q).map(([x,y,r])=>'<circle cx="'+n3(x)+'" cy="'+n3(y)+'" r="'+n3(r)+'"/>').join('')).join('')+
    sheet.placed.flatMap(q=>cutoutPolys(q).map(p=>'<path d="'+polyD(p)+'"/>')).join('\n')+'\n'+sheet.placed.map(q=>'<path id="'+q.p.id+'" d="'+pathD(q)+'"/>').join('\n');
  return '<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="'+n3(bw)+'mm" height="'+n3(bh)+'mm" viewBox="0 0 '+n3(bw)+' '+n3(bh)+'">\n<g fill="none" stroke="#000000" stroke-width="0.1" stroke-linejoin="miter">\n'+lines+'\n</g>\n</svg>\n';
}

'use strict';
const shadeNames={
  wood:[.80,.64,.43],side:[.79,.62,.41],floor:[.76,.59,.39],
  lid:[.86,.70,.49],inset:[.73,.55,.35],edge:[.35,.22,.12],hinge:[.43,.48,.52],pin:[.67,.73,.75]
};
function clamp(n,lo,hi){return Math.min(hi,Math.max(lo,n));}
function lidTransform(h, angle, lift=0){
  const c=Math.cos(angle),s=Math.sin(angle);
  return ([x,y,z])=>[x,h+(y-h)*c+z*s+lift,z*c-(y-h)*s];
}
function meshBox(model,cfg,amount){
  const {l,w,h,t,body,count}=model;
  const hinged=cfg.lid==='hinge',pinned=cfg.lid==='pin',integrated=cfg.lid==='built';
  const angle=(hinged||pinned||integrated)?amount*Math.PI/180:0;
  const lifted=amount/100*Math.max(22,Math.min(w*.6,135));
  const pivotZ=integrated?model.axisZ:pinned?model.axisZ:0,pivotY=(integrated||pinned)?model.axisY:h;
  const rotate=lidTransform(pivotY,angle), data=[];
  const motions={
    slide:([x,y,z])=>[x,y,z+amount/100*(w-t-cfg.clear)*.8],
    lift:([x,y,z])=>[x,y+lifted,z],
    hinge:rotate,
    pin:([x,y,z])=>{const p=rotate([x,y,z-pivotZ]);p[2]+=pivotZ;return p;}
  };
  motions.built=motions.pin;
  const flapA=amount*Math.PI/180;
  motions.leaf=([x,y,z])=>{const a=model.axisY,b=model.axisZ;return [x,a+(y-a)*Math.cos(flapA)+(z-b)*Math.sin(flapA),b+(z-b)*Math.cos(flapA)-(y-a)*Math.sin(flapA)];};
  const fy=model.axisY||t,fz=model.axisZ||w-2*t;
  motions.flap=([x,y,z])=>[x,fy+(y-fy)*Math.cos(flapA)-(z-fz)*Math.sin(flapA),fz+(y-fy)*Math.sin(flapA)+(z-fz)*Math.cos(flapA)];
  function face(coords,color,light,move,part){
    data.push({pts:move?coords.map(move):coords,tex:coords,color:shadeNames[color].map(x=>x*light),part,grain:!['hinge','pin','edge'].includes(color)});
  }
  function block(x,y,z,a,b,c,color,move,part,plane){
    const A=[x,y,z],B=[x+a,y,z],C=[x+a,y,z+c],D=[x,y,z+c];
    const E=[x,y+b,z],F=[x+a,y+b,z],G=[x+a,y+b,z+c],H=[x,y+b,z+c];
    if(!plane||plane==='xz'){face([A,D,C,B],color,.76,move,part);face([E,F,G,H],color,1.02,move,part);}
    if(!plane||plane==='xy'){face([A,B,F,E],color,.84,move,part);face([D,H,G,C],color,.96,move,part);}
    if(!plane||plane==='zy'){face([A,E,H,D],color,.80,move,part);face([B,C,G,F],color,.88,move,part);}

  }
  model.blocks.forEach(({x,y,z,a,b,c,color,part,motion,panelPlane})=>block(x,y,z,a,b,c,color,motions[motion],part,panelPlane));
  // Every panel is projected from its actual cut contour. Scan-band trapezoids
  // preserve concave fingers and bores; no rectangular approximation or fan over holes.
  for(const panel of model.panels||[]){
    const {poly,holes,plane,position,color,id,motion}=panel,move=motions[motion];
    const to=panel.map||(([u,v],d)=>plane==='xy'?[u,v,position+d]:plane==='zy'?[position+d,v,u]:[u,position+d,v]);
    const outlines=[poly,...(panel.cutouts||[]),...holes.map(([x,y,r])=>Array.from({length:64},(_,i)=>[x+r*Math.cos(-2*Math.PI*i/64),y+r*Math.sin(-2*Math.PI*i/64)]))];
    const ys=[...new Set(outlines.flatMap(o=>o.map(p=>p[1])).map(y=>Math.round(y*1e8)/1e8))].sort((a,b)=>a-b);
    const edges=outlines.flatMap(o=>o.map((p,i)=>[p,o[(i+1)%o.length]]));
    const lights=plane==='xz'?(id==='tampa'?[.88,1.05]:[.75,1.02]):plane==='xy'?(id==='tras'?[.92,.72]:[.73,.98]):(id==='esq'?[.92,.72]:id==='dir'?[.72,.88]:[.83,.9]);
    // Merge adjacent scan bands bounded by the same two original straight edges.
    // The resulting trapezoid covers exactly the same region, with far fewer faces.
    let active=new Map();
    const spans=edges.map(([u,v],edge)=>({edge,lo:Math.min(u[1],v[1]),hi:Math.max(u[1],v[1])})).filter(e=>e.hi>e.lo);
    const starts=spans.slice().sort((a,b)=>a.lo-b.lo),ends=spans.slice().sort((a,b)=>a.hi-b.hi);
    const live=new Set();let si=0,ei=0;
    const emitSpan=s=>{const q=[[s.la,s.a],[s.ra,s.a],[s.rb,s.b],[s.lb,s.b]];face(q.map(p=>to(p,0)),color,lights[0],move,id);face(q.map(p=>to(p,t)),color,lights[1],move,id);};
    for(let i=1;i<ys.length;i++){
      const a=ys[i-1],b=ys[i],mid=(a+b)/2;
      if(b-a<1e-7){for(const s of active.values())emitSpan(s);active.clear();continue;}
      const cuts=[];
      while(si<starts.length&&starts[si].lo<=mid)live.add(starts[si++].edge);
      while(ei<ends.length&&ends[ei].hi<=mid)live.delete(ends[ei++].edge);
      for(const edge of live){const [u,v]=edges[edge];const X=y=>u[0]+(v[0]-u[0])*(y-u[1])/(v[1]-u[1]);cuts.push({edge,x:X(mid),a:X(a),b:X(b)});}
      cuts.sort((u,v)=>u.x-v.x||u.edge-v.edge);
      const next=new Map();
      for(let j=0;j+1<cuts.length;j+=2){
        const l=cuts[j],r=cuts[j+1],key=l.edge+':'+r.edge;
        const old=active.get(key);
        if(old&&old.b===a){old.b=b;old.lb=l.b;old.rb=r.b;next.set(key,old);active.delete(key);}
        else next.set(key,{a,b,la:l.a,ra:r.a,lb:l.b,rb:r.b});
      }
      for(const s of active.values())emitSpan(s);active=next;
    }
    for(const s of active.values())emitSpan(s);
    for(const outline of outlines)for(let j=0;j<outline.length;j++){
      const a=outline[j],b=outline[(j+1)%outline.length],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(len<1e-7)continue;
      const light=.9+.14*dy/len+.08*dx/len;
      face([to(a,0),to(b,0),to(b,t),to(a,t)],'edge',light,move,id);
    }
  }
  if(pinned){
    const rr=cfg.pin/2;
    for(const x of [-.45,l-2*t-Math.min(cfg.clear,t*.3)]){
      const length=2*t+.45+Math.min(cfg.clear,t*.3),p=(X,i)=>[X,pivotY+rr*Math.sin(i*Math.PI/6),pivotZ+rr*Math.cos(i*Math.PI/6)];
      for(let i=0;i<12;i++)face([p(x,i),p(x+length,i),p(x+length,i+1),p(x,i+1)],'pin',.74+.18*Math.sin(i*Math.PI/6),null,'pino');
      face(Array.from({length:12},(_,i)=>p(x,i)),'pin',.64,null,'pino');
      face(Array.from({length:12},(_,i)=>p(x+length,i)),'pin',.78,null,'pino');
    }
  }
  if(hinged){
    const pinR=clamp(t*.7,1.7,4), hingeW=clamp(l*.12,8,24), leaf=clamp(Math.min(body,w)*.18,4,14);
    for(const x of [l*.25-hingeW/2,l*.75-hingeW/2]){
      block(x,h-t-leaf,-pinR*.6,hingeW,leaf,pinR*.6,'hinge',null,'dobradica');
      block(x,h,0,hingeW,pinR*.42,leaf,'hinge',rotate,'dobradica');
      const p=(X,i)=>[X,h+pinR*Math.sin(i*Math.PI/5),-pinR*.47+pinR*Math.cos(i*Math.PI/5)];
      for(let i=0;i<10;i++)face([p(x,i),p(x+hingeW,i),p(x+hingeW,i+1),p(x,i+1)],'pin',.74+.18*Math.sin(i*Math.PI/5),null,'dobradica');
      face(Array.from({length:10},(_,i)=>p(x,i)),'pin',.62,null,'dobradica');
      face(Array.from({length:10},(_,i)=>p(x+hingeW,i)),'pin',.79,null,'dobradica');
    }
  }
  return data;
}
function frameFor(faces){
  const mins=[Infinity,Infinity,Infinity],maxs=[-Infinity,-Infinity,-Infinity];
  for(const f of faces)for(const p of f.pts)for(let i=0;i<3;i++){mins[i]=Math.min(mins[i],p[i]);maxs[i]=Math.max(maxs[i],p[i]);}
  const center=mins.map((a,i)=>(a+maxs[i])/2);
  let radius=1;
  for(const f of faces)for(const p of f.pts)radius=Math.max(radius,Math.hypot(p[0]-center[0],p[1]-center[1],p[2]-center[2]));
  return {center,radius};
}
// Frame the entire travel once per model, not the lid position at the current instant.
function motionFrame(model,cfg){
  const hinged=['built','hinge','pin'].includes(cfg.lid);
  const positions=model.static?[0]:model.motion==='leaf'?[0,30,60,90,120,150,180]:hinged?[0,15,30,45,60,75,90,105]:[0,100];
  const f=frameFor(positions.flatMap(a=>meshBox(model,cfg,a)));
  // A small margin also covers the continuous motion between sampled angles.
  return {center:f.center,radius:f.radius*(hinged?1.02:1)};
}
function projection(faces,yaw,pitch,width,height,zoom,frame=frameFor(faces)){
  const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);
  const {center,radius}=frame;
  const distance=4.3*radius,scale=.86*zoom*Math.min(width,height)/(2*radius);
  const camera=[cp*sy,sp,cp*cy],key=[-.4,.79,.46];
  const colorFor=(f)=>{
    const a=f.pts[0],b=f.pts[1],c=f.pts[2],u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
    let n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]];
    const len=Math.hypot(...n);if(len<1e-9)return f.color;
    n=n.map(x=>x/len);
    if(n.reduce((s,x,i)=>s+x*camera[i],0)<0)n=n.map(x=>-x);
    const diffuse=Math.max(0,n.reduce((s,x,i)=>s+x*key[i],0));
    const gain=.84+.24*diffuse;
    return f.color.map(x=>Math.min(1,x*gain));
  };
  function project(p){
    const [x,y,z]=p.map((v,i)=>v-center[i]);
    const a=cy*x-sy*z,b=cp*y-sp*(sy*x+cy*z),depth=-(cp*(sy*x+cy*z)+sp*y);
    const denom=distance+depth, factor=distance/denom;
    return [a*scale/width*2*factor,b*scale/height*2*factor,(depth/denom)*(distance-radius)/radius*.98];
  }
  return faces.map(f=>({...f,color:colorFor(f),q:f.pts.map(project)}));
}
// Software depth-buffer fallback for browsers without WebGL.
function rasterPreview(polys,w,h,frame){
  const depth=new Float32Array(w*h);depth.fill(Infinity);
  for(const {q,color,tex,grain} of polys){
    const pts=q.map(([x,y,z])=>[(1+x)*w/2,(1-y)*h/2,z]);
    const rgb=color.map(c=>Math.round(c*255));
    const [a,b,c]=rgb;
    for(let k=1;k<pts.length-1;k++){
      const [f,g,j]=[pts[0],pts[k],pts[k+1]];
      const [p0,p1,p2]=grain?[tex[0],tex[k],tex[k+1]]:[[0,0,0],[0,0,0],[0,0,0]];
      const dp=p1.map((p,i)=>p-p0[i]),ep=p2.map((p,i)=>p-p0[i]);
      const dx=g[0]-f[0],dy=g[1]-f[1],ex=j[0]-f[0],ey=j[1]-f[1];
      const area=dx*ey-dy*ex;if(Math.abs(area)<1e-9)continue;
      const u0=Math.max(0,Math.floor(Math.min(f[0],g[0],j[0]))),u1=Math.min(w-1,Math.ceil(Math.max(f[0],g[0],j[0])));
      const v0=Math.max(0,Math.floor(Math.min(f[1],g[1],j[1]))),v1=Math.min(h-1,Math.ceil(Math.max(f[1],g[1],j[1])));
      for(let y=v0;y<=v1;y++){
        const ry=y+.5-f[1];
        for(let x=u0;x<=u1;x++){
          const rx=x+.5-f[0],m=(rx*ey-ry*ex)/area,n=(dx*ry-dy*rx)/area;
          if(m< -1e-8||n< -1e-8||m+n>1+1e-8)continue;
          const z=f[2]+m*(g[2]-f[2])+n*(j[2]-f[2]), i=y*w+x;
          if(z>=depth[i]-1e-6)continue;depth[i]=z;
          let noise=0;
          if(grain){
            const u=p0[0]+m*dp[0]+n*ep[0],v=p0[1]+m*dp[1]+n*ep[1],q=p0[2]+m*dp[2]+n*ep[2];
            const seed=Math.imul(Math.floor(u*5+q*2),73856093)^Math.imul(Math.floor(v*5+q*4),19349663);
            noise=((seed^(seed>>>13))&31)/31*5-2.5+Math.sin(v*.91+q*.57+u*.05)*.85;
          }
          frame[i*4]=a+noise;frame[i*4+1]=b+noise*.85;frame[i*4+2]=c+noise*.6;frame[i*4+3]=255;
        }
      }
    }
  }
}
function initBoxView(canvas){
  let gl=null, ctx=null, pr=null, loc=null, buf=null;
  try{
    gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
    if(gl){
      function shader(type,source){
        const s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
        return s;
      }
      pr=gl.createProgram();
      gl.attachShader(pr,shader(gl.VERTEX_SHADER,'attribute vec3 aPos;attribute vec3 aCol;attribute vec4 aTex;varying vec3 v;varying vec4 uv;void main(){gl_Position=vec4(aPos,1.);v=aCol;uv=aTex;}'));
      gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,'precision highp float;varying vec3 v;varying vec4 uv;void main(){vec2 p=floor(vec2(uv.x*5.+uv.z*2.,uv.y*5.+uv.z*4.));float f=fract(sin(dot(mod(p,251.),vec2(12.9898,78.233)))*43758.5453);float n=(f-.5)*.020+sin(uv.y*.91+uv.z*.57+uv.x*.05)*.0035;gl_FragColor=vec4(v+uv.w*n*vec3(1.,.85,.60),1.);}'));
      gl.linkProgram(pr);
      if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
      loc=['aPos','aCol','aTex'].map(name=>gl.getAttribLocation(pr,name));
      loc.forEach((id,i)=>{gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,i===2?4:3,gl.FLOAT,false,40,12*i);});
      gl.enable(gl.DEPTH_TEST);
    }
  }catch{gl=null;}
  if(!gl)ctx=canvas.getContext('2d');
  let pitch=.78,yaw=.7,zoom=1,mesh=[],framedModel=null,frame=null;
  function render(){
    const box=canvas.getBoundingClientRect();
    if(!box.width||!box.height||!mesh.length)return;
    const dpr=gl?Math.min(devicePixelRatio||1,2):Math.min(devicePixelRatio||1,1.5,1300/Math.max(box.width,box.height)),w=Math.max(1,Math.round(box.width*dpr)),h=Math.max(1,Math.round(box.height*dpr));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    const polys=projection(mesh,yaw,pitch,w,h,zoom,frame);
    if(gl){
      const arr=[];
      for(const {q,color,tex,grain} of polys)for(let i=1;i<q.length-1;i++)for(const j of [0,i,i+1])arr.push(...q[j],...color,...tex[j],grain?1:0);
      gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(arr),gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES,0,arr.length/10);
    }else if(ctx){
      const frame=ctx.createImageData(w,h);
      rasterPreview(polys,w,h,frame.data);ctx.putImageData(frame,0,0);
    }
    canvas.dataset.angle=yaw.toFixed(3)+','+pitch.toFixed(3);
    canvas.dataset.zoom=zoom.toFixed(2);
    canvas.dataset.renderer=gl?'webgl':'canvas';
  }
  // The near face must follow the horizontal drag (and arrow controls).
  const spin=(dx,dy)=>{yaw-=dx;pitch=clamp(pitch+dy,-.52,1.43);render();};
  const scale=n=>{zoom=clamp(zoom*n,.6,2.5);render();};
  const pointers=new Map();
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='touch'&&e.button!==0)return;
    pointers.set(e.pointerId,[e.clientX,e.clientY]);
    canvas.setPointerCapture(e.pointerId);canvas.classList.add('dragging');
  });
  canvas.addEventListener('pointermove',e=>{
    if(!pointers.has(e.pointerId))return;
    const old=pointers.get(e.pointerId),next=[e.clientX,e.clientY];
    const other=[...pointers].find(([id])=>id!==e.pointerId)?.[1];
    pointers.set(e.pointerId,next);
    if(other){const before=Math.hypot(old[0]-other[0],old[1]-other[1]),after=Math.hypot(next[0]-other[0],next[1]-other[1]);if(before>8&&after>8)scale(after/before);}
    else spin((next[0]-old[0])*.008,(next[1]-old[1])*.008);
  });
  function end(e){pointers.delete(e.pointerId);if(!pointers.size)canvas.classList.remove('dragging');}
  canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);canvas.addEventListener('lostpointercapture',end);
  canvas.addEventListener('wheel',e=>{e.preventDefault();scale(e.deltaY<0?1.12:1/1.12);},{passive:false});
  canvas.addEventListener('keydown',e=>{
    const v={ArrowLeft:[-.22,0],ArrowRight:[.22,0],ArrowUp:[0,.17],ArrowDown:[0,-.17]}[e.key];
    if(v){e.preventDefault();spin(...v);}
    if(e.key==='+'||e.key==='-'){e.preventDefault();scale(e.key==='+'?1.15:1/1.15);}
  });
  if(typeof ResizeObserver==='function')new ResizeObserver(render).observe(canvas);
  return {show(m,cfg,amt,prepared){if(framedModel!==m){if(m.static){mesh=prepared?.mesh||meshBox(m,cfg,amt);frame=prepared?.frame||frameFor(mesh);}else{frame=motionFrame(m,cfg);mesh=meshBox(m,cfg,amt);}framedModel=m;}else if(!m.static)mesh=meshBox(m,cfg,amt);render();},spin,scale,top(){pitch=1.43;yaw=0;render();},reset(){pitch=.78;yaw=.7;zoom=1;render();}};
}

function sheetContours(sheet){
 return {holes:sheet.placed.flatMap(q=>circles(q)),polys:[...sheet.placed.flatMap(q=>cutoutPolys(q)),...sheet.placed.map(q=>q.p.points.map(([x,y])=>q.rot?[q.x+q.p.height-y,q.y+x]:[q.x+x,q.y+y]))]};
}
function dxfCut(sheet,bw,bh){
 const {holes,polys}=sheetContours(sheet),o=[];
 const push=(...a)=>o.push(...a);
 push(0,'SECTION',2,'HEADER',9,'$ACADVER',1,'AC1015',9,'$INSUNITS',70,4,9,'$MEASUREMENT',70,1,0,'ENDSEC',0,'SECTION',2,'ENTITIES');
 for(const [x,y,r] of holes)push(0,'CIRCLE',100,'AcDbEntity',8,0,100,'AcDbCircle',10,n3(x),20,n3(bh-y),30,0,40,n3(r));
 for(const poly of polys){
   push(0,'LWPOLYLINE',100,'AcDbEntity',8,0,100,'AcDbPolyline',90,poly.length,70,1);
   for(const [x,y] of poly)push(10,n3(x),20,n3(bh-y));
 }
 push(0,'ENDSEC',0,'EOF');
 return o.join('\r\n')+'\r\n';
}
function pdfCut(sheet,bw,bh){
 const mm=72/25.4, a=x=>n3(x*mm), b=y=>a(bh-y), cr=.5522847498;
 const {holes,polys}=sheetContours(sheet), stream=['0 G','0.28 w'];
 for(const [x,y,r] of holes){
   const d=r*cr;
   stream.push(a(x+r)+' '+b(y)+' m',[x+r,y-d,x+d,y-r,x,y-r,x-d,y-r,x-r,y-d,x-r,y,x-r,y+d,x-d,y+r,x,y+r,x+d,y+r,x+r,y+d,x+r,y].reduce((acc,v,i)=>acc+(i%2?b(v):a(v))+(i%6===5?' c\n':' '),'')+'h S');
 }
 for(const poly of polys)stream.push(poly.map(([x,y],i)=>a(x)+' '+b(y)+(i?' l':' m')).join('\n')+'\nh S');
 const data=stream.join('\n')+'\n', objs=['<< /Type /Catalog /Pages 2 0 R >>','<< /Type /Pages /Count 1 /Kids [3 0 R] >>','<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+a(bw)+' '+a(bh)+'] /Resources << >> /Contents 4 0 R >>','<< /Length '+data.length+' >>\nstream\n'+data+'endstream'];
 let pdf='%PDF-1.4\n', offsets=[];
 objs.forEach((obj,i)=>{offsets.push(pdf.length);pdf+=(i+1)+' 0 obj\n'+obj+'\nendobj\n';});
 const at=pdf.length;
 return pdf+'xref\n0 5\n0000000000 65535 f \n'+offsets.map(x=>String(x).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n'+at+'\n%%EOF\n';
}
