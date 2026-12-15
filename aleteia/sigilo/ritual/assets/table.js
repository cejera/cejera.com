(function(root){
  'use strict';
  const G=root.RitualModel,TAU=Math.PI*2,BaseScene=root.RitualScene;
  function surface(w=640,h=360){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
  function rect(ctx,x,y,w,h,color='#ddd'){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
  function line(ctx,x,y,u,v,color='#aaa',width=1){ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(Math.round(x),Math.round(y));ctx.lineTo(Math.round(u),Math.round(v));ctx.stroke();}
  function circle(ctx,x,y,r,color='#999',s=1){for(let a=0;a<TAU;a+=1/Math.max(3,r*1.5))rect(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r*s,1,1,color);}
  function star(ctx,x,y,s=2,color='#ddd'){rect(ctx,x-s,y,s*2+1,1,color);rect(ctx,x,y-s,1,s*2+1,color);}
  function shape(ctx,points,color){ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();}
  function plaque(ctx,x,y,w,h,text,rotation=.03){
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(rotation);
    rect(ctx,1,3,w,h,'#110d18');
    rect(ctx,0,0,w,h,'#513533');
    rect(ctx,1,1,w-2,h-3,'#c69054');
    rect(ctx,2,1,w-4,1,'#fcd797');
    rect(ctx,3,3,w-6,h-7,'#251b2d');
    rect(ctx,4,4,w-8,h-9,'#322232');
    for(const end of [6,w-7]){
      rect(ctx,end-1,h/2-2,3,3,'#a87849');
      rect(ctx,end-1,h/2-2,2,1,'#ffdf9c');
    }
    ctx.fillStyle='#fff1ca';
    ctx.font='700 8px "Source Code Pro",monospace';
    ctx.textAlign='center';
    ctx.textBaseline='middle';
    const lines=text.split('\n');
    lines.forEach((s,i)=>ctx.fillText(s,w/2,h/2+(i-(lines.length-1)/2)*8,w-20));
    ctx.restore();
  }

  // Keep the pen silhouettes crisp even at the small scale of the desk.
  function facet(ctx,points,color){
    const ys=points.map(point=>point[1]);
    for(let row=Math.floor(Math.min(...ys));row<Math.max(...ys);row++){
      const intersections=[];
      for(let i=0;i<points.length;i++){
        const [x0,y0]=points[i],[x1,y1]=points[(i+1)%points.length];
        if((y0>row)===(y1>row))continue;
        intersections.push(Math.round(x0+(row-y0)*(x1-x0)/(y1-y0)));
      }
      intersections.sort((a,b)=>a-b);
      for(let n=0;n<intersections.length;n+=2){
        rect(ctx,intersections[n],row,Math.max(1,intersections[n+1]-intersections[n]),1,color);
      }
    }
  }
  const penTones=[
    ['#245447','#5ba866','#c3eb87'],['#9b3335','#ee6637','#ffe693'],
    ['#504455','#a57c69','#ffca83'],['#184c79','#33aacf','#a3f5fd'],
    ['#6e688e','#adbadd','#f3f8ff'],['#5e3787','#b172fd','#f4cdff'],
    ['#b65924','#f6ad37','#fff6ab'],['#405271','#6b95bb','#c4edea']
  ];
  function pen(canvas,index,locked=false){
    const ctx=canvas.getContext('2d');
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();
    ctx.scale(canvas.width/48,canvas.height/120);
    ctx.imageSmoothingEnabled=false;
    const ink='#160f21',bronze='#895137',gold='#d99d50',shine='#ffe4a1';
    const [edge,tone,spark]=penTones[index]||penTones[7];
    const cut=(points,color)=>facet(ctx,points,color);
    const bar=(x,y,w,h,color)=>rect(ctx,x,y,w,h,color);
    function collar(y,r=7){
      bar(24-r,y,r*2+1,5,ink);
      bar(25-r,y,r*2-1,4,bronze);
      bar(25-r,y,r*2-1,2,gold);
      bar(26-r,y,3,3,shine);
      bar(24+r-3,y,1,3,'#b8793f');
    }
    bar(18,31,13,66,ink);
    bar(19,31,11,62,edge);
    bar(20,31,4,60,tone);
    bar(21,33,1,57,spark);
    bar(27,33,2,56,'#36243c');
    bar(19,70,10,20,'#372638');
    bar(20,71,2,18,'#795048');
    for(let j=0;j<3;j++)bar(19,73+j*5,10,1,bronze);
    if(index===0){
      const leaves=[[20,25,-1],[27,33,1],[20,43,-1],[27,54,1],[21,63,-1]];
      for(const [x,y,side] of leaves){
        cut([[x,y],[x+16*side,y-12],[x+12*side,y+3],[x,y+6]],ink);
        cut([[x,y],[x+14*side,y-10],[x+10*side,y+2],[x,y+4]],tone);
        cut([[x,y+2],[x+12*side,y-7],[x+9*side,y+1],[x,y+4]],edge);
        cut([[x+2*side,y-2],[x+13*side,y-9],[x+7*side,y-2]],spark);
      }
      cut([[21,33],[15,17],[26,2],[33,17],[26,34]],ink);
      cut([[22,32],[17,17],[26,5],[31,17],[25,32]],tone);
      cut([[22,31],[22,17],[26,7],[20,17]],spark);
      cut([[24,33],[25,19],[31,15],[29,25]],edge);
      for(let n=26;n<65;n+=15)cut([[18,n],[31,n+8],[30,n+11],[18,n+3]],gold);
    }else if(index===1){
      cut([[13,34],[8,24],[13,14],[16,22],[24,10],[22,2],[33,11],[35,20],[39,15],[39,29],[31,37],[23,42]],edge);
      cut([[13,28],[14,23],[17,27],[26,13],[26,9],[33,18],[32,26],[37,22],[35,31],[25,40],[17,35]],tone);
      cut([[18,32],[27,19],[27,30],[31,27],[29,36],[24,40]],spark);
      cut([[21,34],[24,29],[26,37],[24,40]],'#fff9da');
      bar(10,8,2,3,tone);bar(36,6,2,2,spark);
      for(let y=40;y<64;y+=10){
        cut([[17,y],[24,y+6],[31,y],[29,y+6],[24,y+11],[19,y+7]],ink);
        cut([[17,y],[24,y+5],[31,y],[24,y+8]],gold);
      }
    }else if(index===2){
      for(const [x,y,r] of [[14,25,7],[34,22,6],[24,12,10]]){
        cut([[x,y-r],[x+r,y+4],[x+r-3,y+21],[x,y+26],[x-r+1,y+19],[x-r,y+3]],ink);
        cut([[x,y-r+2],[x+r-1,y+4],[x,y+9],[x-r+1,y+4]],tone);
        cut([[x,y+8],[x+r-2,y+4],[x+r-3,y+18],[x,y+23]],edge);
        cut([[x,y-r+2],[x-r+1,y+4],[x-3,y+6]],spark);
        cut([[x-r+1,y+5],[x-2,y+9],[x-1,y+22]],'#775969');
      }
      for(let y=38;y<65;y+=10){
        cut([[16,y],[24,y+4],[32,y],[31,y+4],[24,y+7],[17,y+4]],gold);
        bar(19,y+2,3,2,shine);
      }
    }else if(index===3){
      cut([[24,2],[28,10],[37,20],[37,30],[29,38],[18,38],[10,29],[12,21],[19,13]],edge);
      cut([[24,5],[27,16],[35,23],[33,30],[27,35],[18,33],[13,27],[16,20]],tone);
      cut([[23,12],[22,21],[17,26],[17,30],[14,25]],spark);
      cut([[34,24],[33,31],[26,35],[20,32],[18,28],[24,24],[28,26],[25,29],[25,27],[22,28],[25,32],[30,30]],'#d5ffff');
      for(let y=39;y<=58;y+=10){
        cut([[14,y],[23,y+6],[33,y+1],[28,y+7],[22,y+9],[16,y+6]],spark);
        bar(17,y+4,3,2,gold);
      }
      circle(ctx,12,11,2,spark);circle(ctx,35,8,3,spark);
    }else if(index===4){
      cut([[17,65],[9,47],[9,32],[15,22],[16,28],[19,15],[39,3],[40,19],[36,31],[30,31],[35,34],[30,48]],edge);
      cut([[17,62],[11,44],[11,34],[16,27],[18,35],[21,16],[38,5],[35,26],[29,28],[32,33],[26,47]],tone);
      cut([[16,61],[23,21],[38,5],[30,24]],spark);
      for(let i=0;i<4;i++){
        const x=17+i*3,y=55-i*8;
        cut([[x,y],[x+10,y-12],[x+7,y-5]],spark);
        cut([[x,y],[x-4,y-12],[x-4,y-4]],edge);
      }
      cut([[16,65],[18,42],[27,22],[20,44],[18,65]],gold);
      bar(26,55,2,9,spark);
    }else if(index===5){
      for(let y=32;y<62;y+=7){
        cut([[14,y],[33,y+3],[33,y+6],[14,y+3]],bronze);
        cut([[15,y],[33,y+3],[33,y+4],[15,y+2]],shine);
      }
      cut([[26,3],[11,24],[22,24],[16,42],[37,15],[28,15],[36,3]],tone);
      cut([[27,4],[16,21],[25,21],[20,34],[34,17],[25,17],[33,4]],spark);
      star(ctx,10,13,2,spark);star(ctx,35,29,2,'#f7dcff');
    }else if(index===6){
      for(let i=0;i<12;i++){
        const a=i*TAU/12,length=i%3===0?22:18;
        const point=(angle,r)=>[Math.round(24+Math.cos(angle)*r),Math.round(24+Math.sin(angle)*r)];
        cut([point(a-.19,11),point(a,length),point(a+.19,11)],i%2?gold:shine);
      }
      for(let r=13;r>0;r--)circle(ctx,24,24,r,r===13?bronze:r>=11?shine:r===10?ink:r>6?edge:tone);
      cut([[24,15],[27,22],[32,24],[26,26],[24,33],[22,26],[16,24],[21,22]],spark);
      for(let y=46;y<64;y+=7)bar(17,y,15,2,shine);
    }else if(index===7){
      for(const x of [11,35]){bar(x,8,3,29,bronze);bar(x,9,1,28,shine);}
      cut([[15,8],[34,8],[32,17],[26,22],[32,29],[34,36],[15,36],[17,29],[23,22],[17,17]],tone);
      cut([[17,10],[31,10],[30,16],[24,22],[18,16]],edge);
      cut([[18,14],[31,14],[24,22]],shine);
      cut([[17,35],[24,29],[31,35]],gold);
      bar(24,22,1,9,shine);bar(16,11,1,5,spark);bar(18,29,1,5,spark);
      collar(4,15);collar(36,15);
      for(let y=43;y<65;y+=8)circle(ctx,24,y,8,gold,.38);
    }else{
      cut([[24,3],[10,25],[18,40],[12,49],[19,65],[28,65],[36,49],[31,40],[38,25]],ink);
    }
    collar(65);collar(89);collar(95,6);
    cut([[18,99],[31,99],[33,106],[24,119],[16,106]],ink);
    cut([[19,99],[30,99],[31,106],[24,117],[17,106]],gold);
    cut([[19,99],[23,99],[22,106],[24,116],[17,106]],shine);
    cut([[28,99],[30,99],[31,106],[25,115],[28,106]],bronze);
    bar(23,102,3,3,ink);bar(24,105,1,10,ink);
    if(locked){
      ctx.globalCompositeOperation='source-in';
      bar(0,0,48,120,'#53445e');
      ctx.globalCompositeOperation='source-over';
      ctx.fillStyle='#ddcdb8';ctx.font='900 27px monospace';ctx.textAlign='center';ctx.fillText('?',24,60);
    }
    ctx.restore();
  }
  function table(material='wood',color='natural'){
    const c=surface(),ctx=c.getContext('2d');
    const cloth=document.getElementById('texture-cloth');
    if(cloth?.naturalWidth)ctx.drawImage(cloth,0,0,640,360);
    else rect(ctx,0,0,640,360,'#130d1e');
    shape(ctx,[[34,68],[600,62],[632,105],[615,317],[22,325],[8,110]],'#0d0717');
    root.AltarSurfaces.paint(ctx,material,color);
    plaque(ctx,42,28,129,27,'SIGILLUM / S.O.A.',-.035);
    return c;
  }
  const CANDLES=Object.freeze([
    {name:'BRANCA',wax:'#bfbfba',flame:'#eeeeea'},
    {name:'VERMELHA',wax:'#bd4545',flame:'#eea17c'},
    {name:'ROSA',wax:'#ce85aa',flame:'#f3c6e0'},
    {name:'AZUL',wax:'#799bca',flame:'#c2ddfa'},
    {name:'VIOLETA',wax:'#9d7abc',flame:'#dbc3f2'},
    {name:'VERDE',wax:'#8ca77b',flame:'#ccdeb2'},
    {name:'ÂMBAR',wax:'#c1a16b',flame:'#f2ddaf'},
    {name:'PRETA',wax:'#2b2930',edge:'#17151b',shine:'#655d67',flame:'#f5c58b'},
    {name:'MARROM',wax:'#855536',edge:'#533622',shine:'#b68c65',flame:'#ffce92'}
  ].map(Object.freeze));
  const PROPS=Object.freeze([{id:'book',name:'Caderno',x:100,y:119,w:86,h:80},{id:'papers',name:'Bloco de papéis',x:115,y:220,w:120,h:105},{id:'ink',name:'Tinta mágica',x:515,y:202,w:130,h:78},{id:'candle',name:'Vela',x:541,y:138,w:36,h:70},{id:'cloth',name:'Pano',x:483,y:270,w:70,h:30},{id:'pen',name:'Caneta',x:495,y:247,w:74,h:80}].map(Object.freeze));
  function elementPoints(radius=116){return root.SigillumModel.matrix().map((node,index)=>({index,id:node.rune,x:320+node.x/207*radius,y:155+node.y/207*radius}));}
  class RitualTable extends BaseScene{
    constructor(canvas){super(canvas);this.surfaceMaterial='wood';this.surfaceColor='natural';this.background=table();this.penImage=surface(48,120);this.paperSource=surface(200,200);this.chunks=[];this.penIndex=0;this.candleColor=0;this.drag=null;this.visualTime=0;this.items=PROPS.map(p=>({...p,homeX:p.x,homeY:p.y,reacted:-10000,open:false}));this.setPen(0);}
    prepare(){this.background=table(this.surfaceMaterial,this.surfaceColor);}
    setSurface(materialId,colorId){
      const surfaces=root.AltarSurfaces;
      const material=surfaces?.MATERIALS.some(entry=>entry.id===materialId)?materialId:'wood';
      const color=surfaces?.COLORS.some(entry=>entry.id===colorId)?colorId:'natural';
      if(material!==this.surfaceMaterial||color!==this.surfaceColor){
        this.surfaceMaterial=material;
        this.surfaceColor=color;
        this.prepare();
      }
    }
    setPen(index){this.penIndex=index;pen(this.penImage,index);}
    item(id){return this.items.find(item=>item.id===id);}
    itemAt(point){return [...this.items].reverse().find(item=>{if(item.id==='pen'){const dx=point.x-(472+item.x-item.homeX),dy=point.y-(270+item.y-item.homeY),x=Math.cos(.8)*dx+Math.sin(.8)*dy,y=-Math.sin(.8)*dx+Math.cos(.8)*dy;return Math.abs(x)<=14&&y>=-64&&y<=0;}return Math.abs(point.x-item.x)<=item.w/2&&Math.abs(point.y-item.y)<=item.h/2;});}
    moveItem(id,x,y){
      const item=this.item(id);if(!item)return;const minX=32+item.w/2,maxX=609-item.w/2,minY=73+item.h/2,maxY=302-item.h/2;
      x=G.clamp(x,minX,maxX);y=G.clamp(y,minY,maxY);
      // Keep props out of the working paper so dragging never steals a drawing gesture.
      if(x+item.w/2>214&&x-item.w/2<426&&y+item.h/2>49&&y-item.h/2<261){
        const candidates=[{x:214-item.w/2,y},{x:426+item.w/2,y},{x,y:261+item.h/2}].filter(p=>p.x>=minX&&p.x<=maxX&&p.y>=minY&&p.y<=maxY);
        candidates.sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));if(candidates.length){x=candidates[0].x;y=candidates[0].y;}
      }
      item.x=Math.round(x);item.y=Math.round(y);
    }
    beginDrag(point){const item=this.itemAt(point);if(!item)return null;this.drag={id:item.id,dx:point.x-item.x,dy:point.y-item.y,startX:point.x,startY:point.y,moved:false};return item.id;}
    dragTo(point){if(!this.drag)return;const d=this.drag;if(!d.moved&&Math.hypot(point.x-d.startX,point.y-d.startY)>3){d.moved=true;const item=this.item(d.id);this.items=this.items.filter(p=>p!==item).concat(item);}if(d.moved)this.moveItem(d.id,point.x-d.dx,point.y-d.dy);}
    endDrag(cancel=false){if(!this.drag)return null;const d=this.drag;this.drag=null;const item=this.item(d.id);if(!cancel&&!d.moved)this.reactItem(item.id);return {id:item.id,name:item.name,clicked:!cancel&&!d.moved,moved:d.moved};}
    reactItem(id){const item=this.item(id);if(!item)return;item.reacted=this.visualTime;if(id==='candle')this.cycleCandle();if(id==='book'||id==='ink')item.open=!item.open;}
    cycleCandle(){this.candleColor=(this.candleColor+1)%CANDLES.length;this.item('candle').reacted=this.visualTime;return CANDLES[this.candleColor];}
    resetItems(){this.endDrag(true);this.items=PROPS.map(prop=>this.item(prop.id));for(const item of this.items){item.x=item.homeX;item.y=item.homeY;item.reacted=-10000;item.open=false;}}
    drawItems(ctx,s,items=this.items){
      for(const item of items){
        const p=G.clamp((s.time-item.reacted)/1000),bounce=s.soft?0:Math.sin(p*Math.PI),held=this.drag?.id===item.id,lift=held?3:bounce*2;
        ctx.save();ctx.translate(item.x-item.homeX,item.y-item.homeY-lift);
        if(item.id==='book'){
          ctx.save();
          ctx.translate(100,119);
          ctx.rotate(-.13+(s.soft?0:bounce*.04));
          rect(ctx,-35,-32,70,63,'#130c19');
          rect(ctx,7,20,6,17,'#973553');
          rect(ctx,8,22,1,14,'#eda060');
          rect(ctx,-31,-30,63,57,'#bcb3a2');
          rect(ctx,-28,-26,56,50,item.open?'#e1dbca':(item.coverColor||'#3d3d3d'));
          if(item.open){
            for(let y=-20;y<20;y+=7){
              line(ctx,-24,y,-3,y,'#ada69a');
              line(ctx,4,y,23,y,'#ada69a');
            }
            line(ctx,0,-25,0,23,'#8a8278');
          }else{
            rect(ctx,-27,-25,3,48,'#24201e');
            for(const y of [-19,-15,12,16])rect(ctx,-28,y,5,2,'#d89b64');
            for(const sx of [-1,1])for(const sy of [-1,1]){
              const x=sx*20+1,y=sy*20;
              rect(ctx,x-2,y-2,5,4,'#c38a49');
              rect(ctx,x-1,y-1,3,2,'#ffdc94');
            }
            ctx.strokeStyle='#c4ad7b';
            ctx.globalAlpha=.74;
            ctx.strokeRect(-20,-20,43,39);
            ctx.globalAlpha=1;
            const title=Array.from(item.title||'Caderno').slice(0,10).join('');
            ctx.fillStyle='#f1e6ca';
            ctx.font='600 6px "Source Code Pro",monospace';
            ctx.textAlign='center';
            ctx.textBaseline='middle';
            ctx.fillText(title,1,6,38);
            shape(ctx,[[1,-14],[4,-10],[1,-6],[-2,-10]],'#c4ad7b');
            rect(ctx,-10,12,22,1,'#bcaa8a');
          }
          ctx.restore();
        }else if(item.id==='papers'){
          for(let y=3;y>=0;y--){const liftTop=y===0?bounce*8:0;ctx.fillStyle=y===0?(this.paperColor||'#dededa'):y%2?'#b6b6b2':'#dededa';ctx.beginPath();ctx.ellipse(115+y*.5,211-y*3-liftTop,40,27,0,0,TAU);ctx.fill();circle(ctx,115+y*.5,211-y*3-liftTop,40,'#737373',.675);}plaque(ctx,65,244,104,29,'PAPÉIS\nDE SIGILO',-.06);
        }else if(item.id==='ink'){
          rect(ctx,491,183,45,48,'#090909');rect(ctx,487,177,53,10,'#191919');rect(ctx,489,188,4,36,'#888');rect(ctx,534,190,2,26,'#777');plaque(ctx,477,201,72,27,'TINTA\nMÁGICA',.04);
          if(s.stage==='draw'||item.open){rect(ctx,489,175,49,7,'#050505');circle(ctx,514,177,24,'#777',.18);rect(ctx,549,181,30,5,'#080808');rect(ctx,552,179,25,3,'#555');}else{rect(ctx,487,174,53,7,'#777');rect(ctx,488,172,51,3,'#bfbfb8');}
          if(p<1)for(let i=0;i<3;i++)circle(ctx,506+i*7,177,3+bounce*5+i,'#777',.2);
        }else if(item.id==='candle'){
          const color=CANDLES[this.candleColor],shift=s.soft?0:Math.floor(Math.sin(s.time/500)*1.2);
          rect(ctx,538,117,6,45,color.wax);rect(ctx,530,160,23,5,'#7a7a7a');rect(ctx,536,164,10,4,'#222');rect(ctx,541,151,4,3,'#ddd');rect(ctx,539,109+shift,4,8,'#777');rect(ctx,540,107+shift,2,7,color.flame);if(p<1)star(ctx,541,105-bounce*7,2,color.flame);
        }else if(item.id==='cloth'){
          ctx.save();ctx.translate(483,270);ctx.rotate(-.12+(s.soft?0:Math.sin(p*16)*bounce*.06));rect(ctx,-27,-9,54,18,'#aaa');for(let i=0;i<6;i++)rect(ctx,-22+i*8,-7,1,12,'#777');ctx.restore();
        }else if(item.id==='pen'){
          ctx.save();ctx.translate(472,270);ctx.rotate(.8-bounce*.17);ctx.drawImage(this.penImage,-12,-62,24,60);ctx.restore();if(p<1)star(ctx,453,231-bounce*12,2,'#aaa');
        }
        ctx.restore();
      }
    }
    drawIsolatedItem(ctx,item,time){
      if(item.native && !['ink','candle'].includes(item.kind)){
        const original=PROPS.find(prop=>prop.id===item.id);
        ctx.save();
        ctx.translate(item.x-original.x,item.y-original.y);
        this.constructor.tableDrawItems.call(this,ctx,{time,soft:true,stage:'free'},[{...item,x:original.x,y:original.y,homeX:original.x,homeY:original.y,reacted:-10000}]);
        ctx.restore();
      }else root.VivaArt.draw(ctx,item,time,true);
    }
    setPaper(c){const ctx=this.paperSource.getContext('2d');ctx.clearRect(0,0,200,200);ctx.drawImage(c,0,0);}
    startDestruction(index){this.element=index;const ctx=this.paperSource.getContext('2d'),data=ctx.getImageData(0,0,200,200).data,rand=G.random(921+index);this.chunks=[];const size=this.soft?6:4;for(let y=0;y<200;y+=size)for(let x=0;x<200;x+=size)if(data[(Math.min(y+2,199)*200+Math.min(x+2,199))*4+3]>15)this.chunks.push({sx:x,sy:y,x:220+x,y:55+y,r:rand(),r2:rand(),a:rand()*TAU,size});this.fragments=[];}
    forget(){super.forget();this.chunks=[];this.paperSource.getContext('2d').clearRect(0,0,200,200);}
    destroyPaper(ctx,p,t){
      super.destruction(ctx,p,t);const e=this.element;
      for(const f of this.chunks){let delay=f.r*.2;if(e===1||e===3)delay=(1-f.sy/200)*.52;if(e===4)delay=f.sx/200*.25;if(e===7)delay=f.sy/200*.35;const q=G.clamp((p-delay)/Math.max(.2,.9-delay));let x=f.x,y=f.y,alpha=1,s=f.size;
        if(q>0){
          if(e===0){x+=Math.sin(q*6+f.a)*q*45;y-=q*(20+f.r2*50);alpha=1-q;s*=1-q*.6;}
          if(e===1){x+=Math.sin(q*8+f.a)*q*28;y-=q*(65+f.r2*100);alpha=1-q;s*=1-q*.7;}
          if(e===2){x+=(f.r2-.5)*q*75;y+=q*q*155;alpha=1-q*.7;}
          if(e===3){x+=Math.sin(q*9+f.a)*q*32;y+=q*85;alpha=1-q;}
          if(e===4){x+=q*q*(160+f.r2*170);y+=Math.sin(q*6+f.a)*q*80;alpha=1-q;}
          if(e===5){x+=Math.sign(f.x-320)*Math.floor(q*14)*4;y+=Math.sin(q*9+f.a)*q*65;alpha=1-q;s*=1-q*.75;}
          if(e===6){if(q<.55){const k=1-q/.55;x=320+(f.x-320)*k;y=155+(f.y-155)*k;}else{const r=(q-.55)/.45*190;x=320+Math.cos(f.a)*r;y=155+Math.sin(f.a)*r;}alpha=1-q;s*=1-q*.6;}
          if(e===7){if(q<.5){const k=q*2;x=f.x+(320-f.x)*k;y=f.y+(155-f.y)*k;}else{const k=(q-.5)*2;x=320+(f.r2-.5)*k*34;y=155+k*62;}alpha=1-q;s=1+f.size*(1-q);}
        }
        ctx.globalAlpha=alpha*G.clamp((1-p)/.12);ctx.drawImage(this.paperSource,f.sx,f.sy,f.size,f.size,Math.round(x),Math.round(y),Math.max(1,Math.round(s)),Math.max(1,Math.round(s)));
      }ctx.globalAlpha=1;
    }
    render(s){
      const ctx=this.ctx,t=s.time/1000;this.soft=s.soft;this.visualTime=s.time;ctx.globalAlpha=1;ctx.setTransform(1,0,0,1,0,0);ctx.imageSmoothingEnabled=false;ctx.drawImage(this.background,0,0);root.SkyClock?.altar(ctx);
      const plaqueText=s.stage==='free'?(this.tableText||'Nada é definido, tudo é possível.'):'A FORMA NÃO É A INTENÇÃO.';plaque(ctx,206,315,228,23,plaqueText.length>44?plaqueText.slice(0,plaqueText.lastIndexOf(' ',44)>0?plaqueText.lastIndexOf(' ',44):44)+'\n'+plaqueText.slice(plaqueText.lastIndexOf(' ',44)>0?plaqueText.lastIndexOf(' ',44)+1:44):plaqueText,.012);
      for(let i=0;i<(s.soft?10:24);i++){const p=this.motes[i],x=p.x,y=(p.y-t*p.speed*.14+3000)%270;rect(ctx,x,y,1,1,p.s>.75?'#777':'#444');}
      this.drawItems(ctx,s);
      if(s.stage==='destruction')this.destroyPaper(ctx,s.progress,s.elapsed/1000);
      else if(s.stage!=='complete'&&s.stage!=='free'){
        ctx.globalAlpha=.4;ctx.drawImage(this.paperSource,224,59);ctx.globalAlpha=1;
        if(s.stage==='gnosis'){
          const b=G.breathAt(s.gnosis,s.breathMode),r=102+Math.round(b.expand*11);circle(ctx,320,155,r,'#bcbcbc');circle(ctx,320,155,r+2,'#555');
          for(let i=0;i<(s.soft?8:24);i++){const a=i/24*TAU+(s.vision==='stars'?0:t*.09),r=120+(i%3)*9;star(ctx,320+Math.cos(a)*r,155+Math.sin(a)*r*.8,i%6===0?2:1,i%2?'#777':'#ccc');if(s.vision==='stars'&&i%3===0){const b=a+TAU/7;line(ctx,320+Math.cos(a)*r,155+Math.sin(a)*r*.8,320+Math.cos(b)*r,155+Math.sin(b)*r*.8,'#444');}}
        }
        if(s.stage==='charged'){ctx.globalAlpha=Math.sin(s.progress*Math.PI)*.25;rect(ctx,211,46,218,218,'#eee');ctx.globalAlpha=1;}
        ctx.drawImage(this.paperSource,220,55);
        if(['gnosis','charged','element'].includes(s.stage)&&s.vision==='waves'){for(let i=0;i<3;i++)circle(ctx,320,155,112+((t*6+i*10)%30),'#555');}
        if(s.stage==='element')for(const point of elementPoints()){const selected=point.index===s.element;if(point.id==='tempo'){circle(ctx,point.x,point.y,selected?5:3,'#222');star(ctx,point.x,point.y,selected?3:1,'#222');}else{if(selected)circle(ctx,point.x,point.y,5,'#aaa');star(ctx,point.x,point.y,selected?3:2,selected?'#fff':'#777');}}
      }else if(s.stage==='complete'){for(let i=0;i<12;i++){const a=i/12*TAU+t*.04;star(ctx,320+Math.cos(a)*112,155+Math.sin(a)*82,2,'#aaa');}}
      if(s.stage==='draw'&&s.cursor?.active){const x=220+s.cursor.x,y=55+s.cursor.y;line(ctx,x-3,y,x+3,y,'#555');line(ctx,x,y-3,x,y+3,'#555');}
    }
  }
  RitualTable.tableDrawItems = RitualTable.prototype.drawItems;
  root.RitualGraphics=Object.freeze({pen,elementPoints,CANDLES,PROPS});root.RitualScene=RitualTable;
})(window);
