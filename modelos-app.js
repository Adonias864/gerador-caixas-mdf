'use strict';
const $=id=>document.getElementById(id), viewer=initBoxView($('boxView'));
const icons=['▱','▰','◯','◩','▤','▥','▭','▣','◧','⌂','A','8','▦','◉','♥','♡'];
const entries=Object.entries(modelInfo);
let selected=Object.hasOwn(modelInfo,new URLSearchParams(location.search).get('modelo'))?new URLSearchParams(location.search).get('modelo'):'tray',index=0,view='iso',dimMode='outer',model=null,sheets=[],cfg=null;
const fields={};
// UI in centimetres; the geometry and export pipeline retain millimetres.
const fieldScale=key=>['N','M'].includes(key)?1:10;
const toCm=n=>Number((n/10).toFixed(5));
const formatCm=n=>toCm(n).toLocaleString('pt-BR',{maximumFractionDigits:5});
function f(parent,key,label,def,min,max,step='any'){const l=document.createElement('label');l.textContent=label;const wrapper=document.createElement('span');wrapper.className='field';const el=document.createElement('input');const scale=fieldScale(key);Object.assign(el,{type:'number',id:key,value:def/scale,min:min/scale,max:max/scale,step:step==='any'?'any':step/scale,inputMode:'decimal'});const u=document.createElement('span');u.className='unit';u.textContent=['N','M'].includes(key)?'':'cm';wrapper.append(el,u);l.append(wrapper);$(parent).append(l);fields[key]=el;return l;}
const labs={};for(const [key,label,def,min,max] of [['L','Largura',180,30,1000],['W','Profundidade',140,30,1000],['H','Altura',80,12,1000]])labs[key]=f('dims',key,label,def,min,max);
for(const [key,label,def,min,max] of [['N','Colunas',3,1,36],['M','Fileiras',3,1,9]])labs[key]=f('other',key,label,def,min,max,1);
for(const [key,label,def,min,max] of [['sideH','Altura lateral',37,12,900],['tooth','Largura dos dentes (alvo)',10,3,100],['heart','Largura do coração (0 = sem)',28,0,400],['rim','Avanço do disco',6,1.5,60],['web','Faixa interna do anel',6,1.5,60],['staveGap','Vão entre aduelas',.3,0,8]])labs[key]=f('other',key,label,def,min,max);
const symbol=document.createElement('label');symbol.textContent='Caractere';const symbolSelect=document.createElement('select');symbolSelect.id='character';symbol.append(symbolSelect);$('other').append(symbol);
const topLabel=document.createElement('label');topLabel.className='check';const topInput=document.createElement('input');topInput.type='checkbox';topInput.id='top';topLabel.append(topInput,document.createTextNode(' Tampa removível'));$('other').append(topLabel);
for(const [key,label,def,min,max] of [['t','Espessura MDF',3,1.5,12],['clear','Folga',.4,0,3],['k','Kerf',0,0,.9],['gap','Espaço entre peças',4,2,12]])labs[key]=f('materialFields',key,label,def,min,max);
for(const [key,label,def,min,max] of [['bw','Largura da chapa',400,45,1200],['bh','Altura da chapa',400,45,1200]])f('sheetFields',key,label,def,min,max);
for(const [i,[kind,[name]]] of entries.entries()){let b=document.createElement('button');b.className='model-card';b.type='button';b.dataset.kind=kind;let icon=document.createElement('span');icon.textContent=icons[i];b.append(icon,document.createTextNode(name));b.onclick=()=>{if(kind!==selected)choose(kind);};$('modelList').append(b)}
function defaults(kind){return {L:kind==='romantic'?220:kind==='decor'?180:['letters','numbers'].includes(kind)?210:kind==='hinge'?90:180,W:kind==='romantic'?160:kind==='decor'?240:['letters','numbers'].includes(kind)?260:kind==='round'?180:kind==='hinge'?75:140,H:kind==='romantic'?80:kind==='decor'?60:kind==='hinge'?35:kind==='divider'?42:kind==='bird'?130:80,t:3,clear:.4,k:0,gap:4,bw:400,bh:400,N:kind==='round'?12:kind==='hinge'?5:3,M:3,sideH:kind==='romantic'?65:37,tooth:10,heart:28,rim:6,web:6,staveGap:.3};}
function choose(kind,restore=false){selected=kind;dimMode='outer';const d=defaults(kind);for(const [k,el] of Object.entries(fields))if(restore||['L','W','H','N','M','sideH','tooth','heart','rim','web','staveGap'].includes(k))el.value=d[k]/fieldScale(k);$('kindTitle').textContent=modelInfo[kind][0];$('kindDesc').textContent=modelInfo[kind][1];$('stageBadge').textContent=modelInfo[kind][0];document.querySelectorAll('[data-kind]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===kind)));labs.N.hidden=!['round','hinge','divider','carrier','toolbox'].includes(kind);labs.M.hidden=kind!=='divider';for(const key of ['sideH','tooth'])labs[key].hidden=!['decor','romantic'].includes(kind);labs.heart.hidden=kind!=='decor';for(const key of ['rim','web','staveGap'])labs[key].hidden=kind!=='round';labs.clear.hidden=['decor','romantic'].includes(kind);labs.H.firstChild.textContent=kind==='decor'?'Altura total':kind==='round'?'Altura do corpo':'Altura';labs.N.firstChild.textContent=kind==='round'?'Aduelas':kind==='hinge'?'Orelhas':kind==='toolbox'?'Divisória (1=sem, 2=com)':kind==='carrier'?'Compartimentos':'Colunas';fields.N.min=kind==='round'?8:kind==='hinge'?3:1;fields.N.max=kind==='round'?36:kind==='hinge'?11:kind==='toolbox'?2:9;if(kind==='toolbox')fields.N.value=2;symbol.hidden=!['letters','numbers'].includes(kind);symbolSelect.replaceChildren(...Array.from(kind==='numbers'?'0123456789':'ABCDEFGHIJKLMNOPQRSTUVWXYZ',ch=>{let o=document.createElement('option');o.value=o.textContent=ch;return o}));if(kind==='numbers')symbolSelect.value='8';topLabel.hidden=!['letters','numbers','round'].includes(kind);topInput.checked=kind==='round';labs.W.hidden=kind==='round';labs.L.firstChild.textContent=kind==='round'?'Diâmetro':'Largura';$('motion').value=0;index=0;showDimensionValues({...rawData(),H:d.H,L:d.L,W:d.W,sideH:d.sideH});refresh();}
function rawData(){const data=Object.fromEntries(Object.entries(fields).map(([id,el])=>[id,Number((el.valueAsNumber*fieldScale(id)).toFixed(6))]));if(selected==='round')data.W=data.L;return{...data,kind:selected,character:symbolSelect.value,top:!topLabel.hidden&&topInput.checked};}
function data(){return geometryDimensions(rawData(),dimMode);}
function showDimensionValues(c){const d=dimensionValues(c,dimMode);for(const k of ['L','W','H','sideH'])if(Number.isFinite(d[k]))fields[k].value=+(d[k]/fieldScale(k)).toFixed(7);}
function switchDimension(mode){if(mode===dimMode||mode==='inner'&&!dimensionProfile(rawData()).allowInternal)return;const c=data();if(![c.L,c.W,c.H].every(Number.isFinite)){$('error').hidden=false;$('error').textContent='Informe dimensões válidas antes de trocar a referência.';return;}dimMode=mode;showDimensionValues(c);refresh();}
$('outerDim').onclick=()=>switchDimension('outer');$('innerDim').onclick=()=>switchDimension('inner');
function refreshDimensionLabels(){const p=dimensionProfile(rawData()),internal=dimMode==='inner'&&p.allowInternal,k=selected;const ref=internal?'interna':'externa';$('dimTabs').hidden=!p.allowInternal;$('outerDim').setAttribute('aria-pressed',String(!internal));$('innerDim').setAttribute('aria-pressed',String(internal));$('dimBasis').textContent=p.note;labs.L.firstChild.textContent=k==='round'?'Diâmetro '+(internal?'interno':'externo'):k==='hinge'?'Comprimento da base':'Largura '+ref;labs.W.firstChild.textContent=k==='hinge'?'Largura de referência':'Profundidade '+ref;labs.H.firstChild.textContent=k==='hinge'?'Altura limite':k==='bird'?(internal?'Altura interna nominal':'Altura externa do corpo'):'Altura '+ref;labs.sideH.firstChild.textContent=(k==='romantic'?'Altura das quinas ':'Altura lateral ')+ref;}
function dimSummary(){const box=$('dimReadout'),exportBox=$('exportDimensions');box.replaceChildren();if(!model){box.hidden=true;exportBox.hidden=true;return;}box.hidden=false;for(const line of measureLabel(cfg,model)){const div=document.createElement('div');div.textContent=line;box.append(div);}if(model.lowProfile){const note=document.createElement('div');note.className='hint';note.textContent=model.lowProfileMode==='detail'?'Vazados detalhados adaptados à altura, preservando os motivos originais e as pontes de MDF.':'Vazados simplificados por falta de espaço para detalhes. Aumente a altura para recuperar o desenho completo.';box.append(note);}exportBox.hidden=!['decor','romantic'].includes(selected);if(['decor','romantic'].includes(selected)){const d=decorDimensions(model),fmt=a=>a.map(formatCm).join(' × ')+' cm';exportBox.textContent='Medidas nominais do corte: fundo completo '+fmt(d.floor)+'; vão interno após montagem '+fmt(d.inner.slice(0,2))+'. O contorno com dentes é maior que o vão livre. Importe o SVG em escala 100% (mm).';}}
// Enlarged assembly details use the same nominal polygons as the actual cut parts.
function detailBox(model){
 const el=$('joinDetails'),body=$('joinDetailContent');el.hidden=true;body.innerHTML='';if(!model)return;
 const pick=prefix=>{const i=model.pieces.findIndex(p=>p.label.startsWith(prefix));return i>=0?model.panels[i]:null;};
 const fmt=formatCm;
 const b=p=>[Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];
 const rects=p=>p.cutouts.filter(q=>q.length===4);
 const path=(p,fill,stroke='#694d31')=>'<path d="'+polyD(p)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width=".65" vector-effect="non-scaling-stroke"/>';
 const svg=(p,box,markup,flip=false)=>{let [x,y,X,Y]=box;let v=flip?[x,-Y,X-x,Y-y]:[x,y,X-x,Y-y];return '<svg class="join-diagram" xmlns="http://www.w3.org/2000/svg" viewBox="'+v.join(' ')+'" aria-label="'+p+'">'+(flip?'<g transform="scale(1,-1)">'+markup+'</g>':markup)+'</svg>';};
 const drawPoly=(p,fill='#e9d9be')=>path(p.poly,fill)+p.cutouts.map(q=>path(q,'#fff','#a42645')).join('');
 const card=(title,graphic,desc)=>'<div class="join-card"><strong>'+title+'</strong>'+graphic+'<p>'+desc+'</p></div>';
 if(selected==='round'&&cfg.top){
  const lid=pick('Tampa removível'),handle=pick('Puxador arredondado');if(!lid||!handle)return;
  const slots=rects(lid),extent=b(slots.flat()),bb=b(handle.poly),pad=Math.max(3,model.t*1.5),cx=(extent[0]+extent[2])/2,cy=(extent[1]+extent[3])/2,half=Math.max((extent[2]-extent[0])/2+pad,12),hh=Math.max(8,model.t*2.5);
  el.hidden=false;body.innerHTML='<p class="join-intro">Os rasgos estão na tampa maior. O disco-guia menor, colado por baixo, fica sem rasgos e cobre a ponta dos dentes.</p><div class="join-grid">'+card('Centro da tampa maior (ampliado)',svg('Rasgos do puxador ampliados', [cx-half,cy-hh,cx+half,cy+hh],path(lid.poly,'#e9d9be')+slots.map(q=>path(q,'#9f2846','#64142b')).join('')),slots.length+' rasgo(s) de '+slots.map(q=>{const a=b(q);return fmt(a[2]-a[0])+' × '+fmt(a[3]-a[1])+' cm';}).join(' e ')+'.')+card('Puxador: dentes de encaixe',svg('Puxador inteiro com dentes', [bb[0]-pad,bb[1]-pad,bb[2]+pad,bb[3]+pad],drawPoly(handle),true),'As linguetas inferiores entram nos rasgos e atravessam somente a espessura de '+fmt(model.t)+' cm da tampa.')+'</div>';
 }else if(selected==='carrier'){
  const center=pick('Divisória com alça');if(!center)return;const slots=rects(center);if(!slots.length)return;const ranges=slots.map(q=>b(q)),t=model.t,bb=b(center.poly),pad=Math.max(4,t*1.5);
  const levels=[...new Set(ranges.map(q=>q[1]))].sort((a,b)=>a-b).map(y=>ranges.find(q=>q[1]===y));
  const lowColor='#176da0',highColor='#ce7722',isBack=q=>levels.findIndex(a=>Math.abs(a[1]-q[1])<1e-6)%2===0,color=q=>isBack(b(q))?lowColor:highColor;
  const topY=levels.at(-1)[3]+t,botY=Math.max(0,levels[0][1]-t),side=Math.max(12,t*5),wood='#e9d9be';
  const rect=(x,y,w,h,fill)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="'+fill+'" stroke="#60472f" stroke-width=".5" vector-effect="non-scaling-stroke"/>';
  const cross=rect(0,botY,t,topY-botY,wood)+levels.map(q=>rect(isBack(q)?-side:0,q[1],side+t,q[3]-q[1],isBack(q)?lowColor:highColor)).join('');
  const rangeText=rows=>rows.map(q=>fmt(q[1])+'–'+fmt(q[3])+' cm').join(' e ');
  el.hidden=false;body.innerHTML='<p class="join-intro">A parede central tem '+fmt(t)+' cm de espessura. Cada separador é fixado em dois pontos: perto da base e da borda superior. Os quatro rasgos alternam os dentes das duas faces, sem sobreposição.</p><div class="join-grid">'+card('Parede central vista de frente',svg('Quatro rasgos alternados por encontro',[bb[0]-pad,bb[1]-pad,bb[2]+pad,bb[3]+pad],drawPoly(center)+slots.map(q=>path(q,color(q))).join(''),true),'<span class="join-key low"></span> Dentes do lado traseiro &ensp; <span class="join-key high"></span> Dentes do lado dianteiro')+card('Corte lateral de um encontro',svg('Dois dentes de cada lado em alturas diferentes',[-side-pad,botY-pad,side+t+pad,topY+pad],cross,true),'Traseira: '+rangeText(levels.filter(isBack))+'; dianteira: '+rangeText(levels.filter(q=>!isBack(q)))+' acima do piso. Cada dente atravessa '+fmt(t)+' cm em sua própria posição.')+'</div>';

 }
}
function cutPreview(sheet){let {bw,bh}=cfg;return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-5 -5 '+(bw+10)+' '+(bh+10)+'" role="img" aria-label="Peças na chapa"><rect width="'+bw+'" height="'+bh+'" fill="#fff4df" stroke="#a89b84" stroke-width=".6"/>'+sheet.placed.map(q=>{const sz=Math.max(1.8,Math.min(8,q.width/(q.p.label.length*.57+1),q.height*.26));return '<path d="'+pathD(q)+'" fill="#e9d9be" stroke="#31558d" stroke-width=".45"/>'+cutoutPolys(q).map(p=>'<path d="'+polyD(p)+'" fill="'+(['round','carrier'].includes(selected)&&p.length===4?'#f4b2b4':'#fff4df')+'" stroke="#bc3749" stroke-width=".55"/>').join('')+circles(q).map(([x,y,r])=>'<circle cx="'+n3(x)+'" cy="'+n3(y)+'" r="'+n3(r)+'" fill="#fff4df" stroke="#bc3749" stroke-width=".45"/>').join('')+'<text x="'+n3(q.x+q.width/2)+'" y="'+n3(q.y+q.height/2)+'" text-anchor="middle" font-size="'+sz+'" dominant-baseline="middle" font-weight="700" fill="#223747">'+q.p.label+'</text>';}).join('')+'</svg>'}
function updateMotion(){if(!model||view!=='iso')return;const value=+$('motion').value;const c={...cfg,lid:model.motion==='slide'?'slide':model.motion==='flap'?'flap':'fit',w:model.w,t:cfg.t,clear:cfg.clear};$('motionValue').textContent=value+(['flap','leaf'].includes(model.motion)?'°':'%');viewer.show(model,c,value,preparedMesh);}
function render(){let valid=!!model,iso=view==='iso'&&valid;$('viewTitle').textContent=view==='iso'?'Modelo montado':'Peças na chapa';$('preview').hidden=iso;$('modelWrap').hidden=!iso;$('preview').innerHTML=valid&&view==='cut'?cutPreview(sheets[index]):'';$('stats').textContent=isUpdating?'Atualizando medidas…':valid?`${model.pieces.length} peças • ${sheets.length} ${sheets.length===1?'chapa':'chapas'} • Externas: ${modelBounds(model).map(formatCm).join(' × ')} cm`:'';$('page').textContent=sheets.length?`Chapa ${index+1} de ${sheets.length}`:'';$('prev').disabled=index===0;$('next').disabled=index>=sheets.length-1;for(const id of ['download','dxf','pdf'])$(id).disabled=!valid||isUpdating;$('sheets').hidden=!valid;$('assembly').textContent=valid?'Montagem: '+model.hint+' Os cortes não incluem textos.':'';document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));if(valid){$('motionField').hidden=model.motion==='none';$('motionLabel').textContent=model.motion==='slide'?'Abrir gaveta':model.motion==='flap'?'Abrir aba':model.motion==='leaf'?'Abrir dobradiça':'Elevar tampa';$('motion').max=model.motion==='flap'?90:model.motion==='leaf'?180:100;if(iso)updateMotion();}}
// Keep editing responsive: coalesce keystrokes, cancel stale geometry requests,
 // and run the expensive decorative-model calculations off the UI thread.
 let updateTimer=null,activeWorker=null,requestId=0,isUpdating=false,lastKey=null,preparedMesh=null;
 function stopWorker(){if(activeWorker){activeWorker.terminate();activeWorker=null;}}
 function pending(){isUpdating=true;$('stats').textContent='Atualizando medidas…';for(const id of ['download','dxf','pdf'])$(id).disabled=true;}
 function scheduleRefresh(){clearTimeout(updateTimer);requestId++;stopWorker();pending();updateTimer=setTimeout(refresh,320);}
 function refresh(){
   clearTimeout(updateTimer);updateTimer=null;stopWorker();const id=++requestId;
   const nextCfg=data(), mode=dimMode, requested=mode==='inner'?rawData():null,layout=$('layout').value==='logical',kind=selected;
   const key=JSON.stringify([nextCfg,mode,layout]);refreshDimensionLabels();
   if(model&&key===lastKey){isUpdating=false;render();return;}
   pending();
   const finish=(created,prepared,error)=>{
     if(id!==requestId)return;
     cfg=nextCfg;isUpdating=false;preparedMesh=null;
     try{
       if(error)throw Error(error);
       if(!created)throw Error('Não foi possível gerar o modelo.');
       if(['decor','romantic'].includes(kind)){const actual=decorDimensions(created),expected=dimensionValues(cfg,'inner');const target=requested?[requested.L,requested.W,requested.H,requested.sideH]:[expected.L,expected.W,expected.H,expected.sideH];if([...actual.inner,kind==='romantic'?cfg.sideH-cfg.t:actual.sideH].some((x,i)=>Math.abs(x-target[i])>.001))throw Error('Medidas internas não conferem com as peças geradas. Confira os parâmetros antes de cortar.');}
       const arranged=arrange(created.pieces,cfg.bw,cfg.bh,cfg.gap,layout);model=created;sheets=arranged;preparedMesh=prepared;index=0;lastKey=key;$('error').hidden=true;
     }catch(e){model=null;sheets=[];index=0;lastKey=null;$('error').hidden=false;$('error').textContent=e.message;}
     dimSummary();detailBox(model);render();
   };
   const local=()=>{if(id!==requestId)return;let result;try{result=generate(nextCfg);}catch(e){finish(null,null,e.message);return;}finish(result,null,null);};
   if(nextCfg.bw<45||nextCfg.bh<45||nextCfg.bw>1200||nextCfg.bh>1200||nextCfg.gap<2||nextCfg.gap>20||![nextCfg.bw,nextCfg.bh,nextCfg.gap].every(Number.isFinite)){finish(null,null,'Confira a chapa e o espaço entre peças.');return;}
   if(kind==='romantic'&&typeof Worker==='function'){
     try{
       const worker=new Worker('modelos-worker.js?v=16.5');activeWorker=worker;
       worker.onmessage=e=>{if(id!==requestId||activeWorker!==worker)return;stopWorker();const {result,prepared,error}=e.data;
         if(error){finish(null,null,error);return;}
         // Romantic panels use affine Cartesian mappings; restore only their
         // functions after structured cloning the validated cut polygons.
         for(const panel of result.panels){const [o,u,v,d]=panel.mapBasis;panel.map=([x,y],z)=>o.map((n,i)=>n+u[i]*x+v[i]*y+d[i]*z);delete panel.mapBasis;}
         finish(result,prepared,null);
       };
       worker.onerror=e=>{e.preventDefault();if(id!==requestId||activeWorker!==worker)return;stopWorker();setTimeout(local,0);};
       worker.postMessage(nextCfg);return;
     }catch{stopWorker();}
   }
   setTimeout(local,0);
 }
$('specialSettings').addEventListener('submit',e=>e.preventDefault());$('specialSettings').addEventListener('input',scheduleRefresh);$('specialSettings').addEventListener('change',scheduleRefresh);$('reset').onclick=()=>choose(selected,true);$('motion').oninput=updateMotion;$('prev').onclick=()=>{if(index>0){index--;view='cut';render();}};$('next').onclick=()=>{if(index<sheets.length-1){index++;view='cut';render();}};document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;render()});$('left3d').onclick=()=>viewer.spin(-.3,0);$('right3d').onclick=()=>viewer.spin(.3,0);$('in3d').onclick=()=>viewer.scale(1.16);$('out3d').onclick=()=>viewer.scale(1/1.16);$('reset3d').onclick=()=>viewer.reset();$('top3d').onclick=()=>viewer.top();
function download(ext,fn,type){if(!model||isUpdating)return;let url=URL.createObjectURL(new Blob([fn(sheets[index],cfg.bw,cfg.bh)],{type})),a=document.createElement('a');a.href=url;const d=['decor','romantic'].includes(selected)?decorDimensions(model):null;const filename=d?`mdf-bandeja${selected==='romantic'?'-romantica':''}-INT-${d.inner.slice(0,2).map(toCm).join("x")}-EXT-${d.floor.map(toCm).join("x")}-A-${toCm(d.outer[2])}cm`:`mdf-${selected}-${toCm(cfg.L)}x${toCm(cfg.W)}x${toCm(cfg.H)}cm`;a.download=`${filename}-chapa-${index+1}.${ext}`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);};$('download').onclick=()=>download('svg',svgCut,'image/svg+xml');$('dxf').onclick=()=>download('dxf',dxfCut,'application/dxf');$('pdf').onclick=()=>download('pdf',pdfCut,'application/pdf');
$('calibrate').onclick=()=>{
 const {t,k}=data();if(!Number.isFinite(t)||t<1.5||t>12||!Number.isFinite(k)||k<0||k>=t/2){$('error').hidden=false;$('error').textContent='Confira espessura e kerf antes de gerar o teste.';return;}
 const a=Math.max(14,5*t),gap=Math.max(5,2*t),w=3*a+4*gap,h=Math.max(18,5*t);const holes=[-.15,0,.15].map((d,i)=>translate(R(a,t+d),gap+i*(a+gap),(h-t-d)/2));
 // Solid test coupon and a loose male tongue; use the same kerf algorithm as production parts.
 const raw=[{id:'cupom',label:'Rasgos',p:R(w,h),cuts:holes},{id:'lingueta',label:'Lingueta',p:[[0,0],[a+2*gap,0],[a+2*gap,2*gap],[a+gap,2*gap],[a+gap,2*gap+2*t],[gap,2*gap+2*t],[gap,2*gap],[0,2*gap]],cuts:[]}];
 const parts=raw.map(q=>{const p=offset(orient(q.p),k/2),x=Math.min(...p.map(v=>v[0])),y=Math.min(...p.map(v=>v[1]));return{id:q.id,label:q.label,points:translate(p,-x,-y),cutouts:q.cuts.map(c=>translate(offset(orient(c),-k/2),-x,-y)),holes:[],width:Math.max(...p.map(v=>v[0]))-x,height:Math.max(...p.map(v=>v[1]))-y}});
 const bw=w+12,bh=h+2*gap+2*t+18,sheet=arrange(parts,bw,bh,4,true)[0],url=URL.createObjectURL(new Blob([svgCut(sheet,bw,bh)],{type:'image/svg+xml'})),link=document.createElement('a');link.href=url;link.download=`teste-encaixe-mdf-${toCm(t)}cm.svg`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
};choose(selected,true);
const preset=new URLSearchParams(location.search);
if(['decor','romantic'].includes(selected)&&preset.get('medida')==='interna'){
 switchDimension('inner');
 for(const [key,param,min,max] of [['L','largura',30,950],['W','profundidade',30,950],['H','altura',12,950],['sideH','quinas',9,900]]){if(!preset.has(param))continue;const value=Number(preset.get(param).replace(',','.'))*(preset.get('unidade')==='cm'?10:1);if(value>=min&&value<=max)fields[key].value=value/fieldScale(key);}
 refresh();
}
