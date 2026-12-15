(function(){
  'use strict';
  const M=window.SigillumModel,R=window.SigillumRenderer,G=window.RitualModel,$=id=>document.getElementById(id),motion=matchMedia('(prefers-reduced-motion: reduce)');
  const paper=new window.RitualPaper($('drawing')),scene=new window.RitualScene($('world')),audio=new window.RitualAudio();
  const s={mode:'ritual',stage:'idle',ready:false,model:null,magist:'',pen:0,element:1,time:0,elapsed:0,gnosis:0,gnosisDuration:G.GNOSIS_DURATION,running:false,paused:false,soft:motion.matches,cursor:{x:100,y:100,active:false}};
  const copy={idle:['ANTES DE ABRIR A TINTA','Quem se senta à mesa?','ESCOLHA A SUA CANETA','Toda caneta tem uma história. A próxima é sua.'],formulate:['UM PAPEL EM BRANCO','Escreva o que pretende.','UMA INTENÇÃO, UM PRIMEIRO TRAÇO','Modo privado: a frase não aparece na geração.'],generation:['A PALAVRA MUDA DE FORMA','Siga o primeiro traço.','A INTENÇÃO ENCONTRA A MATRIZ','Este desenho será a referência para a sua mão.'],draw:['ABRA A TINTA. SOLTE A MÃO.','Encontre o essencial.','SIMPLIFIQUE NO SEU PAPEL','A borda fica reservada para o círculo e a palavra.'],sealing:['O LIMITE TAMBÉM É FORMA','Feche a inscrição.','O CÍRCULO E A PALAVRA','A palavra é decorativa. O traço continua sendo seu.'],gnosis:['CINCO MINUTOS AQUI','Presença, sem pressa.','ACOMPANHE O CÍRCULO NO SEU CONFORTO','A pausa respiratória é opcional. Não force o fôlego.'],charged:['A TINTA CINTILA','Uma passagem se abre.','O SIGILO ESTÁ PRONTO PARA PARTIR','Escolha como o papel vai se desfazer.'],element:['O PAPEL NÃO É PERMANENTE','Escolha a passagem.','ESCOLHA UMA DAS OITO VIAS','Na live, as teclas 1–8 escolhem o elemento.'],destruction:['NADA PARA SEGURAR','Deixe o papel partir.','A FORMA ESTÁ SE DESFAZENDO','A mesa fica. O papel passa.'],complete:['O PERCURSO SE COMPLETA','Feitiço concluído!','UM CICLO SE ENCERRA','O desenho e a intenção foram removidos desta sessão.']};
  let raf=0,previous=0,lastRender=0,lastPhase=-1,lastPercent=-1,lastBreath='',pointer=null,keyboardPen=false,live=false,exporting=false,operation=0,resetPaused=false,lastDrawingSound=0;
  const workspace=new window.AltarWorkspace.Workspace(scene);
  let atelier=null,viva=null,altarControls=null,gallery=null,magic=null,wing=null,tablePause=false,labelPause=false,penChosen=false;
  function duration(){const value=Number($('gnosis-duration').value);return G.GNOSIS_DURATIONS.includes(value)?value:G.GNOSIS_DURATION;}
  function timeLabel(milliseconds){const seconds=Math.ceil(Math.max(0,milliseconds)/1000);return String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');}
  function updateDuration(){if(s.running&&s.stage==='gnosis')return;s.gnosisDuration=duration();const label=timeLabel(s.gnosisDuration);$('start-gnosis').textContent='INICIAR GNOSE · '+label;$('breath-time').textContent=label;if(s.stage==='gnosis'){$('console-kicker').textContent='TEMPO DE GNOSE / '+label;$('screen-count').textContent=label;}stageButton();}
  function announce(text){$('announcement').textContent=text;}
  function meter(p){const n=Math.round(G.clamp(p)*100);if(n===lastPercent)return;lastPercent=n;$('progress-fill').style.width=n+'%';$('phase-progress').setAttribute('aria-valuenow',String(n));}
  function updatePaper(stage=s.stage,p=1){paper.compose(stage,p);if(s.mode==='ritual'&&s.stage!=='idle')scene.paperColor=paper.color;scene.setPaper(paper.canvas);}
  function stageButton(){
    if(s.mode!=='ritual'){$('stage-action').textContent='VOLTAR AO SIGILLUM';$('stage-action').disabled=false;return;}
    const labels={idle:'ESCOLHER NOME E CANETA',formulate:'ESCREVER UMA INTENÇÃO',generation:'IR PARA O PAPEL',draw:'FINALIZAR SIGILO',sealing:'INSCREVENDO A PALAVRA…',gnosis:s.running?'GNOSE EM CURSO · P PARA PAUSAR':'INICIAR GNOSE · 05:00',charged:'A TINTA CINTILA…',element:'DESTRUIR POR '+G.ELEMENTS[s.element].name.toLocaleUpperCase('pt-BR'),destruction:'O PAPEL ESTÁ PARTINDO…',complete:'FAZER OUTRO SIGILO'};
    if(s.stage==='gnosis'&&!s.running)labels.gnosis='INICIAR GNOSE · '+timeLabel(duration());$('stage-action').textContent=labels[s.stage];$('stage-action').disabled=s.paused||['sealing','charged','destruction'].includes(s.stage)||(s.stage==='draw'&&!paper.hasInk())||(s.stage==='gnosis'&&s.running);
  }
  function privacy(){const privateMode=$('private-mode').checked;$('intention').type=privateMode?'password':'text';$('privacy-badge').textContent=privateMode?'INTENÇÃO PRIVADA':'INTENÇÃO VISÍVEL';$('privacy-badge').classList.toggle('public',!privateMode);if(s.stage==='generation')generationText();$('privacy-note').textContent=privateMode?'A frase e as letras ficam ocultas. O sigilo continua visível.':'A frase e a redução ficam visíveis para quem acompanha a tela.';}
  function generationText(){
    const hidden=$('private-mode').checked;$('sequence-title').textContent=hidden?'PROCESSO EM CAMPO FECHADO':'LETRAS / CICLO DE OITO';$('sequence').textContent=hidden?'•••  →  ◈':s.model?.letters.join(' ')||'';$('matrix-note').textContent=hidden?'A INTENÇÃO PERMANECE COM VOCÊ.':s.model?.numbers.join(' · ')||'';$('generation-privacy').textContent=hidden?'A intenção e a sequência de letras estão ocultas.':'Modo público: as letras da redução estão visíveis.';
  }
  function updateUI(){
    document.body.dataset.stage=s.stage;const text=copy[s.stage];$('console-kicker').textContent=text[0];$('console-title').textContent=text[1];$('screen-label').textContent=text[2];$('screen-hint').textContent=text[3];
    G.STAGES.forEach(stage=>{$('panel-'+stage).hidden=stage!==s.stage;});$('drawing').hidden=s.stage!=='draw';$('breath-hud').hidden=s.stage!=='gnosis';$('completion-overlay').hidden=s.stage!=='complete';$('export-panel').hidden=!['gnosis','charged','element'].includes(s.stage);
    $('pause').disabled=['idle','formulate','complete'].includes(s.stage);$('pause').textContent=s.paused?'CONTINUAR':'PAUSAR';$('pause-overlay').hidden=!s.paused;
    const step=G.stageIndex(s.stage);document.querySelectorAll('.journey li').forEach((li,i)=>{li.classList.toggle('current',step===i);li.classList.toggle('done',step>i);if(step===i)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');});
    $('screen-count').textContent=s.stage==='gnosis'?'05:00':s.stage==='idle'?'08 + ?':String(Math.min(4,step+1)).padStart(2,'0')+' / 04';
    lastPercent=-1;meter(s.stage==='complete'?1:0);if(s.stage==='element')selectElement(s.element,true);if(s.stage==='gnosis')updateDuration();stageButton();applyDeskMode();announce(text[1]);
  }
  function applyDeskMode(){
    const entered=s.stage!=='idle'&&Boolean(workspace.current);
    const free=s.mode!=='ritual';
    document.body.dataset.mode=free?'table':'ritual';
    document.body.dataset.altar=s.mode;
    $('altar-tabs').hidden=!entered;
    $('altar-tools').hidden=!entered;
    $('training-panel').hidden=s.mode!=='training';
    $('dragon-wing').hidden=s.mode!=='dragons';
    $('magic-toolbar').hidden=!entered;

    $('zoom-sigil').hidden=!gallery?.sigilVisible;
    if($('viva-inventory'))$('viva-inventory').hidden=!entered;
    $('panel-table').hidden=!free;
    if(free){
      G.STAGES.forEach(stage=>$('panel-'+stage).hidden=true);
      for(const id of ['drawing','breath-hud','completion-overlay','pause-overlay','export-panel'])$(id).hidden=true;
      const info=window.AltarWorkspace.ALTARS.find(altar=>altar.id===s.mode)||{name:s.mode==='dragons'?'Ala Dracônica':'Campo de treino',guide:''};
      $('console-kicker').textContent='';$('console-title').textContent=info.name;
      $('screen-label').textContent='';$('screen-hint').textContent=info.guide;$('screen-count').textContent='';$('altar-guide').textContent='';
      $('progress-fill').style.width='0%';
    }
    $('pause').disabled=free||['idle','formulate','complete'].includes(s.stage);
    viva?.modeChanged(s.mode);altarControls?.sync(s.mode);candleLabel();stageButton();
    atelier?.sync();
  }
  function switchDesk(mode){
    if(mode===s.mode||s.stage==='idle'||(!['training','dragons'].includes(mode)&&!workspace.rooms[mode]))return;
    endDrawing();scene.endDrag(true);deskPointer=null;
    if(s.mode==='ritual'){tablePause=s.paused;s.paused=true;audio.stop();}
    if(mode==='ritual'){s.paused=tablePause;previous=0;}
    if(!['training','dragons'].includes(mode))workspace.switchTo(mode);
    else{workspace.capture();scene.clearMotion();if(live)liveMode(false);}
    s.mode=mode;magic?.switchMode();refreshAltarPaper();updateUI();viva?.refresh();
    if(mode==='dragons')wing?.refresh(true);
    announce(window.AltarWorkspace.ALTARS.find(altar=>altar.id===mode)?.name||(mode==='dragons'?'Ala Dracônica':'Campo de treino'));
  }
  function refreshAltarPaper(){
    if(s.mode!=='ritual'||!workspace.current)return;
    const choice=G.PAPERS.find(p=>p.id===workspace.current.settings.paper);
    paper.color=choice.color;$('paper-color').value=choice.id;
    updatePaper(s.stage,s.stage==='sealing'?G.clamp(s.elapsed/2600):1);
  }
  function choosePaper(choice){
    if(!choice)return;
    if(workspace.current)workspace.current.settings.paper=choice.id;
    scene.paperColor=choice.color;
    scene.paperPaletteIndex=G.PAPERS.findIndex(p=>p.id===choice.id);
    refreshAltarPaper();altarControls?.sync(s.mode);
  }
  function pauseForDialog(open){
    if(open){labelPause=s.paused;s.paused=true;endDrawing();audio.stop();}
    else{s.paused=labelPause||(document.hidden&&s.stage!=='idle');previous=0;}
    if(s.mode==='ritual')updateUI();
  }
  function loadAltars(data){
    endDrawing();scene.clearMotion();deskPointer=null;clearIntention();
    $('spell-word').value='';$('presence-warning').hidden=true;
    for(const key of ['cast-status','magic-status','dragon-status','viva-status'])$(key).textContent='';
    magic?.training.clear();
    scene.gore=false;$('gore-effects').checked=false;
    s.stage='idle';s.mode=data.active;s.magist=data.name;s.paused=s.mode!=='ritual';
    s.running=false;s.gnosis=0;s.elapsed=0;tablePause=false;
    $('magist').value=data.name;penChosen=true;selectPen(data.pen);
    workspace.rooms=data.rooms;workspace.activate(data.active);
    magic?.restore(data.magic);if(data.training)s.mode='training';if(data.dragonActive)s.mode='dragons';
    wing?.setOwner(data.name,data.draconic||null);magic?.switchMode();
    if(s.mode==='dragons'&&wing?.life.dragons.length)wing.setPage('pets');
    refreshAltarPaper();transition('formulate');viva.refresh();
  }
  function drawingControls(){
    $('undo').disabled=!paper.history.length;$('redo').disabled=!paper.future.length;$('clear-drawing').disabled=!paper.hasInk();$('finish-drawing').disabled=!paper.hasInk();stageButton();
  }
  function endDrawing(){if(paper.draft){paper.end();if(s.stage==='draw'){updatePaper();drawingControls();}}pointer=null;keyboardPen=false;}
  function clearIntention(){
    operation++;s.model=null;paper.clear();scene.forget();$('intention').value='';$('sequence').textContent='';$('matrix-note').textContent='';$('revealed-word').textContent='';$('form-error').hidden=true;
  }
  function transition(next){
    if(!G.canTransition(s.stage,next))return false;endDrawing();audio.stop();s.stage=next;s.elapsed=0;lastPhase=-1;lastBreath='';
    if(next==='draw'){paper.setReference(s.model,{phase:4,progress:1},true);updatePaper();audio.noise(.38,1400,.06);}
    if(next==='sealing'){paper.word=G.chooseWord();$('revealed-word').textContent=paper.word;audio.tone(392,.8,'triangle',.2,587);}
    if(next==='gnosis'){s.gnosis=0;s.running=false;s.gnosisDuration=duration();$('start-gnosis').disabled=false;$('gnosis-duration').disabled=false;$('breath-mode').disabled=false;updatePaper();}
    if(next==='destruction'){scene.soft=s.soft;scene.startDestruction(s.element);$('destruction-copy').textContent=G.ELEMENTS[s.element].description;audio.noise(.9,500,.18);}
    if(next==='complete'){clearIntention();$('completion-name').textContent='PARABÉNS, '+s.magist.toLocaleUpperCase('pt-BR')+'!';$('congratulations').textContent=`Parabéns, ${s.magist}! Feitiço concluído com sucesso!`;audio.tone(262,1.8,'triangle',.17);audio.tone(330,1.6,'triangle',.12);audio.tone(392,2,'triangle',.12);}
    if(!['destruction','complete','sealing'].includes(next))audio.cue('step');updateUI();
    if(next==='draw'){drawingControls();if(!live)$('drawing').focus({preventScroll:true});}return true;
  }
  function selectPen(index){s.pen=index;s.element=index;scene.setPen(index);document.querySelectorAll('.pen-card[data-pen]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));$('pen-description').textContent=G.PENS[index].name+' / '+G.ELEMENTS[index].name+'. '+G.PENS[index].detail;altarControls?.selectPen(index);magic?.setTheme(index);atelier?.preview();audio.cue('confirm');}
  G.PENS.forEach((pen,index)=>{const b=document.createElement('button');b.type='button';b.className='pen-card';b.dataset.pen=String(index);b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',`${pen.name}, elemento ${G.ELEMENTS[index].name}`);const c=document.createElement('canvas');c.width=48;c.height=120;c.setAttribute('aria-hidden','true');window.RitualGraphics.pen(c,index);const span=document.createElement('span');span.textContent=G.ELEMENTS[index].name.toLocaleUpperCase('pt-BR');b.append(c,span);b.addEventListener('click',()=>{if(s.stage==='idle'){penChosen=true;selectPen(index);$('setup-error').hidden=true;}});$('pens').append(b);});
  {const b=document.createElement('button');b.type='button';b.disabled=true;b.className='pen-card';b.setAttribute('aria-label','Caneta misteriosa bloqueada. Em breve.');b.title='Em breve';const c=document.createElement('canvas');c.width=48;c.height=120;window.RitualGraphics.pen(c,8,true);const span=document.createElement('span');span.textContent='EM BREVE';b.append(c,span);$('pens').append(b);}
  G.ELEMENTS.forEach((e,index)=>{
    const button=document.createElement('button');button.type='button';button.className='element-button';button.setAttribute('aria-pressed','false');button.setAttribute('aria-label',`${index+1}. ${e.name}: ${e.action}`);const img=document.createElement('img');img.src='assets/runas/'+e.id+'.svg';img.alt='';const span=document.createElement('span');span.textContent=e.name.toLocaleUpperCase('pt-BR');button.append(img,span);button.addEventListener('click',()=>{if(s.stage==='element'&&!s.paused)selectElement(index);});$('elements').append(button);
    const stamp=document.createElement('button');stamp.type='button';stamp.className='rune-tool';stamp.dataset.rune=String(index);stamp.setAttribute('aria-pressed','false');stamp.setAttribute('aria-label','Carimbar runa de '+e.name);stamp.append(img.cloneNode(),span.cloneNode(true));stamp.addEventListener('click',()=>{endDrawing();paper.rune=index;selectTool('rune');});$('rune-tools').append(stamp);
  });
  G.PAPERS.forEach(p=>{const option=document.createElement('option');option.value=p.id;option.textContent=p.name;$('paper-color').append(option);});
  function selectElement(index,silent=false){s.element=index;const e=G.ELEMENTS[index];document.querySelectorAll('.element-button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));$('element-title').textContent=(e.name+' / '+e.action).toLocaleUpperCase('pt-BR');$('element-description').textContent=e.description;$('destroy').textContent='DESTRUIR POR '+e.name.toLocaleUpperCase('pt-BR');if(s.stage==='element'){$('screen-label').textContent=(e.name+' / '+e.action).toLocaleUpperCase('pt-BR');$('screen-count').textContent=String(index+1).padStart(2,'0')+' / 08';}stageButton();if(!silent)audio.tone([262,294,330,349,392,440,494,523][index],.2,'triangle',.16);}
  $('setup-form').addEventListener('submit',event=>{event.preventDefault();if(!s.ready||s.stage!=='idle')return;const name=$('magist').value.replace(/\p{Cc}/gu,'').trim();if(!name){$('setup-error').textContent='Como chamamos o magista?';$('setup-error').hidden=false;$('magist').focus();return;}if(!penChosen){$('setup-error').textContent='Escolha uma caneta para abrir os altares.';$('setup-error').hidden=false;document.querySelector('[data-pen]').focus();return;}s.magist=name;$('setup-error').hidden=true;if(!workspace.current){workspace.start(altarControls.settings());}else{workspace.current.settings=altarControls.settings();workspace.applyStyle();const candle=scene.item('candle');if(candle)candle.color=workspace.current.settings.candle;}refreshAltarPaper();transition('formulate');if(!live)$('intention').focus();});
  $('private-mode').addEventListener('change',privacy);$('change-pen').addEventListener('click',()=>{altarControls.syncSetup();transition('idle');});
  $('ritual-form').addEventListener('submit',event=>{
    event.preventDefault();if(s.stage!=='formulate'||!s.ready)return;
    try{magic?.resolveWithoutFusion();s.model=M.build($('intention').value,'SIGILOS',{removeVowels:$('vowels').checked});operation++;$('form-error').hidden=true;audio.unlock();transition('generation');if(innerWidth<900&&!live)$('screen').scrollIntoView({behavior:s.soft?'auto':'smooth',block:'center'});generationText();}
    catch(error){$('form-error').textContent=error.message;$('form-error').hidden=false;$('intention').focus();}
  });
  $('skip-generation').addEventListener('click',()=>{if(s.stage==='generation'&&!s.paused)transition('draw');});
  function selectTool(tool){endDrawing();paper.tool=tool;document.querySelectorAll('[data-tool]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tool===tool)));document.querySelectorAll('[data-rune]').forEach(b=>b.setAttribute('aria-pressed',String(tool==='rune'&&Number(b.dataset.rune)===paper.rune)));$('drawing-note').textContent=tool==='rune'?'Clique no papel para carimbar a runa.':'A borda fica reservada para o círculo e a palavra.';audio.cue('confirm');if(s.stage==='draw'&&innerWidth<900&&!live)$('screen').scrollIntoView({behavior:'auto',block:'center'});}
  document.querySelectorAll('[data-tool]').forEach(b=>b.addEventListener('click',()=>selectTool(b.dataset.tool)));
  $('paper-grid').addEventListener('change',()=>{paper.grid=$('paper-grid').value;updatePaper();});$('paper-color').addEventListener('change',()=>choosePaper(G.PAPERS.find(p=>p.id===$('paper-color').value)));$('reference').addEventListener('change',()=>{paper.showReference=$('reference').checked;updatePaper();});$('brush').addEventListener('input',()=>{paper.width=Number($('brush').value);$('brush-value').textContent=paper.width+' PX';});$('rune-size').addEventListener('change',()=>paper.stampSize=Number($('rune-size').value));$('rune-rotation').addEventListener('change',()=>paper.rotation=Number($('rune-rotation').value));
  const world=$('world');let deskPointer=null;
  world.setAttribute('aria-describedby','desk-help');
  function worldPoint(event){const box=world.getBoundingClientRect(),cover=getComputedStyle(world).objectFit==='cover';if(cover){const scale=Math.max(box.width/640,box.height/360);return {x:(event.clientX-box.left-(box.width-640*scale)/2)/scale,y:(event.clientY-box.top-(box.height-360*scale)/2)/scale};}return {x:(event.clientX-box.left)/box.width*640,y:(event.clientY-box.top)/box.height*360};}
  function candleLabel(){const name=window.RitualGraphics.CANDLES[scene.candleColor].name;$('candle-color').textContent='VELA: '+name;return name;}
  function deskResult(result){if(!result)return;if(wing?.owner){wing.unsaved=true;wing.syncUnload();}viva?.handleResult(result);if(result.clicked)candleLabel();$('desk-help').textContent=scene.notice||result.name+(result.moved?' reposicionado.':' reage ao toque.');audio.cue('confirm');announce($('desk-help').textContent);}
  world.addEventListener('pointerdown',event=>{
    if(!s.ready||s.stage==='idle'||(s.paused&&s.mode==='ritual')||event.button!==0||deskPointer!==null)return;
    const point=worldPoint(event);
    if(point.x<68&&point.y>273&&magic){magic.cast('Ressonância');return;}
    if(point.y>=28&&point.y<=57&&point.x>=42&&point.x<=171){switchDesk('ritual');return;}
    if(scene.trashAt(point)){scene.discardSelected();return;}
    if(s.mode!=='ritual'&&point.y>=313&&point.y<=342&&point.x>=206&&point.x<=434){if(live)liveMode(false);$('table-inscription').closest('details').open=true;$('table-inscription').focus();$('table-inscription').select();return;}
    scene.notice='';const id=scene.beginDrag(point);if(!id)return;viva?.refresh();event.preventDefault();deskPointer=event.pointerId;world.setPointerCapture(deskPointer);world.style.cursor='grabbing';
  });
  world.addEventListener('pointermove',event=>{const point=worldPoint(event);if(deskPointer===event.pointerId)scene.dragTo(point);else if(deskPointer===null)world.style.cursor=scene.trashAt(point)?'pointer':scene.itemAt(point)?'grab':'default';});
  function endDesk(event){if(deskPointer!==event.pointerId)return;const result=scene.endDrag(event.type!=='pointerup');deskPointer=null;world.style.cursor='grab';deskResult(result);}
  for(const type of ['pointerup','pointercancel','lostpointercapture'])world.addEventListener(type,endDesk);
  $('desk-item').addEventListener('change',()=>{scene.selectedId=$('desk-item').value;viva?.refresh();});
  $('candle-color').addEventListener('click',()=>{scene.cycleCandle();candleLabel();announce('Cor da vela: '+window.RitualGraphics.CANDLES[scene.candleColor].name);audio.cue('confirm');});
  document.querySelectorAll('[data-desk-dx]').forEach(button=>button.addEventListener('click',()=>{if(s.paused&&s.mode==='ritual')return;const item=scene.item($('desk-item').value);if(!item)return;scene.selectedId=item.id;scene.nudgeItem(item.id,Number(button.dataset.deskDx),Number(button.dataset.deskDy));deskResult({id:item.id,name:item.name,moved:true});}));
  $('reset-desk').addEventListener('click',()=>{scene.resetItems();deskPointer=null;$('desk-help').textContent='Objetos nas posições iniciais. A cor da vela foi preservada.';announce($('desk-help').textContent);});
  function locate(e){const b=$('drawing').getBoundingClientRect();return G.point((e.clientX-b.left)/b.width*200,(e.clientY-b.top)/b.height*200);}
  $('drawing').addEventListener('pointerdown',event=>{if(event.button!==0||s.mode!=='ritual'||s.stage!=='draw'||s.paused||pointer!==null)return;event.preventDefault();$('drawing').focus({preventScroll:true});s.cursor.active=false;if(paper.begin(locate(event))){pointer=event.pointerId;$('drawing').setPointerCapture(pointer);audio.cue('draw');}});
  $('drawing').addEventListener('pointermove',event=>{if(pointer!==event.pointerId||s.paused)return;const events=event.getCoalescedEvents?.();for(const e of events?.length?events:[event])paper.move(locate(e));if(performance.now()-lastDrawingSound>150){audio.tone(150,.025,'triangle',.045,100);lastDrawingSound=performance.now();}});
  for(const type of ['pointerup','pointercancel','lostpointercapture'])$('drawing').addEventListener(type,endDrawing);
  function history(action){if(s.stage!=='draw'||s.paused)return;endDrawing();paper[action]();updatePaper();drawingControls();audio.cue('undo');}
  $('undo').addEventListener('click',()=>history('undo'));$('redo').addEventListener('click',()=>history('redo'));$('clear-drawing').addEventListener('click',()=>{history('eraseAll');announce('Papel limpo. Desfazer recupera o desenho.');});
  function finishDrawing(){endDrawing();if(s.stage==='draw'&&!s.paused&&paper.hasInk())transition('sealing');}
  $('finish-drawing').addEventListener('click',finishDrawing);
  function startGnosis(){if(s.stage!=='gnosis'||s.running||s.paused)return;audio.unlock();s.gnosisDuration=duration();s.running=true;s.gnosis=0;lastBreath='';$('start-gnosis').disabled=true;$('start-gnosis').textContent='GNOSE EM CURSO';$('gnosis-duration').disabled=true;$('breath-mode').disabled=true;$('gnosis-note').textContent='Tempo ativo: '+timeLabel(s.gnosisDuration)+'. Você pode pausar quando quiser.';stageButton();announce('Gnose iniciada. Duração '+timeLabel(s.gnosisDuration)+'. Respire no seu conforto.');}
  $('gnosis-duration').addEventListener('change',updateDuration);
  $('start-gnosis').addEventListener('click',startGnosis);$('observe-only').addEventListener('click',()=>{if(s.running){announce('Pause para alterar o guia.');return;}$('breath-mode').value='free';startGnosis();});
  $('breath-mode').addEventListener('change',()=>{lastBreath='';});
  function destroy(){if(s.stage==='element'&&!s.paused){audio.unlock();transition('destruction');}}$('destroy').addEventListener('click',destroy);
  function pause(value){if(s.mode!=='ritual')return;scene.endDrag(true);deskPointer=null;if(['idle','formulate','complete'].includes(s.stage))return;endDrawing();s.paused=value;audio.stop();$('pause').textContent=value?'CONTINUAR':'PAUSAR';$('pause-overlay').hidden=!value;stageButton();announce(value?'Ritual em pausa.':'Ritual retomado.');if(value)$('resume').focus({preventScroll:true});}
  $('pause').addEventListener('click',()=>pause(!s.paused));$('resume').addEventListener('click',()=>{pause(false);audio.unlock();});
  function liveMode(value){if(value&&(s.stage==='idle'||['dragons','training'].includes(s.mode)))return;live=value;document.body.classList.toggle('is-stage',value);$('stage-mode').setAttribute('aria-pressed',String(value));$('stage-mode').textContent=value?'SAIR DA LIVE':'MODO LIVE';$('leave-stage').hidden=!value;$('stage-controls').hidden=!value;stageButton();if(value)scrollTo(0,0);}
  $('stage-mode').addEventListener('click',()=>liveMode(!live));$('leave-stage').addEventListener('click',()=>liveMode(false));
  $('stage-action').addEventListener('click',()=>{if(s.mode!=='ritual'){switchDesk('ritual');return;}if(['idle','formulate'].includes(s.stage)){liveMode(false);$(s.stage==='idle'?'magist':'intention').focus();}else if(s.stage==='generation')transition('draw');else if(s.stage==='draw')finishDrawing();else if(s.stage==='gnosis')startGnosis();else if(s.stage==='element')destroy();else if(s.stage==='complete')another();});
  $('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else{liveMode(true);await document.documentElement.requestFullscreen();}}catch{announce('Tela cheia indisponível. O modo live continua disponível.');}});
  async function sound(){const next=!audio.enabled;if(next&&!await audio.unlock()){announce('Áudio indisponível. O jogo continua sem som.');return;}audio.setEnabled(next);$('sound').textContent=next?'SOM ON':'SOM OFF';$('sound').setAttribute('aria-pressed',String(next));if(next)audio.cue('confirm');}
  $('sound').addEventListener('click',sound);$('volume').addEventListener('input',()=>audio.setVolume(Number($('volume').value)/100));$('ambient').addEventListener('change',()=>{audio.ambient=$('ambient').checked;audio.stop();});
  function soft(value){s.soft=value;$('dragon-soft').checked=value;$('soft-effects').checked=value;$('training-soft').checked=value;document.body.classList.toggle('soft-effects',value);}$('soft-effects').addEventListener('change',()=>soft($('soft-effects').checked));$('training-soft').addEventListener('change',()=>soft($('training-soft').checked));motion.addEventListener('change',e=>soft(e.matches));
  function another(){if(s.mode!=='ritual'){workspace.switchTo('ritual');s.mode='ritual';}clearIntention();s.paused=false;s.running=false;s.gnosis=0;paper.tool='pen';selectTool('pen');if(s.stage==='complete'){transition('formulate');updatePaper('idle');}else{s.stage='idle';s.elapsed=0;updatePaper('idle');updateUI();}liveMode(false);$(s.stage==='idle'?'magist':'intention').focus({preventScroll:true});}
  $('new-ritual').addEventListener('click',another);
  $('reset').addEventListener('click',()=>{if(s.mode!=='ritual')switchDesk('ritual');if(['idle','formulate','complete'].includes(s.stage)){s.stage='idle';another();return;}resetPaused=s.paused;pause(true);$('reset-dialog').showModal();$('cancel-reset').focus();});
  $('cancel-reset').addEventListener('click',()=>{$('reset-dialog').close();pause(resetPaused);});$('confirm-reset').addEventListener('click',()=>{$('reset-dialog').close();s.stage='idle';another();});$('reset-dialog').addEventListener('cancel',()=>pause(resetPaused));
  $('download').addEventListener('click',async()=>{
    if(!['gnosis','charged','element'].includes(s.stage)||exporting)return;exporting=true;$('download').disabled=true;const token=operation;
    try{const [w,h]=M.FORMATS[$('export-ratio').value],palette=$('export-palette').value,c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d'),size=Math.floor(Math.min(w,h)*.8);let source;
      if(palette==='paper'){source=paper.compose('gnosis',1,{stable:true});}else{ctx.fillStyle=palette==='dark'?'#000':'#fff';ctx.fillRect(0,0,w,h);source=paper.inscription();const cx=source.getContext('2d');cx.globalCompositeOperation='source-in';cx.fillStyle=palette==='dark'?'#fff':'#000';cx.fillRect(0,0,200,200);}
      ctx.imageSmoothingEnabled=false;ctx.drawImage(source,Math.floor((w-size)/2),Math.floor((h-size)/2),size,size);const blob=await new Promise(resolve=>c.toBlob(resolve,'image/png'));if(!blob)throw new Error('Não foi possível preparar a imagem.');if(token!==operation)return;
      const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`Sigillum-${w}x${h}-${palette}.png`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);$('export-note').textContent=`PNG preparado: ${w} × ${h}. Sem a intenção.`;
    }catch(error){$('export-note').textContent=error.message;}finally{exporting=false;$('download').disabled=false;}
  });
  function inputTarget(e){return e?.matches('input,textarea,select,[contenteditable=true]');}
  document.addEventListener('keydown',event=>{
    if(event.defaultPrevented||document.querySelector('dialog[open]')||inputTarget(event.target)||event.altKey)return;const key=event.key.toLowerCase();
    if(s.stage==='draw'&&document.activeElement===$('drawing')&&!s.paused){
      if(['arrowup','arrowdown','arrowleft','arrowright'].includes(key)){event.preventDefault();const step=event.shiftKey?10:3;s.cursor.active=true;const q=paper.limited({x:s.cursor.x+(key==='arrowright'?step:key==='arrowleft'?-step:0),y:s.cursor.y+(key==='arrowdown'?step:key==='arrowup'?-step:0)});s.cursor.x=q.x;s.cursor.y=q.y;if(keyboardPen){paper.move(q);}return;}
      if(key===' '){event.preventDefault();if(!event.repeat){s.cursor.active=true;keyboardPen=paper.begin(s.cursor);}return;}
    }
    if(event.ctrlKey||event.metaKey){if(s.stage==='draw'&&key==='z'){event.preventDefault();history(event.shiftKey?'redo':'undo');}return;}
    if(event.repeat)return;if(key==='f'){event.preventDefault();liveMode(!live);}if(key==='m'){event.preventDefault();sound();}if(key==='p'){event.preventDefault();pause(!s.paused);}if(key==='escape'){if(live)liveMode(false);else pause(!s.paused);}if(key==='e'&&s.stage==='draw')selectTool(paper.tool==='eraser'?'pen':'eraser');if(s.stage==='element'&&/^[1-8]$/.test(key)&&!s.paused)selectElement(Number(key)-1);
  });
  document.addEventListener('keyup',e=>{if(e.key===' '&&keyboardPen)endDrawing();});window.addEventListener('blur',()=>{endDrawing();if(deskPointer!==null){scene.endDrag(true);deskPointer=null;}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){pause(true);cancelAnimationFrame(raf);raf=0;audio.suspend();}else if(s.ready&&!raf){previous=0;raf=requestAnimationFrame(frame);}});
  window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);raf=0;audio.suspend();clearIntention();if(workspace.current&&s.mode!=='ritual')workspace.switchTo('ritual');s.mode='ritual';s.stage='idle';s.paused=false;s.running=false;updateUI();});window.addEventListener('pageshow',()=>{if(s.ready&&!raf&&!document.hidden){previous=0;raf=requestAnimationFrame(frame);}});
  function frame(now){
    if(document.hidden){raf=0;return;}raf=requestAnimationFrame(frame);
    if(s.stage==='idle'&&!document.querySelector('.setup-appearance').open){previous=now;return;}const dt=previous?Math.max(0,now-previous):0;previous=now;
    if(!s.paused||s.mode!=='ritual')s.time+=dt;
    if(!s.paused&&s.mode==='ritual'){s.elapsed+=dt;
      if(s.stage==='generation'){
        const t=G.clamp(s.elapsed/G.GENERATION_DURATION),construction=M.timeline(t*6799);meter(t);if(s.elapsed>=G.GENERATION_DURATION){transition('draw');drawingControls();}
        else{paper.setReference(s.model,construction,$('private-mode').checked);updatePaper('generation');if(lastPhase!==construction.phase){lastPhase=construction.phase;$('screen-label').textContent=M.PHASES[construction.phase].title.toLocaleUpperCase('pt-BR');$('screen-count').textContent=String(construction.phase+1).padStart(2,'0')+' / 05';audio.cue('confirm');}}
      }else if(s.stage==='sealing'){const t=G.clamp(s.elapsed/2600);meter(t);updatePaper('sealing',t);if(t>=1)transition('gnosis');}
      else if(s.stage==='gnosis'){
        if(s.running)s.gnosis=Math.min(s.gnosisDuration,s.gnosis+dt);const label=timeLabel(s.gnosisDuration-s.gnosis);$('breath-time').textContent=label;$('screen-count').textContent=label;meter(s.gnosis/s.gnosisDuration);
        const b=G.breathAt(s.gnosis,$('breath-mode').value);$('breath-label').textContent=s.running?b.label:'PREPARE-SE NO SEU RITMO';$('breath-count').textContent=s.running?String(b.remaining):'✦';
        if(s.running&&lastBreath!==b.label){lastBreath=b.label;announce(b.label.startsWith('PAUSA')?'Pausa suave opcional. Você pode continuar respirando.':b.label);if(audio.ambient)audio.tone(b.label==='INSPIRE'?262:b.label==='SOLTE'?196:294,.8,'triangle',.12);}
        if(s.gnosis>=s.gnosisDuration)transition('charged');
      }else if(s.stage==='charged'){meter(s.elapsed/1800);if(s.elapsed>=1800)transition('element');}
      else if(s.stage==='destruction'){const p=s.elapsed/G.ELEMENTS[s.element].duration;meter(p);audio.pulse('destruction',s.elapsed,s.element,true);if(p>=1)transition('complete');}
    }
    if(now-lastRender<33)return;lastRender=now;
    if(paper.setInkColor(window.VivaData.inkColor(s.time))&&s.mode==='ritual'&&!['generation','destruction','complete','sealing'].includes(s.stage))updatePaper();
    viva?.tick(s.time);
    if(!['training','dragons'].includes(s.mode))scene.render({stage:s.mode!=='ritual'?'free':s.stage,time:s.time,elapsed:s.elapsed,soft:s.soft,element:s.element,cursor:s.cursor,gnosis:s.gnosis,breathMode:$('breath-mode').value,vision:$('vision').value,progress:s.stage==='destruction'?G.clamp(s.elapsed/G.ELEMENTS[s.element].duration):s.stage==='charged'?G.clamp(s.elapsed/1800):0});
    if(s.stage!=='idle')magic?.refresh(s.time,s.soft);else if(document.querySelector('.setup-appearance').open)atelier?.drawPreview();
  }
  selectPen(0);document.querySelector('[data-pen="0"]').setAttribute('aria-pressed','false');privacy();updateUI();soft(motion.matches);
  Promise.all([...document.querySelectorAll('[id^=texture-]')].map(img=>img.decode()).concat([R.loadAssets(),scene.load(),paper.load(),document.fonts.load('400 16px "Source Code Pro"'),document.fonts.load('600 16px "Source Code Pro"'),document.fonts.load('16px "STIX Two Math"'),document.fonts.ready])).then(()=>{
    scene.prepare();
    viva=new window.VivaControls(scene,paper,audio,{
      state:()=>s,mode:switchDesk,paperColor:choosePaper,openBook:()=>altarControls.openBook(),
      septagram:()=>{if(s.stage==='draw'&&s.mode==='ritual'&&!s.paused){endDrawing();paper.addSeptagram();updatePaper();drawingControls();audio.cue('confirm');}},
      labelPause:pauseForDialog
    });
    altarControls=new window.AltarControls(workspace,{
      switchTo:switchDesk,refreshPaper:refreshAltarPaper,dialogPause:pauseForDialog,
      profile:()=>({name:s.magist,pen:s.pen}),
      status:message=>$(s.stage==='idle'?'setup-save-status':'altar-save-status').textContent=message,
      load:data=>{loadAltars(data);for(const room of Object.values(workspace.rooms))for(const item of room.items)if(item.kind.startsWith('bottle-'))viva.labels.rebuild(item);},
      saved:()=>wing?.noteManualSave(),
      restore:()=>{
        const id=s.mode,room=workspace.current;
        endDrawing();scene.clearMotion();deskPointer=null;
        room.items=[];room.discarded=[];room.deck=window.VivaData.shuffleDeck();room.serial=0;room.usedCards=0;
        workspace.mountDefault(id);viva.refresh();altarControls.sync(id);scene.emit('Montagem inicial restaurada.');
      }
    });
    scene.onBook=()=>altarControls.openBook();
    window.PropInteractions.setRunes(paper.runes);
    scene.onPropSound=cue=>window.PropInteractions.sound(audio,cue);
    gallery=new window.AltarGallery(scene,paper,viva,{
      mode:()=>s.mode,stage:()=>s.stage,pause:pauseForDialog,
      settings:()=>workspace.current?.settings,
    });
    viva.gallery=gallery;
    magic=new window.MagicEngine(scene,workspace,paper,audio,{mode:()=>s.mode,author:()=>s.magist,stage:()=>s.stage,label:()=>viva.labels});
    scene.magic=magic;
    workspace.magicSnapshot=()=>({...magic.state(),training:s.mode==='training'});
    wing=new window.DragonWing(scene,paper,{mode:()=>s.mode,snapshot:()=>workspace.serialize({name:s.magist,pen:s.pen}),soft:value=>soft(value),load:raw=>{loadAltars(window.AltarWorkspace.readSave(raw));for(const room of Object.values(workspace.rooms))for(const item of room.items)if(item.kind.startsWith('bottle-'))viva.labels.rebuild(item);}});
    scene.dragonWing=wing;
    workspace.dragonSnapshot=()=>wing.snapshot();
    workspace.dragonActive=()=>s.mode==='dragons';
    $('setup-form').addEventListener('submit',()=>{if(s.magist&&s.stage==='formulate'){wing.setOwner(s.magist);wing.dirty();}});
    document.addEventListener('input',event=>{if(wing.owner&&event.target.id!=='intention')wing.unsaved=true;});
    document.addEventListener('change',event=>{if(wing.owner&&event.target.id!=='intention')wing.unsaved=true;});
    document.addEventListener('click',event=>{if(wing.owner&&event.target.closest('button')&&!event.target.closest('#save-workspace,#dragon-manual-save,#training-save'))wing.unsaved=true;},true);
    magic.setTheme(s.pen);
    $('training-save').addEventListener('click',()=>$('save-workspace').click());
    $('gore-effects').addEventListener('change',()=>{
      scene.gore=$('gore-effects').checked;
      scene.emit(scene.gore?'Gore estilizado ligado nesta sessão.':'Gore desligado.');
    });
    updatePaper('idle');
    altarControls.previewSetup();
    atelier=window.SigillumAtelier({
      scene,wing,viva,state:s,worldPoint,switchDesk,liveMode,
      cancelDrag(){
        scene.endDrag(true);
        if(deskPointer!==null&&world.hasPointerCapture(deskPointer))world.releasePointerCapture(deskPointer);
        deskPointer=null;world.style.cursor='grab';
      }
    });
    s.ready=true;applyDeskMode();
    $('enter-table').disabled=false;$('enter-table').textContent='Entrar nos altares';
    if(!document.hidden&&!raf)raf=requestAnimationFrame(frame);
  }).catch(error=>{$('setup-error').textContent=error.message;$('setup-error').hidden=false;$('enter-table').textContent='ALTARES INDISPONÍVEIS';});
})();

