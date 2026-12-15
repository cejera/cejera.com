(function(root){
  'use strict';
  const $ = id => document.getElementById(id);
  const one = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const rooms = [
    ['Sigilos','seal','Escreva uma intenção e simplifique o traço no papel.'],
    ['Ritual','candle','Arraste os objetos da mesa. O botão direito abre as ações de cada um.'],
    ['Divinação','cards','Vire as cartas com um toque. Arraste para mudar a tiragem.'],
    ['Poções','vial','Solte as ervas no caldeirão, mexa com a colher e passe um frasco pela mistura.'],
    ['Treino','target','Siga o modelo com o dedo ou o mouse e confirme o traço.'],
    ['Dragões','dragon','Adote um ovo e observe a pista do berçário. O pátio recebe também cartas PNG.']
  ];
  const actionIcons={
    'inspect-item':'search','capture-item':'download','share-potion':'load','inspect-label':'search',
    'candle-light':'candle','dragon-feed':'dragon','dragon-to-wing':'dragon','dragon-potion':'vial',
    'coin-flip':'dice','take-coin':'bag','empty-coins':'bag','potion-revive':'vial'
  };
  function button(label,icon,run){
    const b=document.createElement('button');
    b.type='button';
    b.textContent=label;
    b.dataset.icon=icon;
    b.addEventListener('click',run);
    return b;
  }
  function placeFocus(node){
    node.focus({preventScroll:true});
    node.scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function setOpen(node){
    node.open=true;
    node.scrollIntoView({block:'nearest'});
  }
  function favoriteItems(){
    try{
      const ids=JSON.parse(localStorage.getItem('sigillum-pins')||'[]');
      return new Set(Array.isArray(ids)?ids.filter(k=>root.VivaData.INVENTORY.some(i=>i.kind===k)):[]);
    }catch{return new Set();}
  }
  root.SigillumAtelier=function({scene,wing,viva,state,worldPoint,cancelDrag,switchDesk,liveMode}){
    const menu=$('quick-menu'),toast=$('hud-toast'),world=$('world');
    const inventory=$('inventory-drawer'),search=$('inventory-search');
    const tabs=all('#altar-tabs button');
    const settings=$('settings-dialog'),help=$('guide-dialog');
    const selected=$('viva-selected'),gear=one('.magic-gear');
    const pins=favoriteItems();
    const onDesk=()=>state.stage!=='idle'&&!['training','dragons'].includes(state.mode);
    const paused=()=>state.mode==='ritual'&&state.paused;
    const click=id=>()=>$(id).click();
    let toastTimer,menuOrigin,lastMode,lastStage;
    const guide=$('room-guide');
    const previewCanvas=document.createElement('canvas');
    previewCanvas.width=640;previewCanvas.height=360;
    $('style-preview').append(previewCanvas);
    function preview(){
      if(state.stage!=='idle')return;
      const pen=one('#pens [aria-pressed=true]');
      if(!pen){$('pen-description').textContent='';return;}
      const spec=root.RitualModel.PENS[state.pen];
      const name=document.createElement('strong');
      name.textContent=spec.name;
      $('pen-description').replaceChildren(name,' · '+spec.detail);
    }
    function drawPreview(){
      const c=previewCanvas.getContext('2d');
      c.drawImage(world,0,0);
    }
    function notify(message){
      if(!message||state.stage==='idle'||document.body.classList.contains('is-stage'))return;
      clearTimeout(toastTimer);
      toast.textContent=message;
      toast.hidden=false;
      toastTimer=setTimeout(()=>toast.hidden=true,3200);
    }
    function showDialog(dialog){
      closeMenu(false);
      if(!dialog.open)dialog.showModal();
    }
    settings.append(one('.settings'));
    help.append(one('.field-guide'));
    for(const el of all('[data-open]'))el.addEventListener('click',()=>showDialog(el.dataset.open==='help'?help:settings));
    for(const el of all('[data-close]'))el.addEventListener('click',()=>el.closest('dialog').close());
    for(const dialog of [help,settings]){
      dialog.addEventListener('click',e=>{
        if(e.target!==dialog)return;
        const b=dialog.getBoundingClientRect();
        if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
      });
    }
    for(const id of ['reset','fullscreen','candle-color'])$(id).addEventListener('click',()=>settings.close(),true);
    const autoLabel=$('dragon-autosave').closest('label');
    const autoLine=document.createElement('div');
    autoLine.className='auto-preference';
    autoLine.append(autoLabel,$('dragon-storage'));
    settings.append(autoLine);
    const loadGame=button('Carregar save','load',click('load-workspace'));
    loadGame.addEventListener('click',()=>settings.close());
    settings.append(loadGame);
    $('quick-save').addEventListener('click',click('save-workspace'));
    $('top-sound').addEventListener('click',click('sound'));
    function soundStatus(){
      const active=$('sound').getAttribute('aria-pressed')==='true';
      const top=$('top-sound');
      top.dataset.icon=active?'sound':'mute';
      top.title=active?'Silenciar (M)':'Ativar som (M)';
      top.setAttribute('aria-label',top.title);
      top.setAttribute('aria-pressed',String(active));
    }
    new MutationObserver(soundStatus).observe($('sound'),{attributes:true,attributeFilter:['aria-pressed']});
    for(let i=0;i<26;i++){
      const star=document.createElement('i');
      star.style.left=(16+i*41%70)+'%';
      star.style.top=(3+i*47%94)+'%';
      star.style.animationDelay=-(i*.52)+'s';
      $('embers').append(star);
    }
    tabs.forEach((tab,i)=>{
      const [label,icon,detail]=rooms[i];
      const long=tab.textContent;
      tab.setAttribute('aria-label',long);
      tab.title=long+' (Alt+'+(i+1)+')';
      tab.textContent=label;
      tab.dataset.icon=icon;
      const entry=document.createElement('p'),heading=document.createElement('strong');
      heading.textContent=long;
      heading.dataset.icon=icon;
      entry.append(heading,detail);
      guide.append(entry);
    });
    for(const spell of root.MagicCatalog.spells){
      const option=document.createElement('option');
      option.value=spell.name;
      $('spell-suggestions').append(option);
    }
    const icons={
      'spell-random':'dice','spell-pulse':'wand','grim-open':'book','magic-undo':'undo',
      'dragon-import':'load','dragon-acquire':'dragon','dragon-place':'next','dragon-candle':'candle',
      'dragon-card':'download','dragon-transfer':'next','dragon-add-food':'bag','training-save':'save',
      'rune-confirm':'seal','rune-clear':'trash','enter-table':'next','generate':'seal','new-ritual':'next',
      'save-workspace':'save','capture-altar':'download','share-load':'vial','trash-workspace':'trash',
      'zoom-sigil':'search','undo':'undo','redo':'next','download':'download','finish-drawing':'seal',
      'continue-dragon-auto':'play','start-gnosis':'play','discard-object':'trash','undo-discard':'undo',
      'use-object':'wand','label-object':'edit','inspect-tarot':'cards','herb-to-pot':'vial','grim-export':'download',
      'detail-download':'download','mix-potion':'vial','destroy':'seal','skip-generation':'next',
      'septagram-paper':'seal','change-pen':'edit','stage-mode':'wide','pause':'pause'
    };
    for(const [id,icon]of Object.entries(icons))$(id).dataset.icon=icon;
    one('#altar-tools [data-load-workspace]').dataset.icon='load';
    one('[data-dragon-page=nursery]').dataset.icon='candle';
    one('[data-dragon-page=pets]').dataset.icon='dragon';
    one('.appearance-panel summary').dataset.icon='settings';
    one('.table-inscription summary').dataset.icon='edit';
    one('#inventory-drawer summary').dataset.icon='bag';
    one('#inventory-drawer summary').firstChild.textContent='Inventário';
    one('.table-inscription summary').firstChild.textContent='Plaquinha do altar';
    search.placeholder='Buscar em todos os itens…';
    const collection=$('inventory-grid');
    const empty=document.createElement('p');
    empty.className='empty-items';
    collection.after(empty);
    const pinButton=button('Favoritos','star',()=>{
      onlyPinned=!onlyPinned;
      search.value='';
      $('inventory-category').value='Todos';
      viva.filter();
    });
    pinButton.id='pin-filter';
    let onlyPinned=false;
    const searchRow=document.createElement('div');
    searchRow.className='inventory-search-row';
    searchRow.append(search,pinButton);
    $('inventory-filters').before(searchRow);
    one('label[for=inventory-search]').className='sr-only';
    $('inventory-filters').addEventListener('click',e=>{
      if(e.target.closest('[data-category]')){onlyPinned=false;search.value='';}
    },true);
    search.addEventListener('input',()=>{
      if(search.value){onlyPinned=false;$('inventory-category').value='Todos';}
    },true);
    const tip=one('#inventory-drawer>.help');
    tip.textContent='Clique para adicionar. Botão direito ou toque longo para favoritar.';
    $('inventory-filters').after(one('.inventory-config'));
    inventory.append(tip);
    viva.onFilter=category=>{
      let total=0;
      for(const {b,spec}of viva.cards){
        b.classList.toggle('pinned',pins.has(spec.kind));
        if(onlyPinned&&!pins.has(spec.kind))b.hidden=true;
        if(!b.hidden)total++;
      }
      pinButton.setAttribute('aria-pressed',String(onlyPinned));
      if(onlyPinned)one('[data-category=Todos]').setAttribute('aria-pressed','false');
      collection.scrollTop=0;
      empty.hidden=total>0;
      empty.textContent=onlyPinned?'Marque um item como favorito com o botão direito ou um toque longo.':'Nenhum item encontrado. Tente outro nome.';
      const active=one('#inventory-filters [aria-pressed=true]');
      if(active)$('inventory-filters').scrollLeft=active.offsetLeft-$('inventory-filters').offsetLeft;
    };
    const grid=$('inventory-grid');
    for(const {b,spec}of viva.cards){
      b.draggable=true;
      b.addEventListener('dragstart',e=>{
        if(e.dataTransfer){
          e.dataTransfer.effectAllowed='copy';
          e.dataTransfer.setData('application/x-sigillum-item',spec.kind);
        }
      });
    }
    world.addEventListener('dragover',event=>{
      if(!event.dataTransfer.types.includes('application/x-sigillum-item')||!onDesk()||paused())return;
      event.preventDefault();event.dataTransfer.dropEffect='copy';
    });
    world.addEventListener('drop',event=>{
      const kind=event.dataTransfer.getData('application/x-sigillum-item');
      const card=viva.cards.find(c=>c.spec.kind===kind);
      if(!card||!onDesk()||paused())return;
      event.preventDefault();
      const pt=worldPoint(event);
      const item=viva.add(kind);
      if(!item)return;
      scene.moveItem(item.id,pt.x,pt.y);
      if(item.kind==='tarot')scene.snapCard(item);
      if(item.kind.startsWith('bottle-'))scene.tryFill(item);
      const pot=scene.items.find(i=>i.kind==='cauldron'&&Math.hypot(i.x-pt.x,i.y-pt.y)<38);
      if(pot&&kind.startsWith('herb-'))scene.addHerb(item,pot.id);
      wing.unsaved=true;wing.syncUnload();viva.refresh();
    });
    const rail=document.createElement('div');
    rail.className='utility-rail';
    const jumpInventory=button('Inventário','bag',openInventory);
    const actions=button('Ações','more',e=>objectMenu(e.currentTarget,scene.selected()));
    const custom=button('Aparência','settings',()=>setOpen(one('.appearance-panel')));
    const undoDiscard=button('Desfazer descarte','undo',click('undo-discard'));
    undoDiscard.title='Desfazer descarte';
    undoDiscard.setAttribute('aria-label',undoDiscard.title);
    rail.append(jumpInventory,actions,custom,undoDiscard);
    one('.arena-bottom').after(rail);
    const activeItems=document.createElement('div');
    activeItems.className='active-items';
    const activeLabel=document.createElement('span');
    activeLabel.textContent='Na mesa';
    const itemSelect=$('desk-item');
    itemSelect.setAttribute('aria-label','Selecionar objeto da mesa');
    activeItems.append(activeLabel,itemSelect);
    rail.before(activeItems);
    const movePanel=one('.desk-options');
    one('label[for=desk-item]').remove();
    one('.desk-options summary').firstChild.textContent='Mover objetos pelo teclado';
    $('altar-tools').append(one('.table-inscription'),movePanel);
    $('viva-inventory').after($('altar-tools'));
    $('viva-inventory').before($('export-panel'));
    $('viva-inventory').prepend(selected);
    $('altar-tools').prepend(one('.appearance-panel'));
    const selectedTitle=one('#viva-selected .eyebrow');
    selectedTitle.textContent='Objeto selecionado';
    selectedTitle.after(button('Fechar ações','close',()=>{scene.selectedId=null;viva.refresh();}));
    selectedTitle.nextElementSibling.setAttribute('aria-label','Fechar ações');
    viva.onSelection=item=>{
      if(item)itemSelect.value=item.id;
      else itemSelect.value='';
      actions.disabled=!item;
      undoDiscard.disabled=$('undo-discard').disabled;
      for(const b of all('#offering-actions button'))b.dataset.icon=actionIcons[b.dataset.action]||'wand';
    };
    function openInventory(){
      if(!onDesk())return;
      if(document.body.classList.contains('is-stage'))liveMode(false);
      inventory.open=true;
      placeFocus(search);search.select();
    }
    function closeMenu(restore=true){
      if(menu.hidden)return;
      menu.hidden=true;
      if(restore&&menuOrigin?.isConnected)menuOrigin.focus({preventScroll:true});
    }
    function pop(anchor,title,entries){
      menuOrigin=anchor instanceof Element?anchor:document.activeElement;
      const pos=anchor instanceof Element?anchor.getBoundingClientRect():null;
      const label=document.createElement('strong');
      label.textContent=title;
      menu.setAttribute('aria-label',title);
      menu.replaceChildren(label);
      for(const option of entries.filter(Boolean)){
        const [name,icon,run,destructive]=option;
        const node=button(name,icon,()=>{closeMenu();run();});
        node.setAttribute('role','menuitem');
        if(destructive)node.className='danger';
        menu.append(node);
      }
      menu.hidden=false;
      const x=pos?pos.left:anchor.clientX,y=pos?pos.bottom:anchor.clientY;
      menu.style.left=Math.max(6,Math.min(innerWidth-menu.offsetWidth-8,x))+'px';
      menu.style.top=Math.max(6,Math.min(innerHeight-menu.offsetHeight-8,y))+'px';
      menu.scrollTop=0;
      menu.querySelector('button')?.focus({preventScroll:true});
    }
    function command(id,icon,name){
      const node=$(id);
      if(!node||node.disabled||node.hidden)return null;
      return [name||node.textContent,icon,click(id),id==='discard-object'];
    }
    function objectMenu(anchor,item){
      if(!onDesk()||paused())return;
      if(!item){
        pop(anchor,'Altar',[
          ['Abrir inventário','bag',openInventory],
          ['Adicionar vela','candle',()=>viva.add('candle')],
          ['Aparência do altar','settings',()=>{liveMode(false);setOpen(one('.appearance-panel'));}],
          command('undo-discard','undo','Desfazer descarte'),command('capture-altar','download','Salvar mesa em PNG')
        ]);
        return;
      }
      scene.selectedId=item.id;
      if(item.kind==='cauldron')scene.activeCauldron=item.id;
      viva.refresh();
      const use={candle:'Mudar cor',book:'Abrir caderno',tarot:item.faceUp?'Virar para baixo':'Revelar carta',papers:'Trocar cor do papel',ink:item.open?'Fechar tinta':'Abrir tinta'};
      const choices=all('#offering-actions button').map(b=>[b.textContent,b.dataset.icon,()=>b.click()]);
      pop(anchor,item.name,[
        command('use-object','wand',use[item.kind]||'Interagir'),
        command('label-object','edit','Editar rótulo'),command('herb-to-pot','vial','Pôr no caldeirão'),
        command('inspect-tarot','cards','Ver carta'),command('rotate-object','undo','Girar carta'),
        item.kind==='cauldron'&&command('mix-potion','vial','Misturar poção'),
        item.kind==='cauldron'&&command('empty-potion','vial','Esvaziar caldeirão'),
        !$('animal-coat-field').hidden&&['Mudar cor','settings',()=>{liveMode(false);placeFocus($('animal-coat'));}],
        ...choices,command('discard-object','trash','Descartar')
      ]);
    }
    function cardMenu(anchor,node){
      const card=viva.cards.find(c=>c.b===node);
      if(!card)return;
      const {kind,name}=card.spec;
      const pinned=pins.has(kind);
      pop(anchor,name,[
        ['Adicionar à mesa','next',()=>node.click()],
        [pinned?'Remover dos favoritos':'Adicionar aos favoritos','star',()=>{
          if(pinned)pins.delete(kind);else pins.add(kind);
          try{localStorage.setItem('sigillum-pins',JSON.stringify([...pins]));}catch{notify('Favoritos disponíveis nesta sessão.');}
          viva.filter();
        }]
      ]);
    }
    function dragonMenu(anchor){
      const hit=wing.targetAt(anchor);
      if(hit?.type==='pet'){
        wing.pick(hit.id);
        const pet=wing.life.activeDragons(wing.owner).find(entry=>entry.id===hit.id);
        if(!pet)return;
        const commands=[['Ver ficha','eye',()=>$('dragon-pet-details').scrollIntoView({block:'nearest'})]];
        if(!pet.visitUntil){
          if(pet.level>=25)commands.push(['Dar ordem','wand',()=>{
            $('spell-word').value=pet.name+': ';placeFocus($('spell-word'));
          }]);
          commands.push(command('dragon-card','download'),command('dragon-transfer','next'));
        }
        pop(anchor,pet.name,commands);
      }else if(hit?.type==='egg'){
        const egg=wing.life.eggs.find(e=>e.id===hit.id);
        if(egg?.reserve){pop(anchor,'Ovo de '+root.DragonCatalog.find(egg.species).name,[['Coletar ovo','dragon',()=>wing.pickEgg(hit.id)]]);return;}
        wing.pickEgg(hit.id);
        pop(anchor,$('dragon-egg-name').textContent,[command('dragon-place','next'),command('dragon-candle','candle'),command('dragon-candle-clear','undo')]);
      }else{
        pop(anchor,'Ala Dracônica',[
          ['Berçário','candle',()=>wing.setPage('nursery')],['Pátio','dragon',()=>wing.setPage('pets')],
          ['Comedouro','bag',()=>setOpen(one('.dragon-food'))],command('dragon-import','load')
        ]);
      }
    }
    function contextual(node,run){
      let timer,held=false,origin;
      const stop=()=>{clearTimeout(timer);origin=null;};
      node.addEventListener('contextmenu',event=>{
        event.preventDefault();
        if(!held){stop();run(event);}
      });
      node.addEventListener('pointerdown',event=>{
        stop();held=false;
        if(event.pointerType!=='touch'||!event.isPrimary)return;
        origin=event;
        timer=setTimeout(()=>{
          held=true;
          if(node===world)cancelDrag();
          run(event);
        },520);
      });
      node.addEventListener('pointermove',e=>{
        if(origin&&Math.hypot(e.clientX-origin.clientX,e.clientY-origin.clientY)>6)stop();
      });
      for(const type of ['pointerup','pointercancel','pointerleave'])node.addEventListener(type,stop);
      node.addEventListener('click',event=>{
        if(held){event.preventDefault();event.stopImmediatePropagation();held=false;}
      },true);
    }
    contextual(world,e=>objectMenu(e,scene.itemAt(worldPoint(e))));
    contextual(grid,e=>cardMenu(e,e.target.closest('[data-inventory]')));
    contextual($('dragon-world'),dragonMenu);
    contextual($('training-world'),e=>pop(e,'Campo de treino',[
      ['Preparar feitiço','wand',()=>placeFocus($('spell-word'))],command('spell-random','dice'),
      command('rune-keyboard','seal','Lançar modelo'),command('grim-open','book')
    ]));
    $('drawing').addEventListener('contextmenu',e=>{e.preventDefault();if(e.pointerType!=='touch')$('undo').click();});
    world.tabIndex=0;
    document.addEventListener('pointerdown',e=>{if(!menu.contains(e.target))closeMenu(false);},true);
    window.addEventListener('resize',()=>closeMenu(false));
    window.addEventListener('blur',()=>closeMenu(false));
    document.addEventListener('scroll',e=>{if(!menu.contains(e.target))closeMenu(false);},true);
    document.addEventListener('keydown',event=>{
      if(event.defaultPrevented||one('dialog[open]'))return;
      const key=event.key.toLowerCase();
      if(!menu.hidden){
        if(key==='tab'){closeMenu();return;}
        if(key==='escape'){event.preventDefault();closeMenu();return;}
        if(['arrowup','arrowdown','home','end'].includes(key)){
          event.preventDefault();
          const entries=all('#quick-menu button'),i=entries.indexOf(document.activeElement);
          const next=key==='home'?0:key==='end'?entries.length-1:(i+(key==='arrowup'?-1:1)+entries.length)%entries.length;
          entries[next].focus();return;
        }
        if(key!=='enter'&&key!==' ')event.preventDefault();
        return;
      }
      if(event.target.closest('input,select,textarea,[contenteditable=true]'))return;
      if(key==='?'){event.preventDefault();showDialog(help);return;}
      if(state.stage==='idle'||event.repeat)return;
      if(event.altKey&&/^[1-6]$/.test(key)){
        event.preventDefault();liveMode(false);tabs[Number(key)-1].click();return;
      }
      if(event.altKey)return;
      if(event.ctrlKey||event.metaKey){
        if(key==='s'){event.preventDefault();$('save-workspace').click();}
        return;
      }
      if(key==='f10'&&event.shiftKey&&onDesk()){
        event.preventDefault();objectMenu(actions,scene.selected());return;
      }
      if(key==='i'&&onDesk()){event.preventDefault();openInventory();}
      if(key==='g'){event.preventDefault();$('grim-open').click();}
      if(key==='/'){event.preventDefault();liveMode(false);placeFocus($('spell-word'));}
    },true);
    for(const id of ['altar-save-status','viva-status','cast-status']){
      new MutationObserver(()=>notify($(id).textContent)).observe($(id),{childList:true});
    }
    function sync(){
      const idle=state.stage==='idle';
      $('quick-save').hidden=idle;
      $('who').hidden=idle;
      $('who').textContent=state.magist;
      $('candle-color').hidden=!onDesk();
      $('fullscreen').hidden=!onDesk();
      $('reset').hidden=idle;
      autoLine.hidden=idle;
      if(state.mode!==lastMode||state.stage!==lastStage){
        closeMenu(false);
        toast.hidden=true;
        const modeChange=state.mode!==lastMode;
        if(modeChange){onlyPinned=false;viva.filter();gear.open=false;for(const id of ['viva-status','cast-status','magic-status','altar-save-status'])$(id).textContent='';}
        if(idle)preview();
        if(!idle&&state.mode==='ritual'&&(modeChange||state.stage!==lastStage))inventory.open=false;
        if(modeChange||idle||lastStage==='idle')window.scrollTo(0,0);
        $('controls').scrollTop=0;
        lastMode=state.mode;lastStage=state.stage;
        if(!idle&&!onDesk())document.querySelector('.dragon-side').scrollTop=0;
      }
      viva.onSelection(scene.selected());
    }
    viva.refresh();
    return {sync,preview,drawPreview};
  };
})(window);
