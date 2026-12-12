(function (root) {
  'use strict';

  const WIDTH = 256;
  const HEIGHT = 160;
  const MAX_OPERATIONS = 128;
  const MAX_POINTS = 6000;
  const MAX_STROKE_POINTS = 1500;
  const MAX_TEXT = 54;
  const arrows = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const boundedPoint = (x, y) => ({
    x: Math.max(9, Math.min(WIDTH - 9, x)),
    y: Math.max(9, Math.min(HEIGHT - 9, y))
  });
  const cleanText = value => String(value || '').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, MAX_TEXT);
  const copyOps = operations => operations.map(op =>
    op.tool === 'clear' ? { tool: 'clear' } : { ...op, points: op.points.map(point => ({ ...point })) }
  );

  function canvas() {
    const result = document.createElement('canvas');
    result.width = WIDTH;
    result.height = HEIGHT;
    return result;
  }

  function wrappedLines(ctx, text, width) {
    const lines = [];
    let line = '';
    for (const word of text.split(/\s+/)) {
      const candidate = line ? line + ' ' + word : word;
      if (ctx.measureText(candidate).width <= width) {
        line = candidate;
        continue;
      }
      if (line) lines.push(line);
      line = '';
      for (const character of word) {
        if (line && ctx.measureText(line + character).width > width) {
          lines.push(line);
          line = '';
        }
        line += character;
      }
    }
    if (line) lines.push(line);
    return lines;
  }

  class LabelEditor {
    constructor(runes, onOpen, onClose) {
      this.runes = runes;
      this.onOpen = onOpen;
      this.onClose = onClose;
      this.item = null;
      this.ops = [];
      this.draft = null;
      this.tool = 'pen';
      this.rune = 0;
      this.cursor = { x: WIDTH / 2, y: HEIGHT / 2 };
      this.keyboard = false;
      this.pointer = null;
      this.ink = canvas();

      this.dialog = document.createElement('dialog');
      this.dialog.id = 'label-editor';
      this.dialog.setAttribute('aria-labelledby', 'label-title');
      this.dialog.innerHTML = `
        <h2 id="label-title">Rótulo da poção</h2>
        <p id="label-target"></p>
        <div id="label-text-controls">
          <label for="label-text">Texto do rótulo</label>
          <input id="label-text" type="text" maxlength="${MAX_TEXT}" autocomplete="off" placeholder="Ex.: Bruma da lua">
        </div>
        <canvas id="label-canvas" width="${WIDTH}" height="${HEIGHT}" tabindex="0" aria-label="Área para desenhar ou carimbar o rótulo"></canvas>
        <div class="label-tools">
          <button type="button" data-label-tool="pen">DESENHAR</button>
          <button type="button" data-label-tool="erase">BORRACHA</button>
          <button type="button" id="label-undo">DESFAZER</button>
          <button type="button" id="label-clear">LIMPAR DESENHO</button>
        </div>
        <div id="label-runes" class="rune-tools" role="group" aria-label="Carimbar runas no rótulo"></div>
        <p class="help">Use setas e espaço para desenhar ou carimbar pelo teclado.</p>
        <div class="label-actions">
          <button type="button" id="label-cancel" class="secondary">CANCELAR</button>
          <button type="button" id="label-save" class="primary">SALVAR RÓTULO</button>
        </div>`;
      document.body.append(this.dialog);
      this.canvas = this.dialog.querySelector('#label-canvas');
      this.text = this.dialog.querySelector('#label-text');
      this.text.addEventListener('input', () => this.render());
      this.dialog.querySelectorAll('[data-label-tool]').forEach(button => {
        button.addEventListener('click', () => {
          this.tool = button.dataset.labelTool;
          this.buttons();
        });
      });
      root.SigillumModel.RUNE_FILES.forEach((_, index) => {
        const name = root.RitualModel.ELEMENTS[index].name;
        const button = document.createElement('button');
        const image = document.createElement('img');
        const label = document.createElement('span');
        button.type = 'button';
        button.setAttribute('aria-label', 'Carimbar ' + name);
        button.dataset.labelRune = index;
        image.src = this.runes[index].toDataURL();
        image.alt = '';
        label.textContent = name;
        button.append(image, label);
        button.addEventListener('click', () => {
          this.rune = index;
          this.tool = 'rune';
          this.buttons();
        });
        this.dialog.querySelector('#label-runes').append(button);
      });
      this.bindCanvas();
      this.dialog.querySelector('#label-undo').addEventListener('click', () => {
        this.ops.pop();
        this.render();
      });
      this.dialog.querySelector('#label-clear').addEventListener('click', () => {
        if (this.ops.length < MAX_OPERATIONS) this.ops.push({ tool: 'clear' });
        else this.ops = [];
        this.render();
      });
      this.dialog.querySelector('#label-cancel').addEventListener('click', () => this.close(false));
      this.dialog.querySelector('#label-save').addEventListener('click', () => this.close(true));
      this.dialog.addEventListener('cancel', event => {
        event.preventDefault();
        this.close(false);
      });
    }

    bindCanvas() {
      const point = event => {
        const bounds = this.canvas.getBoundingClientRect();
        return boundedPoint(
          (event.clientX - bounds.left) * WIDTH / bounds.width,
          (event.clientY - bounds.top) * HEIGHT / bounds.height
        );
      };
      this.canvas.addEventListener('pointerdown', event => {
        if (event.button !== 0 || this.pointer !== null || this.keyboard) return;
        event.preventDefault();
        this.canvas.focus({ preventScroll: true });
        this.begin(point(event));
        if (!this.draft) return;
        this.pointer = event.pointerId;
        this.canvas.setPointerCapture(event.pointerId);
      });
      this.canvas.addEventListener('pointermove', event => {
        if (this.pointer === event.pointerId && this.append(point(event))) this.render();
      });
      for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
        this.canvas.addEventListener(type, event => {
          if (event.pointerId !== this.pointer) return;
          this.pointer = null;
          this.end();
        });
      }
      this.canvas.addEventListener('keydown', event => {
        if (event.key === ' ') {
          event.preventDefault();
          if (!event.repeat && this.pointer === null) {
            this.begin(this.cursor);
            this.keyboard = Boolean(this.draft);
          }
        }
        const direction = arrows[event.key];
        if (!direction) return;
        event.preventDefault();
        const step = event.shiftKey ? 12 : 4;
        this.cursor = boundedPoint(this.cursor.x + direction[0] * step, this.cursor.y + direction[1] * step);
        if (this.keyboard) this.append(this.cursor);
        this.render(true);
      });
      this.canvas.addEventListener('keyup', event => {
        if (event.key !== ' ' || !this.keyboard) return;
        this.keyboard = false;
        this.end();
      });
      this.canvas.addEventListener('blur', () => {
        if (this.keyboard) this.end();
        this.keyboard = false;
      });
    }

    begin(point) {
      this.pointsLeft = MAX_POINTS - this.ops.reduce((total, op) => total + (op.points?.length || 0), 0);
      if (this.ops.length >= MAX_OPERATIONS || this.pointsLeft <= 0) return;
      this.draft = { tool: this.tool, rune: this.rune, points: [{ ...point }] };
      this.render();
    }

    append(point) {
      const draft = this.draft;
      if (!draft || draft.tool === 'rune' || draft.points.length >= Math.min(this.pointsLeft, MAX_STROKE_POINTS)) return false;
      const last = draft.points.at(-1);
      if (Math.hypot(point.x - last.x, point.y - last.y) <= 1) return false;
      draft.points.push({ ...point });
      return true;
    }

    end() {
      if (!this.draft) return;
      this.ops.push(this.draft);
      this.draft = null;
      this.render();
    }

    paint(ctx, op) {
      if (op.tool === 'clear') {
        ctx.clearRect(0, 0, WIDTH, HEIGHT);
        return;
      }
      const point = op.points[0];
      ctx.save();
      ctx.globalCompositeOperation = op.tool === 'erase' ? 'destination-out' : 'source-over';
      ctx.fillStyle = ctx.strokeStyle = '#171511';
      ctx.lineWidth = op.tool === 'erase' ? 14 : 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      if (op.tool === 'rune') {
        ctx.imageSmoothingEnabled = false;
        const rune = this.runes[op.rune];
        if (rune) ctx.drawImage(rune, point.x - 23, point.y - 23, 46, 46);
      } else if (op.points.length === 1) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
        op.points.slice(1).forEach(position => ctx.lineTo(position.x, position.y));
        ctx.stroke();
      }
      ctx.restore();
    }

    paintText(ctx, text) {
      if (!text) return;
      ctx.save();
      let size = 28;
      let lines;
      do {
        ctx.font = '600 ' + size + 'px "Source Code Pro", monospace';
        lines = wrappedLines(ctx, text, WIDTH - 26);
        if (lines.length * (size + 1) <= 69 || size <= 14) break;
        size -= 2;
      } while (true);
      const leading = size + 1;
      const top = HEIGHT - 8 - lines.length * leading;
      ctx.fillStyle = '#e5ddc4';
      ctx.fillRect(8, top - 2, WIDTH - 16, HEIGHT - top - 4);
      ctx.fillStyle = '#171511';
      ctx.fillRect(13, top - 2, WIDTH - 26, 1);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      lines.forEach((line, index) => ctx.fillText(line, WIDTH / 2, top + index * leading));
      ctx.restore();
    }

    compose(target, ops, text, draft) {
      const ctx = target.getContext('2d');
      ctx.clearRect(0, 0, WIDTH, HEIGHT);
      ops.forEach(op => this.paint(ctx, op));
      if (draft) this.paint(ctx, draft);
      this.paintText(ctx, text);
      return target;
    }

    detail(item,scale=4) {
      const result=document.createElement('canvas');
      result.width=WIDTH*scale; result.height=HEIGHT*scale;
      const ctx=result.getContext('2d');
      ctx.scale(scale,scale);
      ctx.fillStyle='#ddd4bb';ctx.fillRect(0,0,WIDTH,HEIGHT);
      const artwork=document.createElement('canvas');
      artwork.width=result.width;artwork.height=result.height;
      const ink=artwork.getContext('2d');ink.scale(scale,scale);
      for(const op of item.labelOps||[])this.paint(ink,op);
      this.paintText(ink,cleanText(item.labelText));
      ctx.drawImage(artwork,0,0,WIDTH,HEIGHT);
      return result;
    }
    rebuild(item) {
      const ops = item.labelOps || [];
      const text = cleanText(item.labelText);
      item.labelCanvas = ops.length || text ? this.compose(canvas(), ops, text, null) : null;
      return item.labelCanvas;
    }

    render(showCursor = false) {
      this.compose(this.ink, this.ops, cleanText(this.text.value), this.draft);
      const ctx = this.canvas.getContext('2d');
      ctx.fillStyle = '#ddd4bb';
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
      ctx.strokeStyle = '#978b72';
      ctx.lineWidth = 2;
      ctx.strokeRect(3, 3, WIDTH - 6, HEIGHT - 6);
      ctx.drawImage(this.ink, 0, 0);
      if (showCursor) {
        ctx.fillStyle = '#888';
        ctx.fillRect(this.cursor.x - 3, this.cursor.y, 7, 1);
        ctx.fillRect(this.cursor.x, this.cursor.y - 3, 1, 7);
      }
    }

    buttons() {
      this.dialog.querySelectorAll('[data-label-tool]').forEach(button => {
        button.setAttribute('aria-pressed', String(this.tool === button.dataset.labelTool));
      });
      this.dialog.querySelectorAll('[data-label-rune]').forEach(button => {
        button.setAttribute('aria-pressed', String(this.tool === 'rune' && +button.dataset.labelRune === this.rune));
      });
    }

    open(item) {
      this.item = item;
      this.ops = copyOps(item.labelOps || []);
      this.text.value = item.labelText || '';
      this.draft = null;
      this.dialog.querySelector('#label-target').textContent = item.potion?.name || 'Frasco vazio';
      this.onOpen?.();
      this.dialog.showModal();
      this.render();
      this.buttons();
      this.canvas.focus();
    }

    close(save) {
      this.end();
      if (save && this.item) {
        this.item.labelOps = copyOps(this.ops);
        this.item.labelText = cleanText(this.text.value);
        this.rebuild(this.item);
      }
      this.dialog.close();
      this.onClose?.(save);
      this.item = null;
      this.ops = [];
      this.text.value = '';
      this.draft = null;
      this.pointer = null;
      this.keyboard = false;
    }
  }

  root.VivaLabelEditor = LabelEditor;
})(window);
