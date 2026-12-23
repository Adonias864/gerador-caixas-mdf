const assert=require('assert');const {generate}=require('./modelos-geometry');
function inside(x,y,p){let hit=false;for(let i=0,j=p.length-1;i<p.length;j=i++){let a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])hit=!hit;}return hit;}
let total=0;for(let t of [2,3,4,6])for(let dims of [[120,180,50,32,18],[180,240,60,37,28],[260,160,85,52,35]])for(let ratio of [2.5,4,6]){
 const [L,W,H,sideH,heart]=dims; if(sideH<6*t)continue; let c={kind:'decor',L,W,H,sideH,tooth:Math.max(t*ratio,6),heart:Math.max(heart,3*t),t,k:.15,clear:0,N:3,M:3};let m=generate(c);assert.equal(m.pieces.length,5);let [rear,front,sideA,sideB,floor]=m.panels;let actual=(x,y,z)=>(z<t&&inside(x,y,rear.poly)?1:0)+(z>W-t&&inside(x,y,front.poly)?1:0)+(x<t&&inside(z,y,sideA.poly)?1:0)+(x>L-t&&inside(z,y,sideB.poly)?1:0)+(y<t&&inside(x,z,floor.poly)?1:0);
 // The model should have no overlapping solids or holes at the floor and wall seams.
 const xx=[t*.357,L-t*.357,...Array.from({length:Math.ceil(L/1.73)},(_,i)=>Math.min(L-.131,i*1.73+.131))],zz=[t*.381,W-t*.381,...Array.from({length:Math.ceil(W/1.89)},(_,i)=>Math.min(W-.173,i*1.89+.173))];
 for(const x of xx)for(const z of zz){if([t,L-t].some(p=>Math.abs(x-p)<1e-5)||[t,W-t].some(p=>Math.abs(z-p)<1e-5))continue;assert.equal(actual(x,t*.53,z),1,`floor mismatch ${JSON.stringify(c)} ${x},${z}`);}
 for(let y=t+.09;y<sideH;y+=.83){for(let x of [t*.37,L-t*.37])for(let z of [t*.29,W-t*.29])assert.equal(actual(x,y,z),1,`corner mismatch ${JSON.stringify(c)} ${x},${y},${z}`)}
 total++;
}console.log(total,'dimension/thickness/tooth combinations: exact complementary nominal floor and corner occupation, 5 parts.');
