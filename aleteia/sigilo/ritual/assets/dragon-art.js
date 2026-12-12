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
    const s=String(color).match(/^#([da-f]{6})$/iu)?.[1];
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
    const hybrid=/[-+·_ ]/.test(id)||(!canon&&id.length>3);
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
  function rim(c,x,y,width,height,color){
    A.line(c,x,y,x+width,y,color);
    A.line(c,x,y,x,y+height,color);
  }
  function skin(c,x,y,width,height,k){
    A.oval(c,x,y,width,height,k.outline);
    A.oval(c,x-1,y-1,width-1,height-1,k.base);
    A.oval(c,x-2,y-2,width-3,Math.max(2,height-4),k.bright);
  }
  function drawWing(c,k,jointY,hind=false){
    const {family,deep,base,bright,accent,outline}=k;
    const lift=family==='water'?7:family==='air'?-8:0;
    const ridge=hind?-8:0;
    c.save();c.translate(ridge,jointY);
    const clr=hind?deep:bright;
    if(family==='water'||family==='air'){
      if(family==='water'){
        fill(c,[[-22,-9],[-44,-15],[-59,-22],[-52,-32],[-29,-45],[-15,-43],[-19,-34],[-9,-34],[-8,-26],[7,-24],[0,-16]],outline);
        fill(c,[[-22,-11],[-42,-16],[-55,-22],[-48,-31],[-29,-42],[-18,-41],[-23,-34],[-11,-33],[-13,-27],[3,-24],[-4,-17]],clr);
        A.line(c,-23,-13,-49,-24,deep,2);
        A.line(c,-24,-16,-31,-38,accent);
        A.line(c,-23,-18,-15,-29,deep);
      }else{
        fill(c,[[-23,-12],[-45,-13],[-61,-21],[-60,-28],[-52,-35],[-39,-48],[-43,-52],[-31,-53],[-12,-45],[-6,-36],[4,-32],[1,-22]],outline);
        fill(c,[[-23,-16],[-45,-15],[-59,-22],[-57,-28],[-47,-36],[-36,-49],[-29,-50],[-14,-45],[-9,-37],[2,-32],[-4,-22]],clr);
        for(let i=0;i<5;i++){
          const x=-52+i*8, y=-24-i*4;
          A.line(c,x,y,-27+i*6,-16-i*3,i%2?accent:base,2);
        }
      }
    }else{
      const peakX=family==='earth'?-37:family==='energy'?-44:-51;
      const peakY=-45+lift+(family==='earth'?7:0);
      fill(c,[[-20,-9],[-36,-15],[peakX-7,peakY-1],[peakX+4,peakY-6],[peakX+14,peakY+2],
        [-31,-31],[-13,-25],[4,-19],[-1,-33],[13,-28],[21,-17],[2,-11]],outline);
      fill(c,[[-20,-12],[-34,-17],[peakX-4,peakY],[peakX+4,peakY-3],[peakX+13,peakY+5],
        [-28,-29],[-13,-22],[7,-16],[1,-29],[13,-24],[17,-18],[1,-13]],clr);
      fill(c,[[-20,-14],[peakX+4,peakY-1],[-31,-24],[-17,-21],[7,-16]],deep);
      A.line(c,-19,-14,peakX+4,peakY-2,base,2);
      A.line(c,-15,-18,-12,-26,deep);
      if(!hind){A.line(c,peakX,peakY,peakX+9,peakY+5,accent);A.line(c,0,-29,7,-25,accent);}
    }
    c.restore();
  }
  function crest(c,k,x,y){
    const {family,accent,deep,bright}=k;
    if(family==='life'){
      A.line(c,x-8,y+2,x-14,y-10,deep,3);
      A.line(c,x-12,y-8,x-9,y-17,deep,2);
      A.line(c,x-14,y-8,x-22,y-11,deep,3);
      A.line(c,x-9,y-17,x-6,y-12,accent);
      A.leaf(c,x-15,y-10,3,bright,-1);
      return;
    }
    if(family==='earth'){
      fill(c,[[x-13,y+5],[x-16,y-3],[x-12,y-9],[x-3,y-13],[x+4,y-11],[x-4,y-6],[x-4,y+5]],deep);
      A.line(c,x-10,y-9,x+1,y-12,accent,2);
      A.p(c,x-15,y+2,5,3,bright);
      return;
    }
    if(family==='energy'){
      fill(c,[[x-12,y+7],[x-17,y-6],[x-9,y-8],[x-10,y-17],[x+1,y-16],[x-1,y-8],[x+4,y-5],[x-7,y+5]],deep);
      A.line(c,x-11,y-15,x-2,y-15,accent,2);
      return;
    }
    if(family==='water'){
      fill(c,[[x-13,y+6],[x-21,y-1],[x-11,y-2],[x-16,y-11],[x-2,y-6],[x+1,y+6]],deep);
      A.line(c,x-14,y-9,x-5,y-6,accent,2);
      return;
    }
    fill(c,[[x-13,y+7],[x-15,y+1],[x-14,y-9],[x-6,y-15],[x-7,y-7],[x,y-9],[x-4,y+3]],deep);
    A.line(c,x-13,y-8,x-7,y-14,accent,2);
  }
  function drawCelestial(c,k,time,soft){
    const anchors=[[-68,4],[-56,9],[-42,18],[-29,12],[-17,4],[2,2],[17,-4],[28,-21],
      [45,-29],[55,-18],[43,-15],[30,-9],[20,6],[14,17],[1,18],[-14,17],[-29,25],
      [-41,29],[-53,23],[-65,16],[-56,9],[-42,18],[-29,12],[-43,-11],[-51,-29],
      [-38,-35],[-25,-25],[-14,-13],[-4,-8],[-17,4],[2,2],[8,-20],[13,-38],[25,-47],
      [22,-28],[27,-20],[17,-4]];
    const tint=k.accent;
    if(!soft||time===0){
      c.save();c.globalAlpha=.15;
      A.oval(c,-4,0,56,22,'#674d80');
      A.oval(c,-14,-8,42,18,'#b27acd');
      c.restore();
    }
    c.save();
    for(let i=1;i<anchors.length;i++){
      const [x,y]=anchors[i-1],[u,v]=anchors[i];
      c.globalAlpha=.19+(soft?0:(Math.sin(time/1330+i*.46)+1)*.07);
      A.line(c,x,y,u,v,i%5===0?'#e892b8':tint);
    }
    for(let i=0;i<anchors.length;i++){
      const [x,y]=anchors[i];
      const color=['#e9d5ab','#c4acd9','#e5a6c6','#9cb3ed'][i%4];
      c.globalAlpha=i%4===0 ? .92 : (soft?.48:.43+(Math.cos(time/925+i)+1)*.18);
      i%4===0?sparkle(c,x,y,i%8===0?3:2,color):px(c,x,y,color,2);
    }
    c.globalAlpha=.87;
    sparkle(c,47,-22,2,'#f8e7be');
    c.restore();
  }
  function drawDragon(c,species,x,y,scale=1,options={}){
    const k=style(species), {time=0,portrait=false,soft=false,flight=false,facing=1}=options;
    const phase=normalize(options.phase);
    const size=scale*(portrait?1:hatchScale[phase]||1);
    const idle=(soft||portrait)?0:Math.round(Math.sin(time/520+k.seed%103)*1.4);
    const wing=(soft||portrait)?0:Math.round(Math.sin(time/(flight?87:420)+k.seed%7)*(flight?6:2));
    c.save();c.translate(Math.round(x),Math.round(y+idle));
    if(!portrait&&!flight){
      c.save();c.globalAlpha=.30;
      A.oval(c,1,25*size,56*size,8*size,'#100f19');
      c.restore();
    }
    c.scale(size*(facing<0?-1:1),size);
    if(k.sky){drawCelestial(c,k,time,soft||portrait);c.restore();return;}
    const jaw=k.family==='earth'?3:k.family==='water'?5:0;
    // Receding wing, joint and legs establish depth before the main silhouette.
    drawWing(c,k,wing+4,true);
    for(const [legX,tipX] of [[-15,-6],[17,29]]){
      const footY=flight?16:24;
      A.line(c,legX,7,legX+4,18,k.outline,8);
      A.line(c,legX+4,17,tipX,footY,k.deep,5);
      A.line(c,tipX,footY,tipX+7,footY,k.outline,3);
    }
    const tail=k.family==='water'||k.family==='air'
      ? [[-39,6],[-53,13],[-62,5],[-67,-8],[-65,-20],[-76,-13],[-78,1],[-74,16],[-61,22],[-51,24],[-38,22],[-19,12]]
      : [[-28,1],[-41,9],[-56,13],[-64,12],[-71,4],[-76,3],[-75,12],[-72,18],[-64,22],[-48,22],[-31,17],[-17,13]];
    fill(c,tail,k.outline);
    fill(c,tail.map(([x,y],i)=>[x+(i>3&&i<9?2:1),y+(i<5?2:-2)]),k.base);
    A.line(c,-39,16,-54,19,k.bright,2);A.line(c,-54,19,-66,16,k.bright);
    if(k.family==='water'||k.family==='air'){
      fill(c,[[-75,-8],[-83,-16],[-76,-21],[-68,-19],[-66,-28],[-62,-24],[-65,-13]],k.deep);
      A.line(c,-75,-15,-67,-20,k.accent);
    }else if(k.family==='fire'||k.family==='light'){
      fill(c,[[-76,9],[-83,9],[-83,-2],[-77,2],[-77,-8],[-72,-4],[-65,11],[-72,12]],k.deep);
      fill(c,[[-78,8],[-80,3],[-75,4],[-75,-3],[-71,1],[-69,9]],k.accent);
    }else{
      fill(c,[[-77,8],[-82,7],[-78,-1],[-71,-3],[-69,5],[-74,13]],k.deep);
      A.line(c,-79,6,-73,1,k.bright,2);
    }
    skin(c,-6,3,34,17,k);
    fill(c,[[-34,-4],[-36,-9],[-28,-8],[-26,-13],[-18,-11],[-16,-16],[-7,-11],[-4,-15],[6,-11],[6,-6]],k.deep);
    A.line(c,-33,-9,-28,-8,k.accent);
    if(k.family==='earth'||k.hybrid){
      for(const [xx,yy] of [[-24,-4],[-15,-7],[-4,-7],[5,-4],[12,-2],[-14,4],[-6,6],[0,10]]){
        fill(c,[[xx-4,yy],[xx,yy-4],[xx+5,yy-2],[xx+3,yy+3],[xx-1,yy+4]],k.deep);
        A.line(c,xx-3,yy,xx+1,yy-3,k.accent);
      }
    }else{
      for(const [xx,yy] of [[-31,2],[-25,-2],[-19,2],[-13,-3],[-7,3],[-1,-2],[6,1],[10,5]]){
        A.line(c,xx-2,yy-1,xx+2,yy-1,k.accent);
        px(c,xx+2,yy,k.deep);
      }
    }
    // Thick neck and chin have their own rims so legible at small scales.
    fill(c,[[13,13],[21,-5],[24,-24],[34,-36],[46,-32],[51,-21],[48,-10],[34,-5],[30,10],[20,17]],k.outline);
    fill(c,[[17,10],[24,-7],[28,-24],[36,-33],[44,-29],[47,-20],[43,-12],[31,-8],[27,10],[21,13]],k.base);
    fill(c,[[31,-27],[36,-30],[42,-28],[43,-21],[35,-15],[31,0],[26,6],[28,-12]],k.bright);
    for(const [a,b] of [[29,3],[31,-4],[34,-10],[37,-14]])A.line(c,a-3,b,a+2,b+2,k.deep);
    const muzzle=52+jaw;
    crest(c,k,41,-30);
    fill(c,[[34,-29],[47,-34],[56,-30],[57,-24],[muzzle+19,-22],[muzzle+20,-15],[muzzle+12,-9],[muzzle,-10],
      [48,-13],[43,-18],[34,-17]],k.outline);
    fill(c,[[37,-28],[47,-31],[54,-28],[55,-23],[muzzle+17,-20],[muzzle+17,-15],[muzzle+10,-11],[muzzle,-12],
      [48,-15],[43,-20],[37,-19]],k.bright);
    A.line(c,48,-14,muzzle+16,-15,k.deep,2);
    A.p(c,muzzle+11,-19,3,2,k.deep);
    A.p(c,46,-26,8,5,k.deep);
    A.p(c,48,-25,5,3,k.accent);
    A.p(c,51,-25,2,3,k.outline);
    A.p(c,muzzle+7,-14,2,2,PARCHMENT);
    if(k.family==='water'){
      A.line(c,muzzle+4,-16,muzzle+19,-27,k.accent);
      A.line(c,muzzle+4,-15,muzzle+19,-4,k.accent);
    }else if(k.family==='earth'){
      A.p(c,37,-25,4,4,k.deep);A.p(c,38,-24,4,2,k.accent);
    }
    drawWing(c,k,wing,false);
    for(const [legX,tipX,startY] of [[-20,-15,8],[13,21,9]]){
      const footY=flight?16:27;
      A.line(c,legX,startY,legX-1,18,k.outline,9);
      A.line(c,legX-1,17,tipX,footY,k.outline,7);
      A.line(c,legX-2,startY+1,legX-3,17,k.bright,4);
      A.line(c,legX-2,17,tipX-2,footY-1,k.base,4);
      A.line(c,tipX-2,footY-1,tipX+6,footY-1,k.bright,3);
      for(let j=0;j<3;j++)px(c,tipX+2+j*2,footY,PARCHMENT);
    }
    if(phase==='ancestral'||options.halo){
      c.save();c.globalAlpha=.58;
      A.ring(c,45,-34,12,k.accent,.7);
      sparkle(c,52,-43,2,k.accent);
      c.restore();
    }
    if(!portrait&&k.family==='light'){
      c.save();c.globalAlpha=.40;A.ring(c,42,-25,21,k.accent,.90);c.restore();
    }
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
  function terrain(c){
    const doc=c.canvas?.ownerDocument||document;
    const layer=doc.createElement('canvas');layer.width=640;layer.height=360;
    const p=layer.getContext('2d');p.imageSmoothingEnabled=false;
    // Banded twilight provides clean scaling while keeping the far court atmospheric.
    const sky=['#20192e','#282039','#30243d','#392748','#442d51','#493557','#563651'];
    for(let i=0;i<sky.length;i++)A.p(p,0,i*25,640,25,sky[i]);
    for(let i=0;i<59;i++){
      const x=(i*1297+61)%638, y=(i*i*29+37)%141;
      px(p,x,y,i%9===0?'#c9abc9':'#64516d',i%11===0?2:1);
    }
    A.oval(p,495,59,28,27,'#a96f95');A.oval(p,495,58,24,24,'#d5a0bb');A.oval(p,503,51,21,22,'#392748');
    fill(p,[[0,151],[41,109],[68,120],[101,94],[149,124],[172,117],[186,128],[221,96],[246,87],[279,119],[324,126],[344,105],[367,110],
      [386,153],[428,122],[450,115],[488,137],[531,96],[566,109],[598,84],[640,122],[640,205],[0,205]],'#29233c');
    A.line(p,89,101,101,94,'#775775');A.line(p,101,94,149,124,'#694c66');
    A.line(p,228,97,246,87,'#775775');A.line(p,246,87,280,119,'#694c66');
    A.line(p,579,105,598,84,'#775775');A.line(p,598,84,640,122,'#694c66');
    fill(p,[[0,163],[46,146],[84,161],[119,152],[168,181],[215,160],[260,175],[310,148],[338,159],[373,147],[419,175],[470,153],[492,158],
      [538,156],[578,143],[606,152],[640,139],[640,220],[0,220]],'#342b42');
    A.p(p,0,202,640,158,'#282431');
    fill(p,[[0,228],[100,200],[163,206],[246,179],[397,179],[472,204],[544,200],[640,231],[640,360],[0,360]],'#322a38');
    fill(p,[[3,272],[161,223],[260,207],[384,207],[492,225],[637,278],[640,360],[0,360]],'#3e3240');
    fill(p,[[0,332],[171,280],[269,241],[374,241],[476,285],[640,336],[640,360],[0,360]],'#483847');
    // Walled perimeter and broken stones. The opening, stairs, and converging joints guide to the roost.
    function wall(x,y,height,width){
      A.p(p,x,y-height,width,height,'#2a2435');A.p(p,x,y-height,width,4,'#78616e');
      A.p(p,x,y-height+4,4,height-4,'#534450');A.p(p,x+width-4,y-height+4,4,height-4,'#231d2b');
      for(let iy=8;iy<height;iy+=8){
        A.line(p,x+1,y-height+iy,x+width-2,y-height+iy,'#483c4d');
        A.line(p,x+(iy%3?12:7),y-height+iy,x+(iy%3?12:7),y-height+iy+6,'#3b3143');
      }
    }
    wall(31,229,46,22);wall(78,216,39,16);wall(133,200,35,20);
    wall(484,204,36,19);wall(548,219,40,17);wall(593,231,45,22);
    for(let i=0;i<9;i++){const yy=191+i*10;A.line(p,146-i*13,yy,495+i*12,yy+2,'#524054');}
    for(const x of [35,128,197,259,383,444,507,610])A.line(p,320+(x-320)*.36,209,x,359,'#624a59');
    for(let i=0;i<215;i++){
      const y=196+(i*71%161), x=(i*i*17+13*i)%639;
      if(i%5===0)A.line(p,x,y,x+2+i%7,y-1,'#685263');
      else px(p,x,y,i%3===0?'#59455b':'#312839',i%19===0?2:1);
    }
    // Inlaid floor rings and an eight-direction seal without compromising sprite contrast.
    c=p;
    c.save();c.globalAlpha=.48;
    for(const rad of [48,55,84,91,119])A.ring(c,320,276,rad,rad%3===0?'#a47c87':'#856675',.29);
    for(let i=0;i<8;i++){
      const a=i*TAU/8;
      const b=(i+3)*TAU/8;
      A.line(c,320+Math.cos(a)*83,276+Math.sin(a)*23,320+Math.cos(b)*83,276+Math.sin(b)*23,'#917585');
      sparkle(c,320+Math.cos(a)*101,276+Math.sin(a)*31,2,'#dbad8c');
    }
    c.restore();return layer;
  }
  function courtyard(ctx,time=0,soft=false){
    const doc=ctx.canvas?.ownerDocument||document;
    if(!bgCache.has(doc))bgCache.set(doc,terrain(ctx));
    ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(bgCache.get(doc),0,0);
    for(const [x,y,s,phase] of [[42,181,.74,0],[141,165,.56,80],[492,168,.56,200],[605,182,.77,330]]){
      A.flame(ctx,x,y,soft?0:time+phase,s,soft);
      A.line(ctx,x-3,y+2,x+3,y+2,'#b38674',2);
    }
    ctx.globalAlpha=.7;
    for(let i=0;i<12;i++){
      const x=(i*205+23+(soft?0:time*.006*(i%3+1)))%638;
      const y=212+(i*27%116)-(soft?0:(time*.011+i*11)%21);
      px(ctx,x,y,i%2?'#f1c097':'#bc8baf',i%5===0?2:1);
    }
    ctx.restore();
  }
  root.DragonArt=Object.freeze({drawDragon,drawEgg,drawNest,courtyard,style});
})(window);
