(function (root) {
  'use strict';
  const $ = id => document.getElementById(id);
  const format = 'sigillum-pocao';
  const safeName = name => name.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'') || 'item';

  function surface(width,height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }
  function doubleSize(source, factor) {
    const canvas = surface(source.width*factor,source.height*factor);
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source,0,0,canvas.width,canvas.height);
    return canvas;
  }
  function download(blob, name) {
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }
  function png(canvas,name) {
    canvas.toBlob(blob => { if(blob) download(blob,name+'.png'); },'image/png');
  }
  class Gallery {
    constructor(scene, paper, controls, options) {
      this.scene = scene;
      this.paper = paper;
      this.controls = controls;
      this.options = options;
      this.dialog = $('detail-dialog');
      this.panel = $('detail-canvas');
      $('capture-altar').addEventListener('click', () => this.capture());
      $('zoom-sigil').addEventListener('click', () => this.inspectSigil());
      $('detail-download').addEventListener('click', () => {
        if(this.source) png(doubleSize(this.source,this.fileScale),this.name);
      });
      $('detail-scale').addEventListener('input', () => this.refreshZoom());
      this.dialog.addEventListener('close', () => options.pause(false));
      $('share-load').addEventListener('click', () => $('load-potion').click());
      $('load-potion').addEventListener('change', async event => {
        const file = event.target.files[0];
        event.target.value = '';
        if(file) await this.loadPotion(file,this.scene.items);
      });
    }
    get sigilVisible() {
      return this.options.mode() === 'ritual' && ['draw','sealing','gnosis','charged','element'].includes(this.options.stage());
    }
    itemActions(item) {
      if (!item) return [];
      const actions = [{id:'inspect-item',label:'Ver detalhes'},{id:'capture-item',label:'Baixar PNG'}];
      if (item.kind.startsWith('bottle-') && item.labelCanvas) actions.push({id:'inspect-label',label:'Ampliar rótulo'});
      if (item.kind.startsWith('bottle-') && item.potion && item.servings > 0) {
        actions.push({id:'share-potion',label:'Compartilhar poção'});
      }
      return actions;
    }
    perform(action,id) {
      const item = this.scene.item(id);
      if(!item) return;
      const name = 'Sigillum-'+safeName(item.name);
      if(action==='share-potion') { this.sharePotion(item); return; }
      if(action==='inspect-label' && item.labelCanvas) {
        const label=this.controls.labels.detail(item,5);
        this.open(label,item.labelText||'Rótulo',name+'-rotulo',1,256);
        return;
      }
      const source=this.itemImage(item);
      if(action==='inspect-item') this.open(source,item.name,name,6);
      if(action==='capture-item') png(doubleSize(source,6),name);
    }
    itemImage(item) {
      const size = Math.ceil(Math.hypot(item.w,item.h)+28);
      const canvas = surface(size,size);
      const state = { ...item,x:size/2,y:size/2,gore:this.scene.gore && item.offered,reacted:-10000 };
      const ctx=canvas.getContext('2d');
      this.scene.drawIsolatedItem(ctx,state,this.scene.visualTime);
      root.PropInteractions.draw(ctx,state,this.scene.visualTime,true);
      return canvas;
    }
    capture() {
      if(this.options.mode()==='ritual' && this.options.stage()==='generation') {
        this.scene.emit('Aguarde a geração terminar para fotografar o altar.');
        return;
      }
      png(doubleSize(this.scene.canvas,3),'Sigillum-'+safeName(this.options.mode())+'-altar');
    }
    inspectSigil() {
      if(!this.sigilVisible) return;
      const canvas=surface(200,200);
      canvas.getContext('2d').drawImage(this.paper.canvas,0,0);
      this.open(canvas,'Sigilo','Sigillum-sigilo-detalhe',6);
    }
    open(canvas,title,name,fileScale,logicalWidth=canvas.width) {
      this.source=canvas;
      this.name=name;
      this.fileScale=fileScale;this.logicalWidth=logicalWidth;
      this.panel.classList.toggle('label-detail',logicalWidth<canvas.width);
      this.panel.width=canvas.width;
      this.panel.height=canvas.height;
      this.panel.getContext('2d').drawImage(canvas,0,0);
      $('detail-title').textContent=title;
      $('detail-scale').value='2';
      this.refreshZoom();
      this.options.pause(true);
      this.dialog.showModal();
    }
    refreshZoom() {
      if(!this.source) return;
      const scale=Number($('detail-scale').value);
      this.panel.style.width=this.logicalWidth*scale+'px';
      $('detail-scale-readout').textContent=scale+'×';
    }
    async sharePotion(item) {
      const data = root.AltarWorkspace.cleanItem(item,this.options.settings());
      if(!data?.potion || data.servings<=0) return;
      const portable = { format, version:1, bottle: {
        kind:data.kind, servings:data.servings, potion:{signature:data.potion.signature},
        labelOps:data.labelOps,labelText:data.labelText
      }};
      const file = new File([JSON.stringify(portable)],'Sigillum-'+safeName(data.labelText || data.potion.name)+'.pocao.json',
        { type:'application/json' });
      const payload={files:[file]};
      if(navigator.canShare?.(payload)) {
        try { await navigator.share(payload); return; }
        catch(error) { if(error.name==='AbortError') return; }
      }
      download(file,file.name);
      this.scene.emit('Arquivo de poção baixado. Envie o arquivo para a outra pessoa importar no Sigillum.');
    }
    async loadPotion(file, targetItems) {
      const {scene}=this;
      try {
        if(file.size>600_000) throw Error('O arquivo passa do tamanho de uma poção do Sigillum.');
        const data=JSON.parse(await file.text());
        if(data?.format!==format || data.version!==1 || !data.bottle?.kind?.startsWith?.('bottle-')) {
          throw Error('Escolha um arquivo de poção exportado pelo Sigillum.');
        }
        if(scene.items!==targetItems) throw Error('Abra o altar onde quer receber o frasco e importe o arquivo novamente.');
        const item=root.AltarWorkspace.cleanItem({...data.bottle,id:'viva-1'},this.options.settings());
        if(!item?.potion || item.servings<=0) throw Error('Esta poção não tem uma mistura válida com goles restantes.');
        const result=scene.spawn(item.kind);
        if(!result) return;
        Object.assign(result,{potion:item.potion,servings:item.servings,labelOps:item.labelOps,labelText:item.labelText});
        this.controls.labels.rebuild(result);
        scene.emit('Poção recebida: '+(result.labelText||result.potion.name)+'.');
      } catch (error) { scene.emit(error instanceof SyntaxError ? 'Este arquivo de poção é inválido.' : error.message); }
    }
  }
  root.AltarGallery=Gallery;
})(window);
