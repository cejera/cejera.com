(function (root) {
  'use strict';
  const G = root.RitualModel, TAU = Math.PI * 2;
  const X = 320, Y = 155, SIZE = 200, LEFT = 220, TOP = 55;
  function surface(w = 640, h = 360) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function pixel(ctx, x, y, w = 1, h = w, color = '#eee') { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function line(ctx, x0, y0, x1, y1, color = '#aaa', width = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (let n = 0; n < 1800; n++) {
      pixel(ctx, x0, y0, width, width, color); if (x0 === x1 && y0 === y1) break;
      const e = 2 * err; if (e >= dy) { err += dy; x0 += sx; } if (e <= dx) { err += dx; y0 += sy; }
    }
  }
  function ring(ctx, x, y, radius, color = '#777', start = 0, end = TAU, yScale = 1) {
    for (let a = start; a < end; a += 1 / Math.max(4, radius * 1.5)) pixel(ctx, x + Math.cos(a) * radius, y + Math.sin(a) * radius * yScale, 1, 1, color);
  }
  function star(ctx, x, y, size = 3, color = '#ddd') { line(ctx, x-size, y, x+size, y, color); line(ctx, x, y-size, x, y+size, color); pixel(ctx,x,y,1,1,'#fff'); }
  function polygon(ctx, points, color) { ctx.fillStyle = color; ctx.beginPath(); points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.closePath(); ctx.fill(); }
  function hood(ctx, x, y) {
    const rows = ['0000001100000000','0000012210000000','0000123321000000','0001233332100000','0012333333210000','0123333333321000','0123444444321000','0123445445321000','0012444444210000','0012244442210000','0013222222310000','0123322223321000','0123323323321000','0123323323321000','1233323323332100','1233323323332100','1223323323322100','0122333333221000','0012222222210000','0001441144100000','0001110011100000'];
    const palette = ['', '#060606','#626262','#c8c8c8','#171717','#f4f4f4'];
    rows.forEach((row,dy) => [...row].forEach((n,dx) => { if (+n) pixel(ctx,x+dx*2,y+dy*2,2,2,palette[+n]); }));
  }
  function temple() {
    const c = surface(), ctx = c.getContext('2d'), rand = G.random(707);
    pixel(ctx,0,0,640,360,'#080808');
    for (let j = 0; j < 14; j++) for (let i = 0; i < 30; i++) {
      const x = i*24 + (j%2)*12, y = 26+j*19;
      pixel(ctx,x+1,y+1,22,17,rand()>.7?'#111':'#0c0c0c');
      if (rand()>.65) line(ctx,x+3,y+15,x+11,y+15,'#191919');
    }
    // The recessed, stepped arch is made from stone pixels, not a bitmap texture.
    for (let i = 0; i < 4; i++) {
      const spread = i*7; line(ctx,183-spread,266,183-spread,104,'#292929',2); line(ctx,457+spread,266,457+spread,104,'#292929',2);
      const r = 137+spread;
      ring(ctx,320,104,r,'#292929',Math.PI,TAU,.58);
    }
    polygon(ctx,[[190,264],[190,105],[204,76],[235,48],[276,28],[320,21],[364,28],[405,48],[436,76],[450,105],[450,264]],'#070707');
    for (let i = 0; i < 19; i++) {
      const a = Math.PI+i/18*Math.PI;
      const x = 320+Math.cos(a)*151,y = 106+Math.sin(a)*89;
      pixel(ctx,x-5,y-4,10,8,i%2?'#333':'#242424');
    }
    for (const x of [75,521]) {
      pixel(ctx,x-7,81,58,9,'#666'); pixel(ctx,x-11,75,66,5,'#b1b1b1'); pixel(ctx,x-3,91,50,5,'#303030');
      pixel(ctx,x,96,44,172,'#252525'); pixel(ctx,x+4,96,4,172,'#777'); pixel(ctx,x+11,96,3,172,'#484848'); pixel(ctx,x+30,96,4,172,'#444');
      for (let y=107;y<265;y+=29) { pixel(ctx,x,y,44,2,'#0b0b0b'); pixel(ctx,x+4,y+2,30,1,'#414141'); }
      pixel(ctx,x-4,268,52,6,'#777'); pixel(ctx,x-8,274,60,7,'#333'); pixel(ctx,x-13,281,70,7,'#555');
    }
    for (const x of [24,600]) {
      pixel(ctx,x,143,16,72,'#191919'); line(ctx,x+1,142,x+8,131,'#444'); line(ctx,x+8,131,x+15,142,'#444');
      pixel(ctx,x+7,146,2,58,'#333'); pixel(ctx,x+2,169,12,2,'#333');
    }
    pixel(ctx,0,289,640,71,'#151515'); pixel(ctx,0,289,640,2,'#373737');
    for (let i=-8;i<12;i++) line(ctx,320+i*23,290,320+i*73,360,'#303030');
    for (const y of [301,319,345]) line(ctx,0,y,640,y,'#2d2d2d');
    for (let i=0;i<100;i++) pixel(ctx,rand()*640,293+rand()*67,1+Math.floor(rand()*3),1,rand()>.5?'#242424':'#0a0a0a');
    pixel(ctx,268,258,104,8,'#999'); pixel(ctx,275,266,90,17,'#282828'); pixel(ctx,278,266,3,16,'#666'); pixel(ctx,359,266,3,16,'#555');
    pixel(ctx,257,283,126,6,'#777'); pixel(ctx,249,289,142,7,'#303030'); pixel(ctx,239,296,162,5,'#666');
    for (const x of [171,461]) { pixel(ctx,x-6,282,18,4,'#555'); pixel(ctx,x,265,6,17,'#777'); pixel(ctx,x+1,262,4,3,'#bcbcbc'); }
    for (const x of [143,487]) { pixel(ctx,x-4,287,12,3,'#444'); pixel(ctx,x,276,4,11,'#999'); }
    ring(ctx,320,307,48,'#494949',0,TAU,.13);
    return c;
  }
  class RitualScene {
    constructor(canvas) {
      this.canvas = canvas; this.ctx = canvas.getContext('2d', { alpha: false }); this.ctx.imageSmoothingEnabled = false;
      this.background = temple(); this.reference = surface(200,200); this.construction = surface(300,300); this.ink = surface(200,200);
      this.runes = []; this.motes = []; this.fragments = []; this.soft = false; this.hasModel = false;
      const rand = G.random(854); for(let i=0;i<90;i++) this.motes.push({x:rand()*640,y:rand()*270,s:rand(),speed:rand()*9+3,phase:rand()*TAU});
    }
    async load() {
      this.runes = await Promise.all(root.SigillumModel.RUNE_FILES.map(name => new Promise((resolve,reject) => {
        const img = new Image(); img.onload = () => { const c=surface(40,40),cx=c.getContext('2d'),s=32/Math.max(img.naturalWidth,img.naturalHeight); cx.drawImage(img,(40-img.naturalWidth*s)/2,(40-img.naturalHeight*s)/2,img.naturalWidth*s,img.naturalHeight*s); cx.globalCompositeOperation='source-in'; cx.fillStyle='#ddd'; cx.fillRect(0,0,40,40); resolve(c); }; img.onerror=()=>reject(new Error('Não foi possível carregar a runa '+name)); img.src='assets/runas/'+name+'.svg';
      })));
    }
    setModel(model) { this.model=model; this.hasModel=true; root.SigillumRenderer.draw(this.reference,model,{phase:8,progress:1}); }
    setInk(source) { const ctx=this.ink.getContext('2d'); ctx.clearRect(0,0,200,200); ctx.drawImage(source,0,0); }
    forget() { this.model=null; this.hasModel=false; for(const c of [this.reference,this.ink,this.construction]) c.getContext('2d').clearRect(0,0,c.width,c.height); this.fragments.length=0; root.SigillumRenderer.clearCache(); }
    startDestruction(index) {
      this.element=index; const rand=G.random(811+index),data=this.ink.getContext('2d').getImageData(0,0,200,200).data,fragments=[];
      for(let y=0;y<200;y+=2) for(let x=0;x<200;x+=2) if(data[(y*200+x)*4+3]>30) fragments.push({x:LEFT+x,y:TOP+y,r:rand(),r2:rand(),angle:rand()*TAU});
      // Bounded count keeps even a completely filled drawing responsive.
      const stride=Math.max(1,Math.ceil(fragments.length/(this.soft?340:1200)));
      this.fragments=fragments.filter((_,i)=>i%stride===0);
    }
    drawIdle(ctx,t) {
      const radius=73,fade=this.soft?.22:.25+Math.sin(t*.6)*.055;
      ctx.globalAlpha=fade;
      ring(ctx,X,Y,94,'#888'); ring(ctx,X,Y,82,'#555');
      const nodes=root.SigillumModel.matrix(), tips=[nodes[6],...nodes.slice(0,6)];
      for(let i=0;i<7;i++) { const a=tips[(i*3)%7],b=tips[((i+1)*3)%7]; line(ctx,X+a.x/207*radius,Y+a.y/207*radius,X+b.x/207*radius,Y+b.y/207*radius,'#999'); }
      nodes.forEach((n,i)=>{if(this.runes[i])ctx.drawImage(this.runes[i],X+n.x/207*radius-9,Y+n.y/207*radius-9,18,18);});
      ctx.globalAlpha=1; star(ctx,X,Y,3,'#999');
    }
    ambience(ctx,t) {
      for(let i=0;i<(this.soft?24:55);i++) {
        const p=this.motes[i],x=p.x+Math.sin(t*.15+p.phase)*4,y=(p.y-t*p.speed*.15+280*100)%280;
        pixel(ctx,x,y,p.s>.9?2:1,1,p.s>.7?'#555':'#292929');
      }
      for(const [i,x,y] of [[0,174,255],[1,464,255],[2,145,271],[3,489,271]]) {
        const shift=this.soft?0:Math.floor(Math.sin(t*3+i)*1.5); pixel(ctx,x-1,y-3+shift,3,7,'#777');pixel(ctx,x,y-2+shift,2,4,'#ddd');pixel(ctx,x,y-4+shift,1,2,'#ddd');
      }
    }
    gnosis(ctx,t,progress,vision,active) {
      const mode=vision==='cycle'?['vortex','stars','waves'][Math.floor(progress*3)%3]:vision;
      const strength=active?1:.3, speed=this.soft?.2:1;
      ctx.save(); ctx.globalAlpha=strength*(this.soft?.35:.7);
      if(mode==='vortex') {
        for(let band=0;band<5;band++) for(let j=0;j<(this.soft?10:24);j++) {
          const a=j/24*TAU+t*.32*speed+band*.7,r=103+band*13+Math.sin(t*.4+band)*2;
          pixel(ctx,X+Math.cos(a)*r,Y+Math.sin(a)*r*.72,band%2?1:2,band%2?1:2,band%2?'#777':'#ccc');
        }
        for(let i=0;i<7;i++){const a=-Math.PI/2+i/7*TAU+t*.06*speed;ctx.drawImage(this.runes[i],X+Math.cos(a)*123-7,Y+Math.sin(a)*105-7,14,14);}
      } else if(mode==='stars') {
        for(let i=0;i<(this.soft?20:65);i++) {const p=this.motes[i],a=p.phase+t*.07*speed,r=110+p.s*90;star(ctx,X+Math.cos(a)*r,Y+Math.sin(a)*r*.58,i%9===0?3:1,i%3===0?'#ccc':'#555');}
        const nodes=root.SigillumModel.matrix(); for(let i=0;i<7;i++){const a=nodes[i],b=nodes[(i+2)%7];line(ctx,X+a.x*.68,Y+a.y*.55,X+b.x*.68,Y+b.y*.55,'#333');}
      } else {
        for(let i=0;i<(this.soft?3:7);i++){const r=96+((t*12*speed+i*18)%100);ring(ctx,X,Y,r,i%2?'#444':'#888',0,TAU,.72);}
        for(let x=110;x<530;x+=3){const y=Y+Math.sin(x*.035+t*speed)*12+Math.sin(t*.4)*7;pixel(ctx,x,y,1,1,'#666');}
      }
      ctx.restore();
      ring(ctx,X,Y,107,'#bcbcbc',-Math.PI/2,-Math.PI/2+TAU*progress);
      if(active&&!this.soft){for(let i=0;i<7;i++){const a=t*.18+i/7*TAU;star(ctx,X+Math.cos(a)*97,Y+Math.sin(a)*97,2,'#ccc');}}
    }
    destruction(ctx,p,t) {
      const element=this.element,late=1-G.clamp((p-.82)/.18),rand=G.random(1037+element);
      if(element===0) {
        // Root tendrils grow into the drawing; the ink becomes floating leaves.
        for(let i=0;i<17;i++) {const base=260+i*7,growth=G.clamp((p-i*.012)*1.6),end=288-growth*(100+rand()*120);let px=base,py=289;
          for(let y=286;y>end;y-=4){const x=base+Math.sin(y*.07+i)*8;line(ctx,px,py,x,y,'#777');if((y+i)%12<4){line(ctx,x,y,x+(i%2?6:-6),y-4,'#aaa');}px=x;py=y;}}
      } else if(element===1) {
        for(let i=0;i<(this.soft?15:40);i++){const f=this.motes[i],age=(t*.6+f.s)%1,x=232+f.x%177,y=260-age*(35+p*110);pixel(ctx,x+Math.sin(t+i)*4,y,2+f.s*3,4+f.s*7,age>.6?'#555':'#aaa');}
      } else if(element===2) {
        for(let i=0;i<12;i++){const x=220+i*17,y=277-Math.sin(p*Math.PI)*10*(i%3+1);polygon(ctx,[[x,290],[x+4,y],[x+13,y-5],[x+20,290]],'#555');line(ctx,x+4,y,x+13,y-5,'#888');}
      } else if(element===3) {
        const level=270-G.clamp(p/.65)*210;
        ctx.globalAlpha=.25*late;pixel(ctx,211,level,218,270-level,'#666');ctx.globalAlpha=1;
        for(let j=0;j<4;j++) for(let x=205;x<435;x+=3) pixel(ctx,x,level+j*8+Math.sin(x*.065+t*2+j)*3,3,1,j?'#444':'#ccc');
      } else if(element===4) {
        for(let j=0;j<(this.soft?5:14);j++){const y=70+j*13,x=(t*100+j*49)%820-120;line(ctx,x,y,x+20+(j%3)*14,y,'#666');line(ctx,x+22,y-2,x+37,y-2,'#444');}
      } else if(element===5) {
        // Arcs change slowly, with no full-frame flash or strobe.
        const fade=Math.sin(p*Math.PI)*.7;ctx.globalAlpha=fade;
        for(let j=0;j<5;j++){let px=X,py=Y;for(let i=1;i<10;i++){const a=j/5*TAU,r=i*12,x=X+Math.cos(a)*r+Math.sin(t*1.8+i+j)*9,y=Y+Math.sin(a)*r;line(ctx,px,py,x,y,i%2?'#eee':'#888');px=x;py=y;}}
        ctx.globalAlpha=1;
      } else if(element===6) {
        const radius=G.clamp(Math.sin(p*Math.PI))*42;ring(ctx,X,Y,radius,'#ddd');ring(ctx,X,Y,radius+3,'#888');
        for(let i=0;i<16;i++){const a=i/16*TAU+t*.08,inner=radius+8,len=Math.sin(p*Math.PI)*55;line(ctx,X+Math.cos(a)*inner,Y+Math.sin(a)*inner,X+Math.cos(a)*(inner+len),Y+Math.sin(a)*(inner+len),'#888');}
      } else if(element===7) {
        const a=.7*late;ctx.globalAlpha=a;
        for(const side of [-1,1]){line(ctx,X+side*40,Y-62,X,Y,'#aaa');line(ctx,X,Y,X+side*40,Y+62,'#aaa');}
        line(ctx,X-42,Y-64,X+42,Y-64,'#ddd',2);line(ctx,X-42,Y+63,X+42,Y+63,'#ddd',2);
        ring(ctx,X,Y,104,'#555',-Math.PI/2,-Math.PI/2+TAU*(1-p));ctx.globalAlpha=1;
      }
      const finish=G.clamp((1-p)/.15);
      for(const f of this.fragments) {
        let delay=f.r*.24;
        if(element===1)delay=(1-(f.y-TOP)/SIZE)*.5;
        if(element===3)delay=(1-(f.y-TOP)/SIZE)*.55;
        if(element===4)delay=(f.x-LEFT)/SIZE*.28;
        if(element===7)delay=(f.y-TOP)/SIZE*.35;
        const q=G.clamp((p-delay)/Math.max(.15,.88-delay)); let x=f.x,y=f.y,alpha=1,size=2,color='#ddd';
        if(q>0){
          if(element===0){x+=Math.sin(q*8+f.angle)*(15+q*70);y-=q*(20+f.r2*55);size=q>.25?3:2;alpha=1-q;color=q>.4?'#777':'#ddd';}
          else if(element===1){x+=Math.sin(q*8+f.angle)*q*24;y-=q*(80+f.r2*90);alpha=1-q;color=q>.35?'#777':'#ddd';size=q>.6?1:2;}
          else if(element===2){x+=(f.r2-.5)*q*65;y+=q*q*145;alpha=1-q*.8;color=q>.2?'#888':'#ddd';size=q>.1?3:2;}
          else if(element===3){x+=Math.sin(q*9+f.angle)*q*38;y+=q*65;alpha=(1-q)*.9;color=q>.4?'#777':'#ddd';}
          else if(element===4){x+=q*q*(180+f.r2*120);y+=Math.sin(q*7+f.angle)*q*100;alpha=1-q;size=q>.5?1:2;}
          else if(element===5){x+=Math.sign(f.x-X)*Math.floor(q*12)*5+Math.sin(f.angle+q*10)*q*18;y+=Math.sign(f.y-Y)*q*65;alpha=1-q;size=q>.3?1:2;}
          else if(element===6){if(q<.55){const s=1-q/.55;x=X+(f.x-X)*s;y=Y+(f.y-Y)*s;}else{const r=(q-.55)/.45*170;x=X+Math.cos(f.angle)*r;y=Y+Math.sin(f.angle)*r;}alpha=1-q*.9;size=1;}
          else if(element===7){if(q<.5){const k=q*2;x=f.x+(X-f.x)*k;y=f.y+(Y-f.y)*k;}else{const k=(q-.5)*2;x=X+(f.r2-.5)*k*32;y=Y+k*62;}alpha=1-q;size=1;}
        }
        ctx.globalAlpha=alpha*finish;pixel(ctx,x,y,size,size,color);
        if(element===0&&q>.3&&q<.7){pixel(ctx,x+2,y-1,2,1,'#999');}
      }
      ctx.globalAlpha=1;
      if(element===2){ctx.globalAlpha=Math.sin(p*Math.PI)*.4;for(let i=0;i<18;i++){const f=this.motes[i];pixel(ctx,230+f.x%180,285-Math.sin(p*Math.PI)*(f.s*30),5,2,'#777');}ctx.globalAlpha=1;}
    }
    render(state) {
      const ctx=this.ctx,t=state.time/1000;this.soft=state.soft;ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.imageSmoothingEnabled=false;ctx.drawImage(this.background,0,0);
      this.ambience(ctx,t);
      if(state.stage==='idle')this.drawIdle(ctx,t);
      else if(state.stage==='generation'&&this.model){root.SigillumRenderer.draw(this.construction,this.model,state.construction);ctx.drawImage(this.construction,LEFT,TOP,SIZE,SIZE);}
      else if(state.stage==='draw'){
        if(state.reference){ctx.globalAlpha=.24;ctx.drawImage(this.reference,LEFT,TOP);ctx.globalAlpha=1;}
        for(const [x,y,dx,dy] of [[LEFT-5,TOP-5,1,1],[LEFT+205,TOP-5,-1,1],[LEFT-5,TOP+205,1,-1],[LEFT+205,TOP+205,-1,-1]]){line(ctx,x,y,x+dx*8,y,'#aaa');line(ctx,x,y,x,y+dy*8,'#aaa');}
      } else if(['gnosis','element'].includes(state.stage)) {
        if(state.stage==='gnosis')this.gnosis(ctx,t,state.progress,state.vision,state.focus);
        ctx.drawImage(this.ink,LEFT,TOP);
        if(state.stage==='element'){ring(ctx,X,Y,111,'#444');for(let i=0;i<7;i++){const a=-Math.PI/2+i/7*TAU;pixel(ctx,X+Math.cos(a)*111,Y+Math.sin(a)*111,2,2,'#aaa');}}
      } else if(state.stage==='destruction')this.destruction(ctx,state.progress,state.elapsed/1000);
      else if(state.stage==='complete') {
        const settle=G.clamp(state.elapsed/1600);ctx.globalAlpha=.65*settle;ring(ctx,X,Y,35,'#888');ctx.drawImage(this.runes[state.element],X-15,Y-15,30,30);ctx.globalAlpha=1;
        for(let i=0;i<7;i++){const a=i/7*TAU;pixel(ctx,X+Math.cos(a)*55,Y+Math.sin(a)*55,1,1,'#555');}
      }
      const bob=this.soft?0:Math.floor(Math.sin(t*1.3)*.8);hood(ctx,304,267+bob);
      if(state.stage==='gnosis'&&state.focus){ring(ctx,320,310,36+Math.sin(t)*3,'#777',0,TAU,.13);}
      // Subtle raster lines; reduced effects remove them entirely.
      if(!state.soft){ctx.globalAlpha=.1;for(let y=0;y<360;y+=3)pixel(ctx,0,y,640,1,'#000');ctx.globalAlpha=1;}
    }
  }
  root.RitualScene=RitualScene;
})(window);
