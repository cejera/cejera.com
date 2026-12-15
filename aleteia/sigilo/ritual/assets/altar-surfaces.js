(function(root){
  'use strict';

  const MATERIALS=Object.freeze([
    {id:'wood',name:'Madeira'},
    {id:'marble',name:'Mármore'},
    {id:'gold',name:'Ouro'},
    {id:'black-stone',name:'Pedra negra'}
  ].map(Object.freeze));
  const COLORS=Object.freeze([
    {id:'natural',name:'Natural',tone:null},
    {id:'vinho',name:'Vinho',tone:'#9b3e52'},
    {id:'bosque',name:'Bosque',tone:'#536f4c'},
    {id:'meia-noite',name:'Meia-noite',tone:'#465a8c'},
    {id:'ametista',name:'Ametista',tone:'#8565a0'},
    {id:'areia',name:'Areia',tone:'#b99b72'},
    {id:'bruma',name:'Bruma',tone:'#8ab0aa'},
    {id:'cinza',name:'Cinza',tone:'#a5a5a5'}
  ].map(Object.freeze));

  const TOP=[[38,68],[595,63],[619,102],[604,300],[34,307],[21,109]];
  const BEVEL=[[35,63],[599,57],[625,100],[610,307],[28,315],[15,107]];
  const FRONT=[[28,315],[610,307],[609,327],[30,335]];
  const EDGE_MARKS=[[43,85],[586,79],[596,283],[46,292]];

  const PALETTES={
    wood:{ground:'#493040',low:'#291828',mid:'#5c3944',line:'#774551',high:'#aa6c58',edge:'#80504a',front:'#2d1929'},
    marble:{ground:'#aaa6a2',low:'#77777b',mid:'#989399',line:'#c6c1b7',high:'#ebe5d8',edge:'#c2bdb4',front:'#666367'},
    gold:{ground:'#8e6a36',low:'#48351f',mid:'#7c582e',line:'#a87b3c',high:'#d9b471',edge:'#ba8c42',front:'#5c4326'},
    'black-stone':{ground:'#303137',low:'#1b1d22',mid:'#373940',line:'#484b53',high:'#60636b',edge:'#656772',front:'#22242b'}
  };

  function path(ctx,points){
    ctx.beginPath();
    ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    ctx.closePath();
  }

  function polygon(ctx,points,fill){
    path(ctx,points);
    ctx.fillStyle=fill;
    ctx.fill();
  }

  function stroke(ctx,points,color,width=1){
    ctx.strokeStyle=color;
    ctx.lineWidth=width;
    ctx.beginPath();
    ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);
    ctx.stroke();
  }

  function dot(ctx,x,y,width,height,color){
    ctx.fillStyle=color;
    ctx.fillRect(Math.round(x),Math.round(y),width,height);
  }

  function paletteFor(material,color){
    const palette=PALETTES[material];
    if(!color.tone)return palette;
    const mixed={};
    for(const [name,hex] of Object.entries(palette)){
      const values=[1,3,5].map(start=>{
        const source=parseInt(hex.slice(start,start+2),16);
        const target=parseInt(color.tone.slice(start,start+2),16);
        const targetAverage=[1,3,5].reduce((sum,channel)=>sum+parseInt(color.tone.slice(channel,channel+2),16),0)/3;
        let value=Math.round(source+(target-targetAverage)*.69+(targetAverage-91)*.19);
        if(name==='ground'&&material==='marble')value=Math.round(value*.94+source*.06);
        return Math.max(0,Math.min(255,value));
      });
      mixed[name]='rgb('+values.join(',')+')';
    }
    return mixed;
  }

  function grain(ctx,palette,random,count){
    for(let i=0;i<count;i++){
      const width=random()>.9?3:1;
      const shade=i%3===0?palette.line:i%3===1?palette.low:palette.mid;
      dot(ctx,random()*640,61+random()*251,width,1,shade);
    }
  }

  function drawWood(ctx,palette,random){
    for(let row=0;row<10;row++){
      const y=83+row*26;
      stroke(ctx,[[25,y],[613,y-5]],palette.low,2);
      stroke(ctx,[[28,y+2],[611,y-3]],palette.line);
      for(let i=0;i<10;i++){
        const x=32+random()*560;
        const width=18+random()*24;
        const offset=Math.round(random()*16);
        stroke(ctx,[[x,y+offset],[x+width,y+offset-1]],palette.mid);
      }
    }
    for(let i=0;i<310;i++){
      const x=16+random()*580,y=64+random()*240;
      const w=9+random()*64;
      ctx.globalAlpha=.15+random()*.32;
      stroke(ctx,[[x,y],[x+w*.37,y+1],[x+w*.66,y-.5],[x+w,y-1]],i%3?palette.line:palette.low);
    }
    ctx.globalAlpha=1;
    grain(ctx,palette,random,410);
  }

  function drawMarble(ctx,palette,random){
    for(let i=0;i<220;i++){
      const x=random()*640,y=64+random()*240;
      ctx.globalAlpha=.11+random()*.11;
      dot(ctx,x,y,5+Math.floor(random()*50),2+Math.floor(random()*10),i%2?palette.line:palette.mid);
    }
    for(let vein=0;vein<7;vein++){
      const series=[];
      const offset=vein*71-65;
      for(let x=-24;x<=668;x+=7){
        const y=offset+x*.21+Math.sin(x*.018+vein*1.3)*(22+vein%3*5)+Math.sin(x*.058+vein)*(6+vein%3);
        series.push([x,Math.round(y+random()*3)]);
      }
      ctx.globalAlpha=.23;
      stroke(ctx,series,palette.line,12);
      ctx.globalAlpha=.52;
      stroke(ctx,series.map(([x,y])=>[x,y+4]),palette.high,2);
      ctx.globalAlpha=.36;
      stroke(ctx,series,palette.low);
      for(let branch=0;branch<3;branch++){
        const start=9+branch*29+vein%3,end=start+17;
        const part=series.slice(start,end).map(([x,y],i)=>[x,y+(branch%2?1:-1)*i*1.5]);
        stroke(ctx,part,palette.low);
      }
    }
    ctx.globalAlpha=.49;
    grain(ctx,palette,random,625);
    ctx.globalAlpha=1;
  }

  function drawGold(ctx,palette,random){
    for(let y=64;y<309;y+=3){
      const variation=Math.sin(y*.046)*.06+Math.sin(y*.121)*.026;
      ctx.globalAlpha=.026+Math.abs(variation);
      dot(ctx,18,y,605,3,variation>=0?palette.high:palette.low);
    }
    ctx.globalAlpha=.4;
    for(let i=0;i<410;i++)dot(ctx,22+random()*597,63+random()*244,2+Math.floor(random()*35),1,i%3?palette.line:palette.low);
    ctx.globalAlpha=1;
    const inner=[[48,80],[583,74],[605,108],[591,286],[45,293],[35,112],[48,80]];
    const innerGlow=inner.map(([x,y])=>[Math.round(320+(x-320)*.987),Math.round(181+(y-181)*.976)]);
    stroke(ctx,inner,palette.low,2);
    stroke(ctx,innerGlow,palette.high);
    for(const [x,y] of EDGE_MARKS){
      polygon(ctx,[[x,y-3],[x+4,y],[x,y+3],[x-4,y]],palette.low);
      dot(ctx,x-1,y-1,2,2,palette.high);
    }
  }

  function drawStone(ctx,palette,random){
    for(let i=0;i<115;i++){
      const x=20+random()*608,y=62+random()*250,size=4+random()*17;
      ctx.globalAlpha=.21+random()*.36;
      polygon(ctx,[[x,y],[x+size,y-size*.21],[x+size*1.25,y+3],[x+size*.44,y+7],[x-2,y+3]],i%3===0?palette.low:palette.mid);
      if(i%4===0)stroke(ctx,[[x,y],[x+size,y-size*.21]],palette.line);
    }
    for(const [startX,startY] of [[88,71],[248,295],[590,98],[522,271]]){
      const crack=[[startX,startY]];
      for(let i=0;i<9;i++){
        const [x,y]=crack.at(-1);
        const towardCenter=(startX<320?1:-1);
        crack.push([x+towardCenter*(5+random()*9),y+(random()-.48)*15]);
      }
      ctx.globalAlpha=.52;
      stroke(ctx,crack,palette.low,1.25);
      stroke(ctx,crack.map(([x,y])=>[x,y+1]),palette.line);
    }
    ctx.globalAlpha=.65;
    grain(ctx,palette,random,485);
    ctx.globalAlpha=1;
  }

  function paint(ctx,materialId,colorId){
    const material=MATERIALS.find(entry=>entry.id===materialId)||MATERIALS[0];
    const color=COLORS.find(entry=>entry.id===colorId)||COLORS[0];
    const palette=paletteFor(material.id,color);
    const index=MATERIALS.indexOf(material);
    const random=root.RitualModel.random(818+index*126);
    ctx.save();
    polygon(ctx,BEVEL,palette.edge);
    polygon(ctx,TOP,palette.ground);
    ctx.save();
    path(ctx,TOP);
    ctx.clip();
    if(material.id==='wood')drawWood(ctx,palette,random);
    if(material.id==='marble')drawMarble(ctx,palette,random);
    if(material.id==='gold')drawGold(ctx,palette,random);
    if(material.id==='black-stone')drawStone(ctx,palette,random);
    const shadow=ctx.createRadialGradient(320,173,70,320,185,356);
    shadow.addColorStop(0,'#fff1b605');shadow.addColorStop(1,'#10091d7a');
    ctx.fillStyle=shadow;ctx.fillRect(0,0,640,360);
    ctx.restore();
    polygon(ctx,FRONT,palette.front);
    const rim=[[43,73],[590,68],[613,104],[598,294],[40,301],[27,111],[43,73]];
    stroke(ctx,rim,'#332031',3);
    stroke(ctx,rim,'#c08d57',1);
    for(const [x,y,sign] of [[47,79,1],[587,74,-1],[46,295,1],[592,288,-1]]){
      const dy=y>190?-1:1;
      stroke(ctx,[[x+sign*28,y],[x+sign*10,y],[x,y+9*dy],[x,y+20*dy]],'#a97953',2);
      polygon(ctx,[[x+sign*13,y+dy*5],[x+sign*17,y+dy*10],[x+sign*13,y+dy*15],[x+sign*9,y+dy*10]],'#cc975e');
      dot(ctx,x+sign*13-1,y+dy*10-2,2,3,'#f2d798');
    }
    for(let x=45;x<608;x+=17){
      const y=321-Math.round(x/80);
      dot(ctx,x-1,y,4,3,'#180f1b');dot(ctx,x,y,2,1,'#ac724c');
    }
    stroke(ctx,[[31,333],[609,326]],palette.mid,2);
    if(material.id!=='wood')stroke(ctx,[[35,314],[608,306]],palette.high,1);
    ctx.restore();
  }

  root.AltarSurfaces=Object.freeze({MATERIALS,COLORS,paint});
})(window);
