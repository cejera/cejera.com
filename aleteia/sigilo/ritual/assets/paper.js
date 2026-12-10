(function(root){
  'use strict';
  const G=root.RitualModel,TAU=Math.PI*2;
  function canvas(size=200){const c=document.createElement('canvas');c.width=c.height=size;return c;}
  class RitualPaper{
    constructor(ink){this.ink=ink;this.ctx=ink.getContext('2d',{willReadFrequently:true});this.canvas=canvas();this.reference=canvas();this.raw=canvas();this.history=[];this.future=[];this.draft=null;this.runes=[];this.color=G.PAPERS[0].color;this.grid='dots';this.showReference=true;this.word='';this.tool='pen';this.width=3;this.stampSize=22;this.rotation=0;this.rune=0;this.points=0;}
    async load(){this.runes=await Promise.all(root.SigillumModel.RUNE_FILES.map(id=>new Promise((resolve,reject)=>{const img=new Image();img.src='assets/runas/'+id+'.svg';img.onerror=()=>reject(new Error('Runa indisponível: '+id));img.onload=()=>{const c=canvas(32),ctx=c.getContext('2d'),s=28/Math.max(img.width,img.height);ctx.drawImage(img,(32-img.width*s)/2,(32-img.height*s)/2,img.width*s,img.height*s);const pixels=ctx.getImageData(0,0,32,32);for(let i=0;i<pixels.data.length;i+=4){pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=0;pixels.data[i+3]=pixels.data[i+3]>65?255:0;}ctx.putImageData(pixels,0,0);resolve(c);};})));}
    clear(){this.history=[];this.future=[];this.draft=null;this.points=0;this.word='';for(const c of[this.ink,this.canvas,this.raw,this.reference])c.getContext('2d').clearRect(0,0,c.width,c.height);}
    inside(p){return Math.hypot(p.x-100,p.y-100)<=70;}
    limited(p){const d=Math.hypot(p.x-100,p.y-100),f=d>70?70/d:1;return {x:Math.round(100+(p.x-100)*f),y:Math.round(100+(p.y-100)*f)};}
    begin(p){if(!this.inside(p)||this.history.length>=256||this.points>=24000)return false;this.draft={tool:this.tool,width:this.width,rune:this.rune,size:this.stampSize,rotation:this.rotation,points:[this.limited(p)]};this.redraw();return true;}
    move(p){if(!this.draft||this.draft.tool==='rune'||this.points+this.draft.points.length>=24000)return;const q=this.limited(p),a=this.draft.points.at(-1);if(Math.hypot(q.x-a.x,q.y-a.y)<.75)return;if(['pen','eraser'].includes(this.draft.tool))this.draft.points.push(q);else this.draft.points=[this.draft.points[0],q];this.redraw();}
    end(){if(this.draft){this.points+=this.draft.points.length;this.history.push(this.draft);this.future=[];this.draft=null;this.redraw();}}
    undo(){this.draft=null;if(this.history.length)this.future.push(this.history.pop());this.points=this.history.reduce((n,i)=>n+(i.points?.length||0),0);this.redraw();}
    redo(){this.draft=null;if(this.future.length)this.history.push(this.future.pop());this.points=this.history.reduce((n,i)=>n+(i.points?.length||0),0);this.redraw();}
    eraseAll(){this.end();if(this.history.length){this.history.push({tool:'clear'});this.future=[];this.redraw();}}
    paint(item){
      const ctx=this.ctx;if(item.tool==='clear'){ctx.clearRect(0,0,200,200);return;}
      ctx.save();ctx.beginPath();ctx.arc(100,100,72,0,TAU);ctx.clip();ctx.fillStyle='#101010';ctx.strokeStyle='#101010';ctx.lineWidth=item.width;ctx.lineCap='round';ctx.lineJoin='round';ctx.globalCompositeOperation=item.tool==='eraser'?'destination-out':'source-over';
      const a=item.points[0],b=item.points.at(-1);
      if(item.tool==='rune'){ctx.imageSmoothingEnabled=false;ctx.translate(a.x,a.y);ctx.rotate(item.rotation*Math.PI/180);ctx.drawImage(this.runes[item.rune],-item.size/2,-item.size/2,item.size,item.size);}
      else if(item.points.length===1){ctx.beginPath();ctx.arc(a.x,a.y,item.width/2,0,TAU);ctx.fill();}
      else{
        ctx.beginPath();item.points.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke();
        const angle=Math.atan2(b.y-a.y,b.x-a.x),r=6+item.width;
        if(item.tool==='arrow'){ctx.beginPath();ctx.moveTo(b.x-Math.cos(angle-.55)*r,b.y-Math.sin(angle-.55)*r);ctx.lineTo(b.x,b.y);ctx.lineTo(b.x-Math.cos(angle+.55)*r,b.y-Math.sin(angle+.55)*r);ctx.stroke();}
        if(item.tool==='circle'){ctx.beginPath();ctx.arc(b.x,b.y,4+item.width*.4,0,TAU);ctx.stroke();}
        if(item.tool==='cross'){ctx.beginPath();ctx.moveTo(b.x-5,b.y-5);ctx.lineTo(b.x+5,b.y+5);ctx.moveTo(b.x+5,b.y-5);ctx.lineTo(b.x-5,b.y+5);ctx.stroke();}
      }
      ctx.restore();
    }
    redraw(){this.ctx.clearRect(0,0,200,200);for(const item of this.history)this.paint(item);if(this.draft)this.paint(this.draft);}
    hasInk(){const d=this.ctx.getImageData(0,0,200,200).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>30&&++n>5)return true;return false;}
    setReference(model,construction={phase:4,progress:1},privateMode=true){
      const state=privateMode&&construction.phase<3?{phase:3,progress:0}:construction;
      root.SigillumRenderer.draw(this.raw,model,state,{palette:'light'});
      const data=this.raw.getContext('2d',{willReadFrequently:true}).getImageData(0,0,200,200);
      for(let i=0;i<data.data.length;i+=4){const alpha=255-data.data[i];data.data[i]=data.data[i+1]=data.data[i+2]=0;data.data[i+3]=alpha>25?alpha:0;}
      this.reference.getContext('2d').putImageData(data,0,0);
    }
    base(ctx){
      ctx.clearRect(0,0,200,200);ctx.fillStyle=this.color;
      // Scanline edges make the paper a small, imperfect cut-out rather than a smooth vector disc.
      for(let y=4;y<197;y++){const half=Math.sqrt(Math.max(0,96*96-(y-100)*(y-100)));ctx.fillRect(Math.round(100-half),y,Math.round(half*2),1);}
      ctx.save();ctx.beginPath();ctx.arc(100,100,94,0,TAU);ctx.clip();ctx.fillStyle='#000';ctx.globalAlpha=.035;
      for(let i=0;i<86;i++){const x=(i*71+17)%200,y=(i*43+23)%200;ctx.fillRect(x,y,i%7===0?2:1,1);}ctx.restore();
    }
    seal(ctx,p=1){
      ctx.save();ctx.strokeStyle='#111';ctx.fillStyle='#111';ctx.lineWidth=1.3;ctx.lineCap='round';ctx.beginPath();
      const arc=G.clamp(p/.4)*TAU;
      for(let a=-Math.PI/2;a<=-Math.PI/2+arc;a+=.012){const r=92+Math.sin(a*7)*.35,x=Math.round(100+Math.cos(a)*r),y=Math.round(100+Math.sin(a)*r);a===-Math.PI/2?ctx.moveTo(x,y):ctx.lineTo(x,y);}ctx.stroke();
      const letters=root.SigillumModel.graphemes(this.word),n=Math.floor(G.clamp((p-.4)/.6)*letters.length+.001);
      ctx.font='10px "Cambria Math", "STIX Two Math", serif';ctx.textAlign='center';ctx.textBaseline='middle';
      letters.forEach((letter,i)=>{if(i>=n)return;const a=-Math.PI/2+TAU*i/letters.length;ctx.save();ctx.translate(100+Math.cos(a)*82,100+Math.sin(a)*82);ctx.rotate(a+Math.PI/2);ctx.fillText(letter,0,0);ctx.restore();});ctx.restore();
    }
    compose(stage,sealProgress=1){
      const ctx=this.canvas.getContext('2d');this.base(ctx);ctx.save();ctx.beginPath();ctx.arc(100,100,94,0,TAU);ctx.clip();
      if(stage==='draw'){
        ctx.fillStyle='#555';ctx.strokeStyle='#555';ctx.lineWidth=.5;ctx.globalAlpha=.22;
        if(this.grid==='dots')for(let y=12;y<195;y+=10)for(let x=12;x<195;x+=10)ctx.fillRect(x,y,1,1);
        if(this.grid==='squares'){ctx.beginPath();for(let x=10;x<200;x+=10){ctx.moveTo(x,0);ctx.lineTo(x,200);ctx.moveTo(0,x);ctx.lineTo(200,x);}ctx.stroke();}
        if(this.showReference){ctx.globalAlpha=.17;ctx.drawImage(this.reference,0,0);}ctx.globalAlpha=1;
      }
      if(stage==='generation')ctx.drawImage(this.reference,0,0);else ctx.drawImage(this.ink,0,0);
      if(!['draw','generation','idle','formulate'].includes(stage))this.seal(ctx,sealProgress);
      ctx.restore();return this.canvas;
    }
    inscription(){const c=canvas(),ctx=c.getContext('2d');ctx.drawImage(this.ink,0,0);this.seal(ctx,1);return c;}
  }
  root.RitualPaper=RitualPaper;
})(window);
