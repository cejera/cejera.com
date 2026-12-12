(function (root) {
  'use strict';
  const Base = root.RitualScene;
  const A = root.VivaArt;
  const D = root.VivaData;
  const G = root.RitualModel;
  const WINE = Object.freeze({ id: 'wine', color: '#8b314b' });
  const BREAD = 'bread-loaf';
  const CHALICE = 'chalice';
  const WINE_BOTTLE = 'wine-bottle';
  const OFFERING_TYPES = new Set([BREAD, CHALICE]);
  const POTION_VOLUMES = 3;
  const WINE_VOLUMES = 4;
  const BREAD_PORTIONS = 4;
  const DAGGERS = new Set(['ceremony-dagger', 'dagger']);
  const isPotionBottle = item => item?.kind.startsWith('bottle-');
  const isBottle = item => item?.kind === WINE_BOTTLE || isPotionBottle(item);
  const plural = (count, unit, units) => count + ' ' + (count === 1 ? unit : units);

  function servings(item) {
    const capacity = item.kind === BREAD ? BREAD_PORTIONS
      : item.kind === WINE_BOTTLE ? WINE_VOLUMES
      : item.kind === CHALICE ? Number(Boolean(item.drink))
      : item.potion ? POTION_VOLUMES : 0;
    return Number.isInteger(item.servings) ? G.clamp(item.servings, 0, capacity) : capacity;
  }

  class OfferingScene extends Base {
    constructor(canvas) {
      super(canvas);
      this.offeringEffects = [];
    }

    clearMotion() {
      super.clearMotion();
      if (this.offeringEffects) this.offeringEffects.length = 0;
    }

    spawn(kind, options = {}) {
      const item = super.spawn(kind, options);
      if (!item) return item;
      if (OFFERING_TYPES.has(kind) || isBottle(item)) item.servings = servings(item);
      return item;
    }

    actionsFor(item = this.selected()) {
      if (!item) return [];
      if (item.kind === BREAD && servings(item)) return [{ id: 'break-bread', label: 'Partir pão' }];
      if (item.kind === CHALICE && item.drink && servings(item)) {
        return [{ id: 'sip', label: item.drink.id === 'potion' ? 'Provar poção' : 'Beber um gole' }];
      }
      if (item.kind === WINE_BOTTLE && servings(item)) return [{ id: 'pour', label: 'Servir vinho no cálice' }];
      if (isPotionBottle(item) && item.potion && servings(item)) {
        return [{ id: 'sip', label: 'Provar poção' }, { id: 'pour', label: 'Servir poção no cálice' }];
      }
      return [];
    }

    gesture(action, id = this.selectedId) {
      const item = this.item(id);
      if (!item) return false;
      if (action === 'break-bread' && item.kind === BREAD) return this.breakBread(item);
      if (action === 'sip' && (item.kind === CHALICE || isPotionBottle(item))) return this.sip(item);
      if (action === 'pour' && isBottle(item)) {
        const cup = this.nearestChalice(item, Infinity, true);
        if (!cup) {
          this.emit('Coloque um cálice vazio neste altar.');
          return false;
        }
        return this.pour(item, cup);
      }
      return false;
    }

    describeOffering(item) {
      if (!item) return null;
      const remaining = servings(item);
      if (item.kind === BREAD) return remaining ? plural(remaining, 'porção de pão', 'porções de pão') + '.' : 'O pão já foi repartido.';
      if (item.kind === WINE_BOTTLE) return remaining
        ? plural(remaining, 'dose de vinho', 'doses de vinho') + '. Arraste a garrafa até um cálice.'
        : 'Garrafa vazia.';
      if (item.kind === CHALICE) return remaining && item.drink
        ? 'Um gole de ' + (item.drink.id === 'potion' ? (item.potion?.name || 'poção') : 'vinho') + '.'
        : 'Cálice vazio. Passe uma garrafa ou um frasco cheio por cima e solte.';
      if (isPotionBottle(item) && item.potion) return remaining
        ? plural(remaining, 'gole', 'goles') + ' de ' + item.potion.name + '. Você pode provar, servir ou personalizar o rótulo.'
        : 'Frasco vazio de ' + item.potion.name + '. Passe por uma poção pronta para reabastecer.';
      if (DAGGERS.has(item.kind)) return 'Utensílio do altar. Arraste até um pão para separar uma porção.';
      return null;
    }

    reactItem(id) {
      const item = this.item(id);
      if (!item) return;
      const description = this.describeOffering(item);
      if (description) {
        this.selectedId = id;
        item.reacted = this.visualTime;
        this.emit(description);
        return;
      }
      if (!root.PropInteractions?.run?.(this, item)) super.reactItem(id);
    }

    tryFill(bottle) {
      const pot = this.nearCauldron(bottle, true);
      if (!pot?.potion) return false;
      if (bottle.potion?.signature === pot.potion.signature && servings(bottle) === POTION_VOLUMES) return false;
      bottle.potion = { ...pot.potion };
      bottle.servings = POTION_VOLUMES;
      bottle.reacted = this.visualTime;
      this.burst(bottle, 3, pot.potion.color, 22, pot.potion.seed);
      this.emit('Frasco preenchido com ' + pot.potion.name + ': três goles.');
      return true;
    }

    nearestChalice(item, radius = 43, emptyOnly = false) {
      let closest = null;
      let best = radius;
      for (const candidate of this.items) {
        if (candidate.kind !== CHALICE || candidate.id === item.id || emptyOnly && servings(candidate)) continue;
        const distance = Math.hypot(candidate.x - item.x, candidate.y - item.y);
        if (distance >= best) continue;
        best = distance;
        closest = candidate;
      }
      return closest;
    }

    breadNear(item) {
      return this.items.find(another => another.kind === BREAD && servings(another) &&
        Math.hypot(another.x - item.x, another.y - item.y) < 43);
    }

    handleOfferingDrop(item, drag) {
      if (isBottle(item) && servings(item)) {
        const cup = this.nearestChalice(item);
        if (cup && this.pour(item, cup)) {
          this.settleNear(item, cup, drag.originX);
          return true;
        }
      }
      if (DAGGERS.has(item.kind)) {
        const bread = this.breadNear(item);
        if (bread && this.breakBread(bread)) {
          this.settleNear(item, bread, drag.originX);
          return true;
        }
      }
      return OFFERING_TYPES.has(item.kind) && this.snapOffering(item);
    }

    settleNear(item, target, originX) {
      const side = originX < target.x ? -1 : 1;
      const separation = (item.w + target.w) / 2 + 8;
      const x = target.x + side * separation;
      this.moveItem(item.id, x < 53 || x > 575 ? target.x - side * separation : x, target.y + 8);
    }

    pour(source, cup) {
      const count = servings(source);
      if (!count || !isBottle(source)) return false;
      if (servings(cup)) {
        this.emit('O cálice já está servido.');
        return false;
      }
      const potion = isPotionBottle(source) ? source.potion : null;
      if (isPotionBottle(source) && !potion) return false;
      source.servings = count - 1;
      source.reacted = this.visualTime;
      cup.servings = 1;
      cup.drink = potion ? { id: 'potion', color: potion.color } : { ...WINE };
      if (potion) cup.potion = { ...potion };
      else delete cup.potion;
      cup.reacted = this.visualTime;
      this.pushEffect({
        type: 'pour', sourceId: source.id, targetId: cup.id, color: cup.drink.color, duration: 720
      });
      this.selectedId = cup.id;
      this.onPropSound?.('offering-pour');
      this.emit((potion ? potion.name : 'Vinho') + ' servido no cálice.');
      return true;
    }

    sip(item) {
      const count = servings(item);
      const isCup = item.kind === CHALICE;
      if (!count || (isCup ? !item.drink : !item.potion)) return false;
      const potion = isCup && item.drink.id !== 'potion' ? null : item.potion;
      const drinkName = potion ? potion.name : 'Vinho';
      item.servings = count - 1;
      if (isCup) {
        item.drink = null;
        delete item.potion;
      }
      item.reacted = this.visualTime;
      this.selectedId = item.id;
      if (potion) {
        this.burst(item, potion.element, potion.color, 38 + potion.seed % 21, potion.seed);
        this.pushEffect({ type: 'sip', sourceId: item.id, color: potion.color,
          element: potion.element, seed: potion.seed, duration: 1900 });
      } else {
        this.burst(item, 3, WINE.color, 30, 55);
        this.pushEffect({ type: 'sip', sourceId: item.id, color: WINE.color, element: 3, seed: 191, duration: 1050 });
      }
      this.onPropSound?.('offering-sip');
      this.emit(drinkName + ' provado. ' + (isCup ? 'O cálice está vazio.' : plural(item.servings, 'gole restante.', 'goles restantes.')));
      return true;
    }

    breakBread(item) {
      const remaining = servings(item);
      if (!remaining) return false;
      item.servings = remaining - 1;
      item.reacted = this.visualTime;
      this.selectedId = item.id;
      this.pushEffect({ type: 'crumbs', sourceId: item.id, color: '#d9ad65', duration: 780 });
      this.onPropSound?.('offering-bread');
      this.emit('Pão partido. ' + (item.servings ? plural(item.servings, 'porção restante.', 'porções restantes.') : 'Todas as porções foram separadas.'));
      return true;
    }

    pushEffect(effect) {
      this.offeringEffects = [...this.offeringEffects.slice(-7), { ...effect, start: this.visualTime }];
    }

    drawTargets(ctx) {
      super.drawTargets(ctx);
      const item = this.drag?.moved ? this.item(this.drag.id) : null;
      if (!item || this.trashAt(this.drag.point)) return;
      const target = (isBottle(item) && servings(item) && this.nearestChalice(item, 43, true)) ||
        (DAGGERS.has(item.kind) && this.breadNear(item));
      if (!target) return;
      ctx.save();
      ctx.globalAlpha = .72;
      A.ring(ctx, target.x, target.y + 8, target.w * .53, '#e6d0a0', .5);
      ctx.restore();
    }

    drawEffect(effect, stage) {
      const source = this.item(effect.sourceId);
      if (!source) return;
      const ctx = this.ctx;
      const progress = G.clamp((stage.time - effect.start) / effect.duration);
      const phase = stage.soft ? 0 : progress;
      ctx.save();
      ctx.globalAlpha = (1 - progress) * .9;
      if (effect.type === 'pour') {
        const cup = this.item(effect.targetId);
        if (cup) {
          const inward = Math.sign(cup.x - source.x);
          const startX = source.x + inward * 9;
          const startY = source.y - source.h * .32;
          const targetY = cup.y - cup.h * .22;
          for (let i = 0; i < 11; i++) {
            const p = G.clamp((i / 10 + phase * .25) % 1);
            A.p(ctx, startX + (cup.x - startX) * p, startY + (targetY - startY) * p - Math.sin(p * Math.PI) * 13,
              i % 3 === 0 ? 2 : 1, 2, i % 3 ? effect.color : '#eec8c6');
          }
        }
      } else if (effect.type === 'crumbs') {
        for (let i = 0; i < 9; i++) {
          const direction = i * 2.39996;
          const distance = 8 + (22 + i * 2) * phase;
          A.p(ctx, source.x + Math.cos(direction) * distance, source.y + Math.sin(direction) * distance * .52 + phase * phase * 17,
            i % 3 === 0 ? 2 : 1, 2, i % 2 ? effect.color : '#f1d39a');
        }
      } else if (effect.type === 'sip') {
        const count = stage.soft ? 7 : 14 + effect.seed % 7;
        const spin = (effect.element % 2 ? -1 : 1) * phase * (2 + effect.seed % 3);
        for (let i = 0; i < count; i++) {
          const radians = i * Math.PI * 2 / count + spin;
          const radius = 24 + phase * (28 + (i % 3) * 12);
          const x = source.x + Math.cos(radians) * radius;
          const y = source.y + Math.sin(radians) * radius * .44 - 30 * phase;
          if (i % 3 === 0) A.star(ctx, x, y, 1 + effect.element % 2, '#eddec5');
          else A.p(ctx, x, y, 2, 2, effect.color);
        }
      }
      ctx.restore();
    }

    render(stage) {
      root.PropInteractions?.update?.(this, stage.time);
      super.render(stage);
      for (const item of this.items) root.PropInteractions?.draw?.(this.ctx, item, stage.time, stage.soft);
      this.offeringEffects = this.offeringEffects.filter(effect => stage.time - effect.start < effect.duration);
      for (const effect of this.offeringEffects) this.drawEffect(effect, stage);
    }
  }

  root.OfferingMechanics = Object.freeze({ WINE, servings });
  root.RitualScene = OfferingScene;
})(window);
