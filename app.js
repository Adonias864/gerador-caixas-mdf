const $=id=>document.getElementById(id);
const inputs={};
const modelDefault={...base,lid:'built'};
const dimKeys=['l','w','h'];
let measureUnit='cm',dimMode='outer',layout='packed';
const unitFactor=k=>k==='minf'?1:measureUnit==='in'?25.4:10;
const unitName=()=>measureUnit==='in'?'pol.':'cm';
const showLength=n=>Number((n/unitFactor('l')).toFixed(6)).toLocaleString('pt-BR',{maximumFractionDigits:6});
function addField(parent,id,title){
  const label=document.createElement('label'), l=limits[id];
  label.htmlFor=id;label.textContent=title;
  const wrap=document.createElement('span');wrap.className='field';
  const input=document.createElement('input');input.id=id;input.type='number';input.inputMode='decimal';input.min=l[0]/unitFactor(id);input.max=l[1]/unitFactor(id);input.step='any';input.defaultValue=modelDefault[id]/unitFactor(id);
  const unit=document.createElement('span');unit.className='unit';unit.textContent=id==='minf'?'':unitName();unit.setAttribute('aria-hidden','true');
  wrap.append(input,unit);label.append(wrap);$(parent).append(label);inputs[id]=input;
}
[['external','l','Largura'],['external','w','Profundidade'],['external','h','Altura'],['material','t','Espessura MDF'],['clearance','clear','Folga lateral'],['skirtwrap','skirt','Altura da saia'],['hcwrap','hclear','Folga do eixo'],['overwrap','over','Avanço frontal'],['fingerwrap','finger','Largura do dente'],['minfwrap','minf','Mín. de segmentos'],['board','bw','Largura da chapa'],['board','bh','Altura da chapa'],['advanced','k','Largura de corte'],['advanced','gap','Espaço entre peças']].forEach(x=>addField(...x));
for(const [id,types] of [['lid',lidTypes],['join',joinTypes]]){
  for(const [value,item] of Object.entries(types)){
    const o=document.createElement('option');o.value=value;o.textContent=Array.isArray(item)?item[0]:item;
    o.defaultSelected=value===modelDefault[id];$(id).append(o);
  }
}
const joinNotes={
  normal:'Dentes médios no encontro das paredes. Fundo colado por baixo.',
  fine:'Dentes menores e em maior quantidade, respeitando a espessura.',
  wide:'Dentes maiores e em menor quantidade para facilitar a montagem.',
  glue:'Paredes de corte reto: as duas laterais entram entre a frente e a traseira.',
  custom:'A largura indicada é ajustada para distribuir os dentes; o número mínimo é por quina.',
  brace:'Corte reto com quatro reforços internos de MDF para colar nos cantos.'
};
const lidMount={
  flat:'A tampa fica solta sobre a caixa.',
  fit:'Centralize e cole a peça menor na face interna da tampa.',
  hinge:'Monte as ferragens próprias para sua espessura na traseira. Marque os furos conforme a dobradiça.',
  slide:'Cole os apoios na parte interna, alinhados com o topo das paredes. Cole as guias verticais no topo das laterais, as pestanas por cima e o batente atrás. Teste a passagem da tampa antes de colar.',
  cap:'Monte as quatro saias e cole na face de baixo da tampa. Use a caixa aberta para conferir a folga antes de a cola secar.',
  built:'Coloque as linguetas da tampa nos dois furos antes de fechar as laterais. Não cole as linguetas: elas são o eixo. Confira a rotação antes de colar a caixa.'
};
let cfg={...modelDefault};
try{
 const saved=JSON.parse(localStorage.getItem('mdf-box-v1')||'{}');
 for(const k of Object.keys(inputs))if(typeof saved[k]==='number'&&Number.isFinite(saved[k]))cfg[k]=saved[k];
 if(Object.hasOwn(lidTypes,saved.lid))cfg.lid=saved.lid;
 if(Object.hasOwn(joinTypes,saved.join))cfg.join=saved.join;
}catch{}
for(const [k,f] of Object.entries(inputs))f.value=cfg[k]/unitFactor(k);
try{const saved=JSON.parse(localStorage.getItem('mdf-box-v1')||'{}');$('restSides').checked= saved.lidRimVersion===2 ? !!saved.restSides : true;$('frontTab').checked=!!saved.frontTab;}catch{}
$('lid').value=cfg.lid;$('join').value=cfg.join;
let sheets=[],index=0,view='iso',model=null,lastLid=null;
function previewCut(sheet){
 const {bw,bh}=cfg;
 return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Peças na chapa de corte" viewBox="-6 -6 '+(bw+12)+' '+(bh+12)+'">'+
 '<rect width="'+bw+'" height="'+bh+'" rx="2" fill="#fdf4e3" stroke="#b6a58a" stroke-width="0.7"/>'+
 sheet.placed.map((q,i)=>{
   const sz=Math.min(10,q.width/(q.p.label.length*.59+2),q.height*.36);
   const fill='#eadcc5';
   return '<path d="'+pathD(q)+'" fill="'+fill+'" stroke="#294f8c" stroke-width=".45"/>'+circles(q).map(([x,y,r])=>'<circle cx="'+n3(x)+'" cy="'+n3(y)+'" r="'+n3(r)+'" fill="#fdf4e3" stroke="#bf3744" stroke-width=".55"/>').join('')+'<text x="'+n3(q.x+q.width/2)+'" y="'+n3(q.y+q.height/2)+'" text-anchor="middle" dominant-baseline="middle" font-size="'+n3(sz)+'" fill="#172e30" font-weight="650">'+q.p.label+'</text>';
 }).join('')+'</svg>';
}
const boxViewer=initBoxView($('boxView'));
function displayFields(c){
 const d=innerDelta(c);
 for(const [k,f] of Object.entries(inputs)){
   if(k!=='minf'){
     f.min='';f.max='';
     f.parentElement.querySelector('.unit').textContent=unitName();
   }
   const raw=c[k]-(dimMode==='inner'&&dimKeys.includes(k)?d[dimKeys.indexOf(k)]:0);
   f.value=Number.isFinite(raw)?+(raw/unitFactor(k)).toFixed(7):'';
 }
}
function updateModel(){
 const amt=Number($('lidAngle').value), hinged=['hinge','built'].includes(cfg.lid);
 $('lidMotionLabel').textContent=hinged?'Abertura da tampa':cfg.lid==='slide'?'Deslizamento da tampa':'Elevação da tampa (vista desmontada)';
 $('lidValue').value=amt+(hinged?'°':'%');
 $('lidAngle').setAttribute('aria-valuetext',amt+(hinged?' graus':' por cento'));
 if(model&&view==='iso')boxViewer.show(model,cfg,amt);
}
$('lidAngle').addEventListener('input',updateModel);
$('left3d').onclick=()=>boxViewer.spin(-.30,0);
$('right3d').onclick=()=>boxViewer.spin(.30,0);
$('in3d').onclick=()=>boxViewer.scale(1.16);
$('out3d').onclick=()=>boxViewer.scale(1/1.16);
$('reset3d').onclick=()=>boxViewer.reset();$('top3d').onclick=()=>boxViewer.top();
function render(){
 const showModel=view==='iso'&&!!model;
 $('viewTitle').textContent=view==='cut'?'Peças na chapa':'Caixa montada';
 $('modelWrap').hidden=!showModel;$('preview').hidden=showModel;
 $('preview').innerHTML=sheets.length&&view==='cut'?previewCut(sheets[index]):'';
 $('hingeNote').hidden=!['hinge','built'].includes(cfg.lid);
 $('hingeNote').textContent=cfg.lid==='built'?'Sem ferragens. O furo mantém uma margem geométrica de pelo menos 1,49× a espessura até qualquer recorte. Faça um teste físico antes de cortar a caixa.':'Dobradiças externas ilustrativas. As ferragens não fazem parte do SVG.';
 $('stageBadge').textContent=lidTypes[cfg.lid][0];if(showModel)updateModel();
 $('stats').textContent=editing?'Atualizando medidas…':sheets.length?model.pieces.length+' peças • '+sheets.length+(sheets.length===1?' chapa':' chapas')+' • '+[cfg.l,cfg.w,cfg.h].map(showLength).join(' × ')+' '+unitName():'';
 $('sheets').hidden=!sheets.length;
 $('page').textContent=sheets.length?'Chapa '+(index+1)+' de '+sheets.length:'';
 $('prev').disabled=index===0;$('next').disabled=index>=sheets.length-1;
 for(const id of ['download','dxf','pdf'])$(id).disabled=editing||!sheets.length;
 $('download').textContent=sheets.length>1?'Baixar SVG desta chapa':'Baixar SVG';
 document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===view)));
}
let refreshTimer=null,editing=false;
function scheduleRefresh(){clearTimeout(refreshTimer);editing=true;$('stats').textContent='Atualizando medidas…';for(const id of ['download','dxf','pdf'])$(id).disabled=true;refreshTimer=setTimeout(()=>refresh(),220);}
function refresh(resetIndex=true){
 clearTimeout(refreshTimer);refreshTimer=null;editing=false;
 cfg={lid:$('lid').value,join:$('join').value,lidRimVersion:2,restSides:$('restSides').checked,frontTab:$('frontTab').checked};
 $('integratedOptions').hidden=cfg.lid!=='built';
 for(const [k,el] of Object.entries(inputs))cfg[k]=el.valueAsNumber*unitFactor(k);
 const d=innerDelta(cfg);
 if(dimMode==='inner')dimKeys.forEach((k,i)=>cfg[k]+=d[i]);
 for(const k of Object.keys(inputs))if(Number.isFinite(cfg[k]))cfg[k]=+cfg[k].toFixed(3);
 $('dimHelp').textContent=dimMode==='outer'?'Medidas da caixa fechada, sem contar ferragens externas nem avanço da tampa.':'Vão interno nominal. Trilhos e reforços podem ocupar parte desse espaço.';
 $('customFields').hidden=cfg.join!=='custom';
 $('hcwrap').hidden=$('overwrap').hidden=cfg.lid!=='built';
 document.querySelectorAll('[data-unit],[data-dim],[data-layout]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.unit===measureUnit||b.dataset.dim===dimMode||b.dataset.layout===layout)));
 const hasClear=['fit','slide','cap','built'].includes(cfg.lid);
 $('clearance').hidden=!hasClear;$('skirtwrap').hidden=cfg.lid!=='cap';$('lidFields').hidden=!hasClear;
 const rotates=['hinge','built'].includes(cfg.lid);
 if(lastLid!==cfg.lid){$('lidAngle').max=rotates?105:100;$('lidAngle').value=rotates?70:cfg.lid==='slide'?48:0;lastLid=cfg.lid;}
 $('lidInfo').textContent=lidTypes[cfg.lid][1];
 $('joinInfo').textContent=['normal','fine','wide','custom'].includes(cfg.join)?'Dentes complementares nas quinas e nas quatro bordas do fundo.':joinNotes[cfg.join];
 $('assembly').innerHTML='<b>Montagem:</b> '+(cfg.lid==='built'||['normal','fine','wide','custom'].includes(cfg.join)?'Alinhe os dentes das paredes com os do fundo e confira os encaixes antes de colar. ':'Monte as paredes e cole o fundo por baixo. ')+lidMount[cfg.lid]+' O SVG não inclui textos nem ferragens. Importe em tamanho real e teste num retalho antes do corte completo.';
 let error='';
 try{
   if(!hasClear&&!Number.isFinite(cfg.clear))cfg.clear=base.clear;
   model=create(cfg);sheets=arrange(model.pieces,cfg.bw,cfg.bh,cfg.gap,layout==='logical');
   if(resetIndex||index>=sheets.length)index=0;
   try{localStorage.setItem('mdf-box-v1',JSON.stringify(cfg));}catch{}
 }catch(e){model=null;sheets=[];index=0;error=e.message.startsWith(limits.minf[2]+':')?e.message.replace(' mm.','.') : e.message.replace(/entre ([\d.]+) e ([\d.]+) mm\./g,(_,a,b)=>'entre '+showLength(+a)+' e '+showLength(+b)+' '+unitName()+'.').replace('2,5 mm','0,25 cm');}
 $('error').textContent=error;$('error').hidden=!error;
 render();
}
$('settings').addEventListener('submit',e=>e.preventDefault());
$('settings').addEventListener('input',scheduleRefresh);
$('settings').addEventListener('reset',e=>{
 e.preventDefault();measureUnit='cm';dimMode='outer';layout='packed';
 displayFields(modelDefault);$('restSides').checked=true;$('frontTab').checked=false;$('lid').value=modelDefault.lid;$('join').value=modelDefault.join;refresh();
});
document.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>{if(measureUnit!==b.dataset.unit){measureUnit=b.dataset.unit;displayFields(cfg);refresh(false);}});
document.querySelectorAll('[data-dim]').forEach(b=>b.onclick=()=>{if(dimMode!==b.dataset.dim){dimMode=b.dataset.dim;displayFields(cfg);refresh(false);}});
document.querySelectorAll('[data-layout]').forEach(b=>b.onclick=()=>{layout=b.dataset.layout;view='cut';refresh();});
$('prev').onclick=()=>{if(index>0){index--;render();}};
$('next').onclick=()=>{if(index+1<sheets.length){index++;render();}};
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{view=b.dataset.view;render();});
function exportCut(ext,fn,type){
 if(editing||!sheets.length)return;
 const a=document.createElement('a'),blob=new Blob([fn(sheets[index],cfg.bw,cfg.bh)],{type});
 const url=URL.createObjectURL(blob);a.href=url;
 a.download='caixa-mdf-'+[cfg.l,cfg.w,cfg.h].map(n=>n/10).join('x')+'cm'+'-'+cfg.lid+'-'+cfg.join+'-chapa-'+(index+1)+'.'+ext;
 document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200);
}
$('download').onclick=()=>exportCut('svg',svgCut,'image/svg+xml');
$('dxf').onclick=()=>exportCut('dxf',dxfCut,'application/dxf');
$('pdf').onclick=()=>exportCut('pdf',pdfCut,'application/pdf');
refresh();
