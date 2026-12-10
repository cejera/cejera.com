(function (root) {
  'use strict';
  const ELEMENTS = Object.freeze([
    { id: 'vida', name: 'Vida', action: 'Germinação', description: 'Raízes atravessam o traço. O desenho se torna folha e volta ao chão.', duration: 6800 },
    { id: 'fogo', name: 'Fogo', action: 'Combustão', description: 'A forma vira brasa, cinza e silêncio.', duration: 6500 },
    { id: 'terra', name: 'Terra', action: 'Soterramento', description: 'O traço se fragmenta. Pedra e poeira recebem o que resta.', duration: 6400 },
    { id: 'agua', name: 'Água', action: 'Dissolução', description: 'Uma maré sobe. A tinta se dilui e escorre para fora da forma.', duration: 6800 },
    { id: 'ar', name: 'Ar', action: 'Dispersão', description: 'Correntes de ar levam cada fragmento para longe do centro.', duration: 6000 },
    { id: 'energia', name: 'Energia', action: 'Descarga', description: 'O desenho se desliga em filamentos, arcos e partículas.', duration: 6200 },
    { id: 'sol', name: 'Sol', action: 'Sublimação', description: 'O traço converge num núcleo e se desfaz em raios de luz.', duration: 6800 },
    { id: 'tempo', name: 'Tempo', action: 'Erosão', description: 'Os instantes viram grãos. O desenho atravessa uma ampulheta e desaparece.', duration: 7200 }
  ].map(Object.freeze));
  const WORDS = Object.freeze(['ALAKAZAM','ABRACADABRA','SINSALABIM','ZIRIGUIDUM','HOCUSPOCUS','ALAKAZIM','ABRACALUZ','LUMINARA','MIRALUM','ZIMBALÁ','ASTRALIM','LUMIZAR','ZAFIRUM','ORBALUZ','CINTILUM','ESTRELIM','ZIGURAM','RIMBOLIM','VIRALUME','LUMINOR','ABRACASOL','ALAKALUM','ZIMZALUZ','CIRANDUM','FULGURIM','NEBULIM','ZURUMBA','LUNARIM','TARAMBÁ','ALUMIAR','VENTURIM','TINTALUZ','FAROLIM','SOLARUM','ZAMBALUZ','MIRABILUM','ZIRILUZ','ABRACAVENTO','LUMICANTO','TRAMALUM','FAGULHIM','BRILHARIM','LUNAZIM','TINTARAM','ARANDUM','MIRALUZ','ZIMBALUM','CINTILAR','VENTOLIM','TRALALUZ']);
  const PENS = Object.freeze([{name:'Ramo vivo',detail:'Ramo entrelaçado e folhas novas.'},{name:'Brasa',detail:'Madeira carbonizada e uma chama inquieta.'},{name:'Obsidiana',detail:'Pedra facetada e uma lasca de metal.'},{name:'Maré',detail:'Curvas de água e ponta de concha.'},{name:'Pluma',detail:'Uma pena leve e nervura de prata.'},{name:'Condutora',detail:'Bobinas, fios torcidos e uma descarga.'},{name:'Helíaca',detail:'Um disco solar cercado de raios.'},{name:'Clepsidra',detail:'Uma ampulheta, areia e anéis de tempo.'}].map(Object.freeze));
  const PAPERS = Object.freeze([{id:'white',name:'Branco',color:'#efefeb'},{id:'gray',name:'Cinza',color:'#cecece'},{id:'ivory',name:'Marfim',color:'#e8dfcb'},{id:'rose',name:'Rosa pálido',color:'#e7cdd4'},{id:'sage',name:'Sálvia',color:'#d4ddce'},{id:'lavender',name:'Lavanda',color:'#d8d3e5'}].map(Object.freeze));
  const BREATHS = Object.freeze({solar:{name:'Solar',phases:[['INSPIRE',4],['PAUSA SUAVE · OPCIONAL',2],['SOLTE',4]]},flow:{name:'Fluxo',phases:[['INSPIRE',4],['SOLTE',4]]},tide:{name:'Maré',phases:[['INSPIRE',4],['SOLTE',6]]},free:{name:'Livre',phases:[['NO SEU RITMO',5],['NO SEU RITMO',5]]}});
  const GNOSIS_DURATION=300000, GNOSIS_DURATIONS=Object.freeze([10000,60000,180000,300000,900000]), GENERATION_DURATION=7600;
  const STAGES=Object.freeze(['idle','formulate','generation','draw','sealing','gnosis','charged','element','destruction','complete']);
  const TRANSITIONS=Object.freeze({idle:['formulate'],formulate:['generation','idle'],generation:['draw'],draw:['sealing'],sealing:['gnosis'],gnosis:['charged'],charged:['element'],element:['destruction'],destruction:['complete'],complete:['formulate','idle']});
  function clamp(value, min = 0, max = 1) { return Math.min(max, Math.max(min, value)); }
  function canTransition(from, to) { return (TRANSITIONS[from] || []).includes(to); }
  function stageIndex(stage){return ({idle:0,formulate:0,generation:0,draw:1,sealing:1,gnosis:2,charged:2,element:3,destruction:3,complete:4})[stage];}
  function breathAt(milliseconds,mode='solar'){
    const phases=(BREATHS[mode]||BREATHS.solar).phases,total=phases.reduce((n,p)=>n+p[1],0),seconds=milliseconds/1000%total;let offset=0;
    for(let i=0;i<phases.length;i++){const [label,length]=phases[i];if(seconds<offset+length){const p=(seconds-offset)/length;return {index:i,label,remaining:Math.ceil(length*(1-p)),expand:label==='INSPIRE'?p:label.startsWith('PAUSA')?1:label==='SOLTE'?1-p:(Math.sin(p*Math.PI-Math.PI/2)+1)/2,cycle:Math.floor(milliseconds/1000/total)};}offset+=length;}
  }
  function chooseWord(){const array=new Uint32Array(1);if(root.crypto?.getRandomValues){const limit=Math.floor(0x100000000/WORDS.length)*WORDS.length;do{root.crypto.getRandomValues(array);}while(array[0]>=limit);return WORDS[array[0]%WORDS.length];}return WORDS[Math.floor(Math.random()*WORDS.length)];}
  function point(x, y) { return { x: Math.round(clamp(x, 0, 200)), y: Math.round(clamp(y, 0, 200)) }; }
  // Seeded visual noise is deliberately independent of the intention.
  function random(seed) {
    let n = seed >>> 0;
    return () => { n += 0x6D2B79F5; let t = n; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  const api=Object.freeze({ELEMENTS,WORDS,PENS,PAPERS,BREATHS,GNOSIS_DURATION,GNOSIS_DURATIONS,GENERATION_DURATION,STAGES,TRANSITIONS,clamp,canTransition,stageIndex,breathAt,chooseWord,point,random});
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.RitualModel = api;
})(typeof window !== 'undefined' ? window : globalThis);
