(function(root){
  'use strict';
  const F=root.PixelForge,rows=['crystal','crystal1','crystal2','hourglass','pendulum','scrying-mirror','roses','roses1','roses2','roses3','spoon','amphora','lyre','cornucopia','shell'];
  let source;
  const K='#160f24',brass='#974431',D='#572a41',G='#ef9a45',H='#ffdb75',W='#fff4c8',S='#a393bc',A='#69557d';
  function drawFrame(c,kind,n){
    const {box:b,line:l,oval:o,poly:p,glint:g,at}=F.studio(c,48,40);
    const wave=[0,1,2,1,0,-1,-2,-1][n];
    function base(y,w){
      b(K,-w-1,y-3,w*2+3,7);b(brass,-w,y-2,2*w+1,4);b(G,-w,y-2,2*w+1,2);
      b(H,-w+3,y-2,2*w-6);b(W,-w+5,y-2,4);b(D,-w+2,y+1,w*2-4);
      for(let j=-w+3;j<w-2;j+=5)b(H,j,y,1,1);
    }
    if(kind.startsWith('crystal')||kind==='scrying-mirror'){
      const mirror=kind==='scrying-mirror',v=Number(kind.at(-1))||0;
      const dark=['#2a1855','#491943','#16375a'][v],mid=['#5736b3','#b6458f','#087f8e'][v],hi=['#b384ff','#ff92bf','#68eded'][v];
      if(mirror){
        p(K,-8,16,8,16,12,27,-12,27);p(brass,-5,15,6,15,10,25,-10,25);base(26,20);
        o(K,0,-7,23,27);o(brass,0,-7,21,25);o(H,0,-9,20,23);o(D,0,-7,18,22);
        o(G,0,-6,17,20);o(K,0,-7,16,19);o('#2b204c',0,-7,15,18);
        o('#1c1835',2,-4,13,15);
        for(const j of [-1,1])for(let k=0;k<3;k++){o(D,j*(18-k*2),5+k*4,3,3);b(G,j*(18-k*2)-1,3+k*4,2,2);}
        l('#645ba3',-11,-10,-2,-20,2);l('#aca0ea',-10,-6,-5,-11);
        for(let j=0;j<6;j++)b(S,(j*43)%17-7,j*7%21-17+wave);
        g(0,-31,W,3);g(5+wave,-15,H,1);
      }else{
        o(K,0,-6,25,25);o(hi,0,-7,23,23);o(mid,0,-6,22,22);o(dark,1,-6,20,19);
        o(mid,0,-10,19,13);o(hi,-4,-15,13,9);o(mid,3,-12,15,10);
        o(dark,1,-6,15,11);o(K,3,-4,12,9);
        for(let j=0;j<45;j++){
          const a=j*.19+n*.36,r=2+j*.36;b(j%3===0?hi:mid,Math.cos(a)*r,Math.sin(a)*r*.54-4,2,1);
        }
        for(let j=0;j<7;j++)b(W,j*7%29-14,((j*11+n*2)%19)-14);
        o(W,-12,-19,4,3);b(W,-17,-14,3,2);g(10,-15,hi,1+Math.abs(wave));g(0,-5,W,n%3+1);
        for(const j of [-1,1]){
          p(K,0,17,j*25,6,j*19,23,j*10,27,0,28);
          p(brass,0,19,j*22,9,j*16,23,0,25);l(G,j*4,22,j*21,11,2);l(H,j*9,18,j*20,12);
        }
        base(28,20);base(22,15);
      }
      p(K,0,12,-7,20,0,29,7,20);p(G,0,14,-5,20,0,27,5,20);o(dark,0,20,3,3);b(hi,-1,18,2,3);b(W,-1,18);
    }else if(kind==='hourglass'){
      for(const j of [-1,1]){
        l(K,j*12,-20,j*12,21,5);l(G,j*12,-21,j*12,21,2);b(H,j*12-1,-12,1,18);
        p(K,-11,-21*j,11,-21*j,9,-10*j,1,2*j,-1,2*j,-9,-10*j);
        p('#a5e6e5',-10,-21*j,10,-21*j,7,-10*j,0,2*j,-7,-10*j);
        p('#3c335f',-8,-20*j,8,-20*j,6,-10*j,0,-1*j,-6,-10*j);
      }
      base(-23,15);base(23,15);
      p(G,-7+n*.6,-16+n,8-n*.6,-16+n,0,-1);l(H,-6+n*.6,-16+n,7-n*.6,-16+n);
      p(H,-8,20,0,19-n,9,20);b(brass,-6,19,13,1);
      for(let j=0;j<5;j++)b(W,0,(j*3+n*2)%15);
      l(W,-8,-18,-6,-12);g(-9,-15+wave,W,1);
    }else if(kind==='pendulum'){
      const x=wave*3;
      o(K,0,-24,6,6);o(G,0,-24,5,5);o(K,0,-24,3,3);b(H,-3,-28,4);
      for(let j=0;j<8;j++){const a=x*j/8,t=-19+3*j;b(brass,a-1,t,3,4);b(H,a-1,t,1,2);b(W,a,t);}
      at(x,4);p(K,-12,9,-5,1,5,1,12,9,0,25);p('#693da6',-10,9,-4,2,4,2,10,9,0,22);p('#a466e2',-9,9,0,3,0,21);p('#e2b9ff',-9,9,-4,3,1,3,-3,9);
      l(W,-6,9,-2,15);l('#d397fe',0,20,7,10);base(2,5);g(-6,9,W,n%3);
    }else if(kind.startsWith('roses')){
      const v=Number(kind.at(-1))||0;
      for(let j=0;j<3;j++){
        const x=[-16,16,0][j]+wave,y=[-7,-8,-16][j];
        l(K,x,y,1,24,4);l('#65944d',x,y,0,24,2);
        const s=j%2?-1:1;p('#24453f',0,19,-19*s,12,-22*s,4,-9*s,7);l('#94ba54',-16*s,8,-4*s,14,2);
        const col=['#e54761','#f89a56','#b987f4','#f6d883'][(j+v)%4],d=F.tint(col,K,.57),t=F.tint(col,W,.56);
        o(K,x,y,11,10);o(d,x,y,10,9);
        for(let m=0;m<8;m++){const a=m*2.27,r=7-m*.7,u=x+Math.cos(a)*r,z=y+Math.sin(a)*r;
          o(d,u,z,4,4);o(col,u,z-1,3,3);b(t,u-1,z-4,3,1);b(d,u+2,z+1,2,2);}
        o(d,x,y,3,3);b(col,x-1,y-2,3,2);b(t,x,y-2,2,1);
      }
      b(D,-7,17,14,5);b(G,-6,16,12,3);b(H,-4,16,6);
    }else if(kind==='spoon'){
      l(K,-4,-16,8,27,7);l(A,-4,-16,8,27,5);l(S,-5,-15,7,26,3);l(W,-5,-13,5,22);
      for(let j=0;j<3;j++)l(G,2+j,18+j*3,9+j,16+j*3,2);
      o(K,-6,-19,9,12);o(S,-6,-19,8,11);o('#464067',-6,-20,6,9);o(A,-5,-22,4,6);
      l('#c6dcee',-10,-14,-6,-11,2);g(-9,-22+wave,W,n%3);
    }else if(kind==='cornucopia'){
      for(let j=0;j<=34;j++){
        const t=j/34,x=-29-10*Math.sin(t*5)+t*41,y=14+14*Math.sin(t*5)-t*11,r=2+14*t;
        for(const [a,k] of [[1,K],[-1,j%4===1?D:brass],[-2,j%4===1?brass:G]])o(k,x,y,r+a,r+a);
        if(j%4)b(H,x-2,y-r+3,4,2);
      }
      for(let j=0;j<5;j++)l(brass,-13+j*5,10-j*4,-5+j*5,20-j*4,2);
      for(const [w,h,k]of [[17,22,K],[16,21,G],[14,20,H],[13,18,brass],[12,16,D],[10,14,K]])o(k,20,-10,w,h);
      for(let j=0;j<8;j++)b(W,19+14*Math.cos(j*.785),-11+19*Math.sin(j*.785),2,2);
      g(12,-26+wave,W,n%3+1);
    }else if(kind==='lyre'){
      for(let j=-2;j<=2;j++)l(j===0?W:H,j*4,-14,j*4+wave*(j===0),17);
      for(const s of [-1,1]){
        p(K,s*9,-22,s*17,-29,s*22,-25,s*21,11,s*14,24,0,29,0,17,s*11,14,s*14,-15);
        p(brass,s*11,-22,s*18,-27,s*20,-24,s*19,11,s*13,22,0,27,0,19,s*12,15,s*16,-16);
        l(G,s*18,-22,s*17,10,3);l(W,s*18,-22,s*17,-13);l(H,s*17,12,s*9,20,2);
      }base(-16,16);base(17,13);g(0,18,W,2);
    }else if(kind==='shell'){
      for(let j=-4;j<=4;j++){const x=j*5,y=-12+Math.abs(j)*3;l(K,0,12,x,y,11);l('#b9717b',0,11,x,y,9);l('#ffb59f',0,11,x,y-1,6);l('#fff4be',0,11,x,y-3,2);}
      o(D,0,9,8,7);o('#eca2a6',0,8,7,6);o('#ffe0b9',-1,7,5,5);g(-2,5,W,n%3+1);
    }else if(kind==='amphora'){
      for(const j of [-1,1]){o(K,j*13,-9,10,12);o(G,j*13,-9,9,11);o(D,j*13,-9,7,9);o(K,j*13,-9,5,7);}
      o(K,0,5,18,22);o(brass,0,5,16,20);o('#cd673e',-3,4,12,18);b(D,-8,-24,17,14);b(brass,-7,-23,11,14);b(G,-5,-21,3,15);
      base(-25,10);base(26,9);b(K,-16,-4,33,15);b(G,-15,-3,31,2);b(G,-15,8,31,2);
      for(let j=-2;j<=2;j++){b(G,j*6-2,1,4);b(G,j*6-2,1,1,5);b(G,j*6-2,5,4);b(G,j*6+1,3,1,3);}
      g(-10,-7+wave,W,1);
    }
  }
  function sheet(){
    if(source)return source;
    source=document.createElement('canvas');source.width=768;source.height=80*rows.length;
    const c=source.getContext('2d');
    rows.forEach((kind,y)=>{for(let j=0;j<8;j++){c.save();c.translate(j*96,y*80);drawFrame(c,kind,j);c.restore();}});
    return source;
  }
  function draw(c,item,time,soft){
    const name=item.kind,variant=name==='crystal'||name==='roses'?item.tint||'':'';
    const row=rows.indexOf(name+(variant||''));if(row<0)return false;
    const image=document.getElementById('texture-relics');
    const active=time-(item.reacted??-10000)<900;
    const rate=active?72:name==='hourglass'?490:181;
    const frame=soft?0:Math.floor(time/rate+row*3)%8;
    c.imageSmoothingEnabled=false;
    c.drawImage(image?.naturalWidth?image:sheet(),frame*96,row*80,96,80,-48,-40,96,80);
    if(active&&!soft)root.VivaArt.star(c,4,-12,2+frame%3,'#fff2c3');
    return true;
  }
  root.EnchantedProps={sheet,draw,rows};
})(window);
