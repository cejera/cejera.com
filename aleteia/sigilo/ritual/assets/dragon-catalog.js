(function(root){
  'use strict';
  const rows=[
    ['hai','Hai','Haiphylax','Vida','vida','#5ea77b','#dfd086','forest','fig','O ovo responde ao verde, aos brotos e à vida renovada.','5 feitiços de vida ou 3 min no ninho de folhas.',5,'leaf',180],
    ['nis','Nis','Nisphylax','Fogo','fogo','#b83c46','#ffc47b','fire','pomegranate','Uma coroa de chamas o chama. Conte as chamas que têm pavio.','7 feitiços de fogo ou 7 velas acesas ao redor do ninho de brasas.',7,'ember',0],
    ['dam','Dam','Damphylax','Terra','terra','#aa7850','#e6ba76','earth','pear','O ovo é pesado. A argila guarda o calor que ele procura.','5 feitiços de terra ou 4 min no ninho de argila.',5,'clay',240],
    ['mai','Mai','Maiphylax','Água','agua','#438c9b','#acd8d4','serpent','grapes','Ele pulsa perto da água. Um leito de ondas também o embala.','5 feitiços de água ou 3 min no ninho de água.',5,'water',180],
    ['rah','Rah','Rahphylax','Ar','ar','#a6b5c9','#e8e5df','plume','lemon','As penas do ovo vibram quando o vento atravessa o pátio.','5 feitiços de ar ou 3 min no ninho de plumas.',5,'feather',180],
    ['zur','Zur','Zurphylax','Energia','energia','#4d68a3','#bda3ee','storm','cherries','O ovo dá pequenos estalos perto dos cristais.','6 feitiços de energia ou 4 min no ninho de cristais.',6,'crystal',240],
    ['for','Fôr','Fôrphylax','Luz','sol','#d6b471','#f2ebd0','sun','orange','À luz constante, aparecem linhas douradas sob a casca.','6 feitiços de luz ou 5 min no ninho solar.',6,'solar',300],
    ['kai','Kai','Kairophylax','Tempo','tempo','#8d7fb8','#c7d8ef','cosmic','fig','Chame o nome inteiro. O céu precisa de tempo e a página deve ficar aberta.','Invoque Kairophylax com Kai no ninho e mantenha a página aberta por 8 h.',0,null,28800],
    ['hain','Hain','Ḥainiš','Renascimento','vida','#c66a50','#fff0c6','phoenix','pomegranate','Uma pena clara procura o calor das brasas.','4 feitiços de fogo ou vida, ou 3 min no ninho de brasas.',4,'ember',180,['hai','nis'],['vida','fogo']],
    ['nidam','Nidam','Nišdam','Vulcões','terra','#8e5446','#ff9f58','basalt','orange','A casca de basalto quer fogo por baixo e terra por cima.','4 feitiços de fogo ou terra, ou 3 min no ninho de basalto.',4,'basalt',180,['nis','dam'],['fogo','terra']],
    ['dai','Dai','Dammai','Força anfíbia','terra','#747f59','#c8b17e','marsh','pear','O mais pesado dos gêmeos prefere a lama ao fundo da água.','4 feitiços de terra ou água, ou 3 min no ninho de junco.',4,'reed',180,['dam','mai'],['terra','agua']],
    ['mida','Mida','Maidam','Velocidade anfíbia','agua','#479c93','#d68e67','serpent','apple-red','O gêmeo mais ágil corre na direção das ondulações.','4 feitiços de água ou terra, ou 3 min no ninho de água.',4,'water',180,['dam','mai'],['agua','terra']],
    ['mair','Mair','Mairaḥ','Céu e clima','ar','#829eb8','#e3edf2','cloud','grapes','A casca enevoada perde peso quando o ar se move.','4 feitiços de água ou ar, ou 3 min no ninho de nuvens.',4,'cloud',180,['mai','rah'],['agua','ar']],
    ['razur','Razur','Raḥzur','Tempestade elétrica','energia','#535482','#bac9ff','storm','cherries','O brilho da casca segue o ritmo do vento e do raio.','4 feitiços de energia ou ar, ou 3 min no ninho de tempestade.',4,'storm',180,['rah','zur'],['energia','ar']]
  ];
  const species=rows.map(([id,name,long,element,rune,color,accent,shape,fruit,hint,secret,casts,nest,seconds,parents=null,keys=null])=>
    Object.freeze({id,name,long,element,rune,color,accent,shape,fruit,hint,secret,casts,nest,seconds,parents,keys:keys||[rune]}));
  const nests=[
    ['stone','Ninho do pátio','#a599b2'],['leaf','Ninho de folhas','#77af78'],['ember','Ninho de brasas','#ef8b52'],
    ['clay','Ninho de argila','#b9906b'],['water','Ninho de água','#6cb7cf'],['feather','Ninho de plumas','#c0d1e6'],
    ['crystal','Ninho de cristais','#ac9fe3'],['solar','Ninho solar','#e5ca83'],['basalt','Ninho de basalto','#c9795e'],
    ['reed','Ninho de junco','#8f9e68'],['cloud','Ninho de nuvens','#bdccdd'],['storm','Ninho de tempestade','#877fc7']
  ].map(([id,name,color])=>Object.freeze({id,name,color}));
  const fruits=[
    ['apple-red','Maçã vermelha'],['pear','Pera'],['orange','Laranja'],['lemon','Limão'],
    ['fig','Figo'],['cherries','Cerejas'],['grapes','Uvas'],['pomegranate','Romã']
  ].map(([id,name])=>({id,name,kind:'fruit'}));
  const animals=[['hen','Galinha'],['rabbit','Coelho'],['goat','Bode']].map(([id,name])=>({id,name,kind:'animal'}));
  const potionWords={
    'elixir do alvorecer':{kind:'grow',label:'Elixir do Alvorecer',herbs:['rosemary','cinnamon']},
    'orvalho do retorno':{kind:'youth',label:'Orvalho do Retorno',herbs:['mint','lavender']}
  };
  const potionRecipes=Object.values(potionWords);
  const spellKeys={
    fire:'fogo',water:'agua',stone:'terra',sand:'terra',wind:'ar',bloom:'vida',heart:'vida',revive:'vida',
    lightning:'energia',disarm:'energia',prism:'energia',sun:'sol',light:'sol',gold:'sol'
  };
  const levels=[
    [1,'hatchling','Filhote'],[25,'juvenile','Adolescente'],[55,'adult','Adulto'],[85,'ancestral','Ancestral']
  ];
  const phase=level=>levels.findLast(([test])=>level>=test)||[0,'egg','Ovo'];
  const runeIndex={vida:0,fogo:1,terra:2,agua:3,ar:4,energia:5,sol:6,tempo:7};
  const find=id=>species.find(s=>s.id===id);
  const egg=species.map(s=>Object.freeze({kind:'dragon-egg-'+s.id,name:'Ovo de '+s.name,category:'Ovos dracônicos',w:38,h:50,description:'Leve este ovo para um ninho da Ala Dracônica.'}));
  function selectPotion(potion){
    if(!potion?.signature)return null;
    const ingredients=potion.signature.split('|').map(v=>v.split(':')[0]);
    return potionRecipes.find(p=>ingredients.length===2&&p.herbs.every(herb=>ingredients.includes(herb)))||null;
  }
  root.DragonCatalog=Object.freeze({species,nests,fruits,animals,foods:[...fruits,...animals],potionRecipes,selectPotion,spellKeys,phase,runeIndex,find,egg});
})(window);
