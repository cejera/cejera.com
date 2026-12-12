(function (root) {
  'use strict';

  const HOURGLASS_MS = 60_000;
  const SWING_MS = 1200;
  const ANSWERS = ['Sim', 'Não', 'Indefinido'];
  const RUNE_PROPS = ['crystal', 'scrying-mirror', 'runestone-set', 'wax-seal'];
  const TONES = {
    bell: [[660, .65, 'sine', .29], [1331, .32, 'sine', .15], [1971, .16, 'sine', .09]],
    coin: [[880, .11, 'triangle', .17], [1220, .19, 'sine', .10, 1000], [1540, .08, 'triangle', .09]],
    glass: [[523, .32, 'sine', .15], [784, .48, 'sine', .11], [1047, .19, 'sine', .07]],
    mirror: [[392, .32, 'sine', .19, 550], [590, .48, 'sine', .08, 770]],
    rune: [[255, .16, 'triangle', .16], [382, .23, 'sine', .08]],
    wax: [[160, .12, 'triangle', .17, 74]],
    sand: [[165, .12, 'triangle', .12, 132]],
    complete: [[523, .47, 'sine', .16], [784, .7, 'sine', .12]],
    pendulum: [[280, .26, 'sine', .14, 224]],
    answer: [[335, .4, 'sine', .12], [500, .11, 'triangle', .10]],
    key: [[340, .12, 'triangle', .13, 460], [550, .19, 'sine', .11]],
    salt: [[540, .12, 'sine', .08]],
    grind: [[110, .21, 'triangle', .12, 85]],
    stone: [[480, .3, 'sine', .10], [720, .23, 'sine', .08]],
    lyre: [[262, .7, 'triangle', .17], [330, .8, 'sine', .13], [392, .9, 'sine', .13]],
    'coin-flip': [[980, .16, 'triangle', .14, 750], [1415, .2, 'sine', .10]],
    cornucopia: [[392, .22, 'sine', .14], [659, .38, 'sine', .13], [988, .61, 'sine', .09]],
    'insect-moth': [[505, .17, 'sine', .08, 485]],
    'insect-scarab': [[235, .12, 'triangle', .08, 330]],
    'insect-firefly': [[784, .3, 'sine', .08, 1047]],
    'insect-cricket': [[2500, .19, 'triangle', .04, 3380]],
    'ritual-offering': [[262, .45, 'sine', .12], [393, .65, 'sine', .09]],
    'offering-pour': [[270, .25, 'sine', .12, 150], [137, .34, 'triangle', .055]],
    'offering-sip': [[330, .21, 'sine', .09], [495, .4, 'sine', .06]],
    'offering-bread': [[150, .085, 'triangle', .13, 80], [230, .07, 'square', .03]]
  };
  const NOISES = {
    wax: [.13, 600, .14], sand: [.25, 2500, .10], rune: [.11, 1900, .09],
    salt: [.19, 3500, .10], grind: [.36, 440, .17], 'insect-moth': [.10, 2250, .06]
  };
  let runes = [];

  function setRunes(source) {
    runes = source.map(stencil => {
      const mask = document.createElement('canvas');
      mask.width = stencil.width;
      mask.height = stencil.height;
      const ctx = mask.getContext('2d');
      ctx.drawImage(stencil, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = '#ead9bc';
      ctx.fillRect(0, 0, mask.width, mask.height);
      return mask;
    });
  }

  function sound(audio, cue) {
    if (!audio?.enabled) return;
    const play = () => {
      for (const voice of TONES[cue] || []) audio.tone(...voice);
      if (NOISES[cue]) audio.noise(...NOISES[cue]);
    };
    if (audio.context?.state === 'running') play();
    else audio.unlock().then(ready => { if (ready) play(); });
  }

  function timerText(milliseconds) {
    const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
    return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
  }

  function emit(scene, message, cue) {
    scene.emit(message);
    if (cue) scene.onPropSound?.(cue);
  }

  function runeName(index) {
    return root.RitualModel.ELEMENTS[index].name;
  }

  function nextRune(previous) {
    const count = root.RitualModel.ELEMENTS.length;
    if (Number.isInteger(previous)) return (previous + 1 + root.VivaData.randomInt(count - 1)) % count;
    return root.VivaData.randomInt(count);
  }

  const actions = {
    'spell-bell'(scene) {
      emit(scene, 'O sino marca o compasso.', 'bell');
    },
    hourglass(scene, item) {
      item.sandEnd = Date.now() + HOURGLASS_MS;
      emit(scene, 'Ampulheta virada. A areia corre por um minuto.', 'sand');
    },
    pendulum(scene, item) {
      item.propAnswer = null;
      item.pendingAnswer = ANSWERS[root.VivaData.randomInt(ANSWERS.length)];
      item.answerAt = scene.visualTime + SWING_MS;
      emit(scene, 'O pêndulo oscila. Sorteio em andamento.', 'pendulum');
    },
    crystal(scene, item) {
      item.tint = ((item.tint || 0) + 1) % 3;
      item.propRune = nextRune(item.propRune);
      emit(scene, 'A esfera revelou a runa de ' + runeName(item.propRune) + '.', 'glass');
    },
    'scrying-mirror'(scene, item) {
      item.propRune = nextRune(item.propRune);
      emit(scene, 'O reflexo revelou a runa de ' + runeName(item.propRune) + '.', 'mirror');
    },
    'runestone-set'(scene, item) {
      item.propRune = nextRune(item.propRune);
      emit(scene, 'Pedra tirada. Runa de ' + runeName(item.propRune) + '.', 'rune');
    },
    'wax-seal'(scene, item) {
      const first = Number.isInteger(scene.penIndex) && scene.penIndex >= 0 && scene.penIndex < 8 ? scene.penIndex : 0;
      item.propRune = Number.isInteger(item.propRune) ? (item.propRune + 1) % 8 : first;
      emit(scene, 'O sinete imprimiu a runa de ' + runeName(item.propRune) + ' na cera.', 'wax');
    },
    coins(scene, item) {
      item.coinCount = 2 + root.VivaData.randomInt(4);
      emit(scene, item.coinCount + ' moedas tilintaram sobre o altar.', 'coin');
    },
    'salt-bowl'(scene) {
      emit(scene, 'Uma pitada de sal cai sobre a tigela.', 'salt');
    },
    mortar(scene) {
      emit(scene, 'O pilão bate contra o almofariz.', 'grind');
    },
    'ritual-key'(scene, item) {
      item.rotation = ((item.rotation || 0) + 90) % 360;
      emit(scene, 'A chave antiga foi girada.', 'key');
    },
    quartz(scene) {
      emit(scene, 'Um reflexo cruza as faces do quartzo.', 'stone');
    },
    obsidian(scene) {
      emit(scene, 'Uma faixa violeta passa pela obsidiana.', 'mirror');
    },
    lyre(scene) {
      emit(scene, 'As cordas da lira vibram.', 'lyre');
    }
  };

  function run(scene, item) {
    if (!item || !Object.hasOwn(actions, item.kind)) return false;
    scene.selectedId = item.id;
    item.reacted = scene.visualTime;
    actions[item.kind](scene, item);
    return true;
  }

  function update(scene, time) {
    let now;
    for (const item of scene.items) {
      if (item.kind === 'hourglass' && item.sandEnd) {
        now ??= Date.now();
        if (now >= item.sandEnd) {
          item.sandEnd = 0;
          emit(scene, 'A areia da ampulheta terminou.', 'complete');
        }
      }
      if (item.kind === 'pendulum' && item.pendingAnswer && time >= item.answerAt) {
        item.propAnswer = item.pendingAnswer;
        item.pendingAnswer = null;
        emit(scene, 'Sorteio do pêndulo: ' + item.propAnswer + '.', 'answer');
      }
    }
  }

  function persistent(item, data) {
    if (RUNE_PROPS.includes(item.kind) && Number.isInteger(data.propRune) && data.propRune >= 0 && data.propRune < 8) {
      item.propRune = data.propRune;
    }
    if (item.kind === 'pendulum' && ANSWERS.includes(data.propAnswer)) item.propAnswer = data.propAnswer;
    if (item.kind === 'hourglass' && Number.isFinite(data.sandEnd)) {
      const now = Date.now();
      item.sandEnd = data.sandEnd > now ? Math.min(now + HOURGLASS_MS, data.sandEnd) : 0;
    }
  }

  function badge(ctx, art, item, value, color = '#e3cfaa') {
    const y = item.y + item.h / 2 - 1;
    ctx.font = '600 7px "Source Code Pro", monospace';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    const width = Math.ceil(ctx.measureText(value).width) + 10;
    art.p(ctx, item.x - width / 2, y - 4, width, 10, '#201c22');
    art.p(ctx, item.x - width / 2, y + 5, width, 1, '#80716d');
    ctx.fillStyle = color;
    ctx.fillText(value, item.x, y + 1);
  }

  function shimmer(ctx, art, item, progress, color, soft) {
    ctx.globalAlpha = (1 - progress) * .85;
    for (let i = 0; i < 4; i++) {
      const distance = 5 + (soft ? 0 : progress * 18);
      art.star(ctx, item.x + (i - 1.5) * distance, item.y - 15 - i * 2,
        1 + (i % 2), color);
    }
  }

  function hourglass(ctx, art, item, time, soft) {
    const started = item.sandEnd !== undefined;
    const remaining = started ? Math.max(0, item.sandEnd - Date.now()) : HOURGLASS_MS;
    const fill = Math.min(1, remaining / HOURGLASS_MS);
    const x = item.x;
    const y = item.y;
    art.poly(ctx, [[x-8,y-19],[x+8,y-19],[x+5,y-7],[x,y-1],[x-5,y-7]], '#354253');
    art.poly(ctx, [[x,y+1],[x+6,y+11],[x+8,y+21],[x-8,y+21],[x-6,y+11]], '#354253');
    if (fill > 0) {
      const sand = Math.ceil(7 * fill);
      art.poly(ctx, [[x-sand,y-1-sand*2],[x+sand,y-1-sand*2],[x,y-1]], '#e3b76f');
      if (started) art.p(ctx, x, y + (soft ? 2 : 3 + (time / 92) % 13), 1, 2, '#f1d597');
    }
    art.poly(ctx, [[x,y+21-Math.ceil((1-fill)*10)],[x+8,y+21],[x-8,y+21]], '#d8a463');
    if (started) badge(ctx, art, item, timerText(remaining));
  }

  function draw(ctx, item, time, soft = false) {
    if (!Object.hasOwn(actions, item.kind)) return;
    const art = root.VivaArt;
    const progress = Math.max(0, Math.min(1, (time - (item.reacted ?? -10000)) / 1150));
    ctx.save();
    if (RUNE_PROPS.includes(item.kind) && Number.isInteger(item.propRune)) {
      const offsets = { crystal: [2,-6,15], 'scrying-mirror': [0,-9,14], 'runestone-set': [-18,-11,15], 'wax-seal': [-14,8,11] };
      const [x, y, size] = offsets[item.kind];
      const mask = runes[item.propRune];
      art.oval(ctx, item.x + x, item.y + y, Math.ceil(size / 2) + 1, Math.ceil(size / 2) - 1, '#302738');
      if (mask) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(mask, Math.round(item.x + x - size / 2), Math.round(item.y + y - size / 2), size, size);
      }
    }
    if (item.kind === 'pendulum') {
      if (item.pendingAnswer) badge(ctx, art, item, '...');
      else if (item.propAnswer) badge(ctx, art, item, item.propAnswer);
    } else if (item.kind === 'hourglass') {
      hourglass(ctx, art, item, time, soft);
    }
    if (progress < 1) {
      switch (item.kind) {
        case 'spell-bell':
          ctx.globalAlpha = (1 - progress) * .75;
          art.ring(ctx, item.x, item.y + 8, 20 + (soft ? 0 : progress * 16), '#e4bd7a', .42);
          art.ring(ctx, item.x, item.y + 8, 25 + (soft ? 0 : progress * 19), '#9a754d', .44);
          break;
        case 'coins':
          for (let i = 0; i < (item.coinCount || 0); i++) {
            const spread = soft ? 10 : 7 + progress * 11;
            const x = item.x + (i - (item.coinCount - 1) / 2) * spread;
            const y = item.y + 14 - (soft ? 2 : Math.sin(progress * Math.PI) * (17 + i * 2));
            art.oval(ctx, x, y, 4, 2, '#d0a25c');
            art.p(ctx, x - 2, y - 1, 3, 1, '#f2db9d');
          }
          break;
        case 'salt-bowl':
        case 'mortar':
          ctx.globalAlpha = 1 - progress;
          for (let i = 0; i < 8; i++) {
            art.p(ctx, item.x - 12 + i * 3, item.y - 9 - (soft ? 4 : Math.sin(progress * Math.PI) * (14 + i * 2) + i % 3), 1, 2, '#e2d6bf');
          }
          break;
        case 'quartz':
        case 'obsidian':
        case 'lyre':
        case 'ritual-key':
          shimmer(ctx, art, item, progress, item.kind === 'obsidian' ? '#b499c4' : '#eddc9d', soft);
          break;
      }
    }
    ctx.restore();
  }

  root.PropInteractions = Object.freeze({ run, draw, update, persistent, setRunes, sound });
})(window);
