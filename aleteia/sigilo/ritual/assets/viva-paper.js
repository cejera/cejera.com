(function(root){
  'use strict';
  const Base=root.RitualPaper;
  class VivaPaper extends Base{
    constructor(display){const ink=document.createElement('canvas');ink.width=ink.height=200;super(ink);this.display=display;this.displayContext=display.getContext('2d');this.currentInk='#101010';this.tint=document.createElement('canvas');this.tint.width=this.tint.height=200;this.lastStage='idle';this.lastSeal=1;}
    redraw(){super.redraw();this.updateDisplay();}
    updateDisplay(){if(!this.display)return;const ctx=this.displayContext;ctx.clearRect(0,0,200,200);ctx.drawImage(this.ink,0,0);ctx.globalCompositeOperation='source-in';ctx.fillStyle=this.currentInk;ctx.fillRect(0,0,200,200);ctx.globalCompositeOperation='source-over';}
    setInkColor(color){if(this.currentInk===color)return false;this.currentInk=color;this.updateDisplay();return true;}
    clear(){super.clear();this.currentInk='#101010';if(this.display)this.displayContext.clearRect(0,0,200,200);}
    addSeptagram(){if(this.history.length>=256)return false;this.end();this.history.push({tool:'septagram',width:1.5,points:[{x:100,y:100}]});this.future=[];this.redraw();return true;}
    paint(item){if(item.tool!=='septagram')return super.paint(item);const ctx=this.ctx,nodes=root.SigillumModel.matrix(),tips=[nodes[6],...nodes.slice(0,6)];ctx.save();ctx.strokeStyle='#101010';ctx.lineWidth=item.width;ctx.lineCap='round';ctx.beginPath();for(let i=0;i<=7;i++){const n=tips[(i*3)%7],x=100+n.x/207*62,y=100+n.y/207*62;if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);}ctx.stroke();ctx.restore();}
    compose(stage,seal=1,options={}){super.compose(stage,seal);this.lastStage=stage;this.lastSeal=seal;if(!options.stable&&this.currentInk!=='#101010'&&stage!=='generation'){
        const mask=this.tint,ctx=mask.getContext('2d');ctx.clearRect(0,0,200,200);ctx.drawImage(this.ink,0,0);if(!['idle','formulate','draw'].includes(stage))this.seal(ctx,seal);ctx.globalCompositeOperation='source-in';ctx.fillStyle=this.currentInk;ctx.fillRect(0,0,200,200);ctx.globalCompositeOperation='source-over';this.canvas.getContext('2d').drawImage(mask,0,0);
      }return this.canvas;}
  }
  root.RitualPaper=VivaPaper;
})(window);
