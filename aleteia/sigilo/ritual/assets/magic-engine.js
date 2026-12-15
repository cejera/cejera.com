(function(root){
  'use strict';
  const C=root.MagicCatalog,D=root.VivaData,A=root.VivaArt,E=root.MagicEquipment;
  const $=id=>document.getElementById(id);
  const animalKinds=['hen','rabbit','goat'];
  const safePulse=['spell-bell','crystal','scrying-mirror','runestone-set','wax-seal','salt-bowl','mortar','quartz','obsidian','ritual-key','lyre','pendulum','moon-lamp','incense','tarot','pen','ink','papers','candle','hourglass','coins','cornucopia','insect-moth','insect-scarab','insect-firefly','insect-cricket'];
  const hash=value=>Array.from(value).reduce((n,c)=>(Math.imul(n,31)+c.codePointAt(0))>>>0,17);
  const hitOptions=[
    ['aurora','#b0e0c5'],['rubra','#e98786'],['argila','#d5a17d'],['abissal','#80c4e6'],
    ['névoa','#b5d0e1'],['violeta','#c0a3e4'],['ouro','#eac778'],['eclipse','#b9a6dc']
  ];
  function revivalMix(potion){
    return Boolean(potion?.signature?.split('|').some(x=>x.startsWith('sage:'))&&
      potion.signature.split('|').some(x=>x.startsWith('pomegranate:'))&&potion.signature.split('|').length===2);
  }
  class Engine{
    constructor(scene,workspace,paper,audio,opts){
      this.scene=scene;this.workspace=workspace;this.paper=paper;this.audio=audio;this.opts=opts;
      this.equipment=E.sanitize();this.discovered=new Map();this.list=[];this.effects=[];this.undo=null;this.clock=0;this.nextScan=0;
      this.training=new root.WandTraining($('training-panel'),paper.runes,word=>this.cast(word));
      this.init();
    }
    init(){
      const tool=$('magic-tool'),wood=$('magic-wood'),gem=$('magic-gem');
      for(const [id,name]of E.woods)wood.add(new Option(name,id));
      gem.add(new Option('Sem pedra','none'));
      for(const [id,name]of E.stones)gem.add(new Option(name,id));
      tool.addEventListener('change',()=>{this.equipment.active=tool.value;this.syncGear();});
      for(const select of [wood,gem])select.addEventListener('change',()=>{
        const gear=this.gear;gear.wood=wood.value;gear.gem=gem.value;this.equipment=E.sanitize(this.equipment);this.syncGear();
      });
      this.syncGear();
      $('spell-form').addEventListener('submit',event=>{event.preventDefault();this.cast($('spell-word').value);});
      $('spell-word').addEventListener('input',()=>{this.nextScan=0;});
      $('spell-random').addEventListener('click',()=>{const spell=C.random();$('spell-word').value=spell.name;this.cast(spell.name);});
      $('spell-pulse').addEventListener('click',()=>this.cast('Ressonância'));
      $('grim-open').addEventListener('click',()=>{this.resolve();this.renderGrimoire();$('grim-dialog').showModal();});
      $('grim-filter').addEventListener('input',()=>this.renderGrimoire());
      $('grim-export').addEventListener('click',()=>this.exportGrimoire());
      $('magic-undo').addEventListener('click',()=>this.undoFusion());
      $('presence-toggle').addEventListener('change',()=>{this.aura=$('presence-toggle').checked;});
      this.aura=true;
      $('magic-copy').addEventListener('input',()=>{if(this.workspace.current)this.workspace.current.magicText=$('magic-copy').value;this.nextScan=0;});
      for(const id of ['intention','private-mode','book-title','book-notes','label-text','table-inscription']){
        $(id).addEventListener('input',()=>{this.nextScan=0;});
      }
    }
    get gear(){return this.equipment[this.equipment.active];}
    syncGear(){
      $('magic-tool').value=this.equipment.active;$('magic-wood').value=this.gear.wood;
      $('magic-gem').options[0].disabled=this.equipment.active==='staff';
      $('magic-gem').value=this.gear.gem;
      $('magic-pulse-name').textContent=this.equipment.active==='staff'?'Usar cajado':'Usar varinha';
    }
    setTheme(index){document.documentElement.style.setProperty('--element-accent',hitOptions[index]?.[1]||hitOptions[0][1]);}
    textSources(){
      const sources=[];
      const bound=(obj,key,hidden=false,after=null)=>{
        if(typeof obj[key]!=='string')return;
        sources.push({hidden, get:()=>obj[key], set:value=>{obj[key]=value;after?.();}});
      };
      const includesPrivate=$('private-mode').checked;
      bound($('intention'),'value',includesPrivate);
      bound($('spell-word'),'value');
      if(!['training','dragons'].includes(this.opts.mode())){
        bound($('magic-copy'),'value',false,()=>{this.workspace.current.magicText=$('magic-copy').value;});
        bound(this.scene,'tableText',false,()=>{$('table-inscription').value=this.scene.tableText;});
        for(const item of this.scene.items){
          if(item.kind==='book'){
            if($('book-dialog').open){bound($('book-title'),'value',false,()=>{item.title=$('book-title').value;});bound($('book-notes'),'value',false,()=>{item.notes=$('book-notes').value;});}
            else{bound(item,'title');bound(item,'notes');}
          }
          if(item.kind.startsWith('bottle-')){
            if($('label-editor').open&&this.opts.label().item===item)bound($('label-text'),'value',false,()=>{item.labelText=$('label-text').value;this.opts.label().rebuild(item);this.opts.label().render();});
            else bound(item,'labelText',false,()=>this.opts.label().rebuild(item));
          }
        }
      }
      for(const [id,room]of Object.entries(this.workspace.rooms)){
        if(id===this.workspace.active&&!['training','dragons'].includes(this.opts.mode()))continue;
        bound(room,'magicText');bound(room,'title');
        for(const item of room.items){if(item.kind==='book'){bound(item,'title');bound(item,'notes');}if(item.kind.startsWith('bottle-'))bound(item,'labelText',false,()=>this.opts.label().rebuild(item));}
      }
      return sources;
    }
    resolve(){
      if(!this.workspace.current)return;
      const snapshot=this.textSources().map(source=>{
        const before=source.get();
        return {...source,before,matches:C.scan(before)};
      });
      const found=new Map();
      let discovery=false;
      for(const source of snapshot)for(const token of source.matches){
        const entry=token.entry,record=found.get(entry.id)||{entry,count:0,public:false,hue:hash(entry.id)};
        record.count=Math.min(8,record.count+1);record.public||=!source.hidden;found.set(entry.id,record);
        if(!this.discovered.has(entry.id)){this.discovered.set(entry.id,source.hidden?'private':'public');discovery=true;}
        else if(!source.hidden)this.discovered.set(entry.id,'public');
      }
      if(found.size>=8){
        const updates=[];
        for(const source of snapshot){
          let after=source.before;
          for(const token of [...source.matches].reverse()){
            after=after.slice(0,token.from)+'Kairophylax'+after.slice(token.to);
          }
          if(after!==source.before){source.set(after);updates.push({source,after});}
        }
        this.undo=updates;
        $('magic-undo').hidden=false;
        this.discovered.set('kairophylax',snapshot.some(x=>!x.hidden&&x.matches.length)?'public':'private');
        this.status('Oito egrégoras se fundiram no domínio de Kairophylax.');
        this.flash('kairophylax','#c4b2ed');
        const total=Array.from(found.values()).reduce((sum,i)=>sum+i.count,0);
        this.list=[{entry:C.presence('Kairophylax'),count:Math.min(8,total),public:snapshot.some(x=>!x.hidden&&x.matches.length),hue:hash('Kairophylax')}];
      }else{
        this.list=[...found.values()];
        if(discovery)this.status('Uma egrégora familiar foi identificada');
      }
      const overlap=this.list.length>1;
      $('presence-warning').hidden=!overlap;
      const count=this.list.length;
      const style=count? 'Presenças ativas: '+count : 'Nenhuma presença detectada.';
      $('presence-active').textContent=style;
      $('presence-strength').textContent=this.list.filter(record=>record.public).map(({entry,count})=>entry.name+' ×'+count).join(' · ');
      if($('grim-dialog').open&&discovery)this.renderGrimoire();
    }
    undoFusion(){
      if(!this.undo)return;
      for(const {source,after}of this.undo)if(source.get()===after)source.set(source.before);
      this.undo=null;$('magic-undo').hidden=true;
      this.ignoreFuseUntilChange=this.signature();
      this.status('Fusão desfeita. Os textos que você editou depois foram preservados.');
      this.resolveWithoutFusion();
    }
    signature(){return this.textSources().map(source=>source.get()).join('\u0000');}
    resolveWithoutFusion(){
      if(!this.workspace.current)return;
      const same=this.ignoreFuseUntilChange===this.signature();
      if(same){
        const found=new Map();
        for(const source of this.textSources())for(const {entry}of C.scan(source.get())){
          const record=found.get(entry.id)||{entry,count:0,public:false,hue:hash(entry.id)};
          record.count=Math.min(8,record.count+1);record.public||=!source.hidden;found.set(entry.id,record);
        }
        this.list=[...found.values()].slice(0,8);
        $('presence-strength').textContent=this.list.filter(record=>record.public).map(({entry,count})=>entry.name+' ×'+count).join(' · ');
        $('presence-warning').hidden=this.list.length<2;
        $('presence-active').textContent='Presenças ativas: '+this.list.length;
      }else this.resolve();
    }
    status(message){$('magic-status').textContent=message;}
    cast(value){
      const key=C.normalize(value);
      if(!key){this.status('Digite uma palavra mágica ou lance uma runa.');return;}
      this.lastCast=this.clock;this.training.lastCast=this.clock;$('spell-word').value=value;
      const draconic=this.scene.dragonWing?.searchOrder(value,this.opts.mode());
      if(draconic?.handled){if(draconic.fx)this.flash(draconic.fx);$('cast-status').textContent=draconic.text||'Encantamento dracônico lançado.';return;}
      this.resolveWithoutFusion();
      const current=$('spell-word').value;
      const tokens=C.scan(current);
      const presence=C.presence(current)||(tokens.length&&tokens.every(token=>token.entry.id===tokens[0].entry.id)?tokens[0].entry:null);
      const spell=C.find(current);
      const strength=presence?this.list.find(record=>record.entry.id===presence.id)?.count||1:1;
      const variation=hash(current);
      const type=presence?.fx||spell?.fx||['spiral','shock','stars','wind','echo','prism'][variation%6];
      this.flash(type,presence?.color,variation,null,strength);
      this.audio.unlock();
      this.audio.tone(170+variation%530,.32,'triangle',.16,190+variation%230);
      this.scene.dragonWing?.cast(type,current);
      if(!['training','dragons'].includes(this.opts.mode())){
        if(this.opts.stage?.()==='destruction'){this.status('O papel está sendo destruído.');return;}
        this.applySpell(type);
        this.pulse();
      }
      $('cast-status').textContent=(presence?.name||spell?.name||'Feitiço livre')+' · '+(spell?.description||'Efeito lançado.');
    }
    flash(kind,color,seed=91,target=null,strength=1){
      const effect={kind,color,seed,start:this.clock,duration:(kind==='torches'?4600:kind==='eye'?2450:1650)+(strength-1)*130,target,strength};
      if(this.opts.mode()==='training')this.training.reaction=effect;
      else this.effects=[...this.effects.slice(-6),effect];
    }
    applySpell(type){
      const s=this.scene;
      if(type==='spawn'){
        const choices=D.INVENTORY.filter(x=>!x.kind.startsWith('mat-')&&!['spoon','cauldron','bottle-round'].includes(x.kind));
        s.spawn(choices[D.randomInt(choices.length)].kind);
      }
      if(type==='vanish'){
        const choices=s.items.filter(item=>!item.native&&!item.offered);
        if(choices.length)s.discard(choices[D.randomInt(choices.length)].id);
      }
      if(type==='rose'){
        s.spawn('shell');s.spawn('pearl');
      }
      if(type==='clean'){this.effects=[];this.scene.bursts=[];}
      if(type==='dark')this.effects=this.effects.filter(e=>!['sun','light'].includes(e.kind));
      if(type==='revive'){
        const target=s.selected()?.offered?s.selected():s.items.find(item=>item.offered);
        if(target)this.revive(target);
      }
    }
    pulse(){
      const scene=this.scene,selected=scene.selectedId,emit=scene.onChange;
      const sounds=scene.onPropSound;
      scene.onChange=null;scene.onPropSound=null;
      try{
        for(const item of [...scene.items]){
          if(!scene.item(item.id))continue;
          item.reacted=scene.visualTime;
          if(item.kind==='candle'&&scene.candleRemaining(item)===0)continue;
          if(['candle','ink','papers','tarot'].includes(item.kind)){
            // Preserve the active ritual setup while emitting the shared pulse.
            scene.burst(item,6,'#dbc187',16,hash(item.id));continue;
          }
          if(safePulse.includes(item.kind)){
            scene.notice='';
            scene.reactItem(item.id);
          } else if(!animalKinds.includes(item.kind)&&!item.kind.startsWith('mat-')){
            scene.burst(item,7,'#a99cc5',16,hash(item.id));
          }
        }
      }finally{
        scene.selectedId=scene.item(selected)?selected:null;scene.onChange=emit;scene.onPropSound=sounds;
      }
      scene.emit('O altar reagiu à ressonância.');
    }
    revive(animal,bottle=null){
      if(!animal?.offered||!animalKinds.includes(animal.kind))return false;
      if(bottle){
        if(!revivalMix(bottle.potion)||bottle.servings<=0)return false;
        bottle.servings--;
      }
      animal.offered=false;animal.reacted=this.scene.visualTime;
      this.flash('revive','#bde8a8',27,{x:animal.x,y:animal.y});
      this.scene.emit(animal.name+' recuperou a luz vital.');
      return true;
    }
    refresh(time,soft){
      this.clock=time;
      if(time>=this.nextScan){this.nextScan=time+200;this.resolveWithoutFusion();}
      if(this.opts.mode()==='dragons'){
        this.effects=this.effects.filter(e=>time-e.start<e.duration);
        this.scene.dragonWing?.render(time,soft,this.aura?this.list:[],this.effects);
        return;
      }
      if(this.opts.mode()==='training'){
        this.training.render(time,soft,this.gear,this.aura?this.list:[]);
        return;
      }
      const ctx=this.scene.ctx;
      if(this.aura)root.MagicFX.presence(ctx,this.list,time,soft,this.scene.items);
      this.effects=this.effects.filter(e=>time-e.start<e.duration);
      for(const e of this.effects)root.MagicFX.draw(ctx,e,time,e.target?.x??320,e.target?.y??165,soft);
      E.draw(ctx,44,307,this.gear,.80,time,soft,time-this.lastCast);
    }
    switchMode(){
      $('magic-copy').value=this.workspace.current?.magicText||'';
      $('magic-copy-fields').hidden=['training','dragons'].includes(this.opts.mode());
      this.effects=[];this.nextScan=0;
      this.undo=null;$('magic-undo').hidden=true;
    }
    state(){
      return {equipment:this.equipment,dummy:this.training.profile,discoveries:[...this.discovered.keys()].filter(k=>this.discovered.get(k)==='public')};
    }
    restore(raw){
      this.equipment=E.sanitize(raw?.equipment);this.syncGear();
      this.training.setProfile(raw?.dummy);
      this.discovered=new Map((Array.isArray(raw?.discoveries)?raw.discoveries.slice(0,300):[])
        .filter(id=>C.presences.some(e=>e.id===id)).map(id=>[id,'public']));
      this.list=[];this.effects=[];this.undo=null;$('magic-undo').hidden=true;this.ignoreFuseUntilChange=null;
    }
    renderGrimoire(){
      const query=C.normalize($('grim-filter').value),grid=$('grim-results');grid.replaceChildren();
      const addGroup=(title,entries)=>{
        if(!entries.length)return;
        const details=document.createElement('details'),summary=document.createElement('summary');
        summary.textContent=title+' · '+entries.length;details.append(summary);details.open=Boolean(query);
        for(const entry of entries){
          if(entry.description){
            const b=document.createElement('button');
            b.type='button';b.textContent=entry.name;b.title=entry.description;
            b.addEventListener('click',()=>{$('spell-word').value=entry.name;$('grim-dialog').close();this.cast(entry.name);});
            const p=document.createElement('p');p.append(b,document.createTextNode(' '+entry.description));details.append(p);
          }else{
            const p=document.createElement('p');p.textContent=entry.name;details.append(p);
          }
        }
        grid.append(details);
      };
      const distinct=C.presences.filter(e=>this.discovered.get(e.id)==='public');
      $('grim-author').textContent='Magista · '+this.opts.author();
      $('grim-count').textContent=distinct.length+' / '+C.presences.length+' presenças reconhecidas · '+C.spells.length+' feitiços';
      for(const group of new Set(C.spells.map(e=>e.group)))addGroup(group,C.spells.filter(e=>e.group===group&&C.normalize(e.name).includes(query)));
      for(const group of new Set(distinct.map(e=>e.group)))addGroup(group,distinct.filter(e=>e.group===group&&C.normalize(e.name).includes(query)));
      const privateCount=[...this.discovered.values()].filter(v=>v==='private').length;
      if(privateCount){const p=document.createElement('p');p.textContent=privateCount+' presença(s) registradas em intenção privada.';grid.append(p);}
    }
    exportGrimoire(){
      this.workspace.capture();
      const data={format:'sigillum-grimorio',version:'1.5',author:this.opts.author(),feitiços:C.spells.map(({name,group,description})=>({name,group,description})),
        egrégoras:C.presences.filter(p=>this.discovered.get(p.id)==='public').map(({name,group})=>({name,group})),
        cadernos:Object.entries(this.workspace.rooms).flatMap(([altar,room])=>room.items.filter(i=>i.kind==='book').map(i=>({altar,titulo:i.title||'Caderno',anotações:i.notes||''})))};
      const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
      const link=document.createElement('a');link.href=url;link.download='Sigillum-grimorio.json';link.click();
      setTimeout(()=>URL.revokeObjectURL(url),5000);
    }
  }
  root.MagicEngine=Engine;
  root.MagicEngine.revivalMix=revivalMix;
})(window);
