(function(root){
  'use strict';
  const Base=root.RitualScene,D=root.VivaData,A=root.VivaArt,G=root.RitualModel;
  const OFFERINGS=new Set(['roses','grapes','pomegranate','olive','laurel','apple','apple-red','pear','orange','lemon','banana','fig','cherries','coins','shell','herb-petals','quartz','obsidian','ritual-key','wax-seal']);
  const POT_REACTIONS=new Set(['roses','grapes','pomegranate','olive','laurel','apple']);
  const isMat=item=>item.kind.startsWith('mat-');
  const isPlate=item=>item.kind.startsWith('plate-');
  class VivaScene extends Base{
    constructor(canvas){super(canvas);this.freeMode=false;this.selectedId=null;this.serial=0;this.bursts=[];this.deck=D.shuffleDeck();this.usedCards=0;this.discarded=[];this.paperPaletteIndex=0;this.paperColor=D.PAPERS[0].color;this.notice='';this.now=0;this.trash={x:589,y:281,w:44,h:58};this.lastCombination=null;
      this.motion=new Map();
      this.trashPulse=-Infinity;
      for(const item of this.items){item.kind=item.id;item.native=true;if(item.kind==='candle')this.initCandle(item);}this.activeCauldron=null;
    }
    initCandle(item){item.born=Date.now();item.lifeMs=D.CANDLE_MIN+D.randomInt(D.CANDLE_MAX-D.CANDLE_MIN+1);item.color=item.color||0;item.lit=true;}
    emit(message=''){if(message)this.notice=message;this.onChange?.(this.notice);}
    setMode(free){
      if(this.freeMode===free)return;
      this.clearMotion();
      this.freeMode=free;
    }
    clearMotion(){
      this.endDrag(true);
      this.motion.clear();
      this.trashPulse=-Infinity;
    }
    selected(){return this.item(this.selectedId);}
    itemAt(point){return [...this.orderedItems()].reverse().find(item=>{if(item.kind==='pen'){const dx=point.x-(472+item.x-item.homeX),dy=point.y-(270+item.y-item.homeY),x=Math.cos(.8)*dx+Math.sin(.8)*dy,y=-Math.sin(.8)*dx+Math.cos(.8)*dy;return Math.abs(x)<=14&&y>=-64&&y<=0;}const angle=-(item.rotation||0)*Math.PI/180,dx=point.x-item.x,dy=point.y-item.y,x=dx*Math.cos(angle)-dy*Math.sin(angle),y=dx*Math.sin(angle)+dy*Math.cos(angle);return Math.abs(x)<=item.w/2&&Math.abs(y)<=item.h/2;});}
    orderedItems(){
      const itemsById=new Map(this.items.map(item=>[item.id,item]));
      const head=item=>itemsById.get(item.slotParent)||item;
      const held=this.drag?.moved?this.drag.id:null;
      const layer=item=>{
        if(head(item).id===held)return 3;
        if(isMat(item))return 0;
        if(isPlate(item))return 1;
        return 2;
      };
      const depth=item=>{
        const holder=head(item);
        return holder.y+holder.h*.25;
      };
      return [...this.items].sort((a,b)=>{
        const difference=layer(a)-layer(b);
        if(difference)return difference;
        if(a.slotParent===b.id)return 1;
        if(b.slotParent===a.id)return -1;
        return depth(a)-depth(b);
      });
    }
    beginDrag(point){
      const id=super.beginDrag(point);
      if(!id)return null;
      const item=this.item(id);
      this.motion.delete(id);
      Object.assign(this.drag,{
        originX:item.x,originY:item.y,
        originParent:item.slotParent||null,originSlot:item.slotIndex,
        lastX:item.x,lastY:item.y,lastAt:performance.now(),vx:0,vy:0
      });
      this.selectedId=id;
      if(item.kind==='cauldron')this.activeCauldron=id;
      this.emit();
      return id;
    }
    moveItem(id,x,y){const item=this.item(id);if(!item)return;const oldX=item.x,oldY=item.y;
      if(this.freeMode){item.x=Math.round(G.clamp(x,22+item.w/2,619-item.w/2));item.y=Math.round(G.clamp(y,69+item.h/2,310-item.h/2));}
      else super.moveItem(id,x,y);
      if(isMat(item)||isPlate(item)||item.kind==='cornucopia'){
        for(const child of this.items.filter(i=>i.slotParent===id)){
          child.x+=item.x-oldX;
          child.y+=item.y-oldY;
        }
      }
    }
    nudgeItem(id,dx,dy){
      const item=this.item(id);
      if(!item)return;
      this.motion.delete(id);
      item.slotParent=null;
      this.selectedId=id;
      this.moveItem(id,item.x+dx,item.y+dy);
      this.emit(item.name+' reposicionado.');
    }
    trashAt(point){
      const {x,y,w,h}=this.trash;
      return !!point&&Math.abs(point.x-x)<=w/2&&Math.abs(point.y-y)<=h/2;
    }
    canDiscard(item){return !!item;}
    discardSelected(){
      const item=this.selected();
      this.trashPulse=this.visualTime;
      if(!item){
        this.emit('Selecione um objeto e clique na lixeira, ou arraste o objeto até ela.');
        return false;
      }
      return this.discard(item.id);
    }
    dragTo(point){
      const drag=this.drag;
      if(!drag)return;
      const item=this.item(drag.id);
      if(!item)return;
      const wasMoving=drag.moved;
      super.dragTo(point);
      if(!drag.moved)return;
      if(!wasMoving)item.slotParent=null;
      drag.point={x:point.x,y:point.y};
      const now=performance.now();
      const dt=Math.max(12,now-drag.lastAt);
      const vx=G.clamp((item.x-drag.lastX)/dt,-.75,.75);
      const vy=G.clamp((item.y-drag.lastY)/dt,-.75,.75);
      drag.vx=drag.vx*.45+vx*.55;
      drag.vy=drag.vy*.45+vy*.55;
      drag.lastX=item.x;
      drag.lastY=item.y;
      drag.lastAt=now;
      if(item.kind.startsWith('bottle-'))this.tryFill(item);
    }
    endDrag(cancel=false){
      const drag=this.drag;
      if(!drag)return null;
      this.drag=null;
      const item=this.item(drag.id);
      if(!item)return null;
      const {moved}=drag;
      const result={id:item.id,name:item.name,clicked:!cancel&&!moved,moved};
      if(cancel){
        if(moved){
          this.moveItem(item.id,drag.originX,drag.originY);
          item.slotParent=drag.originParent;
          item.slotIndex=drag.originSlot;
        }
        return result;
      }
      if(!moved){
        this.reactItem(item.id);
        return result;
      }
      if(this.trashAt(drag.point)||this.trashAt(item)){
        this.moveItem(item.id,drag.originX,drag.originY);
        item.slotParent=drag.originParent;
        item.slotIndex=drag.originSlot;
        if(this.discard(item.id))return {...result,trashed:true};
      }
      if(this.handleOfferingDrop?.(item,drag))return result;
      if(item.kind.startsWith('herb-')&&this.addHerb(item))return result;
      if(item.kind==='tarot')this.snapCard(item);
      if(OFFERINGS.has(item.kind))this.snapOffering(item);
      if(POT_REACTIONS.has(item.kind)){
        const pot=this.nearCauldron(item);
        if(pot){
          pot.liquid=D.COLORS[D.randomInt(8)];
          pot.reacted=this.visualTime;
          this.burst(pot,0,pot.liquid,37);
          this.emit('O caldeirão reage à oferenda. Para preparar poções, use as ervas do inventário.');
        }
      }
      this.release(item,drag);
      this.emit();
      return result;
    }
    release(item,drag){
      if(this.soft)return;
      const moving=performance.now()-drag.lastAt<95;
      const traction=item.w*item.h>2800||isMat(item)?17:39;
      const vx=moving&&!item.slotParent?drag.vx*traction:0;
      const vy=moving&&!item.slotParent?drag.vy*traction:0;
      this.motion.set(item.id,{x:item.x,y:item.y,vx,vy,start:this.visualTime});
    }
    advanceMotion(time,soft){
      for(const [id,drop] of this.motion){
        const item=this.item(id);
        if(!item||soft){
          this.motion.delete(id);
          continue;
        }
        const progress=G.clamp((time-drop.start)/260);
        const glide=1-Math.pow(1-progress,3);
        const x=drop.x+drop.vx*glide;
        const y=drop.y+drop.vy*glide;
        if(!item.slotParent){
          const blocked=this.trashAt({x,y})||this.items.some(other=>{
            if(other===item||other.slotParent===id||isMat(other)||isPlate(other))return false;
            const radius=Math.min(18,(other.w+item.w)*.16);
            const before=Math.hypot(other.x-drop.x,other.y-drop.y);
            return before>=radius&&Math.hypot(other.x-x,other.y-y)<radius;
          });
          if(blocked){
            drop.x=item.x;drop.y=item.y;drop.vx=0;drop.vy=0;
          }else this.moveItem(id,x,y);
        }
        if(progress>=1)this.motion.delete(id);
      }
    }
    nearCauldron(item,prepared=false){
      let closest=null;
      let threshold=42;
      for(const pot of this.items){
        if(pot.kind!=='cauldron'||prepared&&!pot.potion)continue;
        const distance=Math.hypot(pot.x-item.x,pot.y-8-item.y);
        if(distance>=threshold)continue;
        threshold=distance;
        closest=pot;
      }
      return closest;
    }
    spawnPosition(item){
      const positions=this.freeMode
        ? [[320,161],[245,161],[395,161],[320,224],[245,224],[395,224],[320,102],[245,102],[395,102],[135,227],[485,227],[145,110],[499,110]]
        : [[115,130],[521,129],[112,216],[510,213],[166,222],[474,233],[137,270],[483,274],[172,142],[479,145]];
      const scores=positions.map(([x,y],index)=>{
        let cost=0;
        for(const other of this.items){
          if(isMat(other)||isPlate(other))continue;
          const overlapX=Math.max(0,(item.w+other.w)/2-Math.abs(x-other.x));
          const overlapY=Math.max(0,(item.h+other.h)/2-Math.abs(y-other.y));
          cost+=overlapX*overlapY;
        }
        if(this.trashAt({x,y}))cost+=10000;
        return {x,y,cost,index};
      });
      scores.sort((a,b)=>a.cost-b.cost||a.index-b.index);
      return scores[0];
    }
    spawn(kind,options={}){
      const spec=D.INVENTORY.find(i=>i.kind===kind);if(!spec)return null;
      const slots=kind==='cauldron'?2:1;if(this.items.length+slots>D.MAX_ITEMS){this.emit('A mesa comporta até '+D.MAX_ITEMS+' objetos. Descarte alguns na lixeira.');return null;}
      const item={...spec,...options,id:'viva-'+(++this.serial),native:false,reacted:this.visualTime,open:false,rotation:0};
      const position=options.x==null||options.y==null?this.spawnPosition(item):options;
      item.x=options.x??position.x;
      item.y=options.y??position.y;
      item.homeX=item.x;
      item.homeY=item.y;
      if(kind==='candle'){
        item.color=options.color??this.altarCandleColor??0;
        this.initCandle(item);
      }
      if(kind==='cauldron'){item.ingredients=[];item.potion=null;this.activeCauldron=item.id;}
      if(kind==='tarot'){item.cardId=options.cardId||this.drawCard();item.faceUp=options.faceUp===true;}
      if(kind==='mat-spread')item.slots=Number(options.slots)||3;
      if(kind==='spoon'&&!item.cauldronId)item.cauldronId=this.activeCauldron;
      this.items.push(item);this.moveItem(item.id,item.x,item.y);item.homeX=item.x;item.homeY=item.y;this.selectedId=item.id;
      if(kind==='cauldron'){this.spawn('spoon',{cauldronId:item.id,x:item.x+49,y:item.y});this.selectedId=item.id;}
      this.emit(item.name+' colocado na mesa.');return item;
    }
    drawCard(){if(!this.deck.length){this.deck=D.shuffleDeck();this.usedCards=0;}this.usedCards++;return this.deck.pop();}
    snapCard(card){let best=null;for(const mat of this.items.filter(i=>i.kind==='mat-spread'))for(const[slotIndex,slot]of D.spreadSlots(mat.slots).entries()){const x=mat.x+slot.x,y=mat.y+slot.y,d=Math.hypot(x-card.x,y-card.y),occupied=this.items.some(i=>i.id!==card.id&&i.slotParent===mat.id&&i.slotIndex===slotIndex);if(d<24&&!occupied&&(!best||d<best.d))best={mat,x,y,d,slotIndex};}if(best){card.x=best.x;card.y=best.y;card.rotation=0;card.slotParent=best.mat.id;card.slotIndex=best.slotIndex;this.emit('Carta encaixada no local '+(best.slotIndex+1)+' da tiragem.');}}
    snapOffering(item){
      const holders=this.items.filter(i=>i.id!==item.id&&(i.kind.startsWith('plate-')||i.kind==='cornucopia'));let best=null;
      for(const holder of holders){const x=holder.x+(holder.kind==='cornucopia'?17:0),y=holder.y+(holder.kind==='cornucopia'?-15:-9),distance=Math.hypot(x-item.x,(y-item.y)*1.5);if(distance<48&&(!best||distance<best.distance))best={holder,x,y,distance};}
      if(!best)return false;const occupied=this.items.filter(i=>i.slotParent===best.holder.id).map(i=>i.slotIndex),slotIndex=[0,1,2,3,4].find(i=>!occupied.includes(i));if(slotIndex===undefined)return false;
      const offsets=[[-20,0],[5,0],[25,1],[-8,8],[17,9]],offset=offsets[slotIndex];item.x=best.x+offset[0];item.y=best.y+offset[1];item.slotParent=best.holder.id;item.slotIndex=slotIndex;this.emit(item.name+' colocado sobre '+best.holder.name.toLowerCase()+'.');return true;
    }
    cycleCandle(){const selected=this.selected();let item=selected?.kind==='candle'?selected:this.items.find(i=>i.kind==='candle');if(!item)item=this.spawn('candle');if(!item)return root.RitualGraphics.CANDLES[0];item.color=((item.color||0)+1)%root.RitualGraphics.CANDLES.length;item.reacted=this.visualTime;this.candleColor=item.color;this.selectedId=item.id;this.emit('Vela '+root.RitualGraphics.CANDLES[item.color].name.toLowerCase()+'.');return root.RitualGraphics.CANDLES[item.color];}
    burst(item,element,color,radius=55,seed=707){this.bursts=this.bursts.filter(b=>this.visualTime-b.start<b.duration).slice(-11);this.bursts.push({x:item.x,y:item.y,element,color:color||D.COLORS[element],radius,start:this.visualTime,duration:1800,seed});}
    reactItem(id){const item=this.item(id);if(!item)return;this.selectedId=id;item.reacted=this.visualTime;const kind=item.kind;
      if(kind==='candle'){this.cycleCandle();return;}
      if(kind==='papers'){this.paperPaletteIndex=(this.paperPaletteIndex+1)%D.PAPERS.length;this.paperColor=D.PAPERS[this.paperPaletteIndex].color;this.onPaperColor?.(D.PAPERS[this.paperPaletteIndex]);this.emit('Papel '+D.PAPERS[this.paperPaletteIndex].name+'.');return;}
      if(kind==='pen'){this.burst({x:item.x,y:item.y-18},this.penIndex,D.COLORS[this.penIndex],65,this.penIndex*993+7);this.emit('A varinha de '+G.ELEMENTS[this.penIndex].name+' desperta.');return;}
      if(kind==='spoon'){this.brew(item.cauldronId||this.activeCauldron);return;}
      if(kind==='cauldron'){this.activeCauldron=id;this.burst(item,item.potion?.element??0,item.potion?.color||'#8ca27a',25,item.potion?.seed||1);this.emit('Solte ervas aqui e clique na colher para preparar a poção.');return;}
      if(kind==='tarot'){item.faceUp=!item.faceUp;const card=D.TAROT.find(c=>c.id===item.cardId);this.emit(item.faceUp?'Carta revelada: '+(card?.name||'Tarot')+'.':'Carta virada para baixo.');return;}
      if(kind==='crystal'){item.tint=((item.tint||0)+1)%3;this.burst(item,7,'#b9b3da',44,(item.tint+1)*777);this.emit('A esfera reflete novos sinais.');return;}
      if(kind==='roses')item.tint=((item.tint||0)+1)%4;
      if(kind==='incense'){item.lit=item.lit===false;this.emit(item.lit?'Incenso aceso.':'Incenso apagado.');return;}
      if(kind==='book'&&this.onBook){
        item.open=true;
        this.emit(item.name+' aberto.');
        this.onBook(item);
        return;
      }
      if(kind==='ink'||kind==='book'){item.open=!item.open;this.emit(item.name+(item.open?' aberto.':' fechado.'));return;}
      if(kind==='moon-lamp'){item.lit=item.lit===false;this.emit(item.lit?'Lamparina lunar acesa.':'Lamparina lunar apagada.');return;}
      if(kind==='hourglass'||kind==='pendulum'||kind==='scrying-mirror'||kind==='spell-bell'){
        const index={hourglass:7,pendulum:4,'scrying-mirror':5,'spell-bell':6}[kind];
        this.burst(item,index,D.COLORS[index],28,D.randomInt(10000));
        this.emit(item.name+' em movimento.');
        return;
      }
      if(kind.startsWith('bottle-')){if(item.potion)this.burst(item,item.potion.element,item.potion.color,34,item.potion.seed);this.emit(item.potion?item.name+' contém '+item.potion.name+'.':'Frasco vazio. Passe sobre uma poção preparada para encher.');return;}
      const color=kind==='coins'||kind==='cornucopia'||kind==='apple'||kind==='lyre'?'#d9bd75':kind==='pomegranate'?'#cb7785':D.COLORS[0];this.burst(item,kind==='shell'?3:kind==='lyre'?6:0,color,32,D.randomInt(10000));this.emit(item.name+' reage ao toque.');
    }
    addHerb(herb,potId){const pot=potId?this.item(potId):this.nearCauldron(herb);if(!pot||pot.kind!=='cauldron')return false;if(pot.ingredients.length>=8){this.emit('O caldeirão está cheio. Prepare ou esvazie a mistura.');return false;}pot.ingredients.push(herb.kind.slice(5));pot.potion=null;pot.liquid=D.HERBS.find(h=>'herb-'+h.id===herb.kind)?.color;pot.reacted=this.visualTime;this.items=this.items.filter(i=>i!==herb);this.selectedId=pot.id;this.activeCauldron=pot.id;this.burst(pot,0,pot.liquid,20);this.emit(herb.name+' adicionado. Clique na colher para preparar.');return true;}
    brew(id){const pot=this.item(id)||this.item(this.activeCauldron)||this.items.find(i=>i.kind==='cauldron');if(!pot||!pot.ingredients?.length){this.emit('Adicione pelo menos uma erva ao caldeirão antes de mexer a colher.');return null;}pot.potion=D.potionFor(pot.ingredients);pot.liquid=pot.potion.color;pot.reacted=this.visualTime;this.activeCauldron=pot.id;this.selectedId=pot.id;this.lastCombination=pot.potion;this.burst(pot,pot.potion.element,pot.potion.color,55+(pot.potion.seed%20),pot.potion.seed);this.emit('Poção pronta: '+pot.potion.name+'. Passe um frasco vazio sobre o caldeirão para encher.');return pot.potion;}
    emptyCauldron(id){const pot=this.item(id)||this.item(this.activeCauldron);if(pot?.kind==='cauldron'){pot.ingredients=[];pot.potion=null;pot.liquid=null;this.emit('Caldeirão vazio. Uma nova combinação pode começar.');}}
    tryFill(bottle){
      const pot=this.nearCauldron(bottle,true);
      if(!pot||bottle.potion?.signature===pot.potion.signature)return false;
      bottle.potion={...pot.potion};
      bottle.reacted=this.visualTime;
      this.burst(bottle,3,pot.potion.color,22,pot.potion.seed);
      this.emit('Frasco preenchido com '+pot.potion.name+'. O rótulo aceita texto, desenho e carimbos.');
      return true;
    }
    discard(id){
      const item=this.item(id);
      if(!this.canDiscard(item))return false;
      const removed=[item];
      if(item.kind==='cauldron')removed.push(...this.items.filter(i=>i.kind==='spoon'&&i.cauldronId===id));
      this.items=this.items.filter(i=>!removed.includes(i));
      removed.attachments=[];
      for(const child of this.items){
        if(!removed.some(entry=>entry.id===child.slotParent))continue;
        removed.attachments.push({id:child.id,x:child.x,y:child.y,parent:child.slotParent,slot:child.slotIndex});
        child.slotParent=null;
      }
      for(const entry of removed)this.motion.delete(entry.id);
      this.discarded.push(removed);
      if(this.discarded.length>10)this.discarded.shift();
      if(removed.some(entry=>entry.id===this.selectedId))this.selectedId=null;
      if(removed.some(entry=>entry.id===this.activeCauldron)){
        this.activeCauldron=this.items.find(entry=>entry.kind==='cauldron')?.id??null;
      }
      this.trashPulse=this.visualTime;
      this.emit(item.name+' colocado na lixeira. Você pode desfazer o descarte.');
      return true;
    }
    undoDiscard(){
      const group=this.discarded.at(-1);
      if(!group)return;
      if(this.items.length+group.length>D.MAX_ITEMS){
        this.emit('Abra espaço na mesa antes de recuperar o item.');
        return;
      }
      this.discarded.pop();
      this.items.push(...group);
      for(const restored of group){
        const holder=this.item(restored.slotParent);
        const occupied=this.items.some(other=>other!==restored&&other.slotParent===restored.slotParent&&other.slotIndex===restored.slotIndex);
        if(restored.slotParent&&(!holder||occupied))restored.slotParent=null;
      }
      for(const saved of group.attachments||[]){
        const child=this.item(saved.id);
        if(child&&!child.slotParent&&child.x===saved.x&&child.y===saved.y){
          child.slotParent=saved.parent;
          child.slotIndex=saved.slot;
        }
      }
      this.selectedId=group[0].id;
      if(group[0].kind==='cauldron')this.activeCauldron=group[0].id;
      this.emit('Descarte desfeito.');
    }
    resetItems(){
      this.clearMotion();
      for(const item of this.items){
        if(!item.slotParent)this.moveItem(item.id,item.resetX??item.homeX,item.resetY??item.homeY);
        item.reacted=-10000;
      }
      this.emit('Objetos reposicionados. Poções, cores e rótulos foram preservados.');
    }
    drawTargets(ctx){
      const item=this.drag?.moved?this.item(this.drag.id):null;
      if(!item||this.trashAt(this.drag.point))return;
      const isHerb=item.kind.startsWith('herb-');
      const isBottle=item.kind.startsWith('bottle-');
      ctx.save();
      for(const holder of this.items){
        if(holder===item)continue;
        if(holder.kind==='cauldron'&&(isHerb||isBottle&&holder.potion)){
          ctx.globalAlpha=this.nearCauldron(item,isBottle)===holder ? .8 : .35;
          A.ring(ctx,holder.x,holder.y-8,28,'#d5c98b',.34);
        }else if(isPlate(holder)&&OFFERINGS.has(item.kind)){
          const distance=Math.hypot(item.x-holder.x,(item.y-holder.y+9)*1.5);
          ctx.globalAlpha=distance<48 ? .8 : .24;
          A.ring(ctx,holder.x,holder.y-3,42,'#f9e8a6',.39);
        }else if(holder.kind==='mat-spread'&&item.kind==='tarot'){
          for(const [index,slot] of D.spreadSlots(holder.slots).entries()){
            const occupied=this.items.some(other=>other!==item&&other.slotParent===holder.id&&other.slotIndex===index);
            if(occupied)continue;
            const x=holder.x+slot.x;
            const y=holder.y+slot.y;
            const distance=Math.hypot(item.x-x,item.y-y);
            ctx.globalAlpha=distance<24 ? .72 : .2;
            ctx.strokeStyle='#e6d1a5';
            ctx.strokeRect(x-20,y-31,40,62);
          }
        }
      }
      ctx.restore();
    }
    drawItems(ctx,s){
      let targetsDrawn=false;
      for(const item of this.orderedItems()){
        const held=this.drag?.moved&&(this.drag.id===item.id||this.drag.id===item.slotParent);
        if(held&&!targetsDrawn){
          this.drawTargets(ctx);
          targetsDrawn=true;
        }
        const release=this.motion.get(item.id)||this.motion.get(item.slotParent);
        const age=release?G.clamp((s.time-release.start)/260):1;
        const settle=s.soft?0:Math.sin(age*Math.PI*2)*2.8*(1-age);
        const tilt=s.soft||!held?0:this.drag.vx*7;
        const lift=held?6:settle;
        const flight=this.itemFlight?.(item,s);
        if(!isMat(item)){
          ctx.save();
          ctx.globalAlpha=held ? .4 : .23;
          A.oval(ctx,item.x+4,item.y+item.h*.32,Math.min(33,item.w*.34),Math.min(7,item.h*.1),'#050406');
          ctx.restore();
        }
        if(item.native&&!['candle','ink'].includes(item.kind)){
          if(lift||tilt){
            ctx.save();
            ctx.translate(item.x,item.y);
            ctx.rotate(tilt*Math.PI/180);
            ctx.translate(-item.x,-item.y-lift);
          }
          super.drawItems(ctx,s,[item]);
          if(lift||tilt)ctx.restore();
        }else{
          item.forcedOpen=item.kind==='ink'&&s.stage==='draw';
          const bob=s.soft?0:Math.sin(G.clamp((s.time-item.reacted)/1000)*Math.PI)*1.5;
          A.draw(ctx,{...item,x:flight?.x??item.x,y:(flight?.y??item.y)-bob-lift,rotation:(item.rotation||0)+tilt+(flight?.rotation||0)},s.time,s.soft);
        }
        if(item.id===this.selectedId){
          ctx.globalAlpha=held ? .8 : .5;
          A.line(ctx,item.x-item.w/2,item.y+item.h/2+3,item.x+item.w/2,item.y+item.h/2+3,'#a9a5aa');
          ctx.globalAlpha=1;
        }
      }
    }
    startDestruction(index){super.startDestruction(index);this.destruction=new root.VivaFX.Destruction(this.paperSource);}
    destroyPaper(ctx,p,t){this.destruction?.draw(ctx,this.element,p,t,this.soft);}
    forget(){super.forget();this.destruction=null;}
    render(s){
      this.advanceMotion(s.time,s.soft);
      super.render(s);
      const c=this.ctx;
      this.now=Date.now();
      const trashActive=this.drag?.moved&&this.trashAt(this.drag.point) || s.time-this.trashPulse<450;
      const lid=trashActive&&!s.soft?247:257;
      A.p(c,572,259,35,45,'#0b0b0d');
      A.p(c,570,260,36,43,'#202026');
      A.p(c,571,260,3,41,'#54535a');
      A.p(c,603,261,2,40,'#111114');
      for(let x=578;x<604;x+=8)A.line(c,x,267,x,294,'#53525a');
      A.p(c,568,lid,42,5,trashActive?'#bc867c':'#8a8a94');
      A.p(c,579,lid-4,20,4,trashActive?'#976159':'#6c6c75');
      c.fillStyle=trashActive?'#efc7bb':'#b9b6b1';
      c.font='600 6px "Source Code Pro"';
      c.textAlign='center';
      c.fillText('LIXEIRA',589,310);
      this.bursts=this.bursts.filter(b=>s.time-b.start<=b.duration);for(const b of this.bursts)root.VivaFX.burst(c,b,s.time,s.soft);
    }
  }
  root.RitualScene=VivaScene;
})(window);
