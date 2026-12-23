'use strict';
const measuredKinds=new Set(['tray','toolbox','round','organizer','stack','carrier','tissue','drawer','flap','bird','decor']);
function dimensionProfile(c){
 const t=c.t,k=c.kind,clear=c.clear; let delta=[4*t,4*t,t],outerHeight=0,note='Altura interna medida do piso até a borda mais alta.';
 if(['tray','toolbox','organizer','carrier'].includes(k))note='Vão nominal sem divisórias; a altura interna refere-se à parede mais alta.';
 if(k==='stack'){outerHeight=t;note='A altura externa inclui as linguetas de empilhamento. A altura interna vai até a borda da parede.';}
 if(k==='tissue'){delta=[4*t,4*t,2*t];outerHeight=t;note='A altura externa inclui as linguetas que sobressaem à tampa; a interna vai até a face inferior da tampa.';}
 if(k==='drawer'){delta=[8*t+2*clear,6*t+clear,4*t+2*clear];note='Externas: gabinete completo. Internas: espaço útil dentro da gaveta, descontando paredes, fundo e folga.';}
 if(k==='flap'){delta=[4*t,6.5*t,t];note='Profundidade interna medida com a aba fechada. A altura é nominal até a borda alta.';}
 if(k==='bird')note='Medidas externas referem-se à base e ao corpo sem o telhado. Altura interna nominal na parede traseira; o telhado inclinado altera a altura útil.';
 if(k==='decor'){delta=[2*t,2*t,t];note='Internas: vão livre entre as faces das paredes. Externas: contorno completo incluindo o MDF. Altura total no topo da curva; altura lateral na borda reta.';}
 if(k==='round'){outerHeight=c.top?t+Math.max(14,4*t):0;note='Diâmetro interno entre as faces planas das aduelas; a abertura do anel é menor. A altura externa inclui a tampa e o puxador, se selecionados.';}
 if(['letters','numbers'].includes(k)){outerHeight=c.top?t:0;note='Dimensões externas da silhueta. A largura interna varia conforme o traço do caractere; a altura interna é indicada separadamente.';}
 if(k==='divider')note='Dimensões externas da grade; devem corresponder ao espaço interno da caixa onde será instalada.';
 if(k==='hinge')note='Medidas de referência das bases. A dimensão final da dobradiça aparece na prévia; não há volume interno.';
 return {delta,outerHeight,note,allowInternal:measuredKinds.has(k)};
}
function dimensionValues(c,mode){const p=dimensionProfile(c),k=c.kind,t=c.t;if(mode==='outer'||!p.allowInternal)return {...c,H:c.H+p.outerHeight};if(k==='round'){let n=Math.max(8,Math.min(36,Math.round(c.N))),r=c.rim;const d=2*((c.L/2-r)*Math.cos(Math.PI/n)-t);return{...c,L:d,W:d,H:c.H-2*t};}return{...c,L:c.L-p.delta[0],W:c.W-p.delta[1],H:c.H-p.delta[2],sideH:k==='decor'?c.sideH-t:c.sideH};}
function geometryDimensions(raw,mode){const p=dimensionProfile(raw),k=raw.kind,t=raw.t;let out={...raw};if(mode==='outer'||!p.allowInternal)out.H=raw.H-p.outerHeight;else if(k==='round'){const n=Math.max(8,Math.min(36,Math.round(raw.N)));out.L=2*((raw.L/2+t)/Math.cos(Math.PI/n)+raw.rim);out.W=out.L;out.H=raw.H+2*t;}else{out.L=raw.L+p.delta[0];out.W=raw.W+p.delta[1];out.H=raw.H+p.delta[2];if(k==='decor')out.sideH=raw.sideH+t;}if(k==='round')out.W=out.L;return out;}
function modelBounds(m){const low=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(const p of m.panels)for(const q of p.poly)for(const d of [0,m.t]){let v=p.map(q,d);for(let i=0;i<3;i++){low[i]=Math.min(low[i],v[i]);hi[i]=Math.max(hi[i],v[i]);}}return [hi[0]-low[0],hi[2]-low[2],hi[1]-low[1]];}
// Measure the assembled decor model from its actual panel faces, independently of entered dimensions.
function panelBounds(p,t){const pts=p.poly.flatMap(q=>[p.map(q,0),p.map(q,t)]);return [0,1,2].map(i=>[Math.min(...pts.map(v=>v[i])),Math.max(...pts.map(v=>v[i]))]);}
function decorDimensions(m){
 const by=Object.fromEntries(m.pieces.map((p,i)=>[p.label,panelBounds(m.panels[i],m.t)]));
 const left=by['Lateral esquerda'],right=by['Lateral direita'],rear=by['Traseira curva'],front=by['Frente curva'],floor=by['Fundo dentado'];
 if(!left||!right||!rear||!front||!floor)throw Error('Não foi possível medir as faces da bandeja.');
 return {outer:modelBounds(m),inner:[right[0][0]-left[0][1],front[2][0]-rear[2][1],Math.min(rear[1][1],front[1][1])-floor[1][1]],sideH:Math.min(left[1][1],right[1][1])-floor[1][1],floor:[floor[0][1]-floor[0][0],floor[2][1]-floor[2][0]]};
}
function measureLabel(c,m){const fmt=n=>Number(n.toFixed(2)).toLocaleString('pt-BR',{maximumFractionDigits:2}),dims=d=>d.map(fmt).join(' × ')+' mm',p=dimensionProfile(c);const bounds=modelBounds(m);let outside='Externas (L × P × A): '+dims(bounds);if(c.kind==='round')outside='Externas (Ø × A): '+dims([bounds[0],bounds[2]]);if(!p.allowInternal){if(['letters','numbers'].includes(c.kind))return [outside,'Altura interna entre base e anéis: '+fmt(c.H-2*c.t)+' mm'];return [outside];}let inner=dimensionValues(c,'inner');if(c.kind==='round'){let n=Math.max(8,Math.min(36,Math.round(c.N))),hole=2*((c.L/2-c.rim)*Math.cos(Math.PI/n)-c.t-c.web);return[outside,'Internas (Ø × A): '+dims([inner.L,inner.H]),'Abertura do anel: Ø '+fmt(hole)+' mm',...(c.top?['Altura fechada sem puxador: '+fmt(c.H+c.t)+' mm','Puxador: '+fmt(Math.max(14,4*c.t))+' mm acima da tampa']:[])];}let second='Internas (L × P × A): '+dims([inner.L,inner.W,inner.H]);if(c.kind==='bird')second='Internas nominais do corpo (L × P × A): '+dims([inner.L,inner.W,inner.H]);if(c.kind==='drawer')second='Internas da gaveta (L × P × A): '+dims([inner.L,inner.W,inner.H]);if(c.kind==='decor'){const d=decorDimensions(m);return[outside,'Internas (vão livre L × P × A): '+dims(d.inner),'Altura lateral útil: '+fmt(d.sideH)+' mm','Fundo total com dentes: '+dims(d.floor)];}return[outside,second];}
if(typeof module!=='undefined')module.exports={dimensionProfile,dimensionValues,geometryDimensions,modelBounds,measureLabel,decorDimensions};
