(function(root){
  'use strict';
  const A=root.VivaArt,TAU=Math.PI*2;
  const colors={light:'#f8e3a5',dark:'#48316d',sun:'#f5b95c',water:'#65b8ed',fire:'#ef8650',ice:'#a9d8f3',lightning:'#bca0f2',wind:'#bddce2',rose:'#f18db9',heart:'#ef8896',gold:'#e7c16b',bloom:'#99c586',stone:'#a39b87',sand:'#d4a86b',shield1:'#a8c1ae',shield2:'#77c9e8',shield3:'#c7acef',revive:'#bde8a8',disarm:'#ef8081',rot:'#ef6f83',vanish:'#87649c'};
  const spectrum=['#ed888c','#f3bc78','#eee691','#a2d39f','#80c6ed','#a995e6','#dc9bdc','#e8dad2'];
  const word=(ctx,value,x,y,color='#fff',font=12)=>{
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.font='600 '+font+'px "Source Code Pro", monospace';ctx.fillText(value,x,y);
  };
  function starPath(ctx,x,y,r,n,step,color){
    for(let i=0;i<n;i++){
      const a=TAU*i/n-Math.PI/2,b=a+TAU*step/n;
      A.line(ctx,x+Math.cos(a)*r,y+Math.sin(a)*r,x+Math.cos(b)*r,y+Math.sin(b)*r,color);
    }
  }
  function eye(ctx,x,y,wide,open,tri=false,phase=0){
    if(tri)for(let i=0;i<3;i++){
      const a=TAU*i/3-Math.PI/2,b=a+TAU/3;
      A.line(ctx,x+Math.cos(a)*wide*1.55,y+Math.sin(a)*wide*1.55,x+Math.cos(b)*wide*1.55,y+Math.sin(b)*wide*1.55,spectrum[(i*2+Math.floor(phase*8))%8],2);
    }
    if(open<.04){A.line(ctx,x-wide,y,x+wide,y,'#e8decd',2);return;}
    A.oval(ctx,x,y,wide,wide*.31*open,'#e8decd');
    const radius=Math.min(wide*.2,wide*.30*open);
    for(let i=0;i<(tri?8:1);i++) A.oval(ctx,x,y,radius*(1-i*(tri?.10:0)),radius*(1-i*(tri?.10:0)),tri?spectrum[(i+Math.floor(phase*8))%8]:'#8572ac');
    A.oval(ctx,x,y,radius*.37,radius*.7,'#181521');
  }
  function torch(ctx,x,y,time,soft){
    A.line(ctx,x,y-26,x,y+31,'#5f4536',5);
    A.p(ctx,x-6,y-25,12,3,'#bf8a62');
    A.flame(ctx,x,y-25,time,1.3,soft);
  }
  function draw(ctx,fx,time,x,y,soft=false,width=640,height=360){
    const elapsed=time-fx.start;
    if(elapsed<0||elapsed>=fx.duration)return;
    const p=elapsed/fx.duration,alpha=Math.min(1,p*7,(1-p)*5),phase=soft?.45:p;
    const power=1+((fx.strength||1)-1)*.035;
    const color=fx.color||colors[fx.kind]||spectrum[fx.seed%8];
    ctx.save();
    if(['sun','light','dark','rose','torches','revive','kairophylax'].includes(fx.kind)){
      ctx.globalAlpha=alpha*(soft?.10:.23)*power;
      A.p(ctx,0,0,width,height,fx.kind==='torches'?'#240d35':color);
    }
    ctx.globalAlpha=alpha;
    const r=(12+phase*64)*power;
    switch(fx.kind){
      case 'eye': eye(ctx,x,y-24,62,soft?.7:Math.sin(Math.PI*p)); break;
      case 'kairophylax': eye(ctx,x,y-20,43,1,true,phase); break;
      case 'rot':
        word(ctx,'×ˍ×',x,y-22,color,38);
        for(let i=0;i<9;i++) A.line(ctx,x-64,y-40+i*8,x+64,y-40+i*8,i%2?color:'#6c484d');
        break;
      case 'torches':
        for(const xo of [-91,0,91])torch(ctx,x+xo,y+(xo?0:-28),time,soft);
        break;
      case 'shield1':case 'shield2':case 'shield3': {
        const count=Number(fx.kind.slice(-1));const shieldR=48+count*8;
        for(let i=0;i<count;i++)A.ring(ctx,x,y,shieldR+5*i,color,.78);
        if(count===3)starPath(ctx,x,y,shieldR-6,8,3,color);
        else if(count===2){A.line(ctx,x-26,y,x+26,y,color,2);A.line(ctx,x,y-25,x,y+25,color,2);}
        else word(ctx,'#',x,y,color,36);
        break;
      }
      case 'septagram':case 'pentagram':
        starPath(ctx,x,y,56,fx.kind==='septagram'?7:5,fx.kind==='septagram'?3:2,color);
        A.ring(ctx,x,y,61,color);break;
      case 'sun':case 'light':case 'revive':
        A.ring(ctx,x,y,r,color); A.ring(ctx,x,y,Math.max(4,r-7),color);
        for(let i=0;i<14;i++){
          const a=TAU*i/14+phase*.25;
          A.line(ctx,x+Math.cos(a)*(r+4),y+Math.sin(a)*(r+4),
            x+Math.cos(a)*(r+19),y+Math.sin(a)*(r+19),color);
        }
        if(fx.kind==='revive')for(let i=0;i<6;i++) A.star(ctx,x+Math.cos(i*TAU/6)*23,y+20-phase*95+i*3,2,'#f1ffdb');
        break;
      case 'heart': {
        for(let i=0;i<52;i++){
          const t=TAU*i/52;
          A.p(ctx,x+16*Math.sin(t)**3*2.45,y-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*2.45,3,3,color);
        }
        break;
      }
      case 'moon': {
        A.oval(ctx,x,y-39,25,25,color);A.oval(ctx,x+10,y-47,21,21,'#252031'); break;
      }
      case 'lightning':case 'disarm': case 'arrow': {
        let px=x-150,py=y+30;
        for(let i=1;i<=12;i++){
          const xx=x-150+i*12,yy=y+30*(1-i/12)+(i===12?0:Math.sin(i*36+phase*6)*18);
          A.line(ctx,px,py,xx,yy,color,fx.kind==='disarm'?3:2);px=xx;py=yy;
        }
        A.star(ctx,x,y,9,color);break;
      }
      case 'open':case 'close':case 'vanish':case 'home':
        for(let i=0;i<4;i++) A.ring(ctx,x,y,Math.max(6,32+(i+(fx.kind==='close'?1-phase:phase))*7),spectrum[(i+fx.seed)%8],1.24);
        break;
      case 'patron':case 'birds':case 'raven':
        for(let i=0;i<5;i++){
          const xx=x-115+phase*210+i*30,yy=y-30+Math.sin(i*3+phase*6)*25;
          A.line(ctx,xx-8,yy-4,xx,yy+2,color,2);A.line(ctx,xx,yy+2,xx+8,yy-4,color,2);
        }
        break;
      default: {
        const str=fx.kind||'unknown';
        const ring=['orbit','slow','shock','echo','repair','prism','mist','stone','silence'].includes(str);
        const stream=['wind','pull','water','slash','sand','fire'].includes(str);
        const particles=soft?9:22;
        for(let i=0;i<particles;i++){
          const a=TAU*i/particles+phase*(str==='spiral'?7:1.4)+fx.seed*.1;
          const d=r*(.3+(i%7)*.14);
          const xx=x+Math.cos(a)*d+(stream?phase*85-42:0);
          const yy=y+Math.sin(a)*d*.74-(str==='bloom'||str==='fire'?phase*44:0);
          const shade=['prism','jester','spiral','music','stars'].includes(str)?spectrum[(i+fx.seed)%8]:color;
          if(str==='bloom')A.leaf(ctx,xx,yy,3,shade,i%2?1:-1);
          else if(stream)A.line(ctx,xx-11,yy+4,xx,yy,shade,i%3===0?2:1);
          else if(str==='bubbles'||str==='mist')A.ring(ctx,xx,yy,3+i%4,shade);
          else A.star(ctx,xx,yy,1+i%4,shade);
        }
        if(ring)A.ring(ctx,x,y,r,color,.7);
      }
    }
    ctx.restore();
  }
  function presence(ctx,list,time,soft=false,items=[]){
    if(!list.length)return;
    const {entry,count}=list[0];
    ctx.save();
    for(let i=0;i<list.length;i++){
      const aura=list[i];
      const x=aura.hue%640,y=(aura.hue*13)%280;
      const gradient=ctx.createRadialGradient(x,y,10,x,y,420);
      gradient.addColorStop(0,aura.entry.color);gradient.addColorStop(1,'transparent');
      ctx.globalAlpha=Math.min(.38,.15+(aura.count-1)*.036)/(1+i*.38);
      ctx.fillStyle=gradient;ctx.fillRect(0,0,640,360);
    }
    ctx.globalAlpha=.08+Math.min(8,count)*.014;
    const mode=entry.fx;
    for(let i=0;i<20;i++){
      const t=soft?0:time/35;
      const x=(13+i*91+t*(i%3+1))%640,y=(i*43+(soft?0:Math.sin(time/300+i)*23)+400)%355;
      if(mode==='rot')A.p(ctx,0,y,640,i%3+1,entry.color);
      else if(mode==='water'||mode==='wind')A.line(ctx,x,y,x+50,y+5,entry.color);
      else if(mode==='rose'||mode==='bloom')A.leaf(ctx,x,y,4,entry.color,i%2?1:-1);
      else if(mode==='mist'||mode==='dark')A.p(ctx,x,y,7+i%4,1,entry.color);
      else if(mode==='fire'||mode==='lightning')A.line(ctx,x,y,x+i%5,y-8,entry.color,2);
      else if(mode==='eye'||mode==='moon')A.ring(ctx,x,y,4+i%8,entry.color,.55);
      else A.star(ctx,x,y,1+i%3,entry.color);
    }
    ctx.globalAlpha=1;
    if(entry.fx==='kairophylax')eye(ctx,320,74,20,1,true,soft?0:(time%2000)/2000);
    if(entry.fx==='rot')word(ctx,'×ˍ×',320,74,entry.color,19);
    const reveal=(time+1700)%8300;
    if(reveal<2700){
      ctx.globalAlpha=soft?.48:Math.sin(Math.PI*reveal/2700)*.69;
      for(const item of items.filter(item=>['crystal','scrying-mirror'].includes(item.kind))){
        if(entry.fx==='kairophylax'){eye(ctx,item.x,item.y-7,10,1,true,0);continue;}
        if(entry.fx==='rot'){word(ctx,'×ˍ×',item.x,item.y-6,entry.color,12);continue;}
        A.oval(ctx,item.x,item.y-11,5,6,'#241d30');
        A.oval(ctx,item.x,item.y+1,10,7,'#241d30');
        A.p(ctx,item.x-2,item.y-12,1,1,entry.color);
        A.p(ctx,item.x+2,item.y-12,1,1,entry.color);
      }
    }
    ctx.restore();
  }
  root.MagicFX={draw,presence,colors,starPath};
})(window);
