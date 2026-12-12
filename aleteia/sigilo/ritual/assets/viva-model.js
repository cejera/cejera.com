(function(root){
  'use strict';
  const G=root.RitualModel;
  const PAPERS=Object.freeze([
    ['white','Branco','#efefeb'],['gray','Cinza','#cecece'],['ivory','Marfim','#e8dfcb'],['rose','Rosa pálido','#e7cdd4'],['sage','Sálvia','#d4ddce'],['lavender','Lavanda','#d8d3e5'],
    ['ice','Gelo','#e3eef1'],['pearl','Pérola','#f1e8e0'],['sand','Areia','#dfc8a5'],['peach','Pêssego','#efc5ac'],['lemon','Amarelo suave','#eee3a8'],['ochre','Ocre','#d6bd82'],
    ['lilac','Lilás','#c3b6df'],['sky','Azul celeste','#bccfe9'],['lagoon','Lagoa','#adc7cd'],['fern','Samambaia','#b7d2b0'],['pistachio','Pistache','#d2dba8'],['clay','Argila','#d9b2a3'],
    ['copper','Cobre claro','#d8c1b1'],['gold','Ouro velho','#e4d190'],['salmon','Salmão','#e6b8b8'],['mist','Névoa','#c1c4d4'],['mint','Hortelã','#c4e1d1'],['oat','Aveia','#ded5bb'],
    ['ash','Cinza de lua','#b8b6c4'],['jade','Jade pálido','#a9c9b4'],['orchid','Orquídea','#d8b9d2'],['russet','Terracota clara','#d6a38e']
  ].map(([id,name,color])=>Object.freeze({id,name,color})));
  const COLORS=Object.freeze(['#6ba96f','#ec813b','#ac8250','#5ca3d4','#b8e2e6','#ac88db','#e4c56d','#84babd']);
  const majorNames=['O Louco','O Mago','A Sacerdotisa','A Imperatriz','O Imperador','O Hierofante','Os Enamorados','O Carro','A Força','O Eremita','A Roda da Fortuna','A Justiça','O Enforcado','A Morte','A Temperança','O Diabo','A Torre','A Estrela','A Lua','O Sol','O Julgamento','O Mundo'];
  const roman=['0','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV','XVI','XVII','XVIII','XIX','XX','XXI'];
  const suits=[{id:'wands',name:'Paus',color:'#bd7553'},{id:'cups',name:'Copas',color:'#7cadd0'},{id:'swords',name:'Espadas',color:'#9ea5bc'},{id:'coins',name:'Ouros',color:'#d4b667'}];
  const ranks=['Ás','Dois','Três','Quatro','Cinco','Seis','Sete','Oito','Nove','Dez','Pajem','Cavaleiro','Rainha','Rei'];
  const TAROT=Object.freeze(majorNames.map((name,index)=>Object.freeze({id:'major-'+index,name,arcana:'major',index,label:roman[index],color:COLORS[index%8]})).concat(suits.flatMap(suit=>ranks.map((rank,index)=>Object.freeze({id:suit.id+'-'+(index+1),name:rank+' de '+suit.name,arcana:'minor',suit:suit.id,rank:index+1,label:index<10?String(index+1):['P','C','R','K'][index-10],color:suit.color})))));
  const HERBS=Object.freeze([['laurel','Louro','#91a16b'],['rosemary','Alecrim','#689b83'],['rue','Arruda','#74a48a'],['pepper','Pimenta','#c75245'],['mint','Hortelã','#64a074'],['lavender','Lavanda','#aa8bc5'],['sage','Sálvia','#99aca2'],['basil','Manjericão','#78a65b'],['chamomile','Camomila','#dfcc83'],['hibiscus','Hibisco','#bc637a'],['cinnamon','Canela','#ba8859'],['anise','Anis-estrelado','#ac8056'],['fennel','Erva-doce','#9aac76'],['lemongrass','Capim-limão','#a6b66e'],['balm','Melissa','#8fb291'],['boldo','Boldo','#80a97b'],['guinea','Guiné','#75a483'],['eucalyptus','Eucalipto','#98b7a8'],['petals','Pétalas de rosa','#c57d9e'],['clove','Cravo-da-índia','#9d755e'],['ginger','Gengibre','#c1a26d'],['patchouli','Patchouli','#83a275'],['thyme','Tomilho','#82a18b'],['oregano','Orégano','#99aa7a'],['coriander','Coentro','#7ca978'],['parsley','Salsinha','#85ae73'],['dill','Endro','#a0b27d'],['jasmine','Jasmim','#ddd5b0'],['calendula','Calêndula','#d6a15b'],['mugwort','Artemísia','#a7b29c'],['cedar','Cedro','#8b9b76'],['olive','Folhas de oliveira','#a3af8c'],['pomegranate','Sementes de romã','#be687b']].map(([id,name,color])=>Object.freeze({id,name,color})));
  const INVENTORY=Object.freeze([
    ['candle','Vela','Luz e fogo',30,64,'Clique para mudar a cor. Arraste à lixeira para descartar.'],
    ['cornucopia','Cornucópia dourada','Oferendas',82,66,'Clique para derramar frutas e moedas sobre o altar.'],
    ['roses','Rosas coloridas','Oferendas',62,54,'Flores que trocam de cor ao toque.'],
    ['coins','Saco de moedas','Moedas',51,51,'Arraste moedas avulsas para guardar. Use as ações para tirar moedas do saco.'],
    ['cauldron','Caldeirão','Poções',77,64,'Solte ervas e clique na colher para preparar a poção.'],
    ['spoon','Colher de poções','Poções',22,62,'Clique para preparar a combinação do caldeirão vinculado.'],
    ['bottle-round','Frasco redondo','Frascos',36,48,'Passe sobre uma poção pronta para encher. Rótulo editável.'],
    ['bottle-tall','Frasco alto','Frascos',28,60,'Passe sobre uma poção pronta para encher. Rótulo editável.'],
    ['bottle-square','Frasco quadrado','Frascos',39,47,'Passe sobre uma poção pronta para encher. Rótulo editável.'],
    ['bottle-heart','Frasco coração','Frascos',43,46,'Passe sobre uma poção pronta para encher. Rótulo editável.'],
    ['crystal','Bola de cristal','Oráculos',59,67,'A esfera revela uma runa ao toque.'],
    ['tarot','Carta de tarot','Oráculos',44,70,'78 cartas disponíveis. Clique para revelar ou virar.'],
    ['mat-star','Pano com septagrama','Panos',242,170,'Pano preto com o septagrama da Ordem.'],
    ['mat-spread','Pano para tiragem','Panos',262,165,'Locais para 3, 5 ou 7 cartas. As cartas encaixam ao soltar perto.'],
    ['grapes','Cacho de uvas','Frutas',48,48,'Uvas violetas para uma mesa abundante.'],
    ['pomegranate','Romã','Frutas',43,44,'Casca vermelha e sementes brilhantes ao toque.'],
    ['olive','Ramo de oliveira','Mitologia',65,38,'Um ramo de folhas prateadas.'],
    ['lyre','Lira dourada','Mitologia',48,62,'As cordas vibram em um pequeno acorde.'],
    ['shell','Concha','Mitologia',55,38,'Uma concha nacarada que reflete as cores da água.'],
    ['laurel','Coroa de louros','Mitologia',58,48,'Uma coroa de folhas, aberta para novas histórias.'],
    ['apple','Maçã dourada','Mitologia',38,43,'Uma maçã que cintila. Nem toda oferta precisa ser obediente.'],
    ['amphora','Ânfora','Mitologia',45,65,'Cerâmica pintada e um reflexo de vinho.'],
    ['apple-red','Maçã vermelha','Frutas',38,43,'Uma fruta separada para colocar nos pratos ou na cornucópia.'],
    ['pear','Pera','Frutas',35,46,'Uma pera dourada e verde para as oferendas.'],
    ['orange','Laranja','Frutas',37,40,'Uma laranja com folha, livre para compor.'],
    ['lemon','Limão','Frutas',43,34,'Um limão amarelo para a mesa.'],
    ['banana','Bananas','Frutas',50,42,'Um pequeno cacho de bananas.'],
    ['fig','Figo','Frutas',38,44,'Um figo aberto com sementes claras.'],
    ['cherries','Cerejas','Frutas',43,44,'Duas cerejas vermelhas, com cabos e folha.'],
    ['plate-bronze','Prato de bronze','Oferendas',108,56,'Solte oferendas sobre o prato. Elas acompanham seus movimentos.'],
    ['plate-silver','Prato de prata','Oferendas',108,56,'Solte oferendas sobre o prato. Elas acompanham seus movimentos.'],
    ['plate-gold','Prato de ouro','Oferendas',108,56,'Solte oferendas sobre o prato. Elas acompanham seus movimentos.'],
    ['plate-white','Prato branco','Oferendas',108,56,'Solte oferendas sobre o prato. Elas acompanham seus movimentos.'],
    ['incense','Incenso','Luz e fogo',66,32,'Clique para acender ou apagar a fumaça suave.'],
    ['salt-bowl','Tigela de sal','Oferendas',52,32,'Sal em uma tigela de cerâmica azul.'],
    ['mortar','Almofariz e pilão','Poções',64,54,'Pedra de moagem para compor a bancada.'],
    ['spell-bell','Sino de latão','Instrumentos',40,54,'Um pequeno sino para marcar o início do ritual.'],
    ['hourglass','Ampulheta','Instrumentos',32,57,'A areia dourada marca o tempo no altar.'],
    ['scrying-mirror','Espelho de obsidiana','Oráculos',52,68,'Vidro negro com moldura de bronze.'],
    ['pendulum','Pêndulo de ametista','Oráculos',40,68,'Ponta facetada em uma corrente de prata.'],
    ['runestone-set','Pedras rúnicas','Oráculos',68,48,'Seixos gravados com runas.'],
    ['quartz','Quartzo','Minerais',51,54,'Cristal translúcido de faces claras.'],
    ['obsidian','Obsidiana','Minerais',47,46,'Fragmento negro com reflexos violeta.'],
    ['ritual-key','Chave antiga','Instrumentos',59,35,'Chave dourada com argola circular.'],
    ['moon-lamp','Lamparina lunar','Luz e fogo',57,63,'Luz amarela protegida por vidro verde.'],
    ['wax-seal','Lacre e sinete','Instrumentos',61,47,'Um selo vermelho e seu carimbo de bronze.'],
    ['bread-loaf','Pão rústico','Oferendas',60,38,'Parta em quatro porções ou aproxime a adaga do pão.'],
    ['wine-bottle','Garrafa de vinho','Oferendas',34,66,'Sirva o vinho num cálice.'],
    ['ceremony-dagger','Adaga cerimonial','Instrumentos',55,64,'Peça decorativa. Pode repartir pão.'],
    ['chalice','Cálice de prata','Oferendas',43,58,'Recebe um gole de vinho ou poção.'],
    ['hen','Galinha','Sacrifícios',60,48,'Oferenda virtual do altar.'],
    ['rabbit','Coelho','Sacrifícios',58,54,'Oferenda virtual do altar.'],
    ['goat','Bode','Sacrifícios',72,60,'Oferenda virtual do altar.'],
    ['insect-moth','Mariposa','Insetos',46,40,'Clique para despertar as asas.'],
    ['insect-scarab','Escaravelho','Insetos',38,40,'Clique para revelar seu brilho.'],
    ['insect-firefly','Vaga-lume','Insetos',32,36,'Clique para acender sua luz.'],
    ['insect-cricket','Grilo','Insetos',46,36,'Clique para ouvir o canto.'],
    ['coin-bronze','Moeda de bronze','Moedas',30,30,'Jogue cara ou coroa ou guarde no saco.'],
    ['coin-silver','Moeda de prata','Moedas',30,30,'Jogue cara ou coroa ou guarde no saco.'],
    ['coin-gold','Moeda de ouro','Moedas',30,30,'Jogue cara ou coroa ou guarde no saco.']
    ,['bottle-teardrop','Frasco gota','Frascos',38,58,'Vidro em forma de gota.']
    ,['bottle-crescent','Frasco crescente','Frascos',44,57,'Vidro em forma de lua.']
    ,['bottle-hex','Frasco hexagonal','Frascos',44,54,'Vidro facetado de seis lados.']
    ,['bottle-twin','Frasco duplo','Frascos',44,57,'Vidro de duas câmaras.']
    ,['bottle-pyramid','Frasco pirâmide','Frascos',48,54,'Vidro de base larga.']
    ,['bottle-orb','Frasco orbe','Frascos',48,55,'Orbe de vidro com gargalo estreito.']
    ,['crystal-rose-quartz','Quartzo rosa','Minerais',42,48,'Cristal rosado.']
    ,['crystal-amethyst','Ametista','Minerais',42,48,'Cristal violeta.']
    ,['crystal-citrine','Citrino','Minerais',42,48,'Cristal dourado.']
    ,['crystal-malachite','Malaquita','Minerais',42,48,'Pedra verde.']
    ,['crystal-lapis','Lápis-lazúli','Minerais',42,48,'Pedra azul.']
    ,['crystal-moonstone','Pedra da lua','Minerais',42,48,'Cristal de brilho prateado.']
    ,['crystal-garnet','Granada','Minerais',42,48,'Cristal avermelhado.']
    ,['crystal-aquamarine','Água-marinha','Minerais',42,48,'Cristal azul-claro.']
    ,['crystal-tiger-eye','Olho-de-tigre','Minerais',42,48,'Pedra de brilho âmbar.']
    ,['pearl','Pérola','Oferendas',30,29,'Oferenda luminosa de Afrodite.']
  ] .concat((root.DragonCatalog?.egg||[]).filter(item=>!root.DragonCatalog.find(item.kind.slice(11))?.parents).map(o=>[o.kind,o.name,o.category,o.w,o.h,o.description])).concat(HERBS.map(h=>['herb-'+h.id,h.name,'Ervas',48,42,'Arraste para o caldeirão para criar uma poção do jogo.'])).map(([kind,name,category,w,h,description])=>Object.freeze({kind,name,category,w,h,description})));
  function randomInt(n){const a=new Uint32Array(1);if(root.crypto?.getRandomValues){const limit=Math.floor(4294967296/n)*n;do{root.crypto.getRandomValues(a);}while(a[0]>=limit);return a[0]%n;}return Math.floor(Math.random()*n);}
  function shuffleDeck(){const deck=TAROT.map(card=>card.id);for(let i=deck.length-1;i>0;i--){const j=randomInt(i+1);[deck[i],deck[j]]=[deck[j],deck[i]];}return deck;}
  function inkColor(time){const phase=((time%6200)+6200)%6200;if(phase<4400||phase>=5200)return '#101010';const p=(phase-4400)/800,h=p*6,s=.8,l=.06+Math.sin(p*Math.PI)*.09,c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs(h%2-1)),m=l-c/2;let rgb=h<1?[c,x,0]:h<2?[x,c,0]:h<3?[0,c,x]:h<4?[0,x,c]:h<5?[x,0,c]:[c,0,x];return 'rgb('+rgb.map(v=>Math.min(78,Math.round((v+m)*255))).join(',')+')';}
  function spreadSlots(count=3){if(count===7)return [{x:-85,y:-27},{x:-28,y:-27},{x:29,y:-27},{x:86,y:-27},{x:-57,y:38},{x:0,y:38},{x:57,y:38}];if(count===5)return [{x:-88,y:0},{x:-44,y:0},{x:0,y:0},{x:44,y:0},{x:88,y:0}];return [{x:-70,y:0},{x:0,y:0},{x:70,y:0}];}
  const potionForms=['Orvalho','Brasa','Seiva','Névoa','Aragem','Centelha','Halo','Véu'];
  const potionQualities=['do poente','da aurora','de vidro','do bosque','da lua','do umbral','da alvorada','da maré','do silêncio','das estrelas','de âmbar','de cinza','de cobre','do inverno','do eclipse','da noite'];
  function potionFor(ingredients){
    const counts=new Map();
    for(const id of ingredients)counts.set(id,(counts.get(id)||0)+1);
    const signature=[...counts].sort(([a],[b])=>a.localeCompare(b,'en')).map(([id,count])=>id+':'+count).join('|');
    let seed=2166136261;
    for(const ch of signature){seed^=ch.charCodeAt(0);seed=Math.imul(seed,16777619)>>>0;}
    const rebirth=counts.size===2&&counts.has('sage')&&counts.has('pomegranate');
    const element=rebirth?0:(seed>>>4)%COLORS.length;
    const recipe=root.DragonCatalog?.potionRecipes.find(p=>counts.size===2&&p.herbs.every(h=>counts.has(h)));
    const name=recipe?.label||(rebirth?'Poção da Luz Vital':potionForms[element]+' '+potionQualities[(seed>>>12)%potionQualities.length]);
    return Object.freeze({id:'wild-'+seed.toString(16),name,color:COLORS[element],element,seed,signature});
  }
  const descriptions=['Raízes crescem; a forma floresce e se transforma em folhas.','As bordas queimam primeiro, deixando carvão e cinzas.','A terra sobe e cobre o papel inteiro.','A água dissolve a tinta antes de levar o papel.','O vento rasga e carrega os pedaços para longe.','Arcos violetas recodificam o papel em faíscas.','A luz dourada consome a forma sem uma chama.','O papel se torna areia e atravessa a ampulheta.'];
  root.RitualModel=Object.freeze({...G,PAPERS,ELEMENTS:Object.freeze(G.ELEMENTS.map((e,i)=>Object.freeze({...e,description:descriptions[i]})))});
  root.VivaData=Object.freeze({PAPERS,COLORS,TAROT,HERBS,INVENTORY,randomInt,shuffleDeck,inkColor,spreadSlots,potionFor,MAX_ITEMS:48,CANDLE_MIN:7200000,CANDLE_MAX:10800000});
})(typeof window!=='undefined'?window:globalThis);
