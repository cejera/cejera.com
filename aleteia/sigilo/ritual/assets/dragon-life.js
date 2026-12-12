(function(root){
  'use strict';
  const C=root.DragonCatalog;
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  const number=(n,min,max,fallback)=>typeof n==='number'&&Number.isFinite(n)?clamp(n,min,max):fallback;
  const DAY=86400000, visitTime=900000, orderTime=6500, pairTime=900000, careStep=300000;
  const normalize=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').trim().replace(/\s+/g,' ');
  const clean=(value,limit)=>typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,limit):'';
  const id=()=>root.crypto?.randomUUID?.()||('drag-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,15));
  const validId=value=>typeof value==='string'&&/^[A-Za-z0-9_-]{8,80}$/.test(value);
  const validStamp=(value,now)=>number(value,1,Math.min(8640000000000000,now+DAY),now);

  function record(raw,now=Date.now()){
    if(!raw||!C.find(raw.species)||!validId(raw.id))return null;
    const owner=clean(raw.owner,28),name=clean(raw.name,32);
    if(!owner||!name)return null;
    return {
      id:raw.id,species:raw.species,owner,name,born:validStamp(raw.born,now),
      level:Math.floor(number(raw.level,1,100,1)),xp:number(raw.xp,0,99.99,0),
      hp:number(raw.hp,0,100,100),hunger:number(raw.hunger,0,100,100),
      revision:Math.floor(number(raw.revision,0,1000000,0)),
      parents:Array.isArray(raw.parents)?raw.parents.filter(validId).slice(0,2):[]
    };
  }
  class Life {
    constructor(now=Date.now()){this.reset(now);}
    reset(now=Date.now()){
      this.dragons=[];this.visitors=[];this.eggs=[];this.food={};this.lineages={};this.tombstones={};this.missions={};
      this.registry={};this.last=now;this.revision=0;
    }
    change(){this.revision++;}
    owned(owner){return this.dragons.filter(d=>normalize(d.owner)===normalize(owner));}
    activeDragons(owner,now=Date.now()){
      return [...this.owned(owner),...this.visitors.filter(v=>v.until>now).map(v=>({...v.dragon,visitUntil:v.until}))];
    }
    getDragon(idValue){return this.dragons.find(d=>d.id===idValue);}
    available(owner,now=Date.now()){
      return this.activeDragons(owner,now).filter(d=>!this.missions[d.id]||this.missions[d.id].until<=now);
    }
    eggFor(species){return this.eggs.find(e=>e.species===species);}
    has(species,owner){return this.owned(owner).some(d=>d.species===species)||Boolean(this.eggFor(species));}
    addEgg(species,owner,{reserve=false,parents=[]}={}){
      if(this.visitors.some(v=>v.dragon.species===species&&v.until>Date.now()))return false;
      if(!C.find(species)||!clean(owner,28)||this.has(species,owner))return false;
      this.eggs.push({id:id(),species,nest:'',points:0,openSeconds:0,kaiActive:false,reserve,parents});
      this.change();return true;
    }
    placeEgg(idValue,nest){
      const egg=this.eggs.find(e=>e.id===idValue);
      if(!egg||egg.reserve||!C.nests.some(n=>n.id===nest))return null;
      egg.nest=nest;this.change();return egg;
    }
    collect(idValue){
      const egg=this.eggs.find(e=>e.id===idValue);
      if(!egg?.reserve)return false;
      egg.reserve=false;this.change();return true;
    }
    progress(egg){
      const s=C.find(egg.species);
      if(!s)return 0;
      if(s.id==='kai')return clamp(egg.openSeconds/s.seconds,0,1);
      return clamp(Math.max(s.casts?egg.points/s.casts:0,s.seconds?egg.openSeconds/s.seconds:0),0,1);
    }
    hatchReady(owner,now,report){
      for(const egg of [...this.eggs]){
        if(!egg.nest||egg.reserve||this.progress(egg)<1)continue;
        const species=C.find(egg.species);
        this.eggs=this.eggs.filter(e=>e!==egg);
        if(this.owned(owner).some(d=>d.species===species.id))continue;
        const dragon=record({id:egg.id,species:species.id,born:now,owner,name:species.name,level:1,hp:100,hunger:100,xp:0,revision:0,parents:egg.parents},now);
        if(!dragon)continue;
        this.dragons.push(dragon);this.remember(dragon);this.change();
        report?.({kind:'birth',dragon,species,text:dragon.name+' rompeu a casca. Sua carta está pronta para baixar.'});
      }
    }
    magic(type,invocation,owner,now,report){
      const key=C.spellKeys[type],kai=normalize(invocation)==='kairophylax'||type==='kairophylax';
      let progressed=false;
      for(const egg of this.eggs){
        if(egg.reserve||!egg.nest)continue;
        const s=C.find(egg.species);
        if(kai&&s.id==='kai'&&!egg.kaiActive){
          egg.kaiActive=true;progressed=true;
          report?.({kind:'ritual',text:'O ovo de Kai reconheceu o nome. A contagem dura oito horas com a página aberta.'});
        }else if(key&&s.keys.includes(key)&&s.casts>0){
          egg.points=Math.min(s.casts,egg.points+1);progressed=true;
        }
      }
      if(progressed)this.change();
      this.hatchReady(owner,now,report);
      return progressed;
    }
    candles(count,owner,now,report){
      const egg=this.eggFor('nis');
      if(count>=7&&egg?.nest==='ember'&&!egg.reserve){
        egg.points=C.find('nis').casts;this.change();this.hatchReady(owner,now,report);return true;
      }
      return false;
    }
    remember(dragon){
      const old=this.registry[dragon.id];
      if(!old||old.revision<=dragon.revision)this.registry[dragon.id]={revision:dragon.revision,owner:dragon.owner};
    }
    mergeRegistry(records){
      if(!records||typeof records!=='object')return;
      for(const [key,value] of Object.entries(records).slice(0,1000)){
        if(!validId(key)||!clean(value?.owner,28)||!Number.isInteger(value.revision)||value.revision<0)continue;
        if(!this.registry[key]||this.registry[key].revision<value.revision){
          this.registry[key]={revision:Math.min(1000000,value.revision),owner:clean(value.owner,28)};
        }
      }
    }
    matchesBlocked(dragon){
      const known=this.registry[dragon.id];
      return (this.tombstones[dragon.id]??-1)>=dragon.revision||
        Boolean(known&&(known.revision>dragon.revision||
          (known.revision===dragon.revision&&normalize(known.owner)!==normalize(dragon.owner))));
    }
    import(raw,owner,now=Date.now()){
      const dragon=record(raw,now);
      if(!dragon)return {ok:false,text:'A ficha do dragão nesta carta é inválida.'};
      if(this.matchesBlocked(dragon))return {ok:false,text:'Há uma revisão de transferência mais recente para esta carta neste navegador.'};
      const existing=this.getDragon(dragon.id),owned=normalize(dragon.owner)===normalize(owner);
      if((existing&&existing.revision>=dragon.revision)||this.visitors.some(v=>v.dragon.id===dragon.id&&v.until>now&&v.dragon.revision>=dragon.revision)){
        return {ok:false,text:'Este dragão já está no pátio.'};
      }
      if(this.activeDragons(owner,now).some(d=>d.id!==dragon.id&&d.species===dragon.species)||
          Boolean(this.eggFor(dragon.species)))return {ok:false,text:'Já existe um registro desta espécie no pátio ou no berçário.'};
      this.visitors=this.visitors.filter(v=>v.dragon.id!==dragon.id);
      if(existing){this.dragons=this.dragons.filter(d=>d.id!==dragon.id);delete this.missions[dragon.id];}
      if(owned)this.dragons.push(dragon);
      else this.visitors.push({dragon,until:now+visitTime});
      this.remember(dragon);this.change();
      return {ok:true,dragon,visitor:!owned,text:owned?dragon.name+' entrou no seu pátio.':dragon.name+' está de visita por 15 minutos.'};
    }
    prepareTransfer(idValue,owner,newOwner){
      const dragon=this.getDragon(idValue);
      const next=clean(newOwner,28);
      if(!dragon||normalize(dragon.owner)!==normalize(owner)||!next||normalize(next)===normalize(owner)||dragon.revision>=1000000)return null;
      if(this.missions[dragon.id])return null;
      return {...dragon,owner:next,revision:dragon.revision+1};
    }
    finalizeTransfer(card,owner){
      const dragon=this.getDragon(card?.id);
      if(!dragon||normalize(owner)!==normalize(dragon.owner)||dragon.revision+1!==card.revision||this.missions[dragon.id])return false;
      this.dragons=this.dragons.filter(d=>d.id!==dragon.id);
      this.tombstones[dragon.id]=dragon.revision;
      this.remember(card);this.change();return true;
    }
    rename(idValue,name,owner){
      const dragon=this.getDragon(idValue),next=clean(name,32);
      if(!dragon||!next||normalize(dragon.owner)!==normalize(owner))return false;
      dragon.name=next;this.change();return true;
    }
    grantXP(dragon,total){
      if(!total||dragon.level>=100)return;
      const xp=dragon.xp+total;
      dragon.level=Math.min(100,dragon.level+Math.floor(xp/100));dragon.xp=dragon.level===100?0:xp%100;
    }
    adjust(dragon,kind){
      if(kind==='grow'){this.grantXP(dragon,800);dragon.hp=Math.min(100,dragon.hp+16);}
      else{dragon.level=Math.max(1,dragon.level-8);dragon.xp=0;dragon.hp=Math.min(100,dragon.hp+12);}
      this.change();return dragon.level;
    }
    deposit(kind,amount=1){
      if(!C.foods.some(food=>food.id===kind))return false;
      const old=this.food[kind]||0,after=Math.min(99,old+amount);
      if(after<=old)return false;
      this.food[kind]=after;this.change();return true;
    }
    eat(dragon){
      const isBaby=dragon.level<25,s=C.find(dragon.species);
      if(dragon.hunger>72&&dragon.hp>0)return false;
      const available=(isBaby?C.fruits:C.animals).filter(f=>this.food[f.id]>0);
      const food=available.find(f=>f.id===s.fruit)||available[0];
      if(!food)return false;
      this.food[food.id]--;
      dragon.hunger=clamp(dragon.hunger+(isBaby?26:dragon.level<55?42:dragon.level<85?34:28),0,100);
      dragon.hp=clamp(dragon.hp+12,0,100);
      this.grantXP(dragon,isBaby?(s.fruit===food.id?74:36):34);
      return food;
    }
    care(owner,report){
      let ate=0;
      for(const dragon of this.owned(owner).filter(d=>!this.missions[d.id])){
        if(this.eat(dragon))ate++;
      }
      if(ate){this.change();report?.({kind:'food',text:ate+(ate===1?' dragão se alimentou.':' dragões se alimentaram.')});}
      return ate;
    }
    order(target,owner,now=Date.now(),words=''){
      if(target?.visitUntil||!target||normalize(target.owner)!==normalize(owner))return {ok:false,text:'Somente o dono da carta pode dar ordens.'};
      if(target.level<25)return {ok:false,text:target.name+' ainda é filhote. Ordens ficam disponíveis no nível 25.'};
      if(target.hp<12||target.hunger<8)return {ok:false,text:target.name+' precisa de descanso e comida.'};
      if(this.missions[target.id]?.until>now)return {ok:false,text:target.name+' já está em voo.'};
      target.hp-=12;target.hunger=Math.max(0,target.hunger-8);
      // The free-form order is session-only. The durable mission contains timers alone.
      this.missions[target.id]={start:now,until:now+orderTime};
      this.change();
      return {ok:true,dragon:target,words,text:'Sua ordem foi dada a '+target.name};
    }
    pair(owner,now,report){
      const owned=this.available(owner,now).filter(d=>!d.visitUntil);
      for(const species of C.species.filter(s=>s.parents)){
        const eligible=species.parents.every(idValue=>owned.some(d=>d.species===idValue&&d.level>=55&&d.hp>=40&&d.hunger>=45));
        if(!eligible||this.has(species.id,owner)){
          if(this.lineages[species.id]){delete this.lineages[species.id];this.change();}continue;
        }
        if(!this.lineages[species.id]){this.lineages[species.id]=now;this.change();}
        if(now-this.lineages[species.id]<pairTime)continue;
        const parents=species.parents.map(idValue=>owned.find(d=>d.species===idValue).id);
        if(this.addEgg(species.id,owner,{reserve:true,parents})){
          delete this.lineages[species.id];
          report?.({kind:'egg',species,text:'Um ovo de '+species.long+' está pronto para coletar.'});
        }
      }
    }
    step(owner,now=Date.now(),open=0,report){
      if(!owner)return;
      const realElapsed=Math.max(0,now-this.last);
      this.last=now;
      const elapsed=Math.min(3*DAY,realElapsed);
      let changed=false;
      for(const [key,mission]of Object.entries(this.missions)){
        if(now<mission.until)continue;
        const pet=this.getDragon(key);
        if(pet){this.grantXP(pet,52);report?.({kind:'return',dragon:pet,text:pet.name+' voltou do voo.'});}
        delete this.missions[key];changed=true;
      }
      const aliveVisitors=this.visitors.filter(v=>v.until>now);
      if(aliveVisitors.length!==this.visitors.length){this.visitors=aliveVisitors;changed=true;report?.({kind:'visit',text:'Uma visita retornou ao seu dono.'});}
      const delta=Math.min(elapsed,Math.max(0,open));
      for(const egg of this.eggs){
        const s=C.find(egg.species);
        if(!egg.nest||egg.reserve||!s.seconds||this.progress(egg)>=1)continue;
        const allowed=s.id==='kai'?egg.kaiActive:egg.nest===s.nest;
        if(allowed&&delta>0){egg.openSeconds=Math.min(s.seconds,egg.openSeconds+delta/1000);changed=true;}
      }
      this.hatchReady(owner,now,report);
      if(elapsed>=1){
        const increments=Math.min(288,Math.max(1,Math.ceil(elapsed/careStep)));
        const time=elapsed/increments;
        let ate=0;
        for(let i=0;i<increments;i++){
          for(const pet of this.owned(owner)){
            if(this.missions[pet.id])continue;
            // Larger dragons consume food faster. A fed dragon earns a little idle XP.
            const rate=pet.level<25?9:pet.level<55?14:pet.level<85?18:22;
            pet.hunger=Math.max(0,pet.hunger-rate*time/3600000);
            if(this.eat(pet))ate++;
            if(pet.hunger===0)pet.hp=Math.max(0,pet.hp-time/3600000*12);
            else if(pet.hunger>=45&&pet.hp>0){
              pet.hp=Math.min(100,pet.hp+time/3600000*5);
              this.grantXP(pet,time/3600000*18);
            }
            changed=true;
          }
        }
        if(ate)report?.({kind:'food',text:ate+' porção(ões) foram consumidas automaticamente.'});
      }
      this.pair(owner,now,report);
      if(changed)this.change();
    }
    snapshot(){
      return {version:1,last:this.last,dragons:this.dragons.map(d=>({...d})),
        eggs:this.eggs.map(e=>({...e})),food:{...this.food},lineages:{...this.lineages},
        tombstones:{...this.tombstones},missions:structuredClone(this.missions),registry:structuredClone(this.registry)};
    }
    load(data,owner,now=Date.now(),registry=null){
      this.reset(now);
      this.mergeRegistry(registry);this.mergeRegistry(data?.registry);
      if(data?.version!==1)return;
      for(const [key,value]of Object.entries(data.tombstones||{}).slice(0,1000))if(validId(key)&&Number.isInteger(value)&&value>=0)this.tombstones[key]=value;
      const seen=new Set(),identities=new Set();
      for(const raw of Array.isArray(data.dragons)?data.dragons.slice(0,14):[]){
        const dragon=record(raw,now);
        if(!dragon||this.matchesBlocked(dragon)||normalize(dragon.owner)!==normalize(owner)||seen.has(dragon.species)||identities.has(dragon.id))continue;
        seen.add(dragon.species);identities.add(dragon.id);this.dragons.push(dragon);this.remember(dragon);
      }
      for(const e of Array.isArray(data.eggs)?data.eggs.slice(0,14):[]){
        const s=C.find(e?.species);
        if(!s||!validId(e.id)||seen.has(s.id)||identities.has(e.id))continue;
        seen.add(s.id);identities.add(e.id);this.eggs.push({id:e.id,species:s.id,
          reserve:e.reserve===true,nest:C.nests.some(n=>n.id===e.nest)?e.nest:'',
          points:number(e.points,0,s.casts,0),openSeconds:number(e.openSeconds,0,s.seconds,0),
          kaiActive:s.id==='kai'&&e.kaiActive===true,parents:Array.isArray(e.parents)?e.parents.filter(validId).slice(0,2):[]});
      }
      for(const {id:food} of C.foods)this.food[food]=Math.floor(number(data.food?.[food],0,99,0));
      for(const s of C.species.filter(s=>s.parents))if(Number.isFinite(data.lineages?.[s.id]))this.lineages[s.id]=validStamp(data.lineages[s.id],now);
      for(const dragon of this.dragons){
        const mission=data.missions?.[dragon.id];
        if(mission&&Number.isFinite(mission.start)&&Number.isFinite(mission.until)&&mission.until>mission.start&&mission.until-mission.start<=orderTime+50){
          this.missions[dragon.id]={start:Math.min(mission.start,now),until:Math.min(mission.until,now+orderTime)};
        }
      }
      this.last=data.demo===true?now:number(data.last,now-3*DAY,now,now);
      this.step(owner,now,0);
      this.change();
    }
  }
  root.DragonLife=Object.freeze({Life,normalize,clean,record,id,visitTime,orderTime,pairTime});
})(window);
