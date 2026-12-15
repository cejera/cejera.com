(function(root){
  'use strict';
  const C=root.DragonCatalog,L=root.DragonLife,A=root.VivaArt,T=root.DragonToken;
  const byId=id=>document.getElementById(id);
  const registryKey='sigillum-dragon-cards-v1',autosaveKey='sigillum-2-autosave';
  const readLocal=key=>{try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}};
  const tryLocal=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
  const text=(id,value)=>{const el=byId(id);if(el.textContent!==value)el.textContent=value;};
  const timer=ms=>{
    const seconds=Math.ceil(Math.max(0,ms)/1000);
    return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  };
  const labelFood=id=>C.foods.find(f=>f.id===id)?.name||id;
  const standardEggs=C.species.filter(s=>!s.parents);
  const cleanFile=value=>L.normalize(value).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'dragao';
  const block=(el,hide)=>{el.hidden=hide;};
  function saveBlob(blob,filename){
    const url=URL.createObjectURL(blob),link=document.createElement('a');
    link.href=url;link.download=filename;document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),7000);
  }
  function createChip(section,label,sub,id,onClick){
    const b=document.createElement('button');b.type='button';b.className='dragon-chip';b.dataset.pet=id;
    const strong=document.createElement('strong'),small=document.createElement('small');
    strong.textContent=label;small.textContent=sub;b.append(strong,small);b.addEventListener('click',onClick);section.append(b);return b;
  }
  class Wing{
    constructor(scene,paper,opts){
      this.scene=scene;this.paper=paper;this.opts=opts;
      this.life=new L.Life();this.canvas=byId('dragon-world');this.ctx=this.canvas.getContext('2d');
      this.page='nursery';this.selection='';this.selectedEgg='';this.selNest='stone';
      this.owner='';this.panels={};this.next=0;this.lastWall=Date.now();this.lastReal=performance.now();
      this.auto=true;this.unsaved=false;this.lastWrite=0;this.drawTimer=0;this.lastUI=-1;
      this.message='';this.noticeAt=0;this.hot=[];this.candles=0;
      this.init();
      this.heartbeat=setInterval(()=>this.update(Date.now()),1000);
    }
    init(){
      const eggs=byId('dragon-egg-select'),nests=byId('dragon-nest-select');
      for(const s of standardEggs)eggs.add(new Option(s.name+' · '+s.element,s.id));
      for(const n of C.nests)nests.add(new Option(n.name,n.id));
      for(const food of C.foods)byId('dragon-food-select').add(new Option(food.name,food.id));
      byId('dragon-wing').querySelectorAll('[data-dragon-page]').forEach(button=>button.addEventListener('click',()=>this.setPage(button.dataset.dragonPage)));
      eggs.addEventListener('change',()=>this.refresh(true));
      nests.addEventListener('change',()=>{this.selNest=nests.value;if(this.selectedEgg)this.place();});
      byId('dragon-acquire').addEventListener('click',()=>this.acquire(eggs.value));
      byId('dragon-place').addEventListener('click',()=>this.place());
      byId('dragon-candle').addEventListener('click',()=>this.addCandle());
      byId('dragon-candle-clear').addEventListener('click',()=>this.clearCandles());
      byId('dragon-add-food').addEventListener('click',()=>{
        const food=byId('dragon-food-select').value;
        if(this.life.deposit(food)){this.report(labelFood(food)+' foi ao comedouro.');this.life.care(this.owner,event=>this.event(event));this.dirty();}
        else this.report('O comedouro já está cheio para esse alimento.');
      });
      byId('dragon-name-form').addEventListener('submit',event=>{
        event.preventDefault();
        if(this.life.rename(this.selection,byId('dragon-name').value,this.owner)){this.report('Nome do dragão atualizado.');this.dirty();}
      });
      byId('dragon-card').addEventListener('click',()=>this.exportCard(false));
      byId('dragon-transfer').addEventListener('click',()=>{
        const dragon=this.life.getDragon(this.selection);
        if(dragon){text('dragon-transfer-feedback','');text('dragon-transfer-name','Transferir '+dragon.name);byId('dragon-new-owner').value='';byId('dragon-transfer-dialog').showModal();}
      });
      byId('dragon-transfer-cancel').addEventListener('click',()=>byId('dragon-transfer-dialog').close());
      byId('dragon-transfer-form').addEventListener('submit',event=>{
        event.preventDefault();this.exportCard(true);
      });
      byId('dragon-import').addEventListener('click',()=>byId('dragon-file').click());
      byId('dragon-file').addEventListener('change',async event=>{
        const file=event.target.files[0];event.target.value='';if(file)await this.importCard(file);
      });
      byId('dragon-soft').addEventListener('change',event=>this.opts.soft?.(event.target.checked));
      byId('dragon-sound').addEventListener('click',()=>byId('sound').click());
      byId('dragon-manual-save').addEventListener('click',()=>byId('save-workspace').click());
      byId('dragon-autosave').addEventListener('change',event=>{
        this.auto=event.target.checked;
        if(this.auto)this.flush();else{text('dragon-storage','Salvamento automático desligado.');this.unsaved=true;this.syncUnload();}
      });
      byId('continue-dragon-auto').addEventListener('click',()=>{
        const save=readLocal(autosaveKey);
        if(!save)return;
        try{this.opts.load(JSON.stringify(save));}
        catch(error){text('setup-save-status',error.message);}
      });
      if(readLocal(autosaveKey))byId('continue-dragon-auto').hidden=false;
      this.canvas.addEventListener('click',event=>{
        const hit=this.targetAt(event);
        if(hit?.type==='pet')this.pick(hit.id);else if(hit?.type==='egg')this.pickEgg(hit.id);
      });
      this.unload=event=>{
        if(this.owner&&this.unsaved){event.preventDefault();event.returnValue='';}
      };
      window.addEventListener('pagehide',()=>{if(this.owner&&this.auto){this.update(Date.now(),true);this.flush();}},{capture:true});
      document.addEventListener('visibilitychange',()=>{if(this.owner&&document.hidden){this.update(Date.now(),true);if(this.auto)this.flush();}});
      window.addEventListener('storage',event=>{
        if(event.key!==registryKey)return;
        const before=this.life.dragons.length,ledger=readLocal(registryKey);this.life.mergeRegistry(ledger);
        this.life.dragons=this.life.dragons.filter(d=>!this.life.matchesBlocked(d));
        if(this.life.dragons.length!==before){this.life.change();this.dirty();this.report('Uma carta foi transferida em outra aba.');}
      });
      this.setPage('nursery');
    }
    setOwner(name,raw){
      const now=Date.now();
      const changed=L.normalize(name)!==L.normalize(this.owner);
      this.owner=name;
      if(raw!==undefined||changed){
        this.life.load(raw,name,now,readLocal(registryKey));
        this.selection='';this.selectedEgg='';this.lastStructure=null;delete byId('dragon-name').dataset.pet;this.lastWall=now;this.lastReal=performance.now();
        this.next=0;this.unsaved=false;
        this.candles=Math.floor(Math.max(0,Math.min(7,Number(raw?.candles)||0)));
        this.auto=raw?.auto!==false;byId('dragon-autosave').checked=this.auto;
        this.refresh(true);
      }
    }
    setPage(page){
      if(this.page!==page)text('dragon-status','');
      this.page=page==='pets'?'pets':'nursery';
      for(const button of byId('dragon-wing').querySelectorAll('[data-dragon-page]'))button.setAttribute('aria-pressed',String(button.dataset.dragonPage===this.page));
      byId('dragon-panel-nursery').hidden=this.page!=='nursery';
      byId('dragon-panel-pets').hidden=this.page!=='pets';
      this.refresh(true);
    }
    snapshot(){return {...this.life.snapshot(),candles:this.candles,auto:this.auto};}
    syncUnload(){
      if(this.unsaved&&!this.hasUnload){window.addEventListener('beforeunload',this.unload);this.hasUnload=true;}
      else if(!this.unsaved&&this.hasUnload){window.removeEventListener('beforeunload',this.unload);this.hasUnload=false;}
    }
    noteManualSave(){this.unsaved=false;this.syncUnload();text('dragon-storage','Save local baixado.');}
    dirty(){
      this.unsaved=true;this.syncUnload();this.refresh(true);
      if(this.auto&&Date.now()-this.lastWrite>8000)this.flush();
    }
    flush(){
      if(!this.owner||!this.auto)return false;
      let ok=false;
      try{ok=tryLocal(autosaveKey,JSON.parse(this.opts.snapshot()));}catch{}
      this.lastWrite=Date.now();
      if(ok){
        this.unsaved=false;this.syncUnload();byId('continue-dragon-auto').hidden=false;
        text('dragon-storage','Progresso salvo neste navegador.');
      }else{
        text('dragon-storage','Salvamento local indisponível. Baixe um save antes de sair.');
      }
      return ok;
    }
    ledger(){
      this.life.mergeRegistry(readLocal(registryKey));
      return tryLocal(registryKey,this.life.registry);
    }
    report(message){
      this.message=message;this.noticeAt=Date.now();
      text('dragon-status',message);
    }
    event(event){
      if(event.kind==='birth'){this.selection=event.dragon.id;this.selectedEgg='';this.ledger();this.setPage('pets');}
      this.report(event.text);
    }
    acquire(kind){
      if(!standardEggs.some(s=>s.id===kind))return;
      if(this.life.addEgg(kind,this.owner)){
        this.pickEgg(this.life.eggFor(kind).id);this.report('O ovo está no berçário. Escolha um ninho.');this.dirty();
      }else this.report('Já existe um ovo ou dragão dessa espécie.');
    }
    fromAltar(item){
      const species=item.kind.slice('dragon-egg-'.length);
      if(!C.find(species)||!this.life.addEgg(species,this.owner))return false;
      this.scene.items=this.scene.items.filter(i=>i!==item);this.scene.selectedId=null;this.scene.emit('O ovo foi levado à Ala Dracônica.');
      this.pickEgg(this.life.eggFor(species).id);this.report('O ovo chegou ao berçário.');this.dirty();return true;
    }
    depositFromAltar(item){
      if(item.offered||!this.life.deposit(item.kind))return false;
      this.scene.items=this.scene.items.filter(i=>i!==item);this.scene.selectedId=null;this.scene.emit(item.name+' foi levado ao comedouro.');
      this.life.care(this.owner,event=>this.event(event));this.dirty();return true;
    }
    potionFromAltar(item){
      const potion=C.selectPotion(item.potion),dragon=this.life.getDragon(this.selection)||this.life.owned(this.owner)[0];
      if(!potion||!dragon||item.servings<=0)return false;
      if(this.life.missions[dragon.id])return false;
      item.servings--;this.life.adjust(dragon,potion.kind);this.scene.emit(potion.label+' entregue a '+dragon.name+'.');
      this.report(dragon.name+' está no nível '+dragon.level+'.');this.dirty();return true;
    }
    pickEgg(id){
      const egg=this.life.eggs.find(e=>e.id===id);if(!egg)return;
      if(egg.reserve){this.life.collect(egg.id);this.report('O ovo foi coletado.');this.dirty();}
      this.selectedEgg=id;this.selNest=egg.nest||this.selNest;byId('dragon-nest-select').value=this.selNest;
      this.refresh(true);
    }
    place(){
      const egg=this.life.placeEgg(this.selectedEgg,this.selNest);
      if(!egg){this.report('Selecione um ovo para colocá-lo no ninho.');return;}
      this.report('O ovo de '+C.find(egg.species).name+' foi colocado no ninho.');
      this.checkCandles();this.dirty();
    }
    addCandle(){
      if(this.candles>=7){this.report('As sete velas já estão acesas.');return;}
      this.candles++;
      this.report(this.candles===1?'Uma vela acesa em torno do ninho.':this.candles+' velas acesas em torno do ninho.');
      this.checkCandles();this.dirty();
    }
    checkCandles(){this.life.candles(this.candles,this.owner,Date.now(),event=>this.event(event));}
    clearCandles(){this.candles=0;this.dirty();this.report('Velas da Ala apagadas.');}
    targetAt(event){
      const b=this.canvas.getBoundingClientRect();
      const x=(event.clientX-b.left)*640/b.width,y=(event.clientY-b.top)*360/b.height;
      return this.hot?.findLast(o=>Math.hypot((x-o.x)*.88,y-o.y)<o.r);
    }
    pick(id){this.selection=id;this.refresh();}
    searchOrder(value,mode){
      if(!this.owner)return null;
      const separator=value.indexOf(':');
      const command=separator!==-1?value.slice(0,separator).trim():value.trim();
      const pet=this.life.activeDragons(this.owner).find(d=>{
        const s=C.find(d.species);
        return [d.name,s.name,s.long].some(name=>L.normalize(name)===L.normalize(command));
      });
      const age=L.normalize(value);
      if(mode==='dragons'&&['crescimento draconico','rejuvenescer dragao'].includes(age)){
        const selected=this.life.getDragon(this.selection);
        if(!selected){this.report('Selecione um dragão seu no pátio.');return {handled:true};}
        if(this.life.missions[selected.id]){this.report('O dragão precisa voltar do voo antes de receber o feitiço.');return {handled:true};}
        this.life.adjust(selected,age==='crescimento draconico'?'grow':'youth');
        this.report(selected.name+' está no nível '+selected.level+'.');this.dirty();return {handled:true,fx:'revive'};
      }
      // Kairophylax is the egrégora on its own. A colon disambiguates an order to a pet named Kairophylax.
      if(!pet||mode!=='dragons'&&separator===-1&&C.find(pet.species).id==='kai')return null;
      if(separator===-1&&L.normalize(command)==='kairophylax')return null;
      const result=this.life.order(pet,this.owner,Date.now(),separator===-1?'':value.slice(separator+1).trim());
      this.report(result.text);if(result.ok)this.dirty();
      return {handled:true,text:result.text,fx:result.ok?'wind':null};
    }
    cast(type,word){
      if(this.life.magic(type,word,this.owner,Date.now(),event=>this.event(event)))this.dirty();
    }
    async exportCard(transfer){
      const item=this.life.getDragon(this.selection);
      if(!item||L.normalize(item.owner)!==L.normalize(this.owner)){this.report('Selecione um dragão do seu pátio.');return;}
      this.life.mergeRegistry(readLocal(registryKey));
      if(this.life.matchesBlocked(item)){this.report('Há uma transferência mais recente desta carta.');return;}
      const originalOwner=this.owner,newOwner=byId('dragon-new-owner').value;
      const record=transfer?this.life.prepareTransfer(item.id,this.owner,newOwner):item;
      if(!record){text('dragon-transfer-feedback','Informe um novo dono e aguarde o retorno do voo.');return;}
      if(this.exporting)return;this.exporting=true;
      try{
        const s=C.find(record.species);
        const runes=s.parents?s.parents.map(id=>this.paper.runes[C.runeIndex[C.find(id).rune]]):this.paper.runes[C.runeIndex[s.rune]];
        const blob=await T.make(record,s,runes);
        if(transfer){
          if(!this.life.finalizeTransfer(record,originalOwner))throw Error('A transferência deixou de estar disponível.');
          const saved=this.ledger();
          byId('dragon-transfer-dialog').close();
          this.selection='';this.dirty();
          this.report('Carta emitida para '+record.owner+'. '+(saved?'Compartilhe o PNG original.':'Baixe também o save para preservar a revisão.'));
        }
        saveBlob(blob,'Sigillum-'+cleanFile(record.name)+'-'+record.id.slice(0,8)+'.png');
      }catch(error){this.report(error.message);text('dragon-transfer-feedback',error.message);}
      finally{this.exporting=false;}
    }
    async importCard(file){
      const originalOwner=this.owner;
      try{
        if(file.size>8_000_000)throw Error('A carta deve ter até 8 MB.');
        const card=await T.read(await file.arrayBuffer());
        if(originalOwner!==this.owner)return;
        this.life.mergeRegistry(readLocal(registryKey));
        const result=this.life.import(card,this.owner);
        this.report(result.text);
        if(result.ok){this.selection=result.dragon.id;this.ledger();this.setPage('pets');this.dirty();}
      }catch(error){this.report(error.message);}
    }
    update(wall=Date.now(),force=false){
      if(!this.owner||!force&&wall<this.next)return;
      const real=performance.now();
      const open=Math.min(Math.max(0,real-this.lastReal),Math.max(0,wall-this.lastWall));
      this.lastReal=real;this.lastWall=wall;this.next=wall+900;
      const before=this.life.revision;
      this.life.step(this.owner,wall,open,event=>this.event(event));
      if(this.life.revision!==before)this.unsaved=true;
      this.syncUnload();
      if(this.auto&&this.unsaved&&wall-this.lastWrite>=15000)this.flush();
      if(this.opts.mode()==='dragons')this.refresh();
    }
    refresh(force=false){
      if(!this.owner)return;

      const eggList=byId('dragon-egg-list'),petList=byId('dragon-pet-list');
      const visible=this.life.activeDragons(this.owner);
      if(!visible.some(p=>p.id===this.selection))this.selection=visible[0]?.id||'';
      if(!this.life.eggs.some(e=>e.id===this.selectedEgg)){
        const first=this.life.eggs.find(e=>!e.reserve);this.selectedEgg=first?.id||'';
        this.selNest=first?.nest||'stone';byId('dragon-nest-select').value=this.selNest;
      }
      const pet=visible.find(d=>d.id===this.selection),egg=this.life.eggs.find(e=>e.id===this.selectedEgg);
      const structure=[...visible.map(d=>d.id+':'+d.name+':'+d.level+':'+Boolean(d.visitUntil)),...this.life.eggs.map(e=>e.id+':'+e.reserve)].join('|');
      if(this.lastStructure!==structure){
        this.lastStructure=structure;
        eggList.replaceChildren();petList.replaceChildren();
        if(!this.life.eggs.length)eggList.textContent='Ainda não há ovos. Adote um guardião.';
        if(!visible.length)petList.textContent='O pátio aguarda o primeiro nascimento ou uma carta.';
        for(const e of this.life.eggs){
          const s=C.find(e.species),item=createChip(eggList,'Ovo de '+s.name,e.reserve?'Coletar do cruzamento':s.element,e.id,()=>this.pickEgg(e.id));
          item.style.setProperty('--dragon-tone',s.accent);
        }
        for(const d of visible){
          const s=C.find(d.species),note=d.name===s.name?s.element:s.name;
          const item=createChip(petList,d.name,d.visitUntil?'Visitante':note+' · '+d.level,d.id,()=>this.pick(d.id));
          const head=document.createElement('canvas');head.width=54;head.height=50;
          const face=head.getContext('2d');face.imageSmoothingEnabled=false;
          face.drawImage(byId('texture-wyrms'),71,C.species.indexOf(s)*192+6,54,50,0,0,54,50);
          item.prepend(head);
          item.style.setProperty('--dragon-tone',s.accent);
        }
      }
      for(const chip of byId('dragon-wing').querySelectorAll('[data-pet]'))chip.setAttribute('aria-pressed',String(chip.dataset.pet===this.selection||chip.dataset.pet===this.selectedEgg));

      block(byId('dragon-egg-details'),!egg);
      if(egg){
        const species=C.find(egg.species);
        const percent=Math.floor(this.life.progress(egg)*100);
        text('dragon-egg-name','Ovo de '+species.name+' · nível 0');text('dragon-hint',species.hint);
        text('dragon-nest-status',egg.nest?C.nests.find(n=>n.id===egg.nest)?.name:'Aguardando um ninho');
        byId('dragon-egg-progress').value=percent;text('dragon-egg-percent',percent+'%');
        text('dragon-kai-time',species.id==='kai'&&egg.kaiActive?timer((species.seconds-egg.openSeconds)*1000)+' de página aberta':'');
      }
      text('dragon-candle-count',this.candles+' / 7 velas acesas');
      byId('dragon-candle').disabled=this.candles>=7;
      text('dragon-stats-summary',this.life.owned(this.owner).length+' / '+C.species.length+' espécies no seu pátio');
      const food=Object.entries(this.life.food).filter(([,qty])=>qty>0).map(([k,n])=>labelFood(k)+' ×'+n);
      text('dragon-food-stock',food.length?food.join(' · '):'Comedouro vazio.');
      byId('dragon-pet-details').hidden=!pet;
      if(pet){
        const sp=C.find(pet.species),phase=C.phase(pet.level),mission=this.life.missions[pet.id];
        text('dragon-pet-name',pet.name);text('dragon-pet-species',sp.long+' · '+sp.element);
        text('dragon-pet-phase',phase[2]+' · nível '+pet.level);
        text('dragon-pet-owner',pet.visitUntil?'Visitante de '+pet.owner+' · '+timer(pet.visitUntil-Date.now()):'Dono: '+pet.owner);
        text('dragon-pet-born','Nascimento: '+T.displayDate(pet.born)+' (Brasília)');
        text('dragon-pet-favorite','Fruta favorita: '+labelFood(sp.fruit));
        text('dragon-pet-flight',mission?'Em voo · retorna em '+timer(mission.until-Date.now()):'');
        byId('dragon-hp').value=pet.hp;byId('dragon-hunger').value=pet.hunger;byId('dragon-xp').value=pet.level===100?100:pet.xp;
        block(byId('dragon-pet-actions'),Boolean(pet.visitUntil));
        if(byId('dragon-name').dataset.pet!==pet.id){byId('dragon-name').dataset.pet=pet.id;byId('dragon-name').value=pet.name;}
        byId('dragon-transfer').disabled=Boolean(mission);
      }
    }
    render(time,soft,presences,effects){
      const c=this.ctx,now=Date.now(),draw=root.DragonArt;
      byId('dragon-soft').checked=soft;
      const audio=byId('sound').getAttribute('aria-pressed')==='true';
      byId('dragon-sound').setAttribute('aria-pressed',String(audio));text('dragon-sound',audio?'Som ligado':'Som desligado');
      draw.courtyard(c,time,soft);this.hot=[];
      if(this.page==='nursery'){
        const e=this.life.eggs.find(e=>e.id===this.selectedEgg&&!e.reserve);
        const nest=C.nests.find(n=>n.id===(e?.nest||this.selNest))||C.nests[0];
        draw.drawNest(c,nest,320,270,1.53,soft?0:time);
        for(let i=0;i<this.candles;i++){
          const a=-Math.PI/2+i*2*Math.PI/7,x=320+Math.cos(a)*98,y=277+Math.sin(a)*39;
          A.p(c,x-3,y-14,7,16,'#c1aa8a');A.flame(c,x,y-15,time+i*42,.72,soft);
        }
        if(e){
          draw.drawEgg(c,C.find(e.species),320,232,1.31,{time:soft?0:time,progress:this.life.progress(e)});
          this.hot.push({x:320,y:232,r:42,type:'egg',id:e.id});
        }
        const other=this.life.eggs.filter(x=>x!==e).slice(0,7);
        other.forEach((egg,i)=>{
          const x=194+i*42,y=322;
          draw.drawEgg(c,C.find(egg.species),x,y,.44,{time:soft?0:time,progress:this.life.progress(egg)});
          this.hot.push({x,y,r:19,type:'egg',id:egg.id});
        });
      }else{
        const pets=this.life.activeDragons(this.owner,now);
        const focused=pets.find(p=>p.id===this.selection)||pets[0],others=pets.filter(p=>p!==focused);
        const spots=[[100,191],[170,187],[240,184],[320,183],[400,184],[470,187],[540,191],[83,285],[151,298],[217,308],[423,308],[489,298],[557,285]];
        others.forEach((pet,i)=>{const [x,y]=spots[i];this.drawPet(pet,x,y,.412,time,now,soft);});
        if(focused)this.drawPet(focused,320,261,1.04,time,now,soft,true);
      }
      if(presences?.length)root.MagicFX.presence(c,presences,time,soft);
      for(const fx of effects||[])root.MagicFX.draw(c,fx,time,fx.target?.x??320,fx.target?.y??218,soft);
    }
    drawPet(pet,x,y,scale,time,now,soft,selected=false){
      const mission=this.life.missions[pet.id];
      let dir=x>344&&!selected?-1:1;
      if(mission){
        const p=(now-mission.start)/(mission.until-mission.start);
        if(p>.24&&p<.84||soft)return;
        const departing=p<.25,f=Math.max(0,Math.min(1,departing?p/.24:(1-p)/.16));
        const arc=f*f*(3-2*f);
        dir=departing?1:-1;
        x+=arc*228;y-=(y+65)*arc;
        scale*=1-.72*arc;
        for(let n=0;n<8;n++){
          const q=f*27+n*2;
          A.p(this.ctx,x-dir*q,y+Math.sin(n+time/133)*6+dir*q*.44,n%2+1,1,n%2?'#ffe7be':'#cba5f6');
        }
      }
      const s=C.find(pet.species),phase=C.phase(pet.level)[1];
      root.DragonArt.drawDragon(this.ctx,s,x,y,scale,{phase,time:soft?0:time+pet.born%3000,soft,selected,flight:Boolean(mission),facing:dir});
      if(mission)return;
      this.hot.push({x,y:y-(selected?10:4),r:selected?68:32,type:'pet',id:pet.id});
      const c=this.ctx;c.textAlign='center';c.textBaseline='middle';c.font='600 '+(selected?11:8)+'px "Source Code Pro", monospace';
      const width=Math.min(c.measureText(pet.name).width,selected?184:59)+9;
      const baseline=y+(selected?56:26);
      A.p(c,x-width/2,baseline-(selected?8:6),width,selected?16:12,'#150e20da');
      c.fillStyle=selected?'#ffe1a0':'#f2e5fd';
      c.fillText(pet.name,x,baseline,width-9);
    }
  }
  root.DragonWing=Wing;
})(window);
