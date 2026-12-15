(function(root){
  'use strict';
  const E=root.MagicEquipment,F=root.PixelForge,cache=new Map();
  function frames(tool){
    const key=[tool.kind,tool.wood,tool.gem].join('/');
    if(cache.has(key))return cache.get(key);
    const gem=E.lookup(E.stones,tool.gem),base=E.lookup(E.woods,tool.wood)?.[2]||'#915332';
    const staff=tool.kind==='staff',K='#1a1026',wood=F.tint(base,'#240d27',.5),edge=F.tint(base,'#ffce98',.50);
    const brass='#b56236',gold='#eaa751',shine='#ffedab',tint=gem?.[2]||'#ffd779';
    const sheet=document.createElement('canvas');sheet.width=128*12;sheet.height=160;
    const c=sheet.getContext('2d');
    for(let i=0;i<12;i++){
      const {box:b,oval:o,glint:g,line:l,poly:p,at}=F.studio(c,i*128,0);
      const kick=[0,0,0,0,0,0,-5,-11,5,12,6,1][i],x=staff?76+kick:90+kick,y=staff?43+Math.round(kick*.56):51+Math.round(kick*.7);
      const lineAt=(offset,w,color,low=151,high=y)=>l(color,17+offset,low,x+Math.round(offset*.53),high,w);
      // Perspective taper, bronze shoe and plaited leather grip.
      p(K,0,159,14,120,x-4,y-3,x+6,y+3,35,158);
      lineAt(0,staff?12:9,K);lineAt(0,staff?9:6,wood);lineAt(-1,staff?6:4,base);lineAt(-2,1,edge);
      for(let j=1;j<13;j++){
        const h=j/16,u=Math.round(17+(x-17)*h),v=Math.round(151+(y-151)*h);
        if(j<6||j>10){
          l(K,u-6,v-3,u+6,v+3,4);l(brass,u-6,v-3,u+6,v+3,2);
          l(j%2?shine:gold,u-4,v-3,u+2,v);
        }else if(staff){l(wood,u,v,u+3,v-6);b(edge,u-2,v,2,1);}
      }
      at(x,y);
      if(gem){
        const hi=F.tint(tint,'#fffdf5',.57),d=F.tint(tint,'#160d37',.54);
        const size=staff?1:.63;
        const shape=(k,...args)=>p(k,...args.map(q=>Math.round(q*size)));
        shape(K,-12,-9,4,-28,16,-28,21,-14,17,2,3,13,-10,7);
        shape(d,-10,-9,6,-26,15,-26,19,-14,15,0,3,11,-9,5);
        shape(tint,-10,-9,6,-26,14,-25,8,-11,-7,4);
        shape(hi,-9,-9,6,-25,0,-10,-7,-4);
        shape(tint,11,-10,18,-14,15,-2,2,8);
        shape(shine,0,-9,6,-23,5,-12);
        for(const s of [-1,1]){
          const u=s===1?16:-13;
          l(K,-5,12,u,5,6);l(K,u,5,u+s*2,-7,5);l(gold,-5,12,u,5,3);l(brass,u,5,u+s*2,-7,3);
          l(shine,u,4,u+s*2,-7);o(shine,u+s*2,-7,1,1);
        }
        o(K,-4,9,6,6);o(gold,-4,9,5,5);o(d,-4,9,3,3);b(hi,-5,7,2,2);
        if(i===2||i===3||i===8)g(1,-Math.floor(17*size),hi,i===2?4:2);
      }else{
        p(K,-7,3,12,-19,7,-3,2,7);p(edge,-4,1,10,-15,2,4);
        l(gold,-7,-1,3,5,3);l(shine,-7,-2,1,2);
        g(10,-16,shine,1+i%3);
      }
      if(i>=7)for(let n=0;n<6;n++){const a=n*1.047+i*.3,w=18+(i-7)*3;g(Math.cos(a)*w,-10+Math.sin(a)*w,tint,1+(n+i)%3);}
      at();
      // A cuff and articulated gloved fingers enter from the near edge.
      p(K,0,122,8,115,18,111,32,116,42,124,43,137,34,150,21,160,0,160);
      p('#533760',0,125,11,117,27,118,38,126,42,136,28,151,9,153,0,145);
      for(let n=0;n<3;n++){const u=26-4*n,v=120+7*n;l(K,u,v,u+11,v+5,9);l('#714969',u,v,u+10,v+5,6);l('#ae7180',u-1,v-2,u+7,v+2,2);l('#362343',u,v+2,u+9,v+6);}
      l(K,5,127,21,115,12);l('#80516e',5,127,21,115,9);l('#c58a83',5,123,20,112,2);
      p('#261a3b',0,130,29,150,24,160,0,160);
      l(K,0,132,28,151,6);l(brass,0,132,28,151,4);l(shine,1,130,27,148,1);
      o(K,13,141,6,6);o(gold,13,141,5,5);o(tint,13,141,3,3);b('#fffadd',11,139,2,2);
    }
    if(cache.size>=8)cache.clear();cache.set(key,sheet);return sheet;
  }
  function draw(ctx,x,y,tool,scale,time,soft,elapsed=Infinity){
    if(!tool)return;
    const focus=scale>1;
    const frame=soft?0:elapsed>=0&&elapsed<480?6+Math.floor(elapsed/80):Math.floor(time/185)%6;
    const sheet=frames(tool);
    ctx.save();ctx.imageSmoothingEnabled=false;
    const w=focus?148:75,h=focus?185:94;
    ctx.drawImage(sheet,frame*128,0,128,160,focus?0:2,360-h,w,h);ctx.restore();
  }
  root.MagicEquipment={...E,frames,draw};
})(window);
