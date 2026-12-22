function sheetContours(sheet){
 return {holes:sheet.placed.flatMap(q=>circles(q)),polys:sheet.placed.map(q=>q.p.points.map(([x,y])=>q.rot?[q.x+q.p.height-y,q.y+x]:[q.x+x,q.y+y]))};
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
