(function(root){
  'use strict';
  const {p,line,poly,oval,ring,star,leaf}=root.VivaArt;
  const outline='#1b171d';
  const green='#647a67';
  const silver='#d1d0c4';
  const red='#a20920';
  const wineRed='#6f1728';
  const brass='#c19854';
  const goldenEdge='#f0cf83';
  const wheat='#e6ba80';
  const dust='#fff0cb';
  function breadSlice(c,x,y){
    poly(c,[[x-11,y+11],[x-13,y+6],[x-12,y-6],[x-6,y-11],[x+5,y-11],[x+12,y-5],[x+11,y+9],[x+7,y+12]],'#724027');
    poly(c,[[x-10,y+8],[x-10,y-5],[x-5,y-9],[x+5,y-8],[x+9,y-4],[x+9,y+8],[x+6,y+10]],wheat);
    for(const [ox,oy]of[[-5,-4],[3,-5],[-5,5],[4,6],[0,2]])p(c,x+ox,y+oy,2,1,'#b78755');
    line(c,x-7,y-7,x+3,y-7,dust);
  }
  function bread(c,item){
    const remaining=Number.isFinite(item.servings)?item.servings:4;
    oval(c,1,12,27,6,'#241b1e');
    if(remaining<=0){
      for(const [x,y]of[[-15,10],[-8,8],[-3,13],[6,11],[13,8],[16,12],[22,10]])p(c,x,y,2,2,wheat);
      return;
    }
    const end=[0,0,8,14,20][Math.max(1,Math.min(4,Math.trunc(remaining)))];
    poly(c,[[-29,7],[-27,-5],[-19,-13],[-7,-16],[9,-16],[end,-10],[end+4,-3],[end+4,10],[end-3,14],[-18,13]],'#43271f');
    poly(c,[[-27,5],[-24,-5],[-17,-11],[-5,-14],[8,-14],[end,-9],[end+2,7],[end-4,11],[-19,11]],'#a25c36');
    poly(c,[[-25,1],[-19,-7],[-11,-11],[5,-12],[end,-8],[end-1,-3],[end-6,3],[-17,6]],'#be7d4d');
    line(c,-21,-3,-13,-8,'#dfab68',2);
    for(const x of[-10,0,10])if(x<end-2){
      line(c,x-4,-9,x+2,-2,'#683725',2);
      line(c,x-5,-9,x+1,-3,wheat);
    }
    if(remaining<4)breadSlice(c,end,1);
    p(c,-20,9,5,1,'#8a4a32');
  }
  function wineBottle(c,item){
    poly(c,[[-5,-30],[5,-30],[6,-18],[9,-11],[13,-8],[15,26],[13,31],[-13,31],[-15,26],[-13,-8],[-9,-11],[-6,-18]],outline);
    poly(c,[[-4,-28],[4,-28],[4,-16],[7,-10],[11,-7],[13,26],[11,29],[-11,29],[-13,26],[-11,-7],[-7,-10],[-4,-16]],'#303e38');
    const remaining=Number.isFinite(item.servings)?item.servings:4;
    if(remaining>0){
      const level=[0,18,11,3,-5][Math.max(1,Math.min(4,Math.trunc(remaining)))];
      p(c,-11,level,22,27-level,'#451a2c');
      oval(c,0,level,11,2,'#814557');
    }
    p(c,-5,-32,10,5,'#aa6d4e');
    p(c,-4,-32,8,2,'#d4aa70');
    p(c,-6,-27,12,4,'#8f1929');p(c,2,-27,3,4,'#b9474a');
    line(c,-8,-7,-10,8,'#788779',2);
    line(c,-10,17,-10,25,'#718476');line(c,10,18,11,27,'#526456');
    p(c,-10,2,20,17,'#ad8f70');p(c,-9,3,18,15,'#e5c8a2');
    ring(c,0,9,4,'#824354',.8);
    for(const [x,y]of[[-2,7],[1,7],[-1,10],[2,10],[0,12]])p(c,x,y,2,2,wineRed);
    line(c,-5,16,5,16,'#af7c68');
  }
  function dagger(c){
    c.save();c.rotate(.67);
    const bladeOutline=[[0,-35],[-8,-24],[-7,-6],[-5,8],[5,8],[7,-6],[8,-24]];
    poly(c,bladeOutline,outline);
    poly(c,[[0,-32],[-6,-23],[-5,-5],[-3,5],[3,5],[5,-5],[6,-23]],'#a7a9a8');
    poly(c,[[0,-32],[-6,-23],[-5,-5],[-3,5],[0,5]],'#eae3d4');
    line(c,0,-27,0,4,'#77848a');
    for(let y=-16;y<-1;y+=5){line(c,2,y,3,y+3,wineRed);p(c,2,y+1,2,1,'#967978');}
    poly(c,[[-11,5],[-7,7],[7,7],[11,5],[11,11],[6,13],[-6,13],[-11,11]],'#7f5a3e');
    line(c,-9,8,9,8,brass,2);p(c,-2,9,4,3,'#9c2636');
    p(c,-4,12,8,15,outline);p(c,-3,12,6,15,'#70424c');
    for(let y=14;y<26;y+=3)line(c,-3,y,3,y+2,'#bc8382');
    oval(c,0,28,5,4,brass);oval(c,0,28,2,2,wineRed);
    c.restore();
  }
  function chalice(c,item,time,soft){
    oval(c,0,23,16,5,'#4f3231');
    oval(c,0,22,15,4,brass);
    oval(c,0,20,11,3,goldenEdge);
    p(c,-3,7,6,13,'#856445');p(c,-2,7,3,13,'#e0b867');
    oval(c,0,12,5,3,brass);p(c,-1,11,2,2,goldenEdge);
    poly(c,[[-20,-17],[20,-17],[17,-4],[12,3],[6,8],[-6,8],[-12,3],[-17,-4]],'#634438');
    poly(c,[[-18,-17],[18,-17],[15,-4],[10,2],[5,6],[-5,6],[-10,2],[-15,-4]],brass);
    poly(c,[[-16,-15],[-11,-14],[-9,-4],[-3,4],[-7,3],[-12,-3]],goldenEdge);
    oval(c,0,-17,20,7,goldenEdge);
    oval(c,0,-18,17,5,'#554339');
    if(item.drink){
      const color=typeof item.drink==='object'&&/^#[0-9a-f]{3,8}$/i.test(item.drink.color||'')?item.drink.color:wineRed;
      oval(c,0,-16,14,3,color);
      const wave=soft?0:Math.round(Math.sin(time/270)*2);
      line(c,-8+wave,-15,5+wave,-15,'#e2afb0');
    }
    line(c,-16,-15,-8,-13,goldenEdge);
    p(c,-2,-4,4,3,wineRed);
  }
  function altarMark(c,item,w){
    if(!item.offered)return false;
    if(!item.gore){
      ring(c,0,8,w*.37,'#a78aba',.48);
      star(c,-w*.31,2,2,'#d0b6df');
      return true;
    }
    ring(c,0,5,w*.37,'#b82439',.51);
    ring(c,0,5,w*.41,'#672733',.48);
    for(const side of[-1,1]){
      line(c,side*w*.34,6,side*w*.41,6,'#d54c54');
      p(c,side*w*.37-1,9,3,2,red);
    }
    for(const [x,y] of [[-.25,14],[-.16,17],[.11,16],[.31,12],[.37,15]]){
      p(c,x*w,y,4,2,wineRed);
      p(c,x*w+1,y,1,1,'#c24a54');
    }
    return true;
  }
  function coat(item,base,light,shade){
    const id=item.coat;
    if(!id||id==='default')return [base,light,shade];
    const color=root.MagicEquipment?.lookup(root.MagicEquipment.coats[item.kind],id)?.[2];
    return color?[color,color,'#69575d']:[base,light,shade];
  }
  function hen(c,item,time,soft){
    const [body,light,shade]=coat(item,'#c5a99c','#ded0bf','#a48c85');
    const offered=altarMark(c,item,60);
    const blink=!soft&&time%5100>4930;
    oval(c,-1,16,24,5,'#231c24');
    for(const x of[-8,2]){line(c,x,9,x,15,'#91653c',2);line(c,x-3,15,x+3,15,'#c69555');}
    poly(c,[[-23,7],[-28,-5],[-27,-15],[-19,-9],[-14,-17],[-10,-7],[-5,-12],[-3,4]],'#61515a');
    line(c,-25,-8,-19,2,'#c6b0a2',2);line(c,-17,-8,-12,2,'#b28980',2);
    oval(c,-3,3,22,13,'#55474d');oval(c,-4,1,20,12,body);oval(c,-8,1,13,8,light);
    poly(c,[[-20,0],[-12,-4],[-1,-4],[7,1],[-4,8],[-15,6]],shade);
    for(const y of[-1,3])line(c,-15,y,-6,y+2,'#e9d4bc');
    const headY=offered?-1:-9;
    oval(c,14,headY,10,10,body);
    oval(c,14,headY-2,8,7,'#eee0c6');
    poly(c,[[9,headY-8],[10,headY-13],[13,headY-10],[16,headY-14],[17,headY-9],[20,headY-12],[21,headY-7]],'#ad2132');
    poly(c,[[20,headY-2],[27,headY],[21,headY+3]],'#e1a14f');
    p(c,16,headY-3,blink||offered?3:2,blink||offered?1:2,'#2d242d');
    oval(c,19,headY+5,3,4,'#a83242');
  }
  function rabbit(c,item,time,soft){
    const [body,light,shade]=coat(item,'#b8a6ad','#cbc1c1','#a7919d');
    const offered=altarMark(c,item,58);
    const ears=offered?8:0;
    oval(c,-1,17,26,6,'#241d25');
    oval(c,-21,5,6,6,'#ded5c9');
    oval(c,-5,4,22,15,'#716775');oval(c,-6,2,21,14,body);
    oval(c,-10,-2,13,9,light);
    oval(c,-11,9,13,7,shade);oval(c,7,13,11,6,'#d2c8c2');
    oval(c,10,-8,13,12,shade);oval(c,16,-7,11,10,light);
    poly(c,[[2,-15],[0,-27+ears],[3,-30+ears],[8,-27+ears],[10,-14]],'#766779');
    poly(c,[[3,-18],[3,-27+ears],[5,-28+ears],[8,-24+ears],[9,-16]],'#b998a1');
    poly(c,[[9,-15],[11,-25+ears],[16,-29+ears],[20,-25+ears],[15,-13]],'#b8a7af');
    line(c,12,-17,16,-24+ears,'#dcb1ba',2);
    const blink=!soft&&time%4100>3970;
    p(c,18,-10,offered||blink?3:2,offered||blink?1:2,'#362a34');
    p(c,24,-6,3,2,'#9f707f');
    line(c,23,-3,26,0,'#987a88');
  }
  function goat(c,item,time,soft){
    const [body,light,shade]=coat(item,'#ad9e99','#c5b7a8','#74696d');
    const offered=altarMark(c,item,72);
    oval(c,0,22,30,5,'#281f23');
    poly(c,[[-26,-6],[-31,-14],[-30,-17],[-24,-13],[-19,-7]],'#646164');
    oval(c,-7,4,24,15,shade);oval(c,-9,3,21,13,body);
    poly(c,[[-24,4],[-14,-5],[-3,-5],[7,1],[9,13],[-15,14]],light);
    if(!offered){
      for(const [x,y]of[[-21,11],[-14,12],[0,12],[7,12]]){line(c,x,y,x-2,y+9,'#83746f',3);p(c,x-4,y+9,5,2,'#423b43');}
    }else{
      line(c,-18,14,0,17,'#8b7d77',4);line(c,0,17,12,16,'#8b7d77',4);p(c,10,16,6,3,'#463c43');
    }
    const head=offered?-4:-13;
    poly(c,[[8,9],[10,head],[19,head-3],[26,head],[23,head+11],[13,head+14]],'#968981');
    poly(c,[[13,head-3],[25,head-5],[31,head+1],[30,head+7],[21,head+12],[16,head+4]],light);
    poly(c,[[24,head+8],[28,head+8],[27,head+16],[23,head+13]],'#87746a');
    poly(c,[[15,head-3],[13,head-13],[14,head-18],[17,head-16],[18,head-7],[21,head-5]],'#77616b');
    poly(c,[[22,head-4],[21,head-13],[23,head-19],[25,head-18],[24,head-11],[27,head-5]],'#a8917c');
    line(c,14,head-13,15,head-7,'#ad9886');
    line(c,22,head-11,24,head-7,'#dbc1a0');
    poly(c,[[12,head],[7,head+4],[12,head+7],[17,head+3]],'#a98a82');
    p(c,23,head-1,3,offered?1:2,'#342a31');p(c,28,head+5,2,2,'#5d454e');
  }
  function moth(c,item,time,soft){
    altarMark(c,item,43);
    const move=soft||item.offered||item.gore?0:Math.round(Math.sin(time/153)*3);
    for(const side of[-1,1]){
      poly(c,[[side*2,-8],[side*17,-16+move],[side*23,-10+move],[side*19,0],[side*15,6],[side*10,13],[side*3,10]],'#5c435f');
      poly(c,[[side*3,-7],[side*15,-13+move],[side*20,-9+move],[side*17,-1],[side*11,7],[side*5,7]],'#b08693');
      line(c,side*4,-4,side*16,-10+move,'#e7c4ab');
      oval(c,side*14,-5,3,3,'#795062');oval(c,side*14,-5,1,1,'#e9c9a9');
      line(c,side, -8,side*6,-15,'#a59593');
    }
    p(c,-2,-10,4,20,'#46313c');p(c,-1,-7,2,13,'#c29191');
  }
  function scarab(c,item,time,soft){
    altarMark(c,item,35);
    const crawl=soft||item.offered||item.gore?0:Math.round(Math.sin(time/107));
    for(const side of[-1,1])for(const row of[-7,0,7]){
      line(c,side*7,row,side*13,row-3+crawl*side,'#69746c');
      line(c,side*13,row-3+crawl*side,side*16,row-2+crawl*side,'#a49681');
    }
    oval(c,0,-11,7,5,'#3b5149');
    line(c,-3,-13,-7,-16,'#a49a80');line(c,3,-13,7,-16,'#a49a80');
    oval(c,0,1,12,14,'#29393a');oval(c,-1,1,10,12,'#4c7670');
    oval(c,-4,-2,5,8,'#6c9b83');p(c,-1,-9,2,18,'#2b4f4c');line(c,-9,-4,8,-4,'#385c56');
    line(c,-7,-8,-9,-2,'#a3b69d');
  }
  function firefly(c,item,time,soft){
    altarMark(c,item,30);
    const shining=!item.offered&&!item.gore;
    const power=soft?.25:(Math.sin(time/220)+1)*.21+.14;
    if(shining){
      c.save();c.globalAlpha=power;oval(c,0,5,14,12,'#e0b866');c.restore();
    }
    for(const side of[-1,1]){
      poly(c,[[side*2,-8],[side*10,-11],[side*13,-7],[side*8,3],[side*3,7]],'#a1a69b');
      line(c,side*3,-6,side*11,-8,'#dde5cc');
      line(c,side*2,-6,side*5,-12,'#6f675e');
    }
    oval(c,0,-6,4,5,'#503c3d');oval(c,0,4,5,8,shining?'#b3a857':'#766a53');
    if(shining){p(c,-2,6,4,4,'#efdb8d');p(c,-1,7,2,2,'#fff0c6');}
  }
  function cricket(c,item,time,soft){
    altarMark(c,item,46);
    const sway=soft||item.offered||item.gore?0:Math.round(Math.sin(time/240));
    poly(c,[[-19,10],[-12,4],[-8,-6],[2,-2],[-4,4],[-10,5],[-13,10]],'#65735a');
    line(c,-18,10,-21,11,'#a1a184');
    oval(c,-4,0,14,7,'#4f604c');oval(c,-6,-2,13,5,'#738368');line(c,-14,-2,5,-1,'#b3ab8e');
    oval(c,12,-3,7,7,'#819071');p(c,14,-6,2,2,'#252329');
    line(c,13,-7,17,-12+sway,'#aaa28b');line(c,17,-12+sway,23,-13+sway,'#aaa28b');
    line(c,12,-8,13,-14-sway,'#aaa28b');line(c,13,-14-sway,17,-17-sway,'#aaa28b');
    line(c,7,3,11,11,'#627457');line(c,11,11,15,11,green);
  }
  const metals={
    'coin-bronze':['#5f3b2b','#946044','#c68e63','#f0ba77'],
    'coin-silver':['#51505c','#81828c','#b6b7ba','#efeee2'],
    'coin-gold':['#765227','#ac823c','#d8af53','#f9dc91']
  };
  function coin(c,item,time,soft){
    const [edge,shadow,face,light]=metals[item.kind];
    const elapsed=Number.isFinite(item.reacted)?time-item.reacted:Infinity;
    const phase=soft||elapsed<0||elapsed>440?1:elapsed/440;
    const rotation=phase*Math.PI*3;
    const turn=Math.max(.13,Math.abs(Math.cos(rotation)));
    const reverseInFlight=phase<1&&Math.cos(rotation)>0;
    const tails=(item.face==='tails')!==reverseInFlight;
    oval(c,0,12,11,3,'#251d25');
    c.save();
    c.translate(0,-Math.round(Math.sin(phase*Math.PI)*8));c.scale(turn,1);
    oval(c,1,1,13,13,edge);oval(c,0,0,13,12,shadow);
    oval(c,-1,-1,12,11,face);ring(c,-1,-1,10,light,.9);
    line(c,-9,-6,-7,-8,light,2);line(c,5,8,8,5,edge);
    for(const [x,y]of[[-8,2],[-7,5],[5,-7],[7,-5]])p(c,x,y,1,1,shadow);
    if(tails){
      poly(c,[[-2,-7],[0,-3],[4,-1],[0,1],[-2,5],[-4,1],[-7,-1],[-4,-3]],shadow);
      p(c,-2,-4,1,7,light);p(c,-5,-1,7,1,light);
    }else{
      poly(c,[[-3,6],[-4,2],[-4,-4],[0,-6],[2,-4],[4,-2],[3,0],[1,1],[1,3],[5,6]],shadow);
      p(c,-3,-4,1,4,light);p(c,-1,-5,2,1,light);
    }
    c.restore();
  }
  const sprites={
    'bread-loaf':bread,
    'wine-bottle':wineBottle,
    'ceremony-dagger':dagger,dagger,
    chalice,hen,rabbit,goat,
    'insect-moth':moth,
    'insect-scarab':scarab,
    'insect-firefly':firefly,
    'insect-cricket':cricket,
    'coin-bronze':coin,'coin-silver':coin,'coin-gold':coin
  };
  function draw(ctx,item,time=0,soft=false){
    const render=sprites[item.kind];
    if(!Object.hasOwn(sprites,item.kind))return false;
    const elapsed=Number.isFinite(item.reacted)?time-item.reacted:Infinity;
    const pulse=soft||elapsed<0||elapsed>560?0:Math.sin(elapsed/560*Math.PI);
    ctx.save();
    ctx.translate(0,-Math.round(pulse*2));
    render(ctx,item,time,soft);
    if(pulse&&item.kind==='ceremony-dagger')star(ctx,17,-21,Math.round(pulse*4),silver);
    ctx.restore();
    return true;
  }
  root.OfferingArt=Object.freeze({draw});
})(window);
