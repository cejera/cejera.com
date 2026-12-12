(function (root) {
  'use strict';
  const $ = id => document.getElementById(id);
  const { ALTARS, covers, palette, style, readSave } = root.AltarWorkspace;
  const D = root.VivaData;
  function option(select, value, label) {
    const node = document.createElement('option');
    node.value = value;
    node.textContent = label;
    select.append(node);
  }
  function fillStyle(form, settings) {
    for (const [key, value] of Object.entries(settings)) form.elements[key].value = String(value);
  }
  function collectStyle(form) {
    return style({ ...Object.fromEntries(new FormData(form)), candle: +form.elements.candle.value });
  }
  function styleFields(form) {
    const entries = {
      material: root.AltarSurfaces.MATERIALS, color: root.AltarSurfaces.COLORS,
      paper: D.PAPERS, cover: covers,
      candle: root.RitualGraphics.CANDLES.map(({ name }, id) => ({ id, name: name[0] + name.slice(1).toLowerCase() }))
    };
    const labels = { material: 'Material do altar', color: 'Cor do cenário', paper: 'Papel de sigilos', cover: 'Capa do caderno', candle: 'Cor inicial da vela' };
    for (const key of Object.keys(entries)) {
      const label = document.createElement('label');
      label.textContent = labels[key];
      const select = document.createElement('select');
      select.name = key;
      for (const entry of entries[key]) option(select, entry.id, entry.name);
      label.append(select);
      form.querySelector('.altar-style-fields').append(label);
    }
  }
  class Controls {
    constructor(workspace, hooks) {
      this.workspace = workspace;
      this.hooks = hooks;
      this.setup = $('setup-form');
      this.appearance = $('altar-appearance');
      this.book = $('book-dialog');
      styleFields(this.setup);
      styleFields(this.appearance);
      for (const cover of covers) option($('book-cover'), cover.id, cover.name);
      this.selectPen(0);
      this.setup.querySelector('.altar-style-fields').addEventListener('change', () => this.previewSetup());
      $('altar-tabs').addEventListener('click', event => {
        const id = event.target.closest('[data-altar]')?.dataset.altar;
        if (id) hooks.switchTo(id);
      });
      this.appearance.addEventListener('change', event => {
        const settings = collectStyle(this.appearance);
        if (event.target.name === 'candle') {
          const item = workspace.scene.item('candle');
          if (item) item.color = settings.candle;
        }
        workspace.current.settings = settings;
        workspace.applyStyle();
        hooks.refreshPaper();
      });
      $('book-cancel').addEventListener('click', () => this.book.close());
      $('book-form').addEventListener('submit', event => {
        event.preventDefault();
        const book = workspace.scene.item('book');
        if (book) {
          book.title = $('book-title').value.trim() || 'Caderno';
          book.notes = $('book-notes').value;
          workspace.current.settings.cover = $('book-cover').value;
          workspace.applyStyle();
          this.appearance.elements.cover.value = book.cover;
          workspace.scene.emit('Caderno guardado.');
        }
        this.book.close();
      });
      this.book.addEventListener('close', () => {
        const item = workspace.scene.item('book');
        if (item) item.open = false;
        hooks.dialogPause(false);
      });
      $('save-workspace').addEventListener('click', () => {
        const blob = new Blob([workspace.serialize(hooks.profile())], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'Sigillum-meus-altares.json';
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 2000);
        hooks.status('Save pronto para baixar.');
        hooks.saved?.();
      });
      for (const button of document.querySelectorAll('[data-load-workspace]')) {
        button.addEventListener('click', () => $('load-workspace').click());
      }
      let loadRequest = 0;
      $('load-workspace').addEventListener('change', async event => {
        const file = event.target.files[0];
        event.target.value = '';
        if (!file) return;
        const request = ++loadRequest;
        try {
          if (file.size > 80_000_000) throw new Error('Este arquivo ultrapassa o tamanho de um save do Sigillum.');
          const data = readSave(await file.text());
          if (request !== loadRequest) return;
          hooks.load(data);
          hooks.status('Altares carregados.');
        } catch (error) {
          if (request !== loadRequest) return;
          hooks.status(error instanceof SyntaxError ? 'Este arquivo não é um save JSON válido.' : error.message);
        }
      });
      $('restore-altar').addEventListener('click', () => $('restore-dialog').showModal());
      $('restore-cancel').addEventListener('click', () => $('restore-dialog').close());
      $('restore-confirm').addEventListener('click', () => {
        $('restore-dialog').close();
        hooks.restore();
      });
      $('trash-workspace').addEventListener('click', () => workspace.scene.discardSelected());
    }
    selectPen(index) {
      fillStyle(this.setup, palette(index));
      this.previewSetup();
    }
    previewSetup() {
      const settings = collectStyle(this.setup);
      this.workspace.scene.setSurface(settings.material, settings.color);
      this.workspace.scene.paperColor = D.PAPERS.find(paper => paper.id === settings.paper).color;
      const candle = this.workspace.scene.item('candle');
      if (candle) candle.color = settings.candle;
      const book = this.workspace.scene.item('book');
      if (book) book.coverColor = covers.find(cover => cover.id === settings.cover).color;
    }
    settings() { return collectStyle(this.setup); }
    syncSetup() { if(this.workspace.current) fillStyle(this.setup, this.workspace.current.settings); }
    sync(id) {
      const room = this.workspace.current;
      if (!room) return;
      fillStyle(this.appearance, room.settings);
      $('table-inscription').value = room.title;
      for (const button of document.querySelectorAll('#altar-tabs [data-altar]')) {
        button.setAttribute('aria-pressed', String(button.dataset.altar === id));
      }
    }
    openBook() {
      const item = this.workspace.scene.item('book');
      if (!item || this.book.open) return;
      $('book-title').value = item.title || 'Caderno';
      $('book-notes').value = item.notes || '';
      $('book-cover').value = this.workspace.current.settings.cover;
      item.open = true;
      this.hooks.dialogPause(true);
      this.book.showModal();
    }
  }
  root.AltarControls = Controls;
})(window);
