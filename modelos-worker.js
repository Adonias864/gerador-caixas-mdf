'use strict';
importScripts('modelos-geometry.js?v=16.4','modelos-render.js?v=16.3');
self.onmessage=event=>{
 try{
   const cfg=event.data,result=generate(cfg);
   let prepared=null;
   try{const mesh=meshBox(result,{...cfg,lid:'fit'},0);prepared={mesh,frame:frameFor(mesh)};}catch{}
   // Functions cannot be cloned; serialize the three affine basis vectors.
   for(const p of result.panels){const o=p.map([0,0],0),basis=(q,z)=>p.map(q,z).map((n,i)=>n-o[i]);p.mapBasis=[o,basis([1,0],0),basis([0,1],0),basis([0,0],1)];delete p.map;}
   self.postMessage({result,prepared});
 }catch(e){self.postMessage({error:e.message||'Erro ao gerar o modelo.'});}
};