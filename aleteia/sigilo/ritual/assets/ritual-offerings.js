(function (root) {
  'use strict';
  const Base = root.RitualScene;
  const animals = ['hen', 'rabbit', 'goat'];
  const coins = ['coin-bronze', 'coin-silver', 'coin-gold'];
  const fruits = ['apple-red','pear','orange','lemon','fig','cherries','grapes','pomegranate'];
  const nearby = (items, kind, point, radius) => items
    .filter(item => item.kind === kind && Math.hypot(item.x-point.x,item.y-point.y) < radius)
    .sort((a,b) => Math.hypot(a.x-point.x,a.y-point.y)-Math.hypot(b.x-point.x,b.y-point.y))[0];
  const insects = {
    'insect-moth': ['A mariposa abre as asas.', 4, '#d2aedb'],
    'insect-scarab': ['O escaravelho cintila.', 2, '#58b6aa'],
    'insect-firefly': ['O vaga-lume acende o abdômen.', 6, '#e3c552'],
    'insect-cricket': ['O grilo canta.', 0, '#89b67c']
  };
  class RitualOfferings extends Base {
    constructor(canvas) {
      super(canvas);
      this.gore = false;
      this.spill = null;
    }
    clearMotion() {
      super.clearMotion();
      this.spill = null;
      for(const item of this.items) delete item.flight;
    }
    candleRemaining(item){
      return Math.max(0,item.born+item.lifeMs-(item.lit===false?item.extinguishedAt??Date.now():Date.now()));
    }
    actionsFor(item = this.selected()) {
      const actions = super.actionsFor(item);
      if(item?.kind==='candle'&&this.candleRemaining(item)>0)return [...actions,{id:'candle-light',label:item.lit===false?'Acender vela':'Apagar vela'}];
      if(item?.kind.startsWith('bottle-')&&item.servings>0&&root.MagicEngine?.revivalMix(item.potion)&&this.items.some(animal=>animal.offered)){
        return [...actions,{id:'potion-revive',label:'Restaurar oferenda'}];
      }
      if (coins.includes(item?.kind)) {
        return [...actions, { id:'coin-flip', label:'Cara ou coroa' }];
      }
      if (item?.kind === 'coins' && item.contents?.length) {
        return [...actions, { id:'take-coin', label:'Tirar uma moeda' }, { id:'empty-coins', label:'Esvaziar saco' }];
      }
      if (!animals.includes(item?.kind)) return actions;
      return item.offered?actions:[...actions,{id:'animal-offering',label:'Concluir sacrifício'}];
    }
    gesture(action, id = this.selectedId) {
      if (action === 'coin-flip') return this.flipCoin(this.item(id));
      if (action === 'take-coin' || action === 'empty-coins') return this.emptyCoinBag(this.item(id), action === 'empty-coins');
      const item = this.item(id);
      if(action==='candle-light'&&item?.kind==='candle'){
        if(!this.candleRemaining(item))return false;
        if(item.lit===false){item.born+=Date.now()-(item.extinguishedAt??Date.now());delete item.extinguishedAt;item.lit=true;}
        else{item.extinguishedAt=Date.now();item.lit=false;}
        this.emit(item.lit?'Vela acesa.':'Vela apagada. A cera parou de queimar.');
        return true;
      }
      if(action==='potion-revive'){
        const animal=this.items.find(animal=>animal.offered);
        return this.magic?.revive(animal,item)||false;
      }
      if(action!=='animal-offering')return super.gesture(action,id);
      if (!animals.includes(item?.kind)) return false;
      const offered = action === 'animal-offering';
      if (item.offered === offered) return false;
      item.offered = offered;
      item.reacted = this.visualTime;
      if (offered) {
        this.burst(item, 7, '#c9b3e5', 43, this.serial + 330);
        this.magic?.flash('revive','#e8deae',33,{x:item.x,y:item.y});
        this.onPropSound?.('ritual-offering');
      }
      this.emit(offered ? 'Sacrifício concluído no altar.' : 'A oferenda voltou ao estado inicial.');
      return true;
    }
    describeOffering(item) {
      if (item?.kind === 'coins') {
        const count = item.contents?.length || 0;
        return count ? 'Moedas no saco: '+count+'.' : 'Saco vazio. Arraste moedas até ele.';
      }
      if (coins.includes(item?.kind)) return item.face
        ? (item.face === 'heads' ? 'Cara' : 'Coroa')+' no último sorteio.'
        : 'Jogue cara ou coroa ou guarde a moeda no saco.';
      if (animals.includes(item?.kind)) return item.offered
        ? 'Essência liberada. Use Revivare ou uma poção de sálvia e romã.'
        : 'Oferenda virtual. A conclusão muda o estado da peça no altar.';
      return super.describeOffering(item);
    }
    reactItem(id) {
      const item = this.item(id);
      if (item?.kind === 'cornucopia') {
        if (!this.spill) this.startSpill(item);
        return;
      }
      if (coins.includes(item?.kind)) { this.flipCoin(item); return; }
      if (item?.kind==='coins') {
        this.selectedId=item.id;
        item.reacted=this.visualTime;
        item.coinCount=Math.min(item.contents?.length||0,5);
        if(item.coinCount)this.onPropSound?.('coin-flip');
        this.emit(this.describeOffering(item));
        return;
      }
      const signal = item && insects[item.kind];
      if (!signal && !animals.includes(item?.kind)) return super.reactItem(id);
      this.selectedId = id;
      item.reacted = this.visualTime;
      if (signal) {
        const [message, element, color] = signal;
        this.burst(item, element, color, 26, this.serial + 17);
        this.onPropSound?.(item.kind);
        this.emit(message);
        return;
      }
      this.emit(this.describeOffering(item));
    }
    flipCoin(item) {
      if (!coins.includes(item?.kind)) return false;
      this.selectedId = item.id;
      item.face = root.VivaData.randomInt(2) ? 'heads' : 'tails';
      item.reacted = this.visualTime;
      this.onPropSound?.('coin-flip');
      this.emit(item.name+': '+(item.face === 'heads' ? 'cara.' : 'coroa.'));
      return true;
    }
    handleOfferingDrop(item, drag) {
      const target=this.items.find(animal=>animal.offered&&Math.hypot(animal.x-drag.point.x,animal.y-drag.point.y)<40);
      if(item.kind.startsWith('bottle-')&&target&&this.magic?.revive(target,item))return true;
      if (coins.includes(item.kind)) {
        const bag = nearby(this.items, 'coins', drag.point, 36);
        if (bag) {
          bag.contents ||= [];
          if (bag.contents.length >= 24) {
            this.emit('O saco já tem 24 moedas.');
            return false;
          }
          bag.contents.push({ kind:item.kind, face:item.face });
          bag.reacted = this.visualTime;
          this.items = this.items.filter(other => other !== item);
          this.selectedId = bag.id;
          this.onPropSound?.('coin-flip');
          this.emit(item.name+' guardada no saco.');
          return true;
        }
      }
      if (super.handleOfferingDrop(item, drag)) return true;
      if (item.kind==='bread-loaf'||animals.includes(item.kind)||coins.includes(item.kind)) this.snapOffering(item);
      return false;
    }
    emptyCoinBag(bag, all) {
      if (bag?.kind !== 'coins' || !bag.contents?.length) return false;
      let moved = 0;
      const count = all ? bag.contents.length : 1;
      for (let i=0;i<count && this.items.length<root.VivaData.MAX_ITEMS;i++) {
        const coin = bag.contents.at(-1);
        const offsetX = (i%5-2)*27, offsetY = i<5 ? 40 : -36-Math.floor(i/5)*10;
        const spawned = this.spawn(coin.kind,{x:bag.x+offsetX,y:bag.y+(bag.y>236?-offsetY:offsetY),face:coin.face});
        if (!spawned) break;
        bag.contents.pop();
        moved++;
      }
      this.selectedId = bag.id;
      this.emit(moved ? 'Moedas retiradas: '+moved+'.' : 'Abra espaço no altar para retirar as moedas.');
      return Boolean(moved);
    }
    startSpill(item) {
      if (this.items.length >= root.VivaData.MAX_ITEMS) {
        this.emit('Abra espaço para a cornucópia derramar seus itens.');
        return;
      }
      const { randomInt } = root.VivaData;
      this.selectedId = item.id;
      item.reacted = this.visualTime;
      const kinds = [coins[randomInt(3)],fruits[randomInt(fruits.length)],coins[randomInt(3)],fruits[randomInt(fruits.length)]];
      this.spill = { id:item.id, kinds, count:0, next:this.visualTime };
      this.burst(item, 6, '#e3c168', 34, this.serial+97);
      this.onPropSound?.('cornucopia');
      this.emit('A cornucópia derrama frutas e moedas.');
    }
    itemFlight(item,state) {
      if(!item.flight)return null;
      const flight=item.flight;
      const t=root.RitualModel.clamp((state.time-flight.start)/420);
      if(t===1||state.soft||this.drag?.id===item.id){delete item.flight;return null;}
      const easing=1-(1-t)*(1-t);
      return {x:flight.x+(item.x-flight.x)*easing,y:flight.y+(item.y-flight.y)*t-Math.sin(t*Math.PI)*24,rotation:flight.spin*t*(1-t)*4};
    }
    updateSpill(time) {
      const spill = this.spill;
      if (!spill || time < spill.next) return;
      const horn = this.item(spill.id);
      if (!horn || this.items.length >= root.VivaData.MAX_ITEMS) { this.spill = null; return; }
      const previous = this.selectedId;
      const direction = horn.x > 475 ? -1 : 1;
      // The items appear one by one along the direction of the opening.
      const positions = [[58,-14],[105,-46],[106,20],[148,-18]];
      const [x,y] = positions[spill.count];
      const item=this.spawn(spill.kinds[spill.count],{x:horn.x+x*direction,y:horn.y+y});
      if(item)item.flight={x:horn.x+19,y:horn.y-13,start:time,spin:22*direction*(spill.count%2?-1:1)};
      if (this.item(previous)) this.selectedId = previous;
      spill.count++;
      spill.next = time+145;
      if (spill.count >= spill.kinds.length) this.spill = null;
      this.emit('A cornucópia derrama frutas e moedas.');
    }
    render(state) {
      this.updateSpill(state.time);
      for (const item of this.items) {
        if (animals.includes(item.kind)) item.gore = this.gore && item.offered;
      }
      super.render(state);
    }
  }
  root.RitualOfferings = Object.freeze({ animals: Object.freeze(animals) });
  root.RitualScene = RitualOfferings;
})(window);
