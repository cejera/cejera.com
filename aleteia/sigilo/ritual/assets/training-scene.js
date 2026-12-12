(function(root){
  'use strict';
  const A=root.VivaArt;
  const materials={
    straw:['Palha','#c39756','#d7b078','#735039'],wax:['Cera','#b69376','#e2c59d','#745d57'],
    stone:['Pedra','#7d7d86','#a9a8b6','#545263'],ice:['Gelo','#689eb9','#abe1eb','#395f82'],
    clay:['Barro','#aa6455','#ca8264','#693b3b'],cloth:['Pano','#8e718f','#b58da0','#563f61']
  };
  const points=(count,fn)=>Array.from({length:count},(_,i)=>fn(i/(count-1)));
  const curve=(cx,cy,rx,ry,from=0,to=2*Math.PI)=>points(30,t=>{
    const angle=from+(to-from)*t;return [cx+Math.cos(angle)*rx,cy+Math.sin(angle)*ry];
  });
  const star=(n,step)=>points(n+1,t=>{
    const angle=t*n*step*2*Math.PI/n-Math.PI/2;
    return [50+42*Math.cos(angle),50+42*Math.sin(angle)];
  });
  const radial=Array.from({length:8},(_,i)=>{
    const a=i*Math.PI/4,x=Math.cos(a),y=Math.sin(a);
    return [[[50,50],[50+x*43,50+y*43]],[[50+x*28-y*8,50+y*28+x*8],[50+x*36,50+y*36],[50+x*28+y*8,50+y*28-x*8]]];
  }).flat();
  const crescent=(x,direction)=>{
    const outer=points(33,t=>[x+direction*13*Math.sin(t*Math.PI),50-19*Math.cos(t*Math.PI)]);
    const inner=points(33,t=>[x+direction*5*Math.sin(t*Math.PI),50+19*Math.cos(t*Math.PI)]);
    return [...outer,...inner];
  };
  const templates=[
    ['Cerquilha',[[[35,12],[35,88]],[[64,12],[64,88]],[[13,36],[88,36]],[[13,64],[88,64]]]],
    ['Cruz',[[[50,12],[50,88]],[[12,50],[88,50]]]],['Ægishjálmur',radial],
    ['Septagrama',[star(7,3)]],['Pentagrama',[star(5,2)]],
    ['Coração',[points(65,t=>{const a=t*2*Math.PI;return[50+2.6*16*Math.sin(a)**3,48-2.6*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))];})]],
    ['Luas de Hécate',[crescent(7,1),curve(50,50,16,16),crescent(93,-1)]],
    ['Epsilon délfico (Ε)',[[[72,15],[28,15],[28,85],[72,85]],[[28,50],[64,50]]]],
    ['Epsilon délfico (ΕΙ)',[[[52,15],[14,15],[14,85],[52,85]],[[14,50],[44,50]],[[75,15],[75,85]]]],
    ['Fehu',[[[32,90],[32,14]],[[32,46],[72,17]],[[32,66],[72,40]]]],
    ['Algiz',[[[50,92],[50,14]],[[20,26],[50,55],[80,26]]]],
    ['Raidho',[[[28,89],[28,12],[65,12],[70,36],[28,48],[78,88]]]],
    ['Sowilo',[[[79,15],[28,39],[66,59],[26,86]]]],
    ['Othala',[[[25,88],[70,43],[50,17],[30,43],[75,88]]]],
    ['Tiwaz',[[[50,88],[50,16]],[[21,47],[50,16],[79,47]]]],
    ['Isa',[[[50,14],[50,86]]]],
    ['Berkana',[[[29,89],[29,12],[70,30],[29,50],[70,69],[29,89]]]],
    ['Onda',[points(55,t=>[12+76*t,50+22*Math.sin(4*Math.PI*t)])]],
    ['Espiral',[points(85,t=>[50+40*t*Math.cos(t*5*Math.PI),50+40*t*Math.sin(t*5*Math.PI)])]],
    ['Círculo',[curve(50,50,36,36)]],['Triângulo',[star(3,1)]],
    ['Infinito',[points(70,t=>[50+38*Math.sin(2*Math.PI*t),50+23*Math.sin(4*Math.PI*t)])]]
  ];
  function bounds(samples){
    const x=samples.map(p=>p[0]),y=samples.map(p=>p[1]);
    return [Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];
  }
  function norm(samples){
    if(samples.length<3)return [];
    const [x,y,u,v]=bounds(samples),length=Math.max(u-x,v-y,1);
    return samples.map(([a,b])=>[(a-x-(u-x)/2)/length,(b-y-(v-y)/2)/length]);
  }
  function densify(strokes){
    return strokes.flatMap(stroke=>stroke.flatMap((p,i)=>{
      if(!i)return[p];
      const q=stroke[i-1],n=Math.max(1,Math.ceil(Math.hypot(p[0]-q[0],p[1]-q[1])/3));
      return points(n+1,t=>[q[0]+(p[0]-q[0])*t,q[1]+(p[1]-q[1])*t]).slice(1);
    }));
  }
  function dist(a,b){
    const directed=(from,to)=>from.reduce((s,p)=>s+Math.min(...to.map(q=>(p[0]-q[0])**2+(p[1]-q[1])**2)),0)/from.length;
    return Math.sqrt((directed(a,b)+directed(b,a))/2);
  }
  const thin=samples=>samples.length<=190?samples:samples.filter((_,i)=>i%Math.ceil(samples.length/190)===0);
  function sampleImage(canvas){
    const copy=document.createElement('canvas');copy.width=copy.height=32;
    const ctx=copy.getContext('2d');ctx.drawImage(canvas,0,0,32,32);
    const data=ctx.getImageData(0,0,32,32).data,pts=[];
    for(let y=0;y<32;y++)for(let x=0;x<32;x++)if(data[(x+y*32)*4+3]>115)pts.push([x,y]);
    return thin(norm(pts));
  }
  function drawDummy(ctx,profile,time,reaction,soft){
    const [label,body,edge,shadow]=materials[profile.material],progress=reaction?(time-reaction.start)/reaction.duration:2;
    const active=progress<1,kind=reaction?.kind;
    const lift=active&&kind==='lift'&&!soft?Math.sin(progress*Math.PI)*32:0;
    const scale=active&&kind==='grow'?1.30:active&&kind==='shrink'?.70:1;
    const sway=active&&!soft&&['shock','stun','disarm','lightning','fire','wind'].includes(kind)?Math.round(Math.sin(progress*36)*4):0;
    A.oval(ctx,320,266,67,11,'#151520');
    ctx.save();ctx.translate(320+sway,201-lift);ctx.scale(scale,scale);
    A.p(ctx,-6,24,12,45,'#55463a');A.p(ctx,-19,64,38,5,'#312a2b');A.p(ctx,-31,67,62,4,'#705646');
    A.line(ctx,-58,-13,58,-13,shadow,12);A.line(ctx,-58,-17,58,-17,edge,3);
    A.poly(ctx,[[-28,-30],[24,-30],[32,21],[16,37],[-18,37],[-33,21]],body);
    A.line(ctx,-24,-24,-29,18,edge,5);A.line(ctx,26,-20,29,19,shadow,5);
    A.p(ctx,-16,-58,32,33,shadow);A.p(ctx,-15,-60,29,28,body);A.p(ctx,-13,-58,4,24,edge);
    A.p(ctx,-10,-49,5,6,'#25202b');A.p(ctx,7,-49,5,6,'#25202b');
    A.line(ctx,-6,-36,6,-36,shadow,2);
    for(let i=0;i<6;i++){
      const x=(i%3-1)*13,y=2+Math.floor(i/3)*16;
      if(profile.material==='ice'||profile.material==='stone') A.line(ctx,x-4,y-6,x+3,y+5,edge,2);
      else A.line(ctx,x-4,y-5,x+2,y+3,shadow,1);
    }
    A.ring(ctx,0,4,13,edge);A.ring(ctx,0,4,7,shadow);A.p(ctx,-2,3,4,4,edge);
    ctx.restore();
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#e6dfd5';ctx.font='600 10px "Source Code Pro"';
    ctx.fillText(profile.name||'Alvo de '+label.toLowerCase(),320,285,270);
  }
  class Training{
    constructor(panel,runes,cast){
      this.panel=panel;this.cast=cast;this.profile={name:'',material:'straw'};this.reaction=null;
      this.canvas=panel.querySelector('#training-world');
      this.pad=panel.querySelector('#rune-pad');this.hint=panel.querySelector('#rune-hint');
      this.select=panel.querySelector('#rune-model');
      this.ctx=this.canvas.getContext('2d');this.ink=this.pad.getContext('2d');
      this.strokes=[];this.current=null;this.pointer=null;
      this.examples=templates.map(([name,strokes])=>({name,strokes,matrix:thin(norm(densify(strokes)))}));
      root.RitualModel.ELEMENTS.forEach((element,i)=>this.examples.push({name:'Runa de '+element.name,canvas:runes[i],matrix:sampleImage(runes[i])}));
      for(const option of this.examples)this.select.add(new Option(option.name,option.name));
      const m=panel.querySelector('#dummy-material');
      for(const [id,[name]]of Object.entries(materials))m.add(new Option(name,id));
      m.addEventListener('change',()=>this.profile.material=m.value);
      panel.querySelector('#dummy-name').addEventListener('input',e=>{this.profile.name=e.target.value.trim().slice(0,28);});
      this.select.addEventListener('change',()=>this.renderPad());
      panel.querySelector('#rune-reference').addEventListener('change',()=>this.renderPad());
      panel.querySelector('#rune-clear').addEventListener('click',()=>this.clear());
      panel.querySelector('#rune-confirm').addEventListener('click',()=>this.confirm());
      panel.querySelector('#rune-keyboard').addEventListener('click',()=>this.cast(this.select.value));
      this.addPointer();
      this.sample=document.createElement('canvas');
      this.sample.width=640;this.sample.height=360;this.createBackground();
      this.renderPad();
    }
    setProfile(data){
      this.profile={name:typeof data?.name==='string'?data.name.slice(0,28):'',material:Object.hasOwn(materials,data?.material)?data.material:'straw'};
      this.panel.querySelector('#dummy-name').value=this.profile.name;
      this.panel.querySelector('#dummy-material').value=this.profile.material;
    }
    addPointer(){
      const pos=e=>{const r=this.pad.getBoundingClientRect();return [(e.clientX-r.left)/r.width*240,(e.clientY-r.top)/r.height*240];};
      this.pad.addEventListener('pointerdown',e=>{
        if(e.button!==0||this.current||this.strokes.length>=40)return;
        this.pointer=e.pointerId;this.pad.setPointerCapture(e.pointerId);
        this.current=[pos(e)];this.renderPad();
      });
      this.pad.addEventListener('pointermove',e=>{
        if(this.pointer!==e.pointerId||this.current?.length>=450||!this.current)return;
        const point=pos(e),last=this.current.at(-1);if(Math.hypot(point[0]-last[0],point[1]-last[1])<2)return;
        this.current.push(point);this.renderPad();
      });
      for(const name of ['pointerup','pointercancel','lostpointercapture'])this.pad.addEventListener(name,e=>{
        if(this.pointer!==e.pointerId)return;
        if(name==='pointerup'&&this.current?.length>1)this.strokes.push(this.current);
        this.pointer=null;this.current=null;this.renderPad();
      });
    }
    clear(){this.strokes=[];this.current=null;this.pointer=null;this.hint.textContent='';this.renderPad();}
    renderPad(){
      const c=this.ink;c.clearRect(0,0,240,240);c.fillStyle='#1e1c29';c.fillRect(0,0,240,240);
      for(let x=20;x<240;x+=20)for(let y=20;y<240;y+=20)A.p(c,x,y,1,1,'#4b4359');
      const example=this.examples.find(e=>e.name===this.select.value);
      const draw=(strokes,color,w,scale=1,offset=0)=>{
        c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';
        for(const stroke of strokes)stroke.forEach(([x,y],i)=>i?c.lineTo(x*scale+offset,y*scale+offset):c.moveTo(x*scale+offset,y*scale+offset));
        c.stroke();
      };
      if(example&&this.panel.querySelector('#rune-reference').checked){
        if(example.strokes)draw(example.strokes,'#736383',2,2,20);
        else{c.save();c.globalAlpha=.53;c.filter='invert(1)';c.imageSmoothingEnabled=false;c.drawImage(example.canvas,20,20,200,200);c.restore();}
      }
      draw(this.current?[...this.strokes,this.current]:this.strokes,'#efdcab',4);
    }
    recognize(){
      const raw=densify(this.strokes);if(raw.length<9)return null;
      const [x,y,u,v]=bounds(raw);if(Math.max(u-x,v-y)<25)return null;
      const sample=thin(norm(raw)),results=this.examples.map(example=>({name:example.name,distance:dist(sample,example.matrix)})).sort((a,b)=>a.distance-b.distance);
      const best=results[0];
      return best.distance<.115?best:null;
    }
    confirm(){
      const result=this.recognize();
      if(!result){this.hint.textContent='Traço não reconhecido. Use a referência e tente outra vez.';return;}
      this.hint.textContent=result.name+' reconhecido.';
      this.cast(result.name);
    }
    createBackground(){
      const c=this.sample.getContext('2d');
      A.p(c,0,0,640,360,'#151522');
      for(let i=0;i<80;i++) A.p(c,(i*283)%640,(i*i*131)%180,i%9===0?2:1,1,i%7===0?'#a99dbc':'#544663');
      A.oval(c,525,63,26,26,'#a497ba');A.oval(c,536,55,23,23,'#151522');
      A.poly(c,[[0,183],[64,105],[151,166],[231,144],[287,174],[373,109],[435,166],[536,135],[640,157],[640,240],[0,240]],'#262439');
      A.poly(c,[[0,190],[118,164],[204,194],[327,154],[442,197],[559,161],[640,189],[640,244],[0,244]],'#343045');
      A.p(c,0,213,640,147,'#282532');
      for(let i=0;i<240;i++){
        const x=(i*487)%640,y=214+i*61%146;A.p(c,x,y,1+i%6,1,i%4===0?'#524052':'#342c44');
      }
      for(const x of [49,132,498,591]){
        A.p(c,x,189,9,54,'#231c2b');A.p(c,x-2,187,12,5,'#6c554e');A.p(c,x-5,237,19,5,'#16131e');
      }
      for(const r of [56,100,146,194])A.ring(c,320,271,r,'#514454',.26);
      A.line(c,320,217,143,360,'#4b3d50');A.line(c,320,217,497,360,'#4b3d50');
    }
    render(time,soft,tool,list){
      const c=this.ctx;c.drawImage(this.sample,0,0);
      drawDummy(c,this.profile,time,this.reaction,soft);
      root.MagicFX.presence(c,list,time,soft);
      if(this.reaction)root.MagicFX.draw(c,this.reaction,time,320,190,soft);
      root.MagicEquipment.draw(c,86,328,tool,1.55,time,soft);
    }
  }
  root.WandTraining=Training;
})(window);
