(function (root) {
  'use strict';
  const D = root.VivaData;
  const ALTARS = Object.freeze([
    { id: 'ritual', name: 'Altar de sigilos', short: 'Sigilos', guide: 'Prepare a intenção, trace o sigilo e escolha como encerrar o ritual.' },
    { id: 'altar', name: 'Altar ritual', short: 'Ritual', guide: 'Monte o altar com velas, instrumentos e oferendas.' },
    { id: 'divination', name: 'Altar de divinação', short: 'Divinação', guide: 'Toque para virar as cartas. Arraste para reorganizar a tiragem.' },
    { id: 'potions', name: 'Altar de poções', short: 'Poções', guide: 'Arraste ervas ao caldeirão e mexa com a colher. Passe um frasco pela mistura.' }
  ]);
  const covers = [
    ['forest', 'Verde musgo', '#465745'], ['wine', 'Bordô', '#663944'],
    ['leather', 'Couro marrom', '#76523d'], ['ink', 'Azul tinta', '#37465e'],
    ['mist', 'Cinza névoa', '#666b73'], ['violet', 'Violeta', '#564263'],
    ['honey', 'Ocre', '#826637'], ['black', 'Preto', '#222229']
  ].map(([id, name, color]) => ({ id, name, color }));
  const defaults = [
    ['sage', 5, 'forest', 'wood', 'bosque'], ['salmon', 1, 'wine', 'wood', 'vinho'],
    ['sand', 8, 'leather', 'black-stone', 'areia'], ['ice', 3, 'ink', 'marble', 'meia-noite'],
    ['pearl', 0, 'mist', 'marble', 'bruma'], ['lavender', 4, 'violet', 'black-stone', 'ametista'],
    ['gold', 6, 'honey', 'gold', 'natural'], ['ash', 7, 'black', 'black-stone', 'natural']
  ];
  const cardIds = new Set(D.TAROT.map(card => card.id));
  const herbs = new Set(D.HERBS.map(herb => herb.id));
  const native = root.RitualGraphics.PROPS;
  const range = (value, low, high, fallback) => Number.isFinite(value) ? Math.min(high, Math.max(low, value)) : fallback;
  const integer = (value, low, high, fallback) => Math.round(range(value, low, high, fallback));
  const string = (value, length) => typeof value === 'string' ? value.replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').slice(0, length) : '';
  const pick = (entries, id, fallback) => entries.find(entry => entry.id === id) || entries.find(entry => entry.id === fallback) || entries[0];
  function palette(index) {
    const [paper, candle, cover, material, color] = defaults[index] || defaults[0];
    return { paper, candle, cover, material, color };
  }
  function style(data = {}, base = palette(0)) {
    return {
      paper: pick(D.PAPERS, data.paper, base.paper).id,
      candle: integer(data.candle, 0, root.RitualGraphics.CANDLES.length - 1, base.candle),
      cover: pick(covers, data.cover, base.cover).id,
      material: pick(root.AltarSurfaces.MATERIALS, data.material, base.material).id,
      color: pick(root.AltarSurfaces.COLORS, data.color, base.color).id
    };
  }
  function blankAltar(settings) {
    return { settings: { ...settings }, items: [], discarded: [], deck: D.shuffleDeck(),
      usedCards: 0, serial: 0, title: 'Nada é definido, tudo é possível.' };
  }
  function cleanOps(raw) {
    if (!Array.isArray(raw)) return [];
    let budget = 6000;
    const commands = [];
    for (const op of raw.slice(0, 128)) {
      if (op?.tool === 'clear') { commands.push({ tool: 'clear' }); continue; }
      if (!['pen', 'erase', 'rune'].includes(op?.tool) || !Array.isArray(op.points)) continue;
      const points = op.points.slice(0, Math.min(budget, 1500)).filter(p => Number.isFinite(p?.x) && Number.isFinite(p?.y))
        .map(p => ({ x: range(p.x, 0, 256, 0), y: range(p.y, 0, 160, 0) }));
      budget -= points.length;
      if (points.length) commands.push({ tool: op.tool, rune: integer(op.rune, 0, 7, 0), points });
    }
    return commands;
  }
  function cleanItem(data, settings) {
    if (!data || typeof data.id !== 'string') return null;
    const fixed = native.find(prop => prop.id === data.id);
    const spec = fixed || D.INVENTORY.find(prop => prop.kind === data.kind);
    if (!spec || (!fixed && !/^viva-[1-9]\d{0,6}$/.test(data.id))) return null;
    const kind = fixed?.id || spec.kind;
    const item = { ...spec, id: data.id, kind, native: Boolean(fixed), reacted: -10000, open: Boolean(data.open),
      x: range(data.x, 15, 625, spec.x || 320), y: range(data.y, 70, 308, spec.y || 155),
      rotation: range(data.rotation, -360, 360, 0) };
    item.homeX = range(data.homeX, 15, 625, item.x);
    item.homeY = range(data.homeY, 70, 308, item.y);
    if (kind === 'candle') {
      item.lifeMs = integer(data.lifeMs, D.CANDLE_MIN, D.CANDLE_MAX, D.CANDLE_MIN);
      item.born = range(data.born, 0, Date.now(), Date.now());
      item.color = integer(data.color, 0, root.RitualGraphics.CANDLES.length - 1, settings.candle);
      item.lit = data.lit !== false;
      if(!item.lit) item.extinguishedAt=range(data.extinguishedAt,item.born,Date.now(),Date.now());
    }
    if (kind === 'book') {
      item.title = string(data.title, 42);
      item.notes = string(data.notes, 3600);
      item.coverColor = pick(covers, data.cover, settings.cover).color;
      item.cover = pick(covers, data.cover, settings.cover).id;
    }
    if (kind === 'tarot') {
      item.cardId = cardIds.has(data.cardId) ? data.cardId : 'major-0';
      item.faceUp = Boolean(data.faceUp);
    }
    if (kind === 'mat-spread') item.slots = [3, 5, 7].includes(data.slots) ? data.slots : 5;
    if (kind === 'spoon') item.cauldronId = string(data.cauldronId, 16);
    if (kind === 'cauldron') item.ingredients = Array.isArray(data.ingredients) ? data.ingredients.filter(id => herbs.has(id)).slice(0, 8) : [];
    if (kind.startsWith('bottle-') || kind === 'cauldron' || kind === 'chalice') {
      if (typeof data.potion?.signature === 'string' && data.potion.signature.length < 180) {
        const inputs = data.potion.signature.split('|').flatMap(entry => {
          const [herb, amount] = entry.split(':');
          return herbs.has(herb) ? Array(integer(+amount, 1, 8, 1)).fill(herb) : [];
        }).slice(0, 8);
        if (inputs.length) item.potion = D.potionFor(inputs);
      }
      if (/^#[0-9a-f]{6}$/i.test(data.liquid)) item.liquid = data.liquid;
    }
    if (kind.startsWith('bottle-')) {
      item.labelOps = cleanOps(data.labelOps);
      item.labelText = string(data.labelText, 54);
    }
    if (kind.startsWith('bottle-')) item.servings = item.potion ? integer(data.servings, 0, 3, 3) : 0;
    if (kind === 'bread-loaf' || kind === 'wine-bottle') item.servings = integer(data.servings, 0, 4, 4);
    if (kind === 'chalice') {
      if (data.drink?.id === 'wine') item.drink = { id:'wine', color:'#8b314b' };
      if (data.drink?.id === 'potion' && item.potion) item.drink = { id:'potion', color:item.potion.color };
      item.servings = item.drink ? integer(data.servings, 0, 1, 1) : 0;
      if (!item.servings) { delete item.drink; delete item.potion; }
    }
    if (root.RitualOfferings.animals.includes(kind)) {
      item.offered = data.offered === true;
      item.coat = root.MagicEquipment.lookup(root.MagicEquipment.coats[kind],data.coat)?.[0] || 'default';
    }
    const coinFace = face => ['heads','tails'].includes(face) ? face : undefined;
    if (kind.startsWith('coin-')) item.face = coinFace(data.face);
    if (kind === 'coins') {
      item.contents = Array.isArray(data.contents) ? data.contents.slice(0,24)
        .filter(coin => ['coin-bronze','coin-silver','coin-gold'].includes(coin?.kind))
        .map(coin => ({ kind:coin.kind, face:coinFace(coin.face) })) : [];
    }
    root.PropInteractions.persistent(item,data);
    item.tint = integer(data.tint, 0, 7, 0);
    if (kind === 'incense' || kind === 'moon-lamp') item.lit = data.lit !== false;
    item.slotParent = string(data.slotParent, 16) || null;
    item.slotIndex = integer(data.slotIndex, 0, 6, 0);
    return item;
  }
  function readSave(raw) {
    const data = JSON.parse(raw);
    if (data?.format !== 'sigillum-altares' || data.version !== 1) throw new Error('Escolha um arquivo de save desta versão do Sigillum.');
    const name = string(data.profile?.name, 28).trim();
    if (!name || !Number.isInteger(data.profile.pen) || !D.PAPERS.length || !root.RitualModel.PENS[data.profile.pen]) throw new Error('O perfil deste save está incompleto.');
    const base = palette(data.profile.pen);
    const rooms = {};
    for (const { id } of ALTARS) {
      const saved = data.altars?.[id];
      if (!Array.isArray(saved?.items) || saved.items.length > D.MAX_ITEMS) throw new Error('A configuração dos altares está incompleta.');
      const altar = blankAltar(style(saved.settings || {}, base));
      altar.title = string(saved.title, 72) || altar.title;
      altar.magicText = string(saved.magicText,240);
      const seen = new Set();
      altar.items = saved.items.map(item => cleanItem(item, altar.settings)).filter(item => {
        if (!item || seen.has(item.id)) return false;
        seen.add(item.id);
        return true;
      });
      const byId = new Map(altar.items.map(item => [item.id, item]));
      for (const item of altar.items) {
        const parent = byId.get(item.slotParent);
        if (!parent || parent === item || parent.slotParent || !(parent.kind === 'mat-spread' || parent.kind === 'cornucopia' || parent.kind.startsWith('plate-'))) item.slotParent = null;
        if (byId.get(item.cauldronId)?.kind !== 'cauldron') delete item.cauldronId;
      }
      altar.serial = Math.max(0, ...altar.items.map(item => Number(item.id.slice(5)) || 0));
      if (Array.isArray(saved.deck) && saved.deck.length <= cardIds.size && saved.deck.every(id => cardIds.has(id))) altar.deck = [...new Set(saved.deck)];
      rooms[id] = altar;
    }
    return { name, pen: data.profile.pen, active: pick(ALTARS, data.active, 'ritual').id, rooms, magic:data.magic, training:data.magic?.training===true,draconic:data.draconic,dragonActive:data.dragonActive===true };
  }
  class Workspace {
    constructor(scene) {
      this.scene = scene;
      this.active = 'ritual';
      this.rooms = {};
      this.scene.gore = false;
    }
    get current() { return this.rooms[this.active]; }
    capture() {
      if (!this.current) return;
      const s = this.scene;
      Object.assign(this.current, { items: s.items, discarded: s.discarded, deck: s.deck,
        serial: s.serial, usedCards: s.usedCards, title: s.tableText });
    }
    activate(id) {
      const s = this.scene;
      const room = this.rooms[id];
      this.active = id;
      s.clearMotion?.();
      Object.assign(s, { items: room.items, deck: room.deck, discarded: room.discarded,
        serial: room.serial, usedCards: room.usedCards, selectedId: null, bursts: [], lastCombination: null,
        activeCauldron: room.items.find(item => item.kind === 'cauldron')?.id || null,
        tableText: room.title, candleColor: room.settings.candle, notice: '' });
      s.setMode(id !== 'ritual');
      this.applyStyle();
    }
    applyStyle() {
      const s = this.scene;
      const settings = this.current.settings;
      s.setSurface(settings.material, settings.color);
      s.paperPaletteIndex = D.PAPERS.findIndex(paper => paper.id === settings.paper);
      s.paperColor = D.PAPERS[s.paperPaletteIndex].color;
      s.candleColor = s.items.find(item => item.kind === 'candle')?.color ?? settings.candle;
      s.altarCandleColor = settings.candle;
      const book = s.item('book');
      if (book) {
        book.cover = settings.cover;
        book.coverColor = pick(covers, settings.cover).color;
      }
    }
    switchTo(id) {
      this.capture();
      this.activate(id);
    }
    start(settings) {
      const s = this.scene;
      const onChange = s.onChange;
      s.onChange = null;
      for (const { id } of ALTARS) {
        this.rooms[id] = blankAltar(settings);
        this.mountDefault(id);
      }
      this.activate('ritual');
      s.onChange = onChange;
    }
    mountDefault(id) {
      const s = this.scene;
      this.activate(id);
      const wanted = { ritual: ['book', 'papers', 'ink', 'candle', 'cloth', 'pen'],
        altar: ['book', 'candle', 'pen'], divination: ['book', 'candle'],
        potions: ['book', 'candle'] }[id];
      s.items = native.filter(item => wanted.includes(item.id)).map(item =>
        ({ ...item, kind: item.id, native: true, homeX: item.x, homeY: item.y, reacted: -10000, open: false }));
      if (s.item('candle')) {
        s.initCandle(s.item('candle'));
        s.item('candle').color = this.current.settings.candle;
      }
      if (id === 'altar') {
        s.spawn('mat-star', { x: 318, y: 173 });
        s.spawn('plate-bronze', { x: 115, y: 238 });
        s.spawn('incense', { x: 510, y: 241 });
      } else if (id === 'divination') {
        const mat = s.spawn('mat-spread', { x: 317, y: 173, slots: 5 });
        for (const slot of D.spreadSlots(5)) s.snapCard(s.spawn('tarot', { x: mat.x + slot.x, y: mat.y + slot.y }));
      } else if (id === 'potions') {
        s.spawn('cauldron', { x: 327, y: 167 });
        s.spawn('bottle-round', { x: 222, y: 226 });
        s.spawn('bottle-tall', { x: 426, y: 226 });
      }
      this.applyStyle();
      this.capture();
    }
    serialize(profile) {
      this.capture();
      const altars = {};
      for (const { id } of ALTARS) {
        const a = this.rooms[id];
        altars[id] = { settings: a.settings, title: a.title, magicText:a.magicText, deck: a.deck,
          items: a.items.map(item => {
            const copy = cleanItem(item, a.settings);
            if (copy?.potion) copy.potion = { signature: copy.potion.signature };
            return copy;
          }).filter(Boolean) };
      }
      return JSON.stringify({ format: 'sigillum-altares', version: 1, profile, active: this.active, altars, magic:this.magicSnapshot?.(),draconic:this.dragonSnapshot?.(),dragonActive:this.dragonActive?.()===true });
    }
  }
  root.AltarWorkspace = { Workspace, ALTARS, covers, palette, style, readSave, cleanItem };
})(window);
