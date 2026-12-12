(function(root){
  'use strict';
  const A=root.VivaArt;
  const woods=[['ash','Freixo','#ac8564'],['oak','Carvalho','#957359'],['willow','Salgueiro','#a28b64'],
    ['ebony','Ébano','#4f4551'],['cedar','Cedro','#aa6956'],['yew','Teixo','#8c6850'],
    ['cherry','Cerejeira','#af635d'],['walnut','Nogueira','#715951'],['jacaranda','Jacarandá','#846286']];
  const stones=[['quartz','Quartzo claro','#c6dce4'],['rose-quartz','Quartzo rosa','#e2a5bc'],
    ['amethyst','Ametista','#ae96dc'],['obsidian','Obsidiana','#686379'],['citrine','Citrino','#e7bd69'],
    ['malachite','Malaquita','#65b09a'],['lapis','Lápis-lazúli','#7187cd'],['moonstone','Pedra da lua','#bbc6db'],
    ['garnet','Granada','#be6f79'],['aquamarine','Água-marinha','#82c7cc'],['tiger-eye','Olho-de-tigre','#ce9961'],
    ['pearl','Pérola','#edd1d2']];
  const coats={
    hen:[['default','Marfim','#e4daca'],['black','Preta','#674f62'],['copper','Ruiva','#b77c53'],['gray','Cinza','#a4a1ad']],
    rabbit:[['default','Cinza','#b0a4af'],['white','Branco','#e9dfd1'],['brown','Marrom','#9e7663'],['black','Preto','#62505c']],
    goat:[['default','Creme','#d6c6b1'],['white','Branco','#e8deca'],['brown','Marrom','#9c7863'],['black','Preto','#605466']]
  };
  const lookup=(list,id)=>list.find(entry=>entry[0]===id);
  function sanitize(raw={}){
    const make=(base,defaultWood,defaultStone,kind)=>{
      const gem=base?.gem;
      return {kind,wood:lookup(woods,base?.wood)?.[0]||defaultWood,
        gem:gem==='none'&&kind==='wand'?'none':lookup(stones,gem)?.[0]||defaultStone};
    };
    return {active:raw?.active==='staff'?'staff':'wand',
      wand:make(raw?.wand,'ash','none','wand'),staff:make(raw?.staff,'oak','amethyst','staff')};
  }
  function gem(ctx,x,y,color,large=1){
    const xy=(a,b)=>[x+a*large,y+b*large];
    A.poly(ctx,[xy(-3,-17),xy(8,-15),xy(14,-4),xy(8,14),xy(-5,17),xy(-14,5),xy(-11,-8)],'#3f344b');
    A.poly(ctx,[xy(-3,-14),xy(8,-13),xy(11,-4),xy(6,10),xy(-5,14),xy(-11,5),xy(-8,-7)],color);
    ctx.save();ctx.globalAlpha=.44;
    A.poly(ctx,[xy(-3,-14),xy(6,-9),xy(3,4),xy(-11,5),xy(-8,-7)],'#fff3ed');ctx.restore();
    A.line(ctx,x-4*large,y+14*large,x+4*large,y+5*large,'#494054',Math.max(1,large));
  }
  function draw(ctx,x,y,tool,scale=1,time=0,soft=true){
    if(!tool)return;
    const color=lookup(woods,tool.wood)?.[2]||woods[0][2],stone=lookup(stones,tool.gem);
    const staff=tool.kind==='staff';
    const length=staff?83:54;
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);ctx.rotate(staff?.36:.58);
    A.line(ctx,0,10,0,-length,'#30252b',staff?10:6);
    A.line(ctx,0,8,0,-length,color,staff?7:4);
    A.line(ctx,-2,7,-2,-length+9,'#bda37c',1);
    for(let i=0;i<(staff?5:3);i++)A.line(ctx,-3,-5-i*4,3,-7-i*4,'#d3b883',2);
    if(stone){A.poly(ctx,[[-5,-length+5],[6,-length+5],[9,-length-6],[-9,-length-6]],'#ad8957');gem(ctx,0,-length-10,stone[2],staff?.71:.49);
      if(!soft&&(Math.floor(time/200)%7===1))A.star(ctx,5,-length-16,3,'#f9e7d4');}
    ctx.restore();
  }
  root.MagicEquipment={woods,stones,coats,lookup,sanitize,gem,draw};
})(window);
