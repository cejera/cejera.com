(function(root){
  'use strict';
  const A=root.VivaArt,D=root.VivaData,G=root.RitualModel,TAU=Math.PI*2;
  class Destruction{
    constructor(source){this.source=document.createElement('canvas');this.source.width=this.source.height=200;this.source.getContext('2d').drawImage(source,0,0);this.parts=[];this.base=document.createElement('canvas');this.base.width=this.base.height=200;this.ink=document.createElement('canvas');this.ink.width=this.ink.height=200;
      const ctx=this.source.getContext('2d'),data=ctx.getImageData(0,0,200,200),base=new ImageData(200,200),ink=new ImageData(200,200),counts=new Map(),rand=G.random(921);
      for(let i=0;i<data.data.length;i+=4)if(data.data[i+3]>200&&data.data[i]>120){const key=data.data.slice(i,i+3).join(',');counts.set(key,(counts.get(key)||0)+1);}const color=([...counts].sort((a,b)=>b[1]-a[1])[0]?.[0]||'239,239,235').split(',').map(Number);
      for(let i=0;i<data.data.length;i+=4){base.data.set([...color,data.data[i+3]],i);if(data.data[i]<105&&data.data[i+1]<105&&data.data[i+2]<105)ink.data.set(data.data.slice(i,i+4),i);}
      this.base.getContext('2d').putImageData(base,0,0);this.ink.getContext('2d').putImageData(ink,0,0);
      for(let y=0;y<200;y+=4)for(let x=0;x<200;x+=4){const i=((y+2)*200+x+2)*4;if(data.data[i+3]>30)this.parts.push({sx:x,sy:y,x:220+x,y:55+y,dist:Math.hypot(x+2-100,y+2-100),a:Math.atan2(y-100,x-100),r:rand(),r2:rand(),ink:ink.data[i+3]>30});}
    }
    piece(c,f,x=f.x,y=f.y,size=4,alpha=1){c.globalAlpha=G.clamp(alpha);c.drawImage(this.source,f.sx,f.sy,4,4,Math.round(x),Math.round(y),Math.max(1,Math.round(size)),Math.max(1,Math.round(size)));c.globalAlpha=1;}
    draw(c,index,p,t,soft=false){
      if(index===1){
        const radius=105*Math.pow(1-p,.9);
        for(const f of this.parts){const edge=radius+Math.sin(f.a*9)*1.5;
          if(f.dist<edge-5)this.piece(c,f);
          else if(f.dist<edge+3){A.p(c,f.x,f.y,4,4,f.dist>edge?'#bf612e':'#4b2a20');if(f.r>.6)A.p(c,f.x,f.y,2,1,'#edac54');}
          else {const age=G.clamp((f.dist-radius)/80);if(f.r>.78&&age<.95){c.globalAlpha=(1-age)*.8;A.p(c,f.x+Math.sin(f.r*30+age*6)*age*15,f.y-age*(65+f.r2*35),1,2,age>.5?'#8d6b54':'#dc9250');c.globalAlpha=1;}}
        }
        if(p>.03&&p<.98)for(let i=0;i<(soft?7:16);i++){const a=i/16*TAU;A.flame(c,320+Math.cos(a)*radius,155+Math.sin(a)*radius,t*1000+i*170,.55,soft);}
      }else if(index===3){
        const fade=1-G.clamp((p-.83)/.17);c.globalAlpha=fade;c.drawImage(this.base,220,55);c.globalAlpha=fade*Math.pow(1-G.clamp(p/.85),1.7);c.drawImage(this.ink,220,55);c.globalAlpha=1;
        c.save();c.beginPath();c.arc(320,155,94,0,TAU);c.clip();c.globalAlpha=.1*Math.sin(p*Math.PI);A.p(c,220,55,200,200,'#5fa4c6');c.globalAlpha=.5*fade;for(let i=0;i<4;i++)A.ring(c,320,155,22+((p*100+i*23)%90),'#7bb9cc',.6);c.restore();
        for(const f of this.parts)if(f.ink){const q=G.clamp((p-f.r*.3)/.7);if(q>0){c.globalAlpha=(1-q)*.65*fade;A.p(c,f.x+Math.sin(q*7+f.a)*q*15,f.y+q*(20+f.r2*32),2,2,'#34556a');}}c.globalAlpha=1;
      }else if(index===2){
        const front=273-G.clamp(p/.88)*227,fade=1-G.clamp((p-.88)/.12);c.globalAlpha=fade;c.drawImage(this.source,220,55);
        const points=[[204,290]];for(let x=204;x<=438;x+=5)points.push([x,front+Math.sin(x*.12)*3+Math.sin(x*.37)*2]);points.push([438,292]);A.poly(c,points,'#745239');
        for(let y=Math.max(45,front+4);y<292;y+=5)for(let x=208;x<435;x+=6){const r=(x*17+y*13)%23;if(r<7)A.p(c,x,y,3+r%3,2,['#986f4b','#5b4433','#b38b59'][r%3]);}
        for(let x=210;x<435;x+=11){const y=front+Math.sin(x*.12)*3;A.p(c,x,y,5,2,'#b3946a');if(!soft)A.p(c,x+Math.sin(t+x)*2,y-5-(x%7),1,1,'#a79173');}c.globalAlpha=1;
      }else if(index===4){
        for(const f of this.parts){const q=G.clamp((p-f.sx/200*.28)/.72);if(q===0)this.piece(c,f);else{const x=f.x+q*q*(210+f.r*100),y=f.y+Math.sin(q*5+f.r*TAU)*q*70;c.save();c.translate(x,y);c.rotate(q*(f.r-.5)*5);this.piece(c,{...f,x:0,y:0},0,0,4,1-q);c.restore();}}
        for(let i=0;i<(soft?3:8);i++){const x=(p*700+i*77)%780-80,y=78+i*24;A.line(c,x,y,x+27,y,'#9dc4ce');A.line(c,x+30,y-2,x+45,y-2,'#6b919f');}
      }else if(index===0){
        const growth=G.clamp(p/.7);for(let i=0;i<15;i++){const x=254+i*9,end=285-growth*(105+(i%4)*24);let px=x,py=289;for(let y=285;y>end;y-=5){const nx=x+Math.sin(y*.07+i)*7;A.line(c,px,py,nx,y,'#63855c');if((y+i)%15<5)A.leaf(c,nx,y,4,'#8ca46d',i%2?1:-1);px=nx;py=y;}}
        for(const f of this.parts){const q=G.clamp((p-f.r*.3)/.7);if(q<.15)this.piece(c,f,undefined,undefined,4,1-q);else if(f.r>.55){c.globalAlpha=1-q;A.leaf(c,f.x+Math.sin(q*6+f.a)*q*30,f.y-q*55,3,'#91b278',f.r>.75?1:-1);c.globalAlpha=1;}}
      }else if(index===5){
        for(const f of this.parts){const q=G.clamp((p-f.r*.3)/.7);if(q<.25)this.piece(c,f);else{const x=f.x+Math.sign(f.x-320)*Math.floor(q*11)*5,y=f.y+Math.sin(q*9+f.a)*q*30;c.globalAlpha=1-q;A.p(c,x,y,2,2,f.r>.5?'#b38ce2':'#687fc7');c.globalAlpha=1;}}
        c.globalAlpha=Math.sin(p*Math.PI)*.8;for(let k=0;k<5;k++){let x=320,y=155;for(let i=1;i<10;i++){const a=k/5*TAU,r=i*13,u=320+Math.cos(a)*r+Math.sin(t*1.4+i)*7,v=155+Math.sin(a)*r;A.line(c,x,y,u,v,i%2?'#c3a9e9':'#8c7cc2');x=u;y=v;}}c.globalAlpha=1;
      }else if(index===6){
        const scale=Math.max(0,1-p*1.25),size=200*scale;c.globalAlpha=1-G.clamp((p-.6)/.4);c.drawImage(this.source,320-size/2,155-size/2,size,size);c.globalAlpha=1;
        const radius=12+Math.sin(p*Math.PI)*39;A.ring(c,320,155,radius,'#d7b96a');A.ring(c,320,155,radius+3,'#8e773f');for(let i=0;i<24;i++){const a=i/24*TAU+t*.04,len=Math.sin(p*Math.PI)*85;A.line(c,320+Math.cos(a)*(radius+7),155+Math.sin(a)*(radius+7),320+Math.cos(a)*(radius+len),155+Math.sin(a)*(radius+len),i%2?'#ba974f':'#f0d98f');}
      }else if(index===7){
        c.globalAlpha=1-G.clamp(p*1.6);c.drawImage(this.source,220,55);c.globalAlpha=1;
        for(const f of this.parts){const q=G.clamp((p-f.sy/200*.32)/.68);if(q>0){let x,y;if(q<.5){const k=q*2;x=f.x+(320-f.x)*k;y=f.y+(155-f.y)*k;}else{const k=(q-.5)*2;x=320+(f.r-.5)*k*48;y=155+k*67;}c.globalAlpha=1-q;A.p(c,x,y,1,2,f.r>.5?'#ccb47c':'#94b5b9');}}c.globalAlpha=1;
        c.globalAlpha=1-G.clamp((p-.83)/.17);for(const side of[-1,1]){A.line(c,320+side*39,92,320,155,'#7dadae');A.line(c,320,155,320+side*39,218,'#7dadae');}A.line(c,279,90,361,90,'#b6c6be',2);A.line(c,279,220,361,220,'#b6c6be',2);for(let i=0;i<12;i++){const a=i/12*TAU;A.line(c,320+Math.cos(a)*111,155+Math.sin(a)*111,320+Math.cos(a)*115,155+Math.sin(a)*115,'#7a9d9f');}c.globalAlpha=1;
      }
      c.globalAlpha=1;
    }
  }
  function burst(c,b,time,soft=false){
    const q=(time-b.start)/b.duration;if(q<0||q>1)return;const color=b.color||D.COLORS[b.element],seed=b.seed||707,count=soft?9:18+(seed%7),radius=(b.radius||55),alpha=1-q;
    c.save();c.globalAlpha=alpha;
    for(let i=0;i<count;i++){
      const a=i/count*TAU+(seed%100)*.03,r=(8+q*radius)*(1+(i%3)*.12),x=b.x+Math.cos(a+q*.7)*r,y=b.y+Math.sin(a+q*.7)*r*.8-q*8;
      if(b.element===0)A.leaf(c,x,y,3,color,i%2?1:-1);
      if(b.element===1){A.p(c,x,y-q*20,2,4,color);if(i%3===0)A.p(c,x,y-q*20-3,1,2,'#f3cb80');}
      if(b.element===2){A.poly(c,[[x-3,y],[x+2,y-3],[x+4,y+2],[x-2,y+4]],color);}
      if(b.element===3){A.oval(c,x,y+q*12,2,3,color);}
      if(b.element===4)A.line(c,x,y,x+7*Math.cos(a),y+7*Math.sin(a),color);
      if(b.element===5){A.line(c,b.x+Math.cos(a)*r*.6,b.y+Math.sin(a)*r*.6,x,y,color);A.line(c,x,y,x-4,y-3,'#c9b3ef');}
      if(b.element===6)A.star(c,x,y,i%3===0?3:1,color);
      if(b.element===7)A.p(c,x,y+q*18,1,2,color);
    }
    if(b.element===7||b.element===3)A.ring(c,b.x,b.y,q*radius,color,b.element===3?.45:1);
    c.restore();
  }
  root.VivaFX=Object.freeze({Destruction,burst});
})(window);
