(function(root){
  'use strict';
  const D=root.VivaData,A=root.VivaArt,$=id=>document.getElementById(id);
  class VivaControls{
    constructor(scene,paper,audio,hooks){this.scene=scene;this.paper=paper;this.audio=audio;this.hooks=hooks;this.lastLife=0;this.lastSelected=null;
      const section=document.createElement('section');section.id='viva-inventory';section.innerHTML='<details class="table-inscription"><summary>PLAQUINHA DA MESA <span>+</span></summary><label for="table-inscription">TEXTO PERSONALIZADO</label><input id="table-inscription" type="text" maxlength="72" value="Nada é definido, tudo é possível."><p class="help">Toque na plaquinha de um altar para editar. O texto acompanha o save.</p></details><details id="inventory-drawer"><summary>INVENTÁRIO RITUAL <span>+</span></summary><p class="help">Arraste os objetos. Ervas no caldeirão; colher para preparar; frascos sobre a poção para encher.</p><label for="inventory-category">CATEGORIA</label><select id="inventory-category"><option value="Todos">Todas as categorias</option></select><div class="inventory-filters" id="inventory-filters" aria-label="Categorias do inventário"></div><label for="inventory-search">BUSCAR ITEM</label><input id="inventory-search" type="search" placeholder="Ex.: arruda, tarot, vela"><div id="inventory-grid" class="inventory-grid"></div><div class="inventory-config"><label for="tarot-choice">CARTA DE TAROT</label><select id="tarot-choice"><option value="random">Aleatória / baralho de 78 cartas</option></select><label for="spread-count">LOCAIS DA TIRAGEM</label><select id="spread-count"><option value="3">3 cartas</option><option value="5">5 cartas</option><option value="7">7 cartas</option></select></div><p id="inventory-count" class="help"></p></details><section id="viva-selected" hidden><p class="eyebrow">OBJETO SELECIONADO</p><h3 id="object-name"></h3><p id="object-status" class="help"></p><label class="animal-coat" id="animal-coat-field" hidden>Cor da oferenda<select id="animal-coat"></select></label><div id="offering-actions" class="object-actions"></div><div class="object-actions"><button id="use-object" type="button">INTERAGIR</button><button id="label-object" type="button" hidden>EDITAR RÓTULO</button><button id="inspect-tarot" type="button" hidden>VER CARTA DE PERTO</button><button id="rotate-object" type="button" hidden>GIRAR CARTA</button><button id="herb-to-pot" type="button" hidden>COLOCAR NO CALDEIRÃO</button><button id="discard-object" type="button">JOGAR NA LIXEIRA</button></div><div id="potion-bench" hidden><h4>BANCADA DE POÇÕES</h4><p id="potion-ingredients"></p><p id="potion-result"></p><button id="mix-potion" type="button">MEXER COM A COLHER</button><button id="empty-potion" type="button">ESVAZIAR CALDEIRÃO</button><p class="help">Frascos se enchem ao passar sobre uma poção pronta. Experimente combinações para descobrir nomes, cores e efeitos.</p></div></section><button id="undo-discard" type="button" class="text-button" disabled>DESFAZER ÚLTIMO DESCARTE</button><p id="viva-status" class="help" role="status" aria-live="polite"></p>';
      $('controls').append(section);
      D.TAROT.forEach(card=>{const option=document.createElement('option');option.value=card.id;option.textContent=card.name;$('tarot-choice').append(option);});

      this.buildCategories();
      this.cards=D.INVENTORY.map(spec=>{const b=document.createElement('button');b.type='button';b.dataset.inventory=spec.kind;b.className='inventory-item';b.setAttribute('aria-label','Adicionar '+spec.name);const canvas=A.icon(spec.kind),label=document.createElement('span');label.textContent=spec.name;b.append(canvas,label);b.title=spec.description;b.addEventListener('click',()=>this.add(spec.kind));$('inventory-grid').append(b);return {b,spec};});
      $('inventory-category').addEventListener('change',()=>this.filter());$('inventory-search').addEventListener('input',()=>this.filter());
      $('use-object').addEventListener('click',()=>{const item=scene.selected();if(item){if(item.kind==='book'){hooks.openBook();return;}scene.reactItem(item.id);audio.unlock();audio.cue('confirm');this.refresh();}});
      $('animal-coat').addEventListener('change',()=>{
        const item=scene.selected();
        if(item&&root.MagicEquipment.coats[item.kind]){item.coat=$('animal-coat').value;scene.emit('Cor da oferenda atualizada.');}
      });
      $('discard-object').addEventListener('click',()=>{if(scene.selected())scene.discard(scene.selectedId);});$('undo-discard').addEventListener('click',()=>scene.undoDiscard());
      $('inspect-tarot').addEventListener('click',()=>{
        const item=scene.selected();
        if(item?.kind!=='tarot'||!item.faceUp)return;
        const card=D.TAROT.find(card=>card.id===item.cardId);
        const canvas=$('card-detail'),ctx=canvas.getContext('2d');
        ctx.clearRect(0,0,44,70);
        A.draw(ctx,{...item,x:22,y:35,rotation:0},0,true);
        $('card-title').textContent=card.name;
        hooks.labelPause(true);
        $('card-dialog').showModal();
      });
      $('card-dialog').addEventListener('close',()=>hooks.labelPause(false));
      $('rotate-object').addEventListener('click',()=>{const item=scene.selected();if(item?.kind==='tarot'){item.rotation=((item.rotation||0)+90)%360;item.slotParent=null;this.refresh();}});
      $('herb-to-pot').addEventListener('click',()=>{const item=scene.selected(),pot=scene.item(scene.activeCauldron)||scene.items.find(i=>i.kind==='cauldron');if(!pot){scene.emit('Adicione um caldeirão pelo inventário primeiro.');return;}if(item?.kind.startsWith('herb-'))scene.addHerb(item,pot.id);});
      $('mix-potion').addEventListener('click',()=>{const item=scene.selected(),pot=item?.kind==='cauldron'?item:scene.item(scene.activeCauldron);if(scene.brew(pot?.id)){audio.unlock();audio.noise(.6,500,.08);audio.tone(220,.7,'triangle',.14,440);}});
      $('empty-potion').addEventListener('click',()=>scene.emptyCauldron(scene.selected()?.id));
      this.labels=new root.VivaLabelEditor(paper.runes,()=>hooks.labelPause(true),()=>{hooks.labelPause(false);this.refresh();});$('label-object').addEventListener('click',()=>{const item=scene.selected();if(item?.kind.startsWith('bottle-'))this.labels.open(item);});
      scene.onChange=message=>{if(message)$('viva-status').textContent=message;this.refresh();};scene.onPaperColor=choice=>hooks.paperColor(choice);
      $('septagram-paper').addEventListener('click',()=>hooks.septagram());
      scene.tableText='Nada é definido, tudo é possível.';$('table-inscription').addEventListener('input',()=>{const value=$('table-inscription').value.replace(/\p{Cc}/gu,'').trim();scene.tableText=value||'Nada é definido, tudo é possível.';});
      this.filter();this.refresh();
    }
    buildCategories(){
      const categories=['Todos', ...new Set(D.INVENTORY.map(spec=>spec.category))];
      for(const category of categories){
        if(category!=='Todos')$('inventory-category').add(new Option(category,category));
        const button=document.createElement('button');
        button.type='button';
        button.textContent=category==='Todos'?'Todos':category;
        button.dataset.category=category;
        button.addEventListener('click',()=>{$('inventory-category').value=category;this.filter();});
        $('inventory-filters').append(button);
      }
    }
    filter(){const category=$('inventory-category').value,search=$('inventory-search').value.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();for(const{b,spec}of this.cards){const name=spec.name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();b.hidden=(category!=='Todos'&&spec.category!==category)||!name.includes(search);}for(const button of $('inventory-filters').children)button.setAttribute('aria-pressed',String(button.dataset.category===category));this.onFilter?.(category);const options=document.querySelector('.inventory-config');options.classList.toggle('show-tarot',category==='Oráculos');options.classList.toggle('show-spread',category==='Panos');}
    add(kind){if(kind.startsWith('mat-')&&this.hooks.state().mode==='ritual')this.hooks.mode('altar');const options={};if(kind==='tarot'&&$('tarot-choice').value!=='random')options.cardId=$('tarot-choice').value;if(kind==='mat-spread')options.slots=+$('spread-count').value;const item=this.scene.spawn(kind,options);if(item){this.audio.cue('confirm');this.refresh();}return item;}
    handleResult(result){if(!result)return;const item=this.scene.item(result.id);if(result.clicked&&item?.kind==='spoon'&&this.scene.lastCombination){this.audio.noise(.4,700,.08);this.audio.tone(220,.6,'triangle',.1,330);}this.refresh();}
    refresh(){
      const scene=this.scene,item=scene.selected();$('viva-selected').hidden=!item;$('inventory-count').textContent=scene.items.length+' / '+D.MAX_ITEMS+' objetos neste altar';$('undo-discard').disabled=!scene.discarded.length;
      if(item){$('object-name').textContent=item.name;$('object-status').textContent=this.description(item);$('label-object').hidden=!item.kind.startsWith('bottle-');$('rotate-object').hidden=item.kind!=='tarot';$('inspect-tarot').hidden=item.kind!=='tarot'||!item.faceUp;$('herb-to-pot').hidden=!item.kind.startsWith('herb-');$('discard-object').disabled=!scene.canDiscard(item);$('potion-bench').hidden=item.kind!=='cauldron';if(item.kind==='cauldron'){$('potion-ingredients').textContent=item.ingredients?.length?item.ingredients.map(id=>D.HERBS.find(h=>h.id===id)?.name||id).join(' + '):'Sem ervas. Arraste ingredientes para dentro.';$('potion-result').textContent=item.potion?'Poção: '+item.potion.name:'Aguardando a colher.';}}
      this.refreshActions(item);
      this.refreshCoat(item);
      const select=$('desk-item'),empty=new Option('Selecione um objeto','');empty.disabled=true;select.replaceChildren(empty);for(const it of scene.items){const option=document.createElement('option');option.value=it.id;option.textContent=it.name+(it.id.startsWith('viva-')?' · '+it.id.slice(5):'');select.append(option);}select.value=item?.id||'';this.onSelection?.(item);
    }
    refreshCoat(item){
      const selection=root.MagicEquipment?.coats[item?.kind];
      $('animal-coat-field').hidden=!selection;
      if(!selection)return;
      const field=$('animal-coat');
      if(field.dataset.kind!==item.kind){
        field.replaceChildren(...selection.map(([id,name])=>new Option(name,id)));
        field.dataset.kind=item.kind;
      }
      field.value=item.coat||'default';
    }
    refreshActions(item){
      const area=$('offering-actions');
      const actions=this.scene.actionsFor(item)||[];
      if(item&&this.scene.dragonWing){
        if(item.kind.startsWith('dragon-egg-'))actions.push({id:'dragon-to-wing',label:'Levar ovo à Ala'});
        if(!item.offered&&root.DragonCatalog.foods.some(food=>food.id===item.kind))actions.push({id:'dragon-feed',label:'Enviar ao comedouro'});
        if(item.kind.startsWith('bottle-')&&item.servings>0&&root.DragonCatalog.selectPotion(item.potion))actions.push({id:'dragon-potion',label:'Dar poção ao dragão selecionado'});
      }
      const gallery=this.gallery?.itemActions(item)||[];
      const key=JSON.stringify([item?.id,actions,gallery]);
      if(key===this.actionKey)return;
      this.actionKey=key;
      area.replaceChildren();
      for(const action of [...actions,...gallery]){
        const button=document.createElement('button');
        button.type='button';
        button.textContent=action.label;
        button.dataset.action=action.id;
        button.addEventListener('click',()=>{
          if(gallery.includes(action)) this.gallery.perform(action.id,item.id);
          else if(action.id==='dragon-to-wing') {if(this.scene.dragonWing.fromAltar(item))this.hooks.mode('dragons');else this.scene.emit('Já existe um dragão ou ovo dessa espécie.');}
          else if(action.id==='dragon-feed') {if(!this.scene.dragonWing.depositFromAltar(item))this.scene.emit('O comedouro está cheio para esse alimento.');}
          else if(action.id==='dragon-potion') {if(!this.scene.dragonWing.potionFromAltar(item))this.scene.emit('Escolha um dragão disponível no pátio.');}
          else this.scene.gesture(action.id,item.id);
        });
        area.append(button);
      }
    }
    description(item){
      const special=this.scene.describeOffering(item);
      if(special)return special;
      const prop=root.PropInteractions.describe?.(item);
      if(prop)return prop;
      if(item.kind==='candle'){const remaining=this.scene.candleRemaining(item),minutes=Math.ceil(remaining/60000);return remaining?'Vela '+root.RitualGraphics.CANDLES[item.color||0].name.toLowerCase()+' · tempo restante '+Math.floor(minutes/60)+'h '+String(minutes%60).padStart(2,'0')+'min. '+(item.lit===false?'Vela apagada.':'Clique para trocar a cor.'):'Vela consumida. A chama se apagou. Descarte ou adicione uma nova vela.';}
      if(item.kind==='tarot')return item.faceUp?(D.TAROT.find(c=>c.id===item.cardId)?.name||'Carta')+' · desenho original em pixel art.':'Carta virada. Clique para revelar.';
      if(item.kind.startsWith('bottle-'))return (item.potion?'Contém '+item.potion.name+'.':'Vazio: passe sobre uma poção pronta.')+' Você pode desenhar e carimbar o rótulo.';
      return item.description||({papers:'Clique para mudar a cor do papel.',pen:'Clique para despertar o efeito da varinha elemental.',ink:'Tinta escura com reflexos cromáticos breves.',book:'Clique para abrir e fechar.',cloth:'Arraste para organizar a mesa.'}[item.kind])||'Arraste ou clique para interagir.';
    }
    tick(time){if(time-this.lastLife>1000){this.lastLife=time;const item=this.scene.selected();if(item?.kind==='candle')$('object-status').textContent=this.description(item);}}
    modeChanged(mode){if(this.lastMode===mode)return;this.lastMode=mode;$('inventory-drawer').open=mode!=='ritual';$('inventory-search').value='';$('inventory-category').value=mode==='potions'?'Poções':mode==='divination'?'Oráculos':'Todos';this.filter();}
  }
  root.VivaControls=VivaControls;
})(window);
