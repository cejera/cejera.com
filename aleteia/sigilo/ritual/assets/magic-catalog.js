(function(root){
  'use strict';
  const spellGroups = [
    ['Palavras mágicas',[
      ['Abracadabra','spawn','Invoca um objeto aleatório no altar.'],
      ['Alakazam','star','Dispara uma estrela que se divide em faíscas.'],
      ['Simsalabim','spiral','Abre uma espiral de três cores.','Sinsalabim'],
      ['Ziriguidum','vanish','Envia um objeto do altar à lixeira com desfazer.'],
      ['Efatá','eye','Abre um olho gigante que pisca e fecha.','Effatha'],
      ['Revivare','revive','Restaura uma oferenda ou reanima o boneco do treino.'],
      ['Hocus Pocus','echo','Desenha três ecos do alvo.'],
      ['Bibbidi Bobbidi Boo','stars','Faz chover estrelas.'],
      ['Presto','wind','Envia uma rajada de vento.'],
      ['Shazam','lightning','Traça relâmpagos violetas.'],
      ['Ala Peanut Butter Sandwiches','orbit','Envia três orbes em direções diferentes.'],
      ['Abaracadum','prism','Espalha uma onda prismática.'],
      ['Tralalá','music','Desenha notas que saltam da ponta.'],
      ['Pirilim','fireflies','Solta pirilampos dourados.'],
      ['Zumbarum','sand','Desenha um redemoinho de areia.'],
      ['Cataplum','shock','Gera um pulso que sacode o alvo.'],
      ['Mirim Mirim','shrink','Encolhe temporariamente o alvo.'],
      ['Pax','mist','Envolve a cena em névoa clara.']
    ]],
    ['Encantamentos de Harry Potter',[
      ['Lumos','light','Ilumina a cena com um halo.'],['Nox','dark','Apaga a luz do feitiço.'],
      ['Lumos Maxima','sun','Enche a cena de raios dourados.'],['Aguamenti','water','Lança um jato de água.'],
      ['Incendio','fire','Acende um arco de fogo.'],['Glacius','ice','Faz surgir lascas de gelo.'],
      ['Protego','shield2','Ergue uma barreira média.'],['Protego Maxima','shield3','Ergue a barreira mais forte.'],
      ['Expelliarmus','disarm','Lança um pulso rubro de desarme.'],['Stupefy','stun','Deixa uma coroa de estrelas sobre o alvo.','Estupefaça'],
      ['Expecto Patronum','patron','Evoca um guardião luminoso original.'],['Wingardium Leviosa','lift','Faz o alvo parecer suspenso por um instante.'],
      ['Accio','pull','Traça correntes de atração.'],['Depulso','wind','Empurra uma onda de ar pelo campo.'],
      ['Alohomora','open','Abre um portal geométrico.'],['Colloportus','close','Fecha o portal geométrico.'],
      ['Reparo','repair','Reúne fragmentos de luz.'],['Finite Incantatem','clean','Dissipa os efeitos transitórios.'],
      ['Evanesco','vanish','Dissolve um item em névoa.'],['Riddikulus','jester','Solta confete sobre o alvo.'],
      ['Petrificus Totalus','stone','Cobre o alvo com uma película de pedra.'],
      ['Impedimenta','slow','Cerca o alvo de anéis lentos.'],['Silencio','silence','Desenha um selo de silêncio.'],
      ['Orchideous','bloom','Faz brotar flores em pixel art.','Orquídeus'],
      ['Avis','birds','Faz passar um bando de pássaros.'],['Obscuro','obscure','Estende uma faixa escura sobre o alvo.'],
      ['Diffindo','slash','Divide uma fita de luz.'],['Engorgio','grow','Amplia a silhueta do alvo.'],
      ['Reducio','shrink','Reduz temporariamente a silhueta.'],['Arresto Momentum','slow','Dobra os anéis de tempo.'],
      ['Rennervate','repair','Reacende o alvo de treino.','Ennervate'],['Muffliato','bubbles','Cria bolhas ao redor do alvo.']
    ]],
    ['Criações do Sigillum',[
      ['Septagrama','septagram','Traça as sete pontas da Ordem.'],['Pentagrama','pentagram','Ergue uma estrela protetora.'],
      ['Cerquilha','shield1','Cria um escudo leve.','#'],['Cruz','shield2','Cria um escudo médio.'],
      ['Ægishjálmur','shield3','Cria um escudo forte com oito braços.','Aegishjalmur|Aegisjhalmur'],
      ['Luas de Hécate','torches','Escurece o cenário e acende três tochas.','Luas de Hekate'],
      ['Epsilon délfico','sun','Dois arcos opostos, uma cruz. O alvo e o campo se iluminam.','Epsilon de Delfos|Épsilon délfico|Epsilon délfico (Ε)|Epsilon délfico (ΕΙ)|ΕΙ|Ε'],
      ['Coração','heart','Traça um coração luminoso.'],
      ['Fehu','gold','Espalha uma chuva dourada.','ᚠ'],['Algiz','shield2','Traça uma barreira em três ramos.','ᛉ'],
      ['Raidho','wind','Gera um caminho de vento.','ᚱ'],['Sowilo','lightning','Abre um caminho de luz em zigue-zague.','ᛋ'],
      ['Othala','home','Marca o chão com um limiar de luz.','ᛟ'],['Tiwaz','arrow','Projeta uma seta vertical.','ᛏ'],
      ['Isa','ice','Congela visualmente o alvo.','ᛁ'],['Berkana','bloom','Faz brotar folhas.','ᛒ'],
      ['Runa de Vida','bloom','Faz brotar folhas da runa.'],['Runa de Fogo','fire','Acende a runa do fogo.'],
      ['Runa de Terra','stone','Ergue fragmentos de pedra.'],['Runa de Água','water','Envia uma corrente azul.'],
      ['Runa de Ar','wind','Desenha uma rajada branca.'],['Runa de Energia','lightning','Traça arcos de energia.'],
      ['Runa de Sol','sun','Ilumina o alvo com um disco solar.'],['Runa de Tempo','sand','Desenha um relógio de areia.'],
      ['Giro','spiral','Abre uma espiral.'],['Onda','water','Envia uma onda de luz azul.'],
      ['Zigue-zague','lightning','Dispara um raio em três ângulos.'],['Espiral','spiral','Faz a energia girar.'],
      ['Círculo','orbit','Forma uma órbita no alvo.'],['Triângulo','prism','Desenha um prisma.'],
      ['Infinito','echo','Cria um laço duplo de luz.'],['Sopro de Éolo','wind','Cruza o altar com uma rajada.'],
      ['Chuva de Perséfone','bloom','Faz cair sementes luminosas.'],['Ouro de Midas','gold','Faz chover metal dourado.'],
      ['Janela do Umbral','open','Abre uma passagem oval.'],['Âmbar','gold','Faz brilhar partículas de âmbar.'],
      ['Espelho Partido','prism','Refrata a luz em fragmentos.'],['Três Marés','water','Envia três ondas de água.'],
      ['Fulgur','lightning','Liga o instrumento ao alvo por um feixe.'],['Brasa','fire','Espalha brasas pequenas.'],
      ['Amanhecer','sun','Abre um sol no horizonte.'],['Neblina','mist','Estende névoa sobre o chão.'],
      ['Bênção do Limiar','home','Desenha um arco luminoso no chão.'],['Arco Boreal','prism','Forma um espectro de cores.'],
      ['Chave de Vidro','open','Desenha uma porta cristalina.'],['Orbe','orbit','Gera círculos concêntricos.'],
      ['Ressonância','music','Ativa os itens do altar num pulso sonoro.'],['Retorno','repair','Reúne as partículas soltas.'],['Crescimento dracônico','revive','Na Ala, faz o dragão selecionado avançar até oito níveis.'],['Rejuvenescer dragão','revive','Na Ala, devolve até oito níveis ao dragão selecionado.']
    ]]
  ];
  const rows = [
    ['Grego',[
      ['Apolo','Apollo|Ἀπόλλων|Apollon|Phoebus|Febo','#ecc46e','sun'],['Afrodite','Aphrodite|Ἀφροδίτη|Afrodita','#ef8ab4','rose'],
      ['Hécate','Hecate|Hekate|Ἑκάτη','#7856ad','torches'],['Atena','Athena|Ἀθηνᾶ|Athene','#a1a9d8','shield3'],
      ['Zeus','Ζεύς|Dzeus','#a4c9ff','lightning'],['Hera','Ἥρα|Here','#b883c1','stars'],['Hermes','Ἑρμῆς','#e4c481','wind'],
      ['Ártemis','Artemis|Ἄρτεμις','#95bcc6','moon'],['Selene','Σελήνη','#c5dbef','moon'],['Hélio','Helios|Ἥλιος','#ffaa58','sun'],
      ['Perséfone','Persephone|Περσεφόνη|Kore','#d082aa','bloom'],['Deméter','Demeter|Δημήτηρ','#d9b769','bloom'],
      ['Dioniso','Dionísio|Dionysus|Διόνυσος','#b26e9d','rose'],['Hades','ᾍδης|Plouton','#71608f','dark'],
      ['Poseidon','Posêidon|Ποσειδῶν|Poseidón','#569cc8','water'],['Héstia','Hestia|Ἑστία','#dc9b69','fire'],
      ['Ares','Ἄρης','#d56c6d','shock'],['Hefesto','Hephaestus|Ἥφαιστος','#db874d','fire'],['Nix','Nyx|Νύξ','#7065ad','dark']
    ]],
    ['Romano',[
      ['Vênus','Venus|Venere','#d791a7','rose'],['Marte','Mars','#d46855','shock'],['Júpiter','Jupiter|Iuppiter|Jove','#8cb8ff','lightning'],
      ['Diana','Diana Lucina','#b9c7ef','moon'],['Minerva','Minerva Medica','#99b5a9','shield2'],['Juno','Iuno','#a28acb','stars'],
      ['Mercúrio','Mercury|Mercurius','#f1bf63','wind'],['Vesta','Vesta Mater','#f6ab80','fire'],['Janus','Jano|Ianus','#aaa0d2','open'],
      ['Netuno','Neptunus|Neptune','#648dcc','water'],['Baco','Bacchus','#b275a8','rose'],['Saturno','Saturnus|Saturn','#b7a183','sand']
    ]],
    ['Egípcio',[
      ['Rá','Ra|Re-Horakhty','#f2b35d','sun'],['Ísis','Isis|Aset|Eset','#829cd1','bloom'],['Osíris','Osiris|Wesir|Asar','#81ac80','stone'],
      ['Anúbis','Anubis|Anpu|Inpu','#a98bb7','dark'],['Hórus','Horus|Heru','#e2bd6d','eye'],['Bastet','Bast|Bastit','#c18191','stars'],
      ['Thoth','Tot|Djehuty|Tehuti','#81aec8','prism'],['Hathor','Het-Heru','#e1a6ae','music'],['Sekhmet','Sakhmet','#da8267','fire'],
      ['Néftis','Nephthys|Nebet-Het','#8990c1','mist'],['Maát','Maat|Ma’at','#e4c999','shield2'],['Ptá','Ptah','#8ba79c','repair'],['Set','Seth','#bd7765','sand']
    ]],
    ['Maia',[
      ['Kukulkán','Kukulkan|K’uk’ulkan','#93cb94','wind'],['Itzamná','Itzamna|Itzamnaaj','#e6ba70','prism'],
      ['Ix Chel','Ixchel|Ix Cheel','#a8bce4','moon'],['Chaac','Chac|Chahk','#5ca9cf','water'],['Kʼawiil','Kawiil|K’awiil|Kauil','#d58054','lightning']
    ]],
    ['Inca e Andes',[
      ['Inti','Apu Inti','#f5ae53','sun'],['Viracocha','Wiracocha|Wiraqucha|Huiracocha','#92b3b0','mist'],
      ['Pachamama','Pacha Mama','#9bb577','bloom'],['Mama Quilla','Mama Killa','#c4c5e6','moon'],['Illapa','Ilyapa','#95b8fa','lightning'],
      ['Supay','Supaï','#916d9d','dark'],['Mama Cocha','Mama Qucha','#63abca','water']
    ]],
    ['Asteca e Mexica',[
      ['Quetzalcóatl','Quetzalcoatl|Quetzal Cóatl','#78c4ae','wind'],['Tezcatlipoca','Tezcatlipōca','#8275b6','eye'],
      ['Huitzilopochtli','Huitzilopōchtli','#72bac4','sun'],['Tláloc','Tlaloc','#57acd5','water'],['Xochiquétzal','Xochiquetzal','#e58aaa','bloom'],
      ['Mictlantecuhtli','Mictlāntēcutli','#a899c7','dark'],['Coatlicue','Cōātlīcue','#bfaa75','stone'],['Tonatiuh','Tōnatiuh','#e7ac65','sun']
    ]],
    ['Nórdico',[
      ['Odin','Óðinn|Woden|Wotan','#8797ce','raven'],['Thor','Þórr|Donar','#8eb9ff','lightning'],['Freya','Freyja|Frøya','#e5a0c3','bloom'],
      ['Frigg','Frigga','#9fb7d7','mist'],['Loki','Loke','#d09f65','jester'],['Týr','Tyr|Tiw','#9cadce','arrow'],['Balder','Baldr|Baldur','#ddd393','light']
    ]],
    ['Tradições abraâmicas',[
      ['Javé','Yahweh|YHWH|יהוה|Elohim|אֱלֹהִים|Adonai|אֲדֹנָי|Jeová|Deus','#e7d7a7','light'],
      ['Jesus','Yeshua|ישוע|Ἰησοῦς|Jesus Cristo|Iesus|Christos|Cristo','#f3dfb5','heart'],
      ['Maria de Nazaré','Virgem Maria|Nossa Senhora|Mary of Nazareth|Miryam','#8face8','stars']
    ]],
    ['Angelologia e Cabala',[
      ['Miguel','Arcanjo Miguel|Michael|Mikhael|מיכאל','#769bdf','shield3'],
      ['Gabriel','Arcanjo Gabriel|Gavriel|גבריאל','#b3d4e5','music'],['Rafael','Arcanjo Rafael|Raphael|רפאל','#7fc1ab','bloom'],
      ['Uriel','Arcanjo Uriel|אוּרִיאֵל','#d9a36e','sun'],['Raziel','רזיאל','#9f8bc4','prism'],['Metatron','מטטרון','#d4b9e5','septagram'],
      ['Sandalphon','Sandalfon|סנדלפון','#8cb2c4','music'],['Haniel','Anael|חניאל','#96c4b6','heart'],
      ['Tzaphkiel','Zaphkiel|Tsaphkiel','#8975ab','sand'],['Tzadkiel','Zadkiel|Sachiel','#7ba1c8','light'],
      ['Camael','Kamael|Chamuel','#be866e','fire'],['Jofiel','Jophiel|Iophiel','#d6c58a','stars'],
      ['Cassiel','Qafsiel|Kafziel','#6f85af','moon'],['Ariel','Arcanjo Ariel|אריאל','#9ca980','bloom'],['Samael','סמאל','#b7798f','eye']
    ]],
    ['Entidades e orixás afro-brasileiros',[
      ['Maria Padilha','Pombagira Maria Padilha|Pomba Gira Maria Padilha','#d06a84','rose'],
      ['Zé Pilintra','Zé Pelintra|José Pilintra|Seu Zé','#d49482','gold'],['Exu','Èṣù|Eshu','#c77872','open'],
      ['Iemanjá','Yemanjá|Yemaya|Yemọja|Iemanja','#6aaed5','water'],['Oxum','Òṣun|Oshun|Oxun','#e6c565','gold'],
      ['Ogum','Ogun|Ògún','#7d8eae','shock'],['Oxóssi','Ochosi|Ọ̀ṣọ́ọ̀sì','#89b48b','arrow'],
      ['Iansã','Oyá|Oya|Ọya','#dca272','wind'],['Xangô','Sango|Ṣàngó|Shango','#b88963','lightning'],
      ['Nanã','Naná Buruku|Nana Buruku','#a48cb8','mist'],['Oxalá','Obatalá|Obàtálá','#e9e1cb','light'],
      ['Omolu','Obaluaiê|Obaluaye','#ae976e','sand']
    ]],
    ['Demonologia e grimórios',[
      ['Lúcifer','Lucifer|Lucifero','#c9807a','star'],['Beelzebub','Belzebu|Beelzebul|Baal Zebub','#8d9259','fireflies'],
      ['Baal','Baʿal|Báal','#b68156','lightning']
    ]],
    ['Cejera',[
      ['Kairophylax','Kairóphylax|Kairophýlax|Καιροφύλαξ','#c4b2ed','kairophylax'],['Eliath','','#b1b77e','bloom'],['ROT','×ˍ×|Recodificador Organo-Tecnológico','#e68592','rot']
    ]]
  ];
  const goetia='Bael Agares Vassago Samigina Marbas Valefor Amon Barbatos Paimon Buer Gusion Sitri Beleth Leraje Eligos Zepar Botis Bathin Sallos Purson Marax Ipos Aim Naberius Glasya-Labolas Bune Ronove Berith Astaroth Forneus Foras Asmoday Gaap Furfur Marchosias Stolas Phenex Halphas Malphas Raum Focalor Vepar Sabnock Shax Vine Bifrons Vual Haagenti Crocell Furcas Balam Alloces Camio Murmur Orobas Gremory Ose Amy Orias Vapula Zagan Valac Andras Haures Andrealphus Cimejes Amdusias Belial Decarabia Seere Dantalion Andromalius'.split(' ');
  const daemons=goetia.map((name,index)=>[name,
    {Asmoday:'Asmodeus|Asmodeu',Samigina:'Gamigin',Valac:'Volac|Ualac',Haures:'Flauros',Camio:'Caim',Cimejes:'Kimaris|Cimeies',Gremory:'Gamori',Bune:'Bimé|Bime',Sallos:'Saleos',Marax:'Morax',Stolas:'Stolos',Orias:'Oriax',Amdusias:'Amdukias',Vual:'Uvall'}[name]||'',
    ['#bd777d','#a579b2','#c39c77','#82999e','#8c88bc','#aaa368','#cf8c69','#809cae'][index%8],
    ['fire','eye','stars','mist','dark','sand','shock','wind','prism','music','moon'][index%11]]);
  rows.push(['Goetia',daemons]);
  const normalize=value=>String(value??'').normalize('NFD').toLowerCase().replace(/ς/g,'σ')
    .replace(/\p{M}/gu,'').replace(/æ/g,'ae').replace(/œ/g,'oe').replace(/[ʻʼ’‘ʿ]/gu,"'").trim();
  const spells=spellGroups.flatMap(([group,entries])=>entries.map(([name,fx,description,aliases=''])=>({name,fx,description,group,aliases:aliases.split('|').filter(Boolean)})));
  const presences=rows.flatMap(([group,entries])=>entries.map(([name,aliases,color,fx])=>({name,id:normalize(name),aliases:aliases.split('|').filter(Boolean),color,fx,group})));
  const index=new Map();
  const aliases=new Map();
  for(const spell of spells)for(const name of [spell.name,...spell.aliases])index.set(normalize(name),spell);
  for(const entry of presences)for(const name of [entry.name,...entry.aliases])aliases.set(normalize(name),entry);
  const escape=value=>value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const pattern=[...aliases.keys()].sort((a,b)=>b.length-a.length).map(escape).join('|');
  const matcher=new RegExp('(?<![\\p{L}\\p{N}])(?:'+pattern+')(?![\\p{L}\\p{N}])','gu');
  function scan(value){
    let source='',offset=0;
    const starts=[],ends=[];
    for(const ch of value){
      const folded=/^\p{M}$/u.test(ch)?'':normalize(ch)||(ch.trim()?'':' ');
      if(!folded&&ends.length)ends[ends.length-1]=offset+ch.length;
      for(let i=0;i<folded.length;i++){starts.push(offset);ends.push(offset+ch.length);}
      source+=folded;offset+=ch.length;
    }
    return Array.from(source.matchAll(matcher),match=>({ entry:aliases.get(match[0]),
      from:starts[match.index],to:ends[match.index+match[0].length-1] }));
  }
  root.MagicCatalog=Object.freeze({spells,presences,normalize,scan,find:value=>index.get(normalize(value)),
    presence:value=>aliases.get(normalize(value)),random:()=>spells[root.VivaData.randomInt(spells.length)]});
})(window);
