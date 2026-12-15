(function(root){
  'use strict';
  const D=root.VivaData,TAU=Math.PI*2;
  function p(c,x,y,w=1,h=w,color='#ddd'){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function line(c,x,y,u,v,color='#ddd',w=1){c.strokeStyle=color;c.lineWidth=w;c.lineCap='square';c.beginPath();c.moveTo(Math.round(x),Math.round(y));c.lineTo(Math.round(u),Math.round(v));c.stroke();}
  function poly(c,points,color){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();}
  function oval(c,x,y,rx,ry,color){for(let dy=-Math.ceil(ry);dy<=ry;dy++){const dx=Math.sqrt(Math.max(0,1-dy*dy/(ry*ry)))*rx;p(c,x-dx,y+dy,Math.max(1,dx*2),1,color);}}
  function ring(c,x,y,r,color='#aaa',sy=1){for(let a=0;a<TAU;a+=1/Math.max(4,r*1.7))p(c,x+Math.cos(a)*r,y+Math.sin(a)*r*sy,1,1,color);}
  function star(c,x,y,r=3,color='#ddd'){line(c,x-r,y,x+r,y,color);line(c,x,y-r,x,y+r,color);}
  function leaf(c,x,y,r,color,flip=1){poly(c,[[x,y],[x+r*flip,y-r*.7],[x+r*1.8*flip,y-r*.3],[x+r*flip,y+r*.5]],color);}
  function septagram(c,x,y,r,color='#bbb',width=1){const nodes=root.SigillumModel.matrix(),tips=[nodes[6],...nodes.slice(0,6)];for(let i=0;i<7;i++){const a=tips[(i*3)%7],b=tips[((i+1)*3)%7];line(c,x+a.x/207*r,y+a.y/207*r,x+b.x/207*r,y+b.y/207*r,color,width);}}
  function flame(c,x,y,time,scale=1,soft=false){
    const t=time/1000,sway=soft?0:Math.sin(t*2.2)*1.3+Math.sin(t*3.7)*.6,h=(soft?16:16+Math.sin(t*2.8)*2)*scale;
    c.save();c.globalAlpha=.09;oval(c,x,y-h*.4,12*scale,h*.95,'#f7ae55');c.restore();
    for(let dy=0;dy<h;dy++){const q=dy/h,w=Math.sin(Math.PI*q)*4*scale,px=x+sway*(1-q);p(c,px-w,y-h+dy,w*2+1,1,'#bf5d32');if(q>.2&&q<.97)p(c,px-w*.65,y-h+dy,w*1.3+1,1,'#f2b557');if(q>.5&&q<.96)p(c,x-w*.3,y-h+dy,w*.6+1,1,'#fff0b7');}
  }
  function candle(c,item,time,soft){
    const palette=root.RitualGraphics.CANDLES;
    const color=palette[item.color]||palette[0];
    const fraction=Math.min(1,Math.max(0,((item.lit===false?item.extinguishedAt??Date.now():Date.now())-item.born)/item.lifeMs)),height=Math.max(5,31*(1-fraction)),top=20-height;
    const edge=color.edge||'#676568',shine=color.shine||'#e2d9ca';
    oval(c,0,24,15,5,'#241427');
    oval(c,0,22,15,4,'#b37948');oval(c,0,21,13,3,'#5d3640');
    p(c,-10,24,10,1,'#ffd581');p(c,-7,18,14,4,'#d19b54');
    p(c,-5,top,10,height,color.wax);p(c,-5,top,2,height,edge);p(c,3,top,2,height,shine);oval(c,0,top,5,2,color.wax);p(c,0,top-3,1,4,'#282324');p(c,2,top+5,1,Math.min(8,height-2),color.shine||'#d7c9b8');
    if(fraction<1&&item.lit!==false){
      c.save();const halo=c.createRadialGradient(0,top-8,2,0,top-8,44);
      halo.addColorStop(0,'#ffab494a');halo.addColorStop(1,'#ff8d2100');
      c.fillStyle=halo;c.fillRect(-44,top-52,88,88);c.restore();
    }
    if(fraction<1&&item.lit!==false)flame(c,0,top-3,time,Math.min(1,.6+(1-fraction)*.5),soft);
    else if(Date.now()-(item.born+item.lifeMs)<8000)for(let i=0;i<4;i++){const age=(time/1500+i*.25)%1;p(c,Math.sin(age*5)*3,top-8-age*18,2,2,'#777');}
  }
  function herb(c,id,time){
    const h=D.HERBS.find(h=>h.id===id)||D.HERBS[0],index=D.HERBS.indexOf(h);
    if(id==='cinnamon'){for(let i=0;i<3;i++){poly(c,[[-16+i*10,13],[-11+i*10,-14],[-5+i*10,-12],[-10+i*10,15]],h.color);ring(c,-9+i*10,-12,3,'#705039');}return;}
    if(id==='anise'){for(let i=0;i<8;i++){const a=i/8*TAU;poly(c,[[0,0],[Math.cos(a-.18)*13,Math.sin(a-.18)*13],[Math.cos(a)*20,Math.sin(a)*20],[Math.cos(a+.18)*13,Math.sin(a+.18)*13]],h.color);}ring(c,0,0,3,'#6a4a32');return;}
    if(id==='pepper'){for(let i=0;i<3;i++){const x=-14+i*12;poly(c,[[x,-12],[x+6,-10],[x+7,0],[x+2,11],[x-6,15],[x-1,4]],['#a93f3b','#cf6d3e','#b34c4d'][i]);line(c,x+2,-12,x+5,-17,'#7f9a5c',2);}return;}
    if(id==='ginger'){oval(c,-3,3,15,7,h.color);oval(c,11,-4,7,8,'#b99a68');oval(c,-14,-4,6,9,'#ceb082');line(c,-10,2,3,4,'#927752');return;}
    for(let i=0;i<3;i++){const x=(i-1)*11,lean=(i-1)*6;line(c,x*.5,18,x+lean,-17,'#637d58',2);for(let k=0;k<4;k++){const y=9-k*7,dx=x+lean*(18-y)/35;const r=id==='rosemary'||id==='lemongrass'?3:4+index%3;leaf(c,dx,y,r,h.color,k%2?-1:1);}}
    if(['lavender','jasmine','chamomile','calendula','hibiscus','petals'].includes(id))for(let i=0;i<4;i++){const x=-14+i*9,y=-15+(i%2)*5;oval(c,x,y,5,4,h.color);star(c,x,y,3,['chamomile','jasmine'].includes(id)?'#eee5cc':h.color);p(c,x,y,2,2,'#dfbc66');}
    p(c,-12,10,24,3,'#ac8e64');line(c,-9,13,10,10,'#d1b78b');
  }
  function pip(c,suit,x,y,r=4,color='#c7ba92'){
    if(suit==='cups'){poly(c,[[x-r,y-r],[x+r,y-r],[x+r*.7,y+r*.3],[x,y+r*.6],[x-r*.7,y+r*.3]],color);line(c,x,y+r*.5,x,y+r,color);line(c,x-r*.7,y+r,x+r*.7,y+r,color);}
    if(suit==='wands'){line(c,x-r,y+r,x+r,y-r,color,2);leaf(c,x,y,2,color);}
    if(suit==='swords'){line(c,x,y+r,x,y-r,color,2);line(c,x-r*.6,y+r*.3,x+r*.6,y+r*.3,color);poly(c,[[x-2,y-r+2],[x,y-r-2],[x+2,y-r+2]],color);}
    if(suit==='coins'){ring(c,x,y,r,color);star(c,x,y,r*.5,color);}
  }
  function figure(c,x,y,color='#a9a191'){
    oval(c,x,y-11,4,4,'#231c27');
    p(c,x-2,y-12,4,5,'#dcb48a');
    p(c,x+1,y-11,1,1,'#342635');
    poly(c,[[x-4,y-7],[x+3,y-7],[x+6,y-3],[x+8,y+10],[x-8,y+10],[x-6,y-3]],'#251f2c');
    poly(c,[[x-3,y-6],[x+2,y-6],[x+4,y-1],[x+6,y+8],[x-6,y+8]],color);
    line(c,x-2,y-5,x-4,y+6,'#dcb48a');
    line(c,x+1,y-5,x+3,y+6,'#615165');
    p(c,x-3,y-1,6,1,'#d8ae62');
  }
  function major(c,index,color){
    const gold='#e4bc71',ink='#34313a',ivory='#e9d9b8';
    switch(index){
      case 0:
        figure(c,-2,0,'#668b7a');line(c,-3,-5,10,-12,ivory);oval(c,10,-12,3,3,gold);
        poly(c,[[-18,20],[-7,14],[6,14],[8,19],[8,22],[-18,22]],'#a17f66');p(c,8,15,1,6,'#d7ad77');
        oval(c,-12,13,4,2,ivory);p(c,-10,9,2,3,ivory);star(c,-11,-15,2,gold);break;
      case 1:
        figure(c,0,-2,'#a34d64');line(c,-5,-4,11,-17,ivory,2);p(c,10,-20,2,5,gold);
        for(const x of[-4,4])ring(c,x,-19,3,ivory,.6);
        p(c,-14,8,28,3,gold);p(c,-12,11,2,6,'#a4704c');p(c,10,11,2,6,'#a4704c');
        for(let i=0;i<4;i++)pip(c,['wands','cups','swords','coins'][i],-10+i*7,5,2,ivory);break;
      case 2:
        p(c,-16,-16,4,34,'#262942');p(c,12,-16,4,34,ivory);
        for(const x of[-17,11]){p(c,x,-17,6,2,gold);p(c,x,17,6,2,gold);}
        figure(c,0,0,'#866d9c');ring(c,0,-17,4,ivory);line(c,-5,3,5,3,gold,2);break;
      case 3:figure(c,0,2,ink);poly(c,[[-5,-13],[-4,-19],[0,-15],[4,-19],[5,-13]],gold);for(let i=0;i<5;i++)line(c,-14+i*7,20,-12+i*7,9,gold);break;
      case 4:p(c,-12,-15,24,33,'#9b8173');figure(c,0,0,ink);p(c,-7,-16,14,4,gold);line(c,10,-13,10,13,gold,2);break;
      case 5:figure(c,0,-2,ink);p(c,-5,-17,10,4,gold);line(c,10,-14,10,10,gold);line(c,6,-9,14,-9,gold);ring(c,-8,14,4,gold);ring(c,5,14,4,gold);break;
      case 6:figure(c,-9,4,ink);figure(c,9,4,ink);poly(c,[[0,-9],[-8,-15],[-5,-20],[0,-17],[5,-20],[8,-15]],color);break;
      case 7:p(c,-14,-1,28,15,gold);figure(c,0,-7,ink);ring(c,-9,17,5,ink);ring(c,9,17,5,ink);break;
      case 8:
        figure(c,-7,-2,'#8f929f');oval(c,7,10,10,5,'#b17b4a');oval(c,9,4,8,7,'#945f3d');oval(c,12,3,5,4,gold);
        p(c,13,1,1,1,ink);p(c,15,4,2,1,ink);line(c,-9,1,4,2,ivory,2);line(c,0,10,-2,14,'#a6754d',2);
        ring(c,-7,-16,4,gold,.42);break;
      case 9:
        figure(c,-3,6,'#8999a5');line(c,-12,-10,-12,19,'#c09b76',2);oval(c,10,-8,8,8,'#a67e4b');
        p(c,7,-12,6,9,gold);p(c,8,-10,4,5,'#eedda0');star(c,10,-8,2,ivory);line(c,1,0,8,-7,ivory);break;
      case 10:
        oval(c,0,0,15,15,'#483847');ring(c,0,0,14,gold);ring(c,0,0,12,'#c48e5b');
        for(let a=0;a<TAU;a+=TAU/8)line(c,Math.cos(a)*3,Math.sin(a)*3,Math.cos(a)*12,Math.sin(a)*12,gold);
        oval(c,0,0,3,3,ivory);star(c,-14,-15,2,gold);star(c,14,15,2,gold);break;
      case 11:figure(c,0,0,ink);line(c,-14,-8,14,-8,gold);for(const x of[-10,10]){line(c,x,-8,x,2,ink);poly(c,[[x-5,2],[x+5,2],[x,6]],gold);}break;
      case 12:line(c,-15,-18,15,-18,ink,2);line(c,0,-18,0,0,ink);c.save();c.rotate(Math.PI);figure(c,0,-3,ink);c.restore();break;
      case 13:
        poly(c,[[-8,-8],[6,-8],[11,5],[13,19],[-13,19],[-11,6]],'#342c45');
        oval(c,0,-9,6,6,ivory);p(c,-3,-10,2,2,ink);p(c,2,-10,2,2,ink);p(c,-2,-4,5,2,'#a7989e');
        line(c,10,-19,10,18,'#937069',2);poly(c,[[10,-21],[-9,-17],[-13,-11],[-5,-15],[10,-17]],gold);
        line(c,-4,1,5,1,'#827282');line(c,-3,5,4,5,'#827282');break;
      case 14:figure(c,0,0,ink);pip(c,'cups',-11,-2,5,gold);pip(c,'cups',11,9,5,gold);line(c,-8,0,8,8,color,2);break;
      case 15:figure(c,0,2,ink);poly(c,[[-5,-8],[-10,-20],[-2,-13],[2,-13],[10,-20],[5,-8]],ink);line(c,-12,16,12,16,gold);break;
      case 16:
        p(c,-8,-9,16,29,'#9e7985');p(c,-11,-12,22,4,'#bd968b');
        for(const x of[-10,-2,6])p(c,x,-17,4,5,'#ad777d');
        p(c,-3,5,6,13,'#493948');p(c,-3,-6,4,5,'#5e4350');
        for(const [x,y]of[[-6,0],[2,3],[-7,10],[4,15]])line(c,x,y,x+4,y,'#784f65');
        poly(c,[[13,-24],[2,-16],[9,-16],[-2,-4],[2,-13],[-3,-13],[5,-24]],'#f6d593');break;
      case 17:
        poly(c,[[0,-21],[2,-13],[10,-13],[4,-8],[6,0],[0,-5],[-6,0],[-4,-8],[-10,-13],[-2,-13]],gold);
        for(const[x,y]of[[-14,-16],[13,-15],[-12,3],[13,5],[4,12]])star(c,x,y,2,ivory);
        line(c,-16,17,16,17,'#9ac2cb',2);line(c,-9,20,12,20,'#719db4');break;
      case 18:
        oval(c,1,-10,10,10,'#f0d594');oval(c,6,-14,7,7,'#373e66');
        for(const x of[-15,10]){p(c,x,1,5,18,'#424055');p(c,x-1,0,7,2,'#ad8877');p(c,x+1,4,2,3,'#d1a888');}
        line(c,-5,21,5,12,'#a4a5ba',2);line(c,5,12,0,8,'#a4a5ba',2);line(c,0,8,3,4,'#a4a5ba',2);break;
      case 19:
        oval(c,0,-6,9,9,'#f3ce81');ring(c,0,-6,10,'#ffe8a9');
        for(let a=0;a<TAU;a+=TAU/10)line(c,Math.cos(a)*12,-6+Math.sin(a)*12,Math.cos(a)*17,-6+Math.sin(a)*17,gold);
        oval(c,0,15,11,4,ivory);p(c,-10,9,4,6,ivory);p(c,-11,18,2,3,ivory);p(c,7,17,2,4,ivory);break;
      case 20:poly(c,[[-13,-16],[7,-11],[7,-2],[-13,3]],gold);p(c,7,-12,6,12,gold);for(const x of[-10,0,10])figure(c,x,17,ink);break;
      case 21:ring(c,0,0,17,'#84946d',1.25);figure(c,0,0,ink);for(const[x,y]of[[-13,-18],[13,-18],[-13,18],[13,18]])star(c,x,y,3,gold);break;
    }
  }
  const tarotCache=new Map();
  const majorSky=['#4b756d','#655567','#414968','#637454','#805657','#5b4a61','#91626c','#536181','#826950','#3f5367','#574f74','#54667a','#4a6c6c','#713d50','#607995','#573950','#6d4a5a','#455883','#373e66','#a87350','#625775','#425f5b'];
  const suitSky={wands:['#74423b','#ca9b66'],cups:['#395f71','#a0b8aa'],swords:['#4e526e','#acabc8'],coins:['#647052','#cabb7c']};
  const longTitles={
    'A Roda da Fortuna':['Roda da','Fortuna'],
    'A Sacerdotisa':['A','Sacerdotisa']
  };
  function horizon(c,card){
    const isMajor=card.arcana==='major', index=isMajor?card.index:card.rank;
    const [dark,light]=isMajor?[majorSky[index],card.color]:suitSky[card.suit];
    p(c,-18,-24,36,46,dark);
    p(c,-18,-8,36,30,light);
    const land=isMajor?'#534b58':dark;
    const y=7+index%4;
    poly(c,[[-18,y],[-10,y-8],[-5,y-4],[0,y-10],[7,y-3],[12,y-8],[18,y-4],[18,22],[-18,22]],land);
    poly(c,[[-18,y+4],[-11,y+2],[-4,y+6],[4,y+3],[16,y+6],[18,y+6],[18,22],[-18,22]],'#453944');
    for(let i=0;i<15;i++){
      const x=-17+(i*17+index*4)%35, py=-23+(i*7+index*3)%42;
      p(c,x,py,1,1,i%4===0?'#e3c494':'#8f8798');
    }
    if(isMajor){
      const special=[10,13,16,17,18,19,20,21].includes(index);
      if(!special){oval(c,10,-16,4,4,'#c4a969');oval(c,9,-17,3,3,'#edcd8a');}
    }else{
      const skySymbol=index%2===0?'#dbc193':'#d6bd87';
      for(const side of[-1,1]){
        p(c,side*14,-18,1,33,'#e0c489');
        line(c,side*14,-18,side*10,-20,skySymbol);
        line(c,side*14,14,side*10,17,skySymbol);
      }
    }
  }
  function illustratedPip(c,card,x,y,r){
    pip(c,card.suit,x+1,y+1,r,'#29232f');
    pip(c,card.suit,x,y,r,card.color);
    p(c,x-1,y-r+1,1,1,'#ffe2a8');
  }
  function minor(c,card){
    if(card.rank===1){
      oval(c,0,0,12,12,'#372935');
      ring(c,0,0,14,'#c4a96d');
      for(let i=0;i<8;i++){
        const a=i*TAU/8;
        p(c,Math.cos(a)*17,Math.sin(a)*17,1,1,'#e6bd75');
      }
      illustratedPip(c,card,0,0,8);
      return;
    }
    if(card.rank<=10){
      const count=card.rank, columns=count<4?1:count<7?2:3, rows=Math.ceil(count/columns);
      oval(c,0,0,11,17,'#5c4a59');
      ring(c,0,0,13,'#c7a66b',1.36);
      for(let i=0;i<count;i++){
        const row=Math.floor(i/columns), width=Math.min(columns,count-row*columns);
        const x=(i%columns-(width-1)/2)*9, y=(row-(rows-1)/2)*9;
        illustratedPip(c,card,x,y,columns===1?4:3);
      }
      return;
    }
    if(card.rank===12){
      poly(c,[[-13,8],[-8,-4],[4,1],[11,-4],[15,0],[13,7],[5,10],[4,18],[1,18],[0,11],[-7,11],[-10,17],[-13,17],[-10,10]],'#b28871');
      p(c,12,-1,1,1,'#241e2b');
    }
    if(card.rank>=13){
      p(c,-11,-16,21,31,'#3d303d');
      ring(c,0,-13,9,'#ba9765',.8);
      p(c,-10,14,21,3,'#b58b5f');
    }
    figure(c,card.rank===12?-5:-2,card.rank===12?-4:2,suitSky[card.suit][1]);
    if(card.rank>=13){
      poly(c,[[-8,-11],[-8,-18],[-4,-14],[-2,-18],[0,-14],[4,-18],[4,-11]],'#d9b471');
      p(c,-5,-14,1,1,card.color);
    }
    illustratedPip(c,card,10,3,5);
  }
  function cardCorners(c,color){
    for(const x of[-1,1])for(const y of[-1,1]){
      line(c,x*17,y*29,x*13,y*29,color);
      line(c,x*17,y*29,x*17,y*26,color);
      p(c,x*15,y*27,1,1,color);
    }
  }
  function tarotSprite(card,faceUp){
    const key=faceUp?card.id:'back';
    if(tarotCache.has(key))return tarotCache.get(key);
    const sprite=document.createElement('canvas');sprite.width=44;sprite.height=70;
    const c=sprite.getContext('2d');
    c.translate(22,35);
    p(c,-21,-35,42,70,'#271e29');
    p(c,-22,-34,44,68,'#271e29');
    p(c,-21,-34,42,68,faceUp?'#d2b58a':'#68514e');
    p(c,-20,-33,40,66,faceUp?'#f0ddad':'#332634');
    p(c,-20,-31,1,61,faceUp?'#f8e7bf':'#58424d');
    if(!faceUp){
      p(c,-17,-30,34,60,'#382a3e');p(c,-16,-29,32,58,'#241d30');
      for(let row=-25;row<=25;row+=5)for(let col=-12;col<=12;col+=4){
        if(Math.abs(col)+Math.abs(row)<19)continue;
        p(c,col+(Math.abs(row/5)%2),row,1,1,'#71546a');
      }
      for(const y of[-20,20])star(c,0,y,2,'#b99a6d');
      ring(c,0,0,14,'#aa805f');ring(c,0,0,12,'#b28d67');septagram(c,0,0,10,'#ecd5a2');
      cardCorners(c,'#ad886a');
    }else{
      p(c,-19,-25,38,48,'#7b574b');
      c.save();c.beginPath();c.rect(-18,-24,36,46);c.clip();
      horizon(c,card);
      if(card.arcana==='major')major(c,card.index,card.color);
      else minor(c,card);
      c.restore();
      p(c,-18,-24,36,1,'#d0ae74');p(c,-18,21,36,1,'#b79066');
      for(const x of[-13,13])star(c,x,-29,1,'#ad7a55');
      for(const x of[-16,16])p(c,x,27,1,1,'#a17553');
      c.fillStyle='#442b32';c.textAlign='center';c.font='600 6px "Source Code Pro",monospace';
      c.fillText(card.label,0,-27);
      const title=longTitles[card.name]||[card.name.replace(/^(O |A |Os )/,'')];
      if(title.length===1)c.fillText(title[0],0,29,32);
      else{
        c.font='600 5px "Source Code Pro",monospace';
        c.fillText(title[0],0,27,33);c.fillText(title[1],0,32,33);
      }
    }
    tarotCache.set(key,sprite);
    return sprite;
  }
  function tarot(c,item){
    const card=D.TAROT.find(card=>card.id===item.cardId)||D.TAROT[0];
    p(c,-20,-32,44,70,'rgba(10,6,15,.6)');
    c.imageSmoothingEnabled=false;c.drawImage(tarotSprite(card,item.faceUp),-22,-35);
  }
  function bottle(c,item,time=0){
    const kind=item.kind,liquid=item.potion?.color||'#688080';let outline;
    const variants={
      'bottle-teardrop':[[-5,-23],[5,-23],[6,-12],[15,5],[15,13],[8,22],[-8,22],[-15,13],[-15,5],[-6,-12]],
      'bottle-crescent':[[-5,-22],[5,-22],[6,-14],[17,-8],[18,12],[6,22],[-12,17],[-18,6],[-15,-6],[-7,-12]],
      'bottle-hex':[[-7,-21],[7,-21],[8,-13],[17,-7],[17,11],[9,20],[-9,20],[-17,11],[-17,-7],[-8,-13]],
      'bottle-twin':[[-6,-22],[6,-22],[6,-13],[16,-9],[16,2],[11,7],[17,14],[12,21],[-12,21],[-17,14],[-11,7],[-16,2],[-16,-9],[-6,-13]],
      'bottle-pyramid':[[-5,-22],[5,-22],[6,-14],[16,9],[20,19],[-20,19],[-16,9],[-6,-14]],
      'bottle-orb':[[-5,-24],[5,-24],[6,-15],[14,-12],[20,0],[18,12],[9,20],[-9,20],[-18,12],[-20,0],[-14,-12],[-6,-15]]
    };
    if(variants[kind])outline=variants[kind];
    else if(kind==='bottle-tall')outline=[[-6,-25],[6,-25],[6,-15],[11,-8],[11,23],[-11,23],[-11,-8],[-6,-15]];
    else if(kind==='bottle-square')outline=[[-6,-20],[6,-20],[6,-12],[16,-8],[16,20],[-16,20],[-16,-8],[-6,-12]];
    else if(kind==='bottle-heart')outline=[[0,21],[-19,3],[-19,-8],[-11,-14],[-4,-10],[-4,-20],[4,-20],[4,-10],[11,-14],[19,-8],[19,3]];
    else outline=[[-5,-22],[5,-22],[5,-12],[13,-7],[16,3],[13,16],[5,21],[-5,21],[-13,16],[-16,3],[-13,-7],[-5,-12]];
    const servings=item.potion?Math.max(0,Math.min(3,Math.trunc(item.servings??3))):0;
    c.save();c.lineJoin='round';c.beginPath();
    outline.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.strokeStyle='#150e28';c.lineWidth=5;c.stroke();c.strokeStyle='#9ab5d1';c.lineWidth=2;c.stroke();c.restore();
    poly(c,outline,'#b0d6dc');c.save();c.beginPath();
    outline.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.clip();
    p(c,-21,-18,42,46,'#241e40');
    p(c,-17,-18,30,36,'#3a385d');p(c,-14,-14,23,30,'#514973');
    p(c,-7,-16,12,36,'#343052');p(c,12,-10,1,24,'#9facca');
    if(servings){
      const level=15-(servings-1)*10;
      p(c,-17,level,34,26-level,liquid);
      line(c,-16,level,16,level,'#d2c8bc');
      for(let i=0;i<4;i++)p(c,((i*17)%23)-11,level+1+((i*57+17-(Math.floor(time/130)%18))%17+17)%17,2,1,'#fff4bc');
    }
    line(c,-10,-11,-10,12,'#9fbace',2);p(c,-9,-9,2,4,'#fff2d8');p(c,-7,-10,2,2,'#ede7ff');
    if(time%3100<620)star(c,-9,-6+Math.floor(time%3100/155),2,'#fffceb');
    c.restore();
    const top=kind==='bottle-tall'?-28:-24;
    p(c,-8,top-1,16,9,'#23122c');p(c,-7,top,14,7,'#8b483e');p(c,-6,top,10,5,'#b46c40');
    p(c,-5,top,2,5,'#f5b36b');p(c,-7,top,14,1,'#ffe39b');
    p(c,-8,top+7,16,3,'#a9623a');p(c,-8,top+7,16,1,'#ffd47b');
    p(c,-11,-1,22,16,'#93573f');
    p(c,-10,0,20,14,'#ddd6bb');p(c,-9,1,18,12,'#e7dfc9');if(item.labelCanvas)c.drawImage(item.labelCanvas,-9,1,18,12);else {line(c,-5,5,5,5,'#b4a78c');line(c,-3,9,3,9,'#b4a78c');}
  }
  const instruments={
    'salt-bowl':(c)=>{
      oval(c,0,11,24,7,'#181b25');
      poly(c,[[-25,-3],[-19,12],[-11,16],[11,16],[19,12],[25,-3]],'#4b6879');
      line(c,-18,10,17,10,'#6f8b91',2);
      oval(c,0,-3,25,9,'#92adb3');
      oval(c,0,-3,21,6,'#354851');
      oval(c,0,-5,18,5,'#ddd9d4');
      for(const [x,y]of[[-12,-6],[-6,-8],[-4,-4],[2,-8],[8,-5],[13,-3]])p(c,x,y,2,1,'#fff5e5');
    },
    mortar:(c)=>{
      oval(c,1,18,28,6,'#2a222b');
      poly(c,[[-28,-6],[-21,10],[-14,19],[14,19],[23,9],[28,-6]],'#676b73');
      poly(c,[[-22,-4],[-18,10],[-13,14],[-8,15],[-13,8],[-17,-4]],'#a6a39d');
      oval(c,0,-7,28,10,'#a4a5a4');
      oval(c,0,-6,22,6,'#3e4850');
      line(c,6,-5,24,-22,'#4c443f',9);
      line(c,6,-7,24,-24,'#9e8e78',7);
      line(c,11,-13,22,-24,'#c2b399',2);
      for(const [x,y]of[[-18,3],[-11,6],[13,2],[18,7],[5,13]])p(c,x,y,2,1,'#4e535c');
    },
    'spell-bell':(c,time,react,soft)=>{
      if(react&&!soft)c.rotate(Math.sin(time/55)*react*.16);
      line(c,0,-11,0,-22,'#9b6d35',5);
      p(c,-5,-23,10,3,'#e1b862');
      poly(c,[[-8,-10],[8,-10],[11,-4],[13,8],[18,14],[-18,14],[-13,8],[-11,-4]],'#8b5c30');
      poly(c,[[-7,-9],[5,-9],[7,-4],[8,9],[13,12],[-15,12],[-10,6],[-9,-2]],'#c69a4c');
      line(c,-6,-5,-8,9,'#f0cd7d',2);
      oval(c,0,13,18,5,'#efc778');oval(c,0,14,14,3,'#76522e');
      p(c,-2,15,4,6,'#a37039');
    },
    hourglass:(c,time)=>{
      const phase=(time%4400)/4400;
      poly(c,[[-11,-20],[11,-20],[9,-9],[2,0],[9,9],[11,21],[-11,21],[-9,9],[-2,0],[-9,-9]],'#769295');
      poly(c,[[-8,-19],[8,-19],[5,-7],[1,-1],[-1,1],[-5,-7]],'#354253');
      poly(c,[[0,1],[6,11],[8,21],[-8,21],[-6,11]],'#354253');
      poly(c,[[-7,-15+phase*8],[7,-15+phase*8],[0,-1]],'#e3b76f');
      poly(c,[[0,19-phase*7],[8,21],[-8,21]],'#d8a463');
      p(c,0,2+(time/62)%12,1,3,'#f1d597');
      line(c,-9,-15,-6,-6,'#b4c5be');
      for(const y of[-23,21]){p(c,-14,y,28,4,'#a77a4c');p(c,-12,y,24,1,'#e5bc7b');}
    },
    'scrying-mirror':(c,time,react)=>{
      poly(c,[[-11,22],[11,22],[20,28],[-20,28]],'#785544');
      p(c,-3,15,6,10,'#bd9667');
      oval(c,0,-7,23,25,'#745444');oval(c,0,-8,21,23,'#c99f6a');
      oval(c,0,-8,18,20,'#252335');oval(c,-2,-9,14,17,'#32364b');
      line(c,-13,-9,-5,-20,'#5a5b70',2);
      line(c,-11,-7,-6,-13,'#747389');
      if(react){ring(c,0,-8,5+Math.round(react*5),'#b7a9c2');star(c,1,-9,2,'#d0bca3');}
      for(const [x,y]of[[-16,-23],[16,-23],[-16,7],[16,7]])p(c,x,y,2,2,'#efd49b');
    },
    pendulum:(c,time,react,soft)=>{
      const sway=soft?0:Math.sin(time/140)*react*7;
      ring(c,0,-24,4,'#cfc0b2');
      for(let y=-20;y<7;y+=3)p(c,sway*(y+20)/26,y,2,1,'#bcb2ad');
      poly(c,[[sway-11,12],[sway-5,6],[sway+6,6],[sway+11,12],[sway+1,27]],'#55426a');
      poly(c,[[sway-11,12],[sway-5,7],[sway,14],[sway+1,27]],'#9a81b2');
      poly(c,[[sway,14],[sway+6,7],[sway+11,12],[sway+1,27]],'#77618f');
      line(c,sway-6,12,sway-2,17,'#c3a9ca');
    },
    'runestone-set':(c)=>{
      for(const [i,[x,y]]of[[-18,-9],[13,-11],[-5,12],[18,12]].entries()){
        oval(c,x,y,12,10,'#3c3b4c');oval(c,x-1,y-2,10,8,['#8a7d89','#746d80','#a79b9b','#7a8793'][i]);
        line(c,x-2,y-6,x-2,y+3,'#3d2f42');
        line(c,x-2,y-3,x+3,y-6,'#534051');
        if(i%2===0)line(c,x-2,y-3,x+3,y+1,'#534051');
        p(c,x-6,y-5,2,1,'#ccc6c0');
      }
    },
    quartz:(c)=>{
      poly(c,[[-23,17],[-18,-3],[-11,-9],[-8,-2],[-5,-20],[5,-26],[13,-21],[15,-9],[21,-12],[26,-3],[20,20],[-12,24]],'#8093af');
      poly(c,[[-5,-20],[5,-25],[2,10],[-7,20]],'#d5dee1');
      poly(c,[[5,-25],[12,-21],[10,7],[2,10]],'#a6bece');
      poly(c,[[15,-8],[21,-11],[19,8],[12,17],[12,4]],'#d8e4e0');
      poly(c,[[-18,-3],[-11,-9],[-8,-1],[-16,16],[-22,17]],'#c5c8d8');
      line(c,-4,-18,-9,14,'#f6e9dc',2);line(c,18,-5,14,9,'#f8eee4');
    },
    obsidian:(c)=>{
      poly(c,[[-22,14],[-19,-5],[-7,-18],[8,-21],[22,-10],[20,9],[12,20],[-6,22]],'#171623');
      poly(c,[[-19,-5],[-7,-18],[8,-21],[1,-5],[-12,5]],'#5d4e69');
      poly(c,[[1,-5],[8,-21],[22,-10],[20,9],[12,20],[8,4]],'#302941');
      line(c,-16,-5,-6,-15,'#8a7890',2);
      line(c,-10,10,-5,15,'#42364e');line(c,13,-14,18,-10,'#68586f');
    },
    'ritual-key':(c)=>{
      oval(c,-15,0,14,13,'#8b663d');oval(c,-15,-1,12,12,'#d0a55c');
      oval(c,-15,-1,7,6,'#433541');
      line(c,-1,0,24,0,'#a07940',5);
      line(c,-1,-2,24,-2,'#e9c071',2);
      p(c,16,1,4,8,'#c49953');p(c,22,1,4,5,'#ddae5b');
      line(c,-24,-5,-20,-10,'#f3ca78',2);
    },
    'moon-lamp':(c,time,react,soft,item)=>{
      ring(c,0,-16,14,'#7a6551');
      poly(c,[[-15,-15],[15,-15],[22,16],[15,26],[-15,26],[-22,16]],'#62514d');
      p(c,-13,-13,26,33,item.lit===false?'#405253':'#718b77');
      p(c,-9,-10,18,25,item.lit===false?'#354747':'#85967a');
      if(item.lit!==false)flame(c,0,14,time,.62,soft);
      for(const x of[-11,10])p(c,x,-13,2,33,'#a18c68');
      p(c,-17,-16,34,3,'#b09465');p(c,-16,22,32,3,'#a58661');
    },
    'wax-seal':(c)=>{
      oval(c,-14,10,15,10,'#682b42');
      oval(c,-14,8,14,8,'#963c54');ring(c,-14,8,8,'#c26769',.7);
      star(c,-14,8,4,'#dd8c86');
      oval(c,13,12,12,6,'#6b493c');oval(c,13,10,12,4,'#b18051');
      poly(c,[[8,7],[8,0],[5,-8],[8,-18],[17,-19],[21,-13],[18,-5],[17,7]],'#945f3c');
      p(c,9,-16,4,11,'#c98c5a');p(c,7,6,13,3,'#d3a269');
    }
  };
  function draw(c,item,time=0,soft=false){
    c.save();c.translate(item.x||0,item.y||0);c.rotate((item.rotation||0)*Math.PI/180);const kind=item.kind||item.id,react=Math.max(0,1-(time-(item.reacted||-10000))/1100),bob=soft?0:Math.sin(react*Math.PI)*2;
    if(root.EnchantedProps?.draw(c,item,time,soft)){c.restore();return;}
    if(kind.startsWith('herb-'))herb(c,kind.slice(5),time);
    else if(kind.startsWith('bottle-'))bottle(c,item,soft?0:time);
    else if(kind.startsWith('dragon-egg-')&&root.DragonArt){root.DragonArt.drawEgg(c,root.DragonCatalog.find(kind.slice(11)),0,0,.50,{time});}
    else if(kind==='tarot')tarot(c,item);
    else if(kind==='candle')candle(c,item,time,soft);
    else if(Object.hasOwn(instruments,kind))instruments[kind](c,time,react,soft,item);
    else if(kind==='mat-star'||kind==='mat-spread'){
      const w=item.w||242,h=item.h||170;p(c,-w/2+3,-h/2+3,w,h,'#080808');p(c,-w/2,-h/2,w,h,'#0d0d11');for(let x=-w/2+7;x<w/2-7;x+=10){p(c,x,-h/2+5,4,1,'#65636c');p(c,x,h/2-5,4,1,'#65636c');}for(let y=-h/2+7;y<h/2-7;y+=10){p(c,-w/2+5,y,1,4,'#65636c');p(c,w/2-5,y,1,4,'#65636c');}
      if(kind==='mat-star'){ring(c,0,0,74,'#7b7884');septagram(c,0,0,69,'#b9b6bf');}
      else D.spreadSlots(item.slots||3).forEach((slot,i)=>{c.strokeStyle='#6c6878';c.lineWidth=1;c.setLineDash([3,3]);c.strokeRect(slot.x-21,slot.y-33,42,66);c.setLineDash([]);c.fillStyle='#aaa4b4';c.font='7px "Source Code Pro"';c.textAlign='center';c.fillText(String(i+1),slot.x,slot.y+3);});
    }else if(kind==='cornucopia'){
      // Empty horn: curled tip, ribbed gold body and a deep elliptical mouth.
      poly(c,[[-39,16],[-39,23],[-33,28],[-24,28],[-15,24],[-5,18],[7,14],[20,11],[30,1],[32,-13],[27,-25],[17,-31],[5,-28],[-3,-17],[-9,-2],[-15,10],[-24,19],[-30,20],[-34,17],[-34,12]],'#674523');
      poly(c,[[-37,17],[-36,23],[-30,25],[-23,24],[-13,19],[-3,12],[8,8],[20,6],[28,-3],[27,-17],[19,-26],[8,-25],[1,-16],[-6,1],[-13,13],[-24,21],[-31,22]],'#b5873c');
      poly(c,[[-34,22],[-25,21],[-15,16],[-6,7],[2,-8],[9,-23],[16,-25],[18,-17],[12,-2],[3,10],[-9,18],[-22,24]],'#dcb864');
      poly(c,[[-29,23],[-20,19],[-10,10],[0,-5],[6,-20],[10,-25],[12,-24],[7,-9],[-2,7],[-12,18],[-23,24]],'#f2d68b');
      for(const [x,y,u,v]of[[-26,19,-23,25],[-18,14,-12,21],[-10,5,-2,15],[-4,-5,7,9],[2,-16,15,2]]){line(c,x,y,u,v,'#805426',2);line(c,x-1,y+1,u-1,v+1,'#e8c777');}
      c.save();c.translate(19,-13);c.rotate(-.35);oval(c,0,0,15,21,'#705026');oval(c,-1,-1,13,19,'#eccb75');oval(c,0,-1,10,16,'#46321f');oval(c,3,2,7,13,'#211e1a');line(c,-9,-13,-12,-5,'#fff0b5',2);line(c,-12,-3,-11,7,'#d9ac51',2);line(c,7,13,2,17,'#987039',2);c.restore();
      if(react>0)star(c,8,-29-bob,2,'#f4df9d');
    }else if(kind.startsWith('plate-')){
      const colors={'plate-bronze':['#61432e','#a7794b','#d9b276','#8f633e'],'plate-silver':['#535b65','#aeb7bd','#eef0e9','#858e98'],'plate-gold':['#705124','#c7a14b','#f5db89','#a78335'],'plate-white':['#8e8b85','#deddd5','#fffef3','#bebcb5']},v=colors[kind];
      oval(c,1,5,51,22,'#111215');oval(c,0,0,51,23,v[0]);oval(c,0,-2,50,22,v[1]);oval(c,0,-4,44,18,v[2]);oval(c,0,-3,40,15,v[3]);oval(c,0,-5,38,13,v[1]);ring(c,0,-3,46,v[2],.39);for(let i=0;i<5;i++)p(c,-32+i*5,-16+i%2,3,1,v[2]);if(react>0)star(c,32,-12-bob,3,v[2]);
    }else if(['apple-red','pear','orange','lemon','banana','fig','cherries'].includes(kind)){
      if(kind==='apple-red'){oval(c,-6,3,11,14,'#9c3c43');oval(c,6,3,11,14,'#c85c59');oval(c,-7,-2,4,5,'#df8a70');line(c,0,-12,2,-20,'#887050',2);leaf(c,1,-15,6,'#82945b');}
      else if(kind==='pear'){oval(c,0,8,13,13,'#b4ad57');oval(c,0,-3,8,13,'#c5bc67');oval(c,-4,8,7,10,'#d8cf85');line(c,0,-16,2,-22,'#806044',2);leaf(c,1,-17,5,'#7c945d');}
      else if(kind==='orange'){oval(c,0,2,16,17,'#cb873e');oval(c,-3,-1,12,13,'#dea150');for(const[x,y]of[[-8,4],[6,9],[3,-5],[-5,11]])p(c,x,y,1,1,'#ba7638');leaf(c,0,-13,6,'#7a9155');p(c,-2,-16,3,4,'#8b6f43');}
      else if(kind==='lemon'){poly(c,[[-21,0],[-15,-8],[-5,-13],[7,-11],[15,-5],[21,2],[15,10],[3,13],[-10,11]],'#c7b04f');oval(c,-1,-1,15,10,'#e3cb68');line(c,-10,-6,4,-8,'#f5df92',2);}
      else if(kind==='banana'){for(let i=2;i>=0;i--){c.save();c.translate(-4+i*6,-4+i*3);c.rotate(-.18+i*.12);poly(c,[[-21,-9],[-17,2],[-9,11],[4,14],[16,8],[22,-3],[17,-4],[10,4],[-1,6],[-11,0],[-15,-10]],['#ae9045','#d1b35c','#e7d080'][i]);line(c,-13,-5,-6,5,'#ebd888',2);p(c,17,-5,5,4,'#716244');c.restore();}}
      else if(kind==='fig'){poly(c,[[0,-21],[8,-9],[15,1],[13,15],[0,22],[-13,15],[-15,1],[-8,-9]],'#70536e');poly(c,[[0,-15],[9,-3],[10,12],[0,17],[-10,12],[-9,-3]],'#c0838e');oval(c,0,4,7,10,'#a6637e');for(const[x,y]of[[-3,-2],[3,0],[-4,6],[4,8],[0,12]])p(c,x,y,2,2,'#e2b794');}
      else{line(c,-10,4,2,-19,'#849060',2);line(c,11,5,2,-19,'#849060',2);leaf(c,2,-17,6,'#8b9c66');oval(c,-10,9,10,11,'#983d55');oval(c,10,11,10,11,'#b74e60');oval(c,-13,5,3,4,'#d78c8a');oval(c,7,6,3,4,'#e09b92');}
    }else if(kind==='roses'){
      for(let i=0;i<3;i++){const x=(i-1)*15,y=-10+(i%2)*7-bob;line(c,x,y+7,x*.3,24,'#6c8b60',2);leaf(c,x*.6,15,6,'#789267',i%2?-1:1);oval(c,x,y,10,8,['#c36d8e','#d49c66','#9d8bc0','#c8aa6b'][(i+(item.tint||0))%4]);ring(c,x,y,5,'#6c4b60');}}
    else if(kind.startsWith('crystal-')||kind==='pearl'){
      const stone=root.MagicEquipment?.lookup(root.MagicEquipment.stones,kind==='pearl'?'pearl':kind.slice(8));
      if(kind==='pearl'){oval(c,0,1,14,13,'#a586a8');oval(c,-1,-1,11,11,stone?.[2]||'#edd1d2');star(c,-4,-5,4,'#fff3de');}
      else root.MagicEquipment?.gem(c,0,0,stone?.[2]||'#cabfdd');
    }
    else if(kind==='coins'){
      const fill=Math.min(1,(item.contents?.length||0)/24);c.translate(0,12*(1-fill));c.scale(.70+.30*fill,.65+.35*fill);
      poly(c,[[-14,-17],[12,-17],[9,-8],[22,7],[18,23],[-18,23],[-22,9],[-9,-8]],'#7f6047');poly(c,[[-12,-7],[9,-7],[17,11],[12,20],[-13,20],[-17,10]],'#a38456');line(c,-14,-9,14,-9,'#d3b577',3);for(let i=0;i<3;i++){oval(c,-8+i*9,17-bob,6,3,'#d5b867');ring(c,-8+i*9,16-bob,5,'#96743e',.5);}
    }else if(kind==='cauldron'){
      for(const side of [-1,1]){
        p(c,side*19-4,23,8,8,'#1d1129');p(c,side*19-3,28,6,2,'#b07950');
        ring(c,side*31,0,7,'#d59452');ring(c,side*31,0,6,'#78513b');
      }
      oval(c,0,6,32,23,'#150f23');oval(c,0,5,30,21,'#383047');oval(c,4,5,26,21,'#231c35');
      oval(c,-21,5,4,9,'#544969');p(c,-23,1,2,8,'#81789d');
      oval(c,0,-8,32,11,'#a26846');oval(c,0,-10,32,10,'#f0b863');
      oval(c,0,-10,30,9,'#24172c');oval(c,0,-9,28,7,item.potion?.color||item.liquid||'#277876');
      ring(c,0,-9,25,'#8ce2bc',.20);ring(c,0,13,7,'#c89a56');
      star(c,0,13,4,'#f7d797');
      for(let i=0;i<6;i++){
        const q=soft?.35:(time/2100+i*.27)%1;
        ring(c,-17+i*7,-8-q*(i%2?16:9),1+q*1.7,'#c1ead1',.85);
      }
    }else if(kind==='spoon'){
      c.rotate(-.32);line(c,0,-18,0,28,'#b9b5ac',3);oval(c,0,-21,7,10,'#aaaeb4');oval(c,0,-22,5,7,'#666c75');line(c,-2,-25,-2,-17,'#dbd9ca');
    }else if(kind==='crystal'){
      oval(c,0,-5,25,25,'#1a142e');oval(c,0,-5,24,24,'#d6c3f8');
      oval(c,0,-5,23,23,['#5a4eab','#964597','#258181'][(item.tint||0)%3]);
      oval(c,3,0,18,16,'#352a6c');oval(c,6,3,13,11,'#241943');
      ring(c,0,-4,16,'#be99e0',.37);
      oval(c,-10,-18,5,4,'#efe7ff');oval(c,-15,-12,2,2,'#efd6fd');
      for(let i=0;i<9;i++)p(c,i*7%29-12,-12+i*19%22,1,1,'#fff1d0');
      for(const side of [-1,1])poly(c,[[0,17],[side*23,7],[side*18,23],[side*10,26]],'#a67041');
      oval(c,0,21,19,4,'#f0be75');p(c,-16,22,32,7,'#553242');
      p(c,-21,28,42,4,'#b8804c');p(c,-19,28,38,1,'#f3ca80');
      star(c,0,24,4,'#ffe092');star(c,9,-14-bob,3,'#f3e4ff');
    }else if(kind==='grapes'){
      for(let row=0;row<4;row++)for(let i=0;i<4-row;i++)oval(c,(i-(3-row)/2)*10,row*8-12-bob,6,6,['#78619d','#9575aa','#604d7e'][(i+row)%3]);leaf(c,0,-21,9,'#8b9d70');
    }else if(kind==='pomegranate'){
      oval(c,0,3,18,18,'#a84b54');oval(c,-5,0,11,12,'#c96a6a');poly(c,[[-6,-14],[-8,-23],[0,-18],[8,-23],[6,-14]],'#946540');if(react>0)for(let i=0;i<5;i++)oval(c,-10+i*5,3+(i%2)*5,2,3,'#e2a493');
    }else if(kind==='olive'||kind==='laurel'){
      if(kind==='olive'){line(c,-28,13,26,-12,'#8c8762',2);for(let i=0;i<7;i++)leaf(c,-22+i*7,9-i*3,7,'#9daa8a',i%2?-1:1);}else for(let side of[-1,1])for(let i=0;i<6;i++){const a=-Math.PI/2+side*(.4+i*.32);leaf(c,Math.cos(a)*20,Math.sin(a)*20,6,'#96a06d',side);}
    }else if(kind==='lyre'){
      poly(c,[[-20,-28],[-10,-30],[-12,12],[0,23],[12,12],[10,-30],[20,-28],[21,17],[10,29],[-10,29],[-21,17]],'#c2a05a');line(c,-17,-18,17,-18,'#e0c27e',3);for(let x=-10;x<=10;x+=5)line(c,x,-18,x+(react>0?Math.sin(time/70+x)*react:0),17,'#ddcfad');
    }else if(kind==='shell'){
      poly(c,[[-24,9],[-21,-4],[-13,-14],[0,-17],[13,-14],[21,-4],[24,9],[8,13],[0,8],[-8,13]],'#d2c4bd');for(let i=-2;i<=2;i++)line(c,0,9,i*8,-12+Math.abs(i)*3,'#a39096');
    }else if(kind==='apple'){
      oval(c,-7,2,12,15,'#b59647');oval(c,7,2,12,15,'#cfaf5b');p(c,-1,-19,3,8,'#716044');leaf(c,1,-15,7,'#8f9b65');star(c,-8,-5,3,'#f1dfaa');
    }else if(kind==='amphora'){
      poly(c,[[-7,-29],[7,-29],[5,-15],[16,-6],[17,14],[8,28],[-8,28],[-17,14],[-16,-6],[-5,-15]],'#a87956');ring(c,-14,-9,8,'#c49b68');ring(c,14,-9,8,'#c49b68');line(c,-14,5,14,5,'#28252a',3);for(let x=-10;x<11;x+=6){line(c,x,7,x,12,'#302a29');line(c,x,12,x+4,12,'#302a29');}p(c,-9,28,18,3,'#785336');
    }else if(kind==='incense'){
      oval(c,0,11,30,7,'#8c7254');line(c,-22,7,20,-11,'#a69071',2);p(c,20,-12,2,2,item.lit===false?'#665a4c':'#d39769');if(item.lit!==false)for(let i=0;i<6;i++){const q=(time/3500+i*.17)%1;const x=20+Math.sin(q*6+i)*4,y=-14-q*35;p(c,x,y,2,2,'#79767e');}
    }else if(kind==='ink'){
      poly(c,[[-17,-20],[17,-20],[25,-12],[25,23],[18,29],[-19,29],[-25,24],[-25,-11]],'#130e1e');
      p(c,-21,-11,43,34,'#28203c');p(c,-20,-11,3,28,'#595072');p(c,18,-11,2,29,'#423760');
      oval(c,0,-20,19,7,'#8f6741');oval(c,0,-21,19,6,'#e0ae67');
      oval(c,0,-21,16,5,D.inkColor(time));
      if(!(item.open||item.forcedOpen)){
        p(c,-18,-28,36,8,'#693946');oval(c,0,-28,18,4,'#ce9157');
        oval(c,0,-28,14,3,'#a45944');p(c,-17,-23,34,2,'#f4ca79');
      }else{p(c,24,-11,24,8,'#5b3042');oval(c,36,-11,12,3,'#d49259');}
      p(c,-23,-7,46,28,'#a06d45');p(c,-21,-6,42,25,'#ecd6a1');
      c.fillStyle='#301a2b';c.font='900 8px "Source Code Pro"';c.textAlign='center';
      c.fillText('TINTA',0,4);c.fillText('MÁGICA',0,14);
    }else{
      root.OfferingArt?.draw(c,item,time,soft);
    }
    c.restore();
  }
  function icon(kind,options={}){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=72;
    const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;
    const spec=D.INVENTORY.find(i=>i.kind===kind)||{w:50,h:50};
    ctx.translate(36,36);
    const scale=Math.min(.9,62/Math.max(spec.w,spec.h));ctx.scale(scale,scale);
    draw(ctx,{...spec,color:0,born:Date.now(),lifeMs:D.CANDLE_MAX,cardId:'major-0',faceUp:true,...options,kind,x:0,y:0},0,true);
    return canvas;
  }
  root.VivaArt=Object.freeze({p,line,poly,oval,ring,star,leaf,septagram,flame,draw,icon});
})(window);
