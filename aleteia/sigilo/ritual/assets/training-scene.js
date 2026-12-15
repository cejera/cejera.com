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
  // Eixos do emblema de 400 × 390 px, com a origem no cruzamento central.
  // A mesma geometria orienta o desenho e a identificação dos quatro gestos.
  const delphic=[
    curve(2,50,38.16,38.16,-Math.PI/2,Math.PI/2),
    curve(98,50,38.16,38.16,Math.PI/2,3*Math.PI/2),
    [[2,50],[98,50]],
    [[50,10.4],[50,89.6]]
  ];
  const templates=[
    ['Cerquilha',[[[35,12],[35,88]],[[64,12],[64,88]],[[13,36],[88,36]],[[13,64],[88,64]]]],
    ['Cruz',[[[50,12],[50,88]],[[12,50],[88,50]]]],['Ægishjálmur',radial],
    ['Septagrama',[star(7,3)]],['Pentagrama',[star(5,2)]],
    ['Coração',[points(65,t=>{const a=t*2*Math.PI;return[50+2.6*16*Math.sin(a)**3,48-2.6*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))];})]],
    ['Luas de Hécate',[crescent(7,1),curve(50,50,16,16),crescent(93,-1)]],
    ['Epsilon délfico',delphic],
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
  // Centerlines traced from the eight insignia. The seal stamps keep their original artwork.
  const ribbon=(...coords)=>{const out=[coords.slice(0,2)];for(let i=2;i<coords.length;i+=6){
    const [a,b]=out.at(-1),[m,n,u,v,x,y]=coords.slice(i,i+6);
    out.push(...points(16,t=>{const k=1-t;return [a*k**3+3*m*k*k*t+3*u*k*t*t+x*t**3,b*k**3+3*n*k*k*t+3*v*k*t*t+y*t**3];}).slice(1));
  }return out;};
  const glyphs={
    vida:[ribbon(47,38,47,50,46,61,42,70,54,75,75,72,74,51,73,39,60,26,51,17,36,31,15,45,22,64,29,85,62,86,77,79,89,71,88,53,84,42),[[47,39],[49,66]]],
    fogo:[ribbon(70,16,60,16,54,14,48,14,46,24,64,26,81,28,65,28,51,34,39,38,82,41,105,77,81,85,63,92,44,51,29,55,18,56,21,72,19,87)],
    terra:[[[18,86],[57,15],[80,82],[32,82],[51,49],[63,82]]],
    agua:[0,32].map(j=>[[16,43+j],[39,26+j],[49,40+j],[68,27+j],[82,44+j]]),
    ar:[ribbon(33,14,48,42,47,71,27,62,1,51,18,40,45,49,62,54,83,64,83,46,82,33,72,19,64,30,55,42,56,60,58,83)],
    energia:[[[71,13],[48,33],[76,54],[48,84],[26,57]]],
    sol:[curve(53,52,13,12),...Array.from({length:8},(_,j)=>{const a=j*Math.PI/4;return points(18,t=>{
      const x=20+t*19,y=Math.sin(t*Math.PI*1.52)*3.5;return [53+x*Math.cos(a)-y*Math.sin(a),51+y*Math.cos(a)+x*Math.sin(a)];
    });}),...Array.from({length:8},(_,j)=>{const a=j*Math.PI/4+.4;return[23,32].map(n=>[53+n*Math.cos(a),51+n*Math.sin(a)]);})],
    tempo:[[[14,18],[80,18],[20,81],[80,81],[30,29]]]
  };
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
    for(const side of [-1,1]){
      const x=side*47;
      for(let i=0;i<3;i++)A.p(ctx,x+side*i*4,-18,2,11,i===1?'#f2cc87':'#8d5944');
      for(let j=0;j<4;j++)A.line(ctx,side*(16+j*2),-23,side*(19+j*2),15,j%2?body:shadow);
      if(profile.material==='straw'){
        for(let k=0;k<7;k++)A.line(ctx,side*56,-9-k,side*(63+k%4*2),-6-k*3,k%2?body:edge,2);
        for(let k=0;k<6;k++)A.line(ctx,side*k*2,-58,side*(k*2+4),-66-k%3*3,k%2?edge:body,2);
      }
      A.p(ctx,side*11-3,-57,5,1,edge);
    }
    A.p(ctx,-17,-32,35,7,'#502e46');A.p(ctx,-16,-32,32,2,'#d18a65');
    A.poly(ctx,[[8,-30],[24,-23],[31,-3],[18,-12]],'#aa4d50');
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
    const name=profile.name||'Alvo de '+label.toLowerCase();
    const width=Math.min(ctx.measureText(name).width,270)+16;
    A.p(ctx,320-width/2,278,width,16,'#171128dc');
    ctx.fillStyle='#f6e0ac';ctx.fillText(name,320,286,270);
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
      for(const element of root.RitualModel.ELEMENTS){const strokes=glyphs[element.id];this.examples.push({name:'Runa de '+element.name,strokes,matrix:thin(norm(densify(strokes)))});}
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
      const undo=()=>{
        if(this.current||!this.strokes.length)return;
        this.strokes.pop();
        this.hint.textContent='Último traço desfeito.';
        this.renderPad();
      };
      this.pad.tabIndex=0;
      this.panel.querySelector('#rune-undo').addEventListener('click',undo);
      this.pad.setAttribute('aria-keyshortcuts','Control+Z Meta+Z');
      this.pad.title='Desfazer último traço com o botão direito ou Ctrl+Z';
      this.pad.addEventListener('contextmenu',e=>{
        e.preventDefault();
        if(e.pointerType!=='touch')undo();
      });
      this.pad.addEventListener('keydown',e=>{
        if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){
          e.preventDefault();e.stopPropagation();undo();
        }
      });
      this.pad.addEventListener('pointerdown',e=>{
        if(e.button!==0||this.current||this.strokes.length>=40)return;
        this.pad.focus({preventScroll:true});
        this.hint.textContent='';
        this.pointer=e.pointerId;this.pad.setPointerCapture(e.pointerId);
        this.current=[pos(e)];this.renderPad();
      });
      this.pad.addEventListener('pointermove',e=>{
        if(this.pointer!==e.pointerId||this.current?.length>=450||!this.current)return;
        for(const sample of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){
          const point=pos(sample),last=this.current.at(-1);
          if(Math.hypot(point[0]-last[0],point[1]-last[1])>=1.5)this.current.push(point);
        }this.renderPad();
      });
      for(const name of ['pointerup','pointercancel','lostpointercapture'])this.pad.addEventListener(name,e=>{
        if(this.pointer!==e.pointerId)return;
        if(name==='pointerup'&&this.current){
          const end=pos(e),prev=this.current.at(-1);
          if(Math.hypot(end[0]-prev[0],end[1]-prev[1])>1)this.current.push(end);
          if(this.current.length>1)this.strokes.push(this.current);
        }
        this.pointer=null;this.current=null;this.renderPad();
      });
    }
    clear(){this.strokes=[];this.current=null;this.pointer=null;this.hint.textContent='';this.renderPad();}
    renderPad(){
      const c=this.ink;
      A.p(c,0,0,240,240,'#1a1625');
      for(let x=20;x<240;x+=20)for(let y=20;y<240;y+=20)A.p(c,x,y,2,2,'#44364f');
      for(const x of [9,230])for(const y of [9,230]){
        A.p(c,x,y,x===9?16:-15,1,'#8e684a');
        A.p(c,x,y,1,y===9?16:-15,'#8e684a');
        A.p(c,x+(x===9?4:-5),y+(y===9?4:-5),2,2,'#e2b978');
      }
      const example=this.examples.find(e=>e.name===this.select.value);
      const penWidth=4;
      const draw=(strokes,color,scale=1,offset=0)=>{
        c.beginPath();c.strokeStyle=color;c.lineWidth=penWidth;c.lineCap='round';c.lineJoin='round';
        for(const stroke of strokes)stroke.forEach(([x,y],i)=>i?c.lineTo(x*scale+offset,y*scale+offset):c.moveTo(x*scale+offset,y*scale+offset));
        c.stroke();
      };
      if(example&&this.panel.querySelector('#rune-reference').checked){
        draw(example.strokes,'#9788a9',2,20);
      }
      draw(this.current?[...this.strokes,this.current]:this.strokes,'#ffe0a1');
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
      this.hint.textContent='Traço reconhecido · '+result.name;
      this.cast(result.name);
    }
    createBackground(){
      const c=this.sample.getContext('2d');
      c.imageSmoothingEnabled=false;
      c.drawImage(document.getElementById('texture-training'),0,0,640,360);
    }
    render(time,soft,tool,list){
      const c=this.ctx;root.SkyClock.landscape(c,this.sample,'training');
      for(let i=0;i<32;i++){
        const phase=i*41+(soft?0:time*.00078);
        const x=30+i*129%576+Math.cos(phase)*3;
        const y=42+(i*89%224)+Math.sin(phase)*4;
        c.globalAlpha=.45+.32*Math.sin(phase);
        A.p(c,x,y,1+i%2,1,'#a2ffe4');
      }
      c.globalAlpha=1;
      drawDummy(c,this.profile,time,this.reaction,soft);
      root.MagicFX.presence(c,list,time,soft);
      if(this.reaction)root.MagicFX.draw(c,this.reaction,time,320,190,soft);
      root.MagicEquipment.draw(c,86,328,tool,1.55,time,soft,time-this.lastCast);
    }
  }
  root.WandTraining=Training;
})(window);
