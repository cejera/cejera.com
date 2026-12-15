(function(root){
  'use strict';
  // Sprites use the same low resolution coordinate system as the Sigillum altar.
  const A=root.VivaArt, TAU=2*Math.PI;
  const INK='#1e151f', PARCHMENT='#eed9a7';
  const elements={
    fire:  ['#a84a40','#e1744e','#faba70','#604050','fire'],
    earth: ['#80624c','#b49164','#e1b67a','#4f3d49','earth'],
    water: ['#36758a','#62a7ba','#afdfd0','#293d60','water'],
    air:   ['#706b98','#a2a6c9','#e5e0f1','#4c4b74','air'],
    energy:['#7251a0','#a77cce','#ecb3e9','#443665','energy'],
    life:  ['#567655','#89a763','#edbe8d','#3d554d','life'],
    light: ['#b18454','#dda461','#f9e5ab','#78515a','light'],
    time:  ['#363048','#6e628c','#e8d8fa','#222131','time']
  };
  const aliases={
    fogo:'fire',terra:'earth','água':'water',agua:'water',ar:'air',energia:'energy',
    vida:'life',sol:'light',luz:'light',tempo:'time',kai:'time',gelo:'water',
    nis:'fire',dam:'earth',mai:'water',rah:'air',zur:'energy',hai:'life',for:'light','fôr':'light',
    forest:'life',serpent:'water',plume:'air',storm:'energy',sun:'light',cosmic:'time',
    phoenix:'fire',basalt:'earth',marsh:'earth',cloud:'air',leaf:'life',ember:'fire',
    stone:'earth',clay:'earth',feather:'air',crystal:'energy',solar:'light',reed:'life',
    brasa:'fire',vapor:'water',lama:'earth',flor:'life',areia:'earth',raio:'energy',
    tempestade:'energy',neblina:'air',obsidiana:'earth',metal:'earth',vidro:'light',mineral:'earth'
  };
  const hatchScale={filhote:.62,juvenile:.78,adolescente:.78,adolescent:.78,adulto:1,adult:1,ancestral:1.16,baby:.62};
  const bgCache=new WeakMap();
  function hash(id){
    let result=2166136261;
    for(const char of String(id)) result=Math.imul(result^char.codePointAt(0),16777619);
    return result>>>0;
  }
  function normalize(id){return String(id||'').trim().toLowerCase();}
  function sid(species){
    return typeof species==='string' ? species : species?.id || species?.name || '';
  }
  function ekey(value){
    const key=normalize(typeof value==='object'?value?.id||value?.name:value);
    return elements[key]?key:aliases[key]||'';
  }
  function rgb(color){
    const s=String(color).match(/^#([0-9a-f]{6})$/iu)?.[1];
    return s?[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)):null;
  }
  function mix(a,b,p){
    const m=rgb(a),n=rgb(b);
    if(!m||!n)return a;
    return '#'+m.map((c,i)=>Math.round(c*(1-p)+n[i]*p).toString(16).padStart(2,'0')).join('');
  }
  function style(input){
    const s=typeof input==='string'?{id:input}:input||{};
    const id=normalize(sid(s)), seed=hash(id);
    const canon=ekey(s.element)||ekey(id)||ekey(s.shape)||ekey(s.name);
    const hybrid=Boolean(s.parents);
    const key=canon||Object.keys(elements)[seed%7];
    const palette=elements[key];
    const base=rgb(s.color)?s.color:(hybrid?mix(palette[0],Object.values(elements)[seed%7][0],.27):palette[0]);
    return {key, seed, hybrid, family:ekey(s.shape)||key, base,
      bright:mix(base,palette[1],.54), accent:rgb(s.accent)?s.accent:palette[2], deep:mix(base,palette[3],.72),
      outline:mix(INK,base,.13), sky:key==='time'||id==='kai'||id.includes('kairophylax')};
  }
  const fill=(c,coords,color)=>A.poly(c,coords,color);
  const px=(c,x,y,color,size=1)=>A.p(c,x,y,size,size,color);
  function sparkle(c,x,y,size,color){
    A.line(c,x-size,y,x+size,y,color);A.line(c,x,y-size,x,y+size,color);
  }
  const sheets=new Map();
  function frames(s,flight){
    const key=s.id+flight;
    if(!sheets.has(key)){
      const sheet=document.createElement('canvas');
      sheet.width=1536;sheet.height=96;
      const ctx=sheet.getContext('2d');
      for(let i=0;i<12;i++){
        ctx.save();ctx.translate(i*128,0);ctx.beginPath();ctx.rect(0,0,128,96);ctx.clip();
        root.PixelForge.dragon(ctx,s,i,flight);ctx.restore();
      }
      sheets.set(key,sheet);
    }
    return sheets.get(key);
  }
  function drawDragon(c,s,x,y,scale=1,options={}){
    const {time=0,portrait=false,soft=false,flight=options.fly||false,facing=1}=options;
    const phase=normalize(options.phase),size=scale*(portrait?1:hatchScale[phase]||1);
    const frame=soft||portrait?0:Math.floor(time/(flight?64:165))%12;
    const sheet=document.getElementById('texture-wyrms'),row=root.DragonCatalog.species.findIndex(v=>s.id===v.id);
    const packed=sheet?.naturalWidth&&row>=0;
    c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));
    if(facing<0)c.scale(-1,1);
    if(!portrait&&!flight){
      A.oval(c,-2,29*size,46*size,6*size,'#140c27a8');
      if(options.selected){A.ring(c,0,29*size,54*size,s.accent,.16);A.ring(c,0,29*size,59*size,'#ffc874a8',.16);}
    }
    const w=Math.round(128*size),h=Math.round(96*size);
    c.drawImage(packed?sheet:frames(s,flight),128*frame,packed?(row*2+Number(flight))*96:0,128,96,-Math.round(w/2),-Math.round(h*.625),w,h);
    c.restore();
  }
  function drawEgg(c,species,x,y,scale=1,options={}){
    const k=style(species);
    const progress=Math.max(0,Math.min(1,Number(options.progress)||0));
    const t=Number(options.time)||0;
    const wiggle=!options.soft&&progress>.68?Math.sin(t/125)*.06*progress:0;
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);c.rotate(wiggle);
    c.save();c.globalAlpha=.48;A.oval(c,2,21,18,5,'#17131a');c.restore();
    fill(c,[[-18,15],[-20,8],[-17,-4],[-13,-14],[-7,-24],[-2,-27],[5,-26],[13,-19],
      [18,-9],[21,1],[22,11],[17,18],[10,23],[-7,24],[-15,21]],k.outline);
    fill(c,[[-18,11],[-17,2],[-13,-10],[-8,-20],[-2,-25],[4,-24],[11,-18],
      [16,-9],[20,1],[20,10],[15,17],[9,21],[-6,22],[-13,19]],k.base);
    fill(c,[[-17,6],[-13,-7],[-9,-17],[-2,-24],[4,-23],[11,-17],[15,-9],
      [15,0],[11,8],[6,15],[-6,17],[-12,13]],k.bright);
    fill(c,[[-15,6],[-11,-6],[-7,-16],[-3,-21],[2,-21],[3,-15],[-2,-3],[-6,7],[-10,12]],mix(k.bright,k.accent,.67));
    for(let i=0;i<11;i++){
      const dx=((k.seed%67+i*117)%29)-14,dy=(i*39%35)-15;
      if((dx/17)**2+((dy-2)/22)**2>=.81)continue;
      if(k.sky||k.family==='light')sparkle(c,dx,dy,i%3===0?2:1,i%2?k.accent:'#a884b3');
      else if(k.family==='water'){
        A.line(c,dx-3,dy,dx,dy+1,k.accent);
        A.line(c,dx,dy+1,dx+3,dy,k.accent);
      }else{
        fill(c,[[dx-2,dy],[dx,dy-2],[dx+3,dy-1],[dx+1,dy+2]],i%2?k.deep:k.accent);
      }
    }
    const here=progress>.65?[[-4,-25],[-2,-13],[4,-8],[1,1],[8,6],[7,13],[12,22]]:[[-4,-25],[-2,-13],[4,-8]];
    if(progress>.30)for(let i=1;i<here.length;i++){
      const [u,v]=here[i-1],[r,z]=here[i];A.line(c,u,v,r,z,k.outline,progress>.88?2:1);
    }
    if(progress>.84)sparkle(c,3,-6,2,k.accent);
    c.restore();
  }
  function drawNest(c,nest,x,y,scale=1,time=0){
    const n=typeof nest==='string'?{element:nest,id:nest}:nest||{};
    const k=style(n), family=k.family;
    c.save();c.translate(Math.round(x),Math.round(y));c.scale(scale,scale);
    A.oval(c,0,10,42,12,'#17151f');
    A.oval(c,0,4,39,14,k.outline);A.oval(c,0,-1,39,14,k.deep);
    A.oval(c,0,-2,34,11,k.base);A.oval(c,0,-2,21,7,INK);
    for(let i=0;i<21;i++){
      const theta=i*TAU/21, x1=Math.cos(theta)*34,y1=Math.sin(theta)*11-2;
      const shade=i%3===0?k.accent:i%3===1?k.bright:k.deep;
      if(family==='water'){
        A.line(c,x1-4,y1-1,x1+4,y1+1,shade,2);
        px(c,x1+Math.round(Math.sin(time/500+i)*2),y1-2,k.accent);
      }else if(family==='earth'||family==='energy'||family==='time'){
        fill(c,[[x1-5,y1+3],[x1-3,y1-2],[x1+1,y1-5],[x1+6,y1-1],[x1+3,y1+4]],shade);
        if(i%4===0)px(c,x1,y1-2,k.accent);
      }else{
        A.line(c,x1-4,y1+2,x1+4,y1-3,shade,2);
        if(family==='life'&&i%3===0)A.leaf(c,x1,y1-3,2,k.accent,i%2?1:-1);
        if(family==='fire'&&i%6===0)A.flame(c,x1,y1,time+i*35,.36);
        if(family==='light'&&i%4===0)sparkle(c,x1,y1-2,2,k.accent);
      }
    }
    c.restore();
  }
  function courtyard(ctx,time=0,soft=false){
    const doc=ctx.canvas.ownerDocument;
    if(!bgCache.has(doc)){
      const layer=doc.createElement('canvas');
      layer.width=640;layer.height=360;
      const c=layer.getContext('2d');
      c.imageSmoothingEnabled=false;
      c.drawImage(doc.getElementById('texture-court'),0,0,640,360);
      bgCache.set(doc,layer);
    }
    ctx.save();
    root.SkyClock.landscape(ctx,bgCache.get(doc),'court');
    for(const x of [38,602]){
      A.flame(ctx,x,127,soft?0:time+x,.92,soft);
    }
    ctx.globalAlpha=.7;
    for(let i=0;i<12;i++){
      const x=(i*205+23+(soft?0:time*.006*(i%3+1)))%638;
      const y=212+(i*27%116)-(soft?0:(time*.011+i*11)%21);
      px(ctx,x,y,i%2?'#f1c097':'#bc8baf',i%5===0?2:1);
    }
    ctx.restore();
  }
  root.DragonArt=Object.freeze({drawDragon,drawEgg,drawNest,courtyard,style,frames});
})(window);
