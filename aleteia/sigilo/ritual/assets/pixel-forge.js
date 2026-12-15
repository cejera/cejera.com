(function(root){
'use strict';
// Pixel coordinates are integers, also along diagonals and moving joints.
function studio(c,ox,oy){
 let X=ox,Y=oy;
 const at=(x=0,y=0)=>{X=ox+x;Y=oy+y;};
 function box(k,x,y,w=1,h=1){c.fillStyle=k;c.fillRect(Math.round(X+x),Math.round(Y+y),w,h);}
 function line(k,x,y,u,v,w=1){
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y)))),r=Math.floor(w/2);
   for(let i=0;i<=n;i++)box(k,x+(u-x)*i/n-r,y+(v-y)*i/n-r,w,w);
 }
 function oval(k,x,y,w,h){
   for(let j=-h;j<=h;j++){const dx=Math.round(w*Math.sqrt(1-j*j/(h*h)));box(k,x-dx,y+j,dx*2+1,1);}
 }
 function poly(k,...q){
   let low=999,high=-999;
   for(let i=1;i<q.length;i+=2){low=Math.min(low,q[i]);high=Math.max(high,q[i]);}
   for(let y=Math.floor(low);y<high;y++){
     const xs=[];
     for(let i=0,j=q.length-2;i<q.length;j=i,i+=2){
       const a=q[i+1],b=q[j+1];if((a>y)===(b>y))continue;
       xs.push(q[i]+(y-a)*(q[j]-q[i])/(b-a));
     }
     xs.sort((a,b)=>a-b);
     for(let i=0;i+1<xs.length;i+=2)box(k,Math.round(xs[i]),y,Math.max(1,Math.round(xs[i+1])-Math.round(xs[i])));
   }
 }
 function glint(x,y,k,r=2){line(k,x-r,y,x+r,y);line(k,x,y-r,x,y+r);box('#fffcde',x,y);}
 return {at,box,line,oval,poly,glint};
}
const tint=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const palettes={
 hai:['#336149','#55ac63','#acf489','#facc6a','#fef6b7','#165256'],
 nis:['#942037','#ee4330','#ff9966','#ffad29','#fff0a6','#7e1947'],
 dam:['#824b40','#c6854d','#ffcb72','#e79750','#ffefb5','#4c434b'],
 mai:['#174973','#168eac','#66dcca','#65dcee','#dfffe2','#424297'],
 rah:['#616490','#aaaad4','#effaff','#d1dbff','#fff9c6','#657aac'],
 zur:['#34326c','#5253cc','#9b8aff','#ff91ec','#ffe4ff','#31115b'],
 for:['#b45930','#f9b342','#ffe492','#fff1a1','#fffbe2','#c2514e'],
 kai:['#3b236c','#7553c8','#b8a1ff','#47e0e5','#fff4de','#22143e'],
 hain:['#9c334a','#ef6939','#ffbf67','#fcdf8b','#fff7ba','#c92e68'],
 nidam:['#48243a','#654054','#ac7281','#ff5d16','#ffd563','#361d31'],
 dai:['#42473f','#658459','#b0cb72','#f9ae68','#ffecbb','#295058'],
 mida:['#155769','#279583','#82e2b7','#fa8f4d','#ffd798','#285888'],
 mair:['#365486','#6a9fd4','#b9e9f6','#efe8ff','#ffffff','#7871c3'],
 razur:['#2a214a','#503982','#9283df','#6bddff','#fef9b1','#241535']
};
function dragon(c,s,i,fly=false){
 const {at,box:b,line:l,poly:p,oval:o,glint:g}=studio(c,64,60);
 const [D,M,H,G,W,V]=palettes[s.id]||palettes.hai;
 const K='#180f2b',Z=tint(D,K,.49),B=tint(M,D,.48),L=tint(G,W,.42);
 const wave=[0,1,2,2,2,1,0,-1,-2,-2,-2,-1][i],beat=[-1,-5,-9,-10,-7,-2,6,12,14,13,8,3][i];
 const id=s.id,forest=id==='hai',sea=['mai','mida','dai'].includes(id),fire=['nis','nidam','hain'].includes(id);
 const rock=['dam','dai','nidam'].includes(id),feather=['rah','hain','mair','for'].includes(id),storm=['zur','razur'].includes(id),kai=id==='kai';
 const bob=fly?Math.round(beat/4):Math.round(wave/2);
 // Articulated tail and elemental tip.
 const up=(fly?-7:0)+wave*2;
 for(const [color,r]of [[K,2],[D,0],[M,-2]]){
   const q=[[-12,4,7],[-26,8,5],[-37,12+up*.24,4],[-45,9+up*.65,3],[-49,2+up,2],[-48,-4+up,1]];
   for(let n=1;n<q.length;n++){const [x,y,a]=q[n-1],[u,v,d]=q[n];for(let j=0;j<=9;j++)o(color,x+(u-x)*j/9,y+(v-y)*j/9,Math.max(1,Math.round(a+(d-a)*j/9+r)),Math.max(1,Math.round(a+(d-a)*j/9+r)));}
 }
 at(-48,-5+up);
 if(fire){
   p(K,-1,6,-7,0,-5,-11,-3,-7,2,-15-wave,3,-7,6,-9,5,1);
   p(G,-1,4,-6,-1,-4,-8,-2,-5,1,-12-wave,2,-4,4,-6,4,0);p(W,-1,3,-3,0,0,-6,2,-1);
 }else if(storm){
   p(K,-2,6,-7,-3,-2,-4,-1,-14,6,-3,1,-2,1,5);p(G,-2,4,-5,-2,-1,-3,-1,-9,4,-4,0,-3);
 }else{
   p(K,0,5,-8,-4,-8,-12,-3,-9,1,-14,6,-7,5,0);p(G,0,3,-6,-4,-7,-10,-2,-7,0,-11,5,-6,4,0);
   l(W,-1,1,-3,-5);l(D,0,4,2,-4);
 }
 at(0,bob);
 // Far wing.
 p(K,0,-8,5,-30-wave,21,-46-wave,17,-27,23,-16,10,-3);
 p(Z,3,-10,7,-29-wave,19,-42-wave,15,-28,21,-16,10,-6);
 l(H,6,-28-wave,18,-41-wave);
 function paw(x,y,far=false){
   at(x,y);
   p(K,-6,-10,5,-11,4,-3,1,2,2,7,7,8,10,12,9,15,-5,15,-8,4,-10,-2);
   p(far?Z:D,-5,-9,3,-10,0,1,0,8,6,10,7,13,-4,13,-7,-1);
   if(!far){p(M,-8,-5,0,-10,1,-6,-3,1,-2,8,-4,9);l(H,-6,-4,-3,-6,2);l(G,-3,9,3,10);}
   for(let j=0;j<3;j++){b(far?D:L,-1+j*4,12,2,2);b(K,j*4+1,13,1,2);}
 }
 paw(-5,fly?1:9,true);paw(29,fly?0:9,true);
 at(0,bob);
 for(let j=0;j<6;j++){
   const h=j%2?3:0;
   p(K,-25+6*j,-5,-31+6*j,-15-h,-16+6*j,-10);
   p(G,-24+6*j,-7,-28+6*j,-13-h,-19+6*j,-10);
 }
 o(K,-3,0,25,16);o(D,-3,-1,23,15);o(M,-4,-4,21,11);
 // Neck and breast with overlapping scutes.
 p(K,1,-8,13,-20,17,-30,36,-24,31,-8,25,7,18,15,-2,16);
 p(B,3,-8,15,-19,18,-28,34,-23,29,-8,24,5,16,13,0,14);
 p(M,6,-9,19,-24,25,-19,18,-2,9,6);
 p(D,-10,8,14,1,27,-19,32,-18,29,-6,23,6,14,14,-6,13);
 for(let j=0;j<7;j++){
   const x=[29,28,27,25,22,18,11][j],y=-13+j*4;
   p(G,x-6,y,x+2,y-2,x,y+2,x-7,y+4,x-10,y+3);
   l(W,x-2,y,x+1,y-1);
 }
 for(let j=0;j<3;j++)for(let m=0;m<4;m++){
   const x=m*5-10+j%2*2,y=j*4-3;
   l(D,x,y,x+2,y+2);l(D,x+2,y+2,x+4,y);b(j===0?H:B,x+1,y,2,1);
 }
 paw(-15,fly?6+bob:13);paw(14,fly?3-bob:13);
 // Folding main wing, membrane changes silhouette on every beat.
 at(-3,bob-6);
 const flap=fly?beat:wave,tip=-33+flap,span=-43+(fly?Math.abs(flap)*.35:0),joint=-20+flap*.55;
 const q=rock?7:sea?4:0;
 p(K,5,1,-6,-13,-16,tip+q,-23,tip-4+q,span,tip+2+q,-48,tip+9+q,-37,tip+9+q,-46,joint+7,-37,joint+6,-40,2,-27,-3,-18,4,-12,1,-4,6);
 p(V,2,2,-10,-11,-18,tip+q+1,-23,tip-2+q,-40,tip+3+q,-44,tip+7+q,-33,tip+6+q,-42,joint+5,-34,joint+3,-37,-1,-27,-6,-18,1,-13,-2,-5,4);
 const jointX=-21,jointY=tip+4+q;
 for(const [j,[u,v]] of [[-42,tip+6+q],[-41,joint+4],[-36,-2],[-19,0],[-5,2]].entries()){
   const col=feather?[W,G,H,M,B][j]:sea?[H,G,M,H,M][j]:[G,H,M,D,B][j];
   p(col,jointX,jointY,u,v,u+5,v-4,jointX+4,jointY+3);
   l(Z,jointX,jointY,u,v);l(j===1?L:H,jointX,jointY-1,u,v-1);
   if(feather){l(W,u,v,u+5,v-5);l(K,u,v+1,u+4,v-2);}
 }
 l(K,2,1,jointX,jointY,6);l(B,2,1,jointX,jointY,4);l(H,1,0,jointX,jointY-2,2);
 l(M,jointX,jointY-2,span,tip+5+q,3);l(H,jointX,jointY-4,span,tip+4+q);
 p(K,-24,jointY-1,-21,jointY-9,-17,jointY-2);p(W,-22,jointY-2,-21,jointY-7,-19,jointY-2);
 if(kai||storm){g(-25,joint+4,H);g(-36,tip+7,G,1);l(G,-26,joint+4,-33,tip+6);}
 if(feather){
   for(let j=0;j<5;j++){
     const x=-22-j*3,y=tip+5+j*4,w=10+j*2;
     p(K,x,y-2,x-w,y-5,x-w-5,y-3,x-5,y+4);
     p(j%2?H:L,x,y,x-w,y-4,x-w-2,y-3,x-4,y+3);
   }
 }else if(rock){
   for(let j=0;j<4;j++){const x=-10-j*6,y=tip+14-j*3;p(K,x-2,y+6,x-9,y-9,x-1,y-4,x+2,y+5);p(G,x-3,y+2,x-7,y-6,x-2,y-3);}
 }else if(sea){
   for(let j=0;j<3;j++){const x=-24-j*4,y=tip+6+j*5;l(H,x,y,x-16,y-7+wave,2);b(G,x-17,y-8+wave,3,2);}
 }else if(forest){
   for(let j=0;j<4;j++){const x=-20-j*4,y=tip+1+j*4;p(K,x,y,x-7,y-8,x-16,y-7,x-10,y);p(H,x-2,y-1,x-8,y-7,x-14,y-6,x-10,y-2);l(D,x,y,x-11,y-5);}
 }
 // Face, horns, frill and muzzle.
 at(30,-20+bob+(fly?1:0));
 for(const j of [1,0]){
   const x=j?5:-7,top=rock?-22:feather?-24:-28;
   p(K,x+6,-9,x-4,-14,x-10,top,x-4,top+5,x+2,top+7,x+8,-12);
   p(G,x+5,-10,x-3,-15,x-8,top+4,x,top+9,x+5,-13);l(W,x-7,top+4,x,top+10);
   if(forest){l(K,x-4,-19,x-12,-20,4);l(G,x-4,-19,x-12,-20,2);p(H,x-10,-20,x-14,-21,x-15,-26,x-10,-24);}
   if(storm)l(W,x-2,-14,x+4,-17);
 }
 p(K,-7,-10,-25,-16,-21,-6,-26,-6,-17,3,-20,7,-5,11,1,4);
 p(D,-6,-9,-22,-14,-16,-4,-23,-5,-15,2,-17,5,-6,9,1,4);
 for(let j=0;j<3;j++){const x=-21+2*j,y=-13+j*8;p(j===1?G:H,x,y,-7,y+2,-5,y+6,-14,y+5);}
 o(K,1,-1,16,15);o(D,1,-1,14,13);o(M,1,-4,14,10);
 p(K,-8,4,8,-5,22,-4,27,0,26,8,21,12,6,14,-2,11);
 p(M,-6,3,9,-3,21,-2,25,1,24,6,16,7,9,6,5,9,-4,7);
 p(G,-3,8,8,9,14,7,24,8,20,11,6,12);
 l(K,5,8,22,6);l(W,6,3,2,5,2);b(K,20,1,3,2);b(H,17,-2,5,1);
 p(W,11,7,15,7,12,11);l(H,-10,-7,-4,-12,3);l(H,-4,-12,6,-12,2);
 p(D,-6,-5,3,-6,9,-3,6,4,-4,4);
 if(i!==9||fly){
   o(K,3,-1,5,5);o(G,4,-1,3,4);b(K,4,-4,2,6);b('#fffeda',1,-4,3,3);b(W,5,1,2,2);
 }else l(K,-1,0,7,-1,2);
 l(K,-4,-7,5,-5,2);l(H,-4,-8,6,-6,2);
 p(G,-10,-2,-5,0,-9,3);b(H,-10,5,3,1);
 if(rock){p(Z,10,-4,16,-15,17,-4);p(G,12,-5,15,-12,15,-5);}
 if(sea){l(G,16,8,25,14);l(H,25,14,29,10);l(W,27,9,28,10);}
 if(id==='nis'||id==='hain'){p(G,-10,-9,-21,-19+wave,-14,-17,-15,-26,-4,-13);p(W,-10,-11,-16,-17,-12,-16,-13,-22);}
 if(id==='mida'||id==='mai'){for(let j=0;j<3;j++){const y=-20+j*3;p(K,-2,-10,-22,y-2,-22,y+1,-1,-5);l(G,-4,-9,-21,y,2);}}
 if(id==='mair'){for(const [x,y,r]of [[-13,-12,6],[-5,-17,6],[3,-18,4],[11,-14,5]]){o(D,x,y,r+1,r+1);o(H,x,y-1,r,r);o(W,x-1,y-2,r-2,r-2);}}
 if(storm){l(K,-7,-12,-20,-24,4);l(K,-20,-24,-11,-22,4);l(K,-11,-22,-22,-32,4);l(G,-7,-12,-20,-24,2);l(W,-20,-24,-11,-22,2);l(G,-11,-22,-22,-32,2);}
 if(rock){p(Z,-5,-11,-5,-22,0,-19,2,-26,8,-14,13,-14,9,-8);p(G,-4,-14,-4,-20,1,-17,2,-23,6,-14);l(H,-3,-10,10,-9,3);}
 if(id==='for'||kai){
   for(let n=0;n<48;n++){const a=n/48*Math.PI*2;b(kai?[G,W,H][n%3]:W,Math.cos(a)*17,-24+Math.sin(a)*5,2,1);}
   g(0,-29,G,4);
 }
 if(kai){p(K,-1,-12,4,-19,10,-10);o(G,4,-13,2,2);b(W,5,-14);}
 at();
 if(kai){
   const iridescent=['#75caff','#ceafff','#ff92bb','#ffd682','#8affc8'];
   for(let n=0;n<20;n++){const a=n*.32+i*.09;const x=Math.cos(a)*53,y=Math.sin(a)*27-7;glow(x,y,n);}
   function glow(x,y,n){b(iridescent[n%5],x,y,n%2+1,1);if(n%6===1)g(x,y,L,2);}
 }
 if(fire&&i>2&&i<9){const x=53+i-2;g(x,-27-i, i%2?W:G,1);b(G,56,-27+wave,2,2);}
 if(kai||id==='for'||storm||forest||feather){
   for(let j=0;j<4;j++){const a=(i/12+j/4)*Math.PI*2;g(Math.round(48*Math.cos(a)),Math.round(-10+25*Math.sin(a)),j%2?G:W,(i+j)%4===0?2:1);}
 }
}
root.PixelForge={studio,dragon,tint};
})(window);
