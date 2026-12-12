(function(root){
  'use strict';
  const L=root.DragonLife,C=root.DragonCatalog,A=root.VivaArt;
  const utf8=new TextEncoder(),decode=new TextDecoder('utf-8',{fatal:true});
  const signature=[137,80,78,71,13,10,26,10],MAX=8_000_000,TAG='sdRG';
  function join(...buffers){
    const data=new Uint8Array(buffers.reduce((n,b)=>n+b.length,0));
    let offset=0;for(const bytes of buffers){data.set(bytes,offset);offset+=bytes.length;}return data;
  }
  // Integrity check for an offline collectible. The profile's local ledger enforces revisions.
  function crc(data){
    let hash=0xffffffff;
    for(const byte of data){
      hash^=byte;
      for(let i=0;i<8;i++)hash=(hash>>>1)^((hash&1)?0xedb88320:0);
    }
    return (hash^0xffffffff)>>>0;
  }
  async function digest(data){
    if(root.crypto?.subtle){
      const bytes=new Uint8Array(await root.crypto.subtle.digest('SHA-256',data));
      return 'sha256:'+Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
    }
    return 'crc32:'+crc(data).toString(16).padStart(8,'0');
  }
  async function verify(data,expected){
    if(expected.startsWith('crc32:'))return expected==='crc32:'+crc(data).toString(16).padStart(8,'0');
    return expected===await digest(data);
  }
  function chunk(tag,data){
    const body=join(utf8.encode(tag),data),result=new Uint8Array(body.length+8),view=new DataView(result.buffer);
    view.setUint32(0,data.length);result.set(body,4);view.setUint32(result.length-4,crc(body));return result;
  }
  function split(input){
    const data=new Uint8Array(input);
    if(data.length<45||data.length>MAX||!signature.every((b,i)=>data[i]===b))throw Error('Use a carta PNG original do Sigillum, com até 8 MB.');
    const view=new DataView(data.buffer);let pos=8,end=-1,token=null,width=0,height=0;
    while(pos+12<=data.length){
      const length=view.getUint32(pos),tag=decode.decode(data.subarray(pos+4,pos+8)),stop=pos+length+12;
      if(stop>data.length||!/[A-Za-z]{4}/.test(tag))throw Error('Carta PNG incompleta.');
      if(pos===8){
        if(tag!=='IHDR'||length!==13)throw Error('Cabeçalho PNG inválido.');
        width=view.getUint32(pos+8);height=view.getUint32(pos+12);
        if(width<1||height<1||width>3000||height>3000)throw Error('Dimensões da carta inválidas.');
      }
      if(tag===TAG){
        if(token||length>4096||view.getUint32(stop-4)!==crc(data.subarray(pos+4,stop-4)))throw Error('Metadado dracônico inválido.');
        token={from:pos,to:stop,data:data.subarray(pos+8,stop-4)};
      }
      if(tag==='IEND'){if(length||stop!==data.length)throw Error('Final do PNG inválido.');end=pos;break;}
      pos=stop;
    }
    if(end<0)throw Error('Carta PNG incompleta.');
    return {data,end,token,width,height};
  }
  function displayDate(date){
    return new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short',timeZone:'America/Sao_Paulo'}).format(new Date(date));
  }
  function letter(c,text,x,y,size,color,align='center',max=480){
    c.fillStyle=color;c.font='600 '+size+'px "Source Code Pro", monospace';c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y,max);
  }
  function frame(c,x,w,s){
    A.p(c,x,18,w,684,'#1c1726');c.strokeStyle=s.color;c.lineWidth=2;c.strokeRect(x+7,25,w-14,670);
    c.strokeStyle='#59475c';c.strokeRect(x+15,33,w-30,654);
    for(const a of [x+18,x+w-20])for(const b of [35,682]){
      A.poly(c,[[a,b-8],[a+8,b],[a,b+8],[a-8,b]],s.accent);
    }
  }
  function paint(dragon,s,runeCanvas){
    const canvas=document.createElement('canvas');canvas.width=1056;canvas.height=720;
    const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;
    A.p(c,0,0,1056,720,'#13101c');frame(c,18,503,s);frame(c,535,503,s);
    const face=c.createRadialGradient(270,293,25,270,293,231);
    face.addColorStop(0,s.color);face.addColorStop(1,'#171423');c.fillStyle=face;c.fillRect(35,102,469,360);
    for(let i=0;i<63;i++){
      const x=50+i*97%435,y=122+i*133%322;
      A.p(c,x,y,i%9===0?3:1,1,i%9===0?s.accent:'#9e8b9c');
    }
    const phase=C.phase(dragon.level);
    root.DragonArt.drawDragon(c,s,273,300,2.85,{phase:phase[1],portrait:true,soft:true,time:0});
    letter(c,'SIGILLUM  /  ALA DRACÔNICA',269,67,18,'#e8d4b0');
    letter(c,dragon.name,269,508,40,'#f3e8cd','center',439);
    letter(c,s.name+'  ·  '+s.long,269,552,20,s.accent);
    letter(c,phase[2]+'  /  NÍVEL '+dragon.level,269,596,18,'#ded2e0');
    letter(c,'Dono: '+dragon.owner,269,635,15,'#dcbd9a','center',434);
    letter(c,s.element.toLocaleUpperCase('pt-BR'),786,67,22,s.accent);
    for(let i=0;i<4;i++)A.ring(c,786,315,113+i*8,i===1?s.accent:'#62516c');
    for(let i=0;i<14;i++){
      const a=i*Math.PI*2/14-Math.PI/2,x=786+156*Math.cos(a),y=315+156*Math.sin(a);
      A.star(c,x,y,i%2?3:6,i%2?s.color:s.accent);
    }
    stele(c,786,315,runeCanvas,s);
    letter(c,s.long,786,529,35,'#ecdfc9','center',443);
    letter(c,'NASCIMENTO  /  '+displayDate(dragon.born),786,586,15,'#e1caa9','center',453);
    letter(c,'REVISÃO '+(dragon.revision+1)+'  ·  '+dragon.id.slice(0,12),786,645,15,'#b9a8c3');
    return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('Não foi possível renderizar a carta.')),'image/png'));
  }
  function stele(c,x,y,rune,s){
    if(s.parents){
      A.poly(c,[[x,y-81],[x+74,y],[x,y+81],[x-74,y]],'#342638');
      c.strokeStyle=s.accent;c.beginPath();c.moveTo(x,y-71);c.lineTo(x+64,y);c.lineTo(x,y+71);c.lineTo(x-64,y);c.closePath();c.stroke();
    }else{
      const points=Array.from({length:7},(_,i)=>[x+83*Math.cos(i*Math.PI*2/7-Math.PI/2),y+83*Math.sin(i*Math.PI*2/7-Math.PI/2)]);
      A.poly(c,points,'#362739');
    }
    if(s.id==='kai'){
      for(const side of [-1,1]){
        A.line(c,x-25,y+side*39,x+25,y+side*39,s.accent,4);
        A.line(c,x-25,y+side*36,x+25,y-side*36,s.accent,3);
      }
    }else if(Array.isArray(rune)){
      c.save();c.filter='invert(1)';
      rune.forEach((mark,index)=>{if(mark)c.drawImage(mark,x-54+index*58,y-29,50,58);});
      c.restore();A.p(c,x-2,y-13,4,26,s.accent);
    }else if(rune){
      c.save();c.filter='invert(1)';c.drawImage(rune,x-48,y-48,96,96);c.restore();
    }
    if(s.parents)for(const v of [-1,1])A.p(c,x-120,y+v*32,240,1,'#7c6575');
  }
  async function make(raw,species,runeCanvas){
    const dragon=L.record(raw);
    if(!dragon||species?.id!==dragon.species)throw Error('A ficha do dragão não pode ser exportada.');
    const original=await paint(dragon,species,runeCanvas);
    const parts=split(await original.arrayBuffer());
    const payload=utf8.encode(JSON.stringify(dragon));
    const proof=await digest(join(parts.data,payload));
    return new Blob([parts.data.slice(0,parts.end),chunk(TAG,utf8.encode(JSON.stringify({v:1,payload:JSON.stringify(dragon),proof}))),parts.data.slice(parts.end)],{type:'image/png'});
  }
  async function read(input){
    const {data,token}=split(input);
    if(!token)throw Error('O metadado dracônico não foi encontrado. Envie o PNG original como arquivo.');
    let meta;
    try{meta=JSON.parse(decode.decode(token.data));}catch{throw Error('O metadado da carta está corrompido.');}
    if(meta?.v!==1||typeof meta.payload!=='string'||typeof meta.proof!=='string')throw Error('Formato de ficha desconhecido.');
    const original=join(data.subarray(0,token.from),data.subarray(token.to));
    if(!await verify(join(original,utf8.encode(meta.payload)),meta.proof))throw Error('A carta foi modificada ou recompactada. Use o PNG original.');
    let dragon;
    try{dragon=L.record(JSON.parse(meta.payload));}catch{}
    if(!dragon)throw Error('O metadado dracônico não contém uma ficha válida.');
    return dragon;
  }
  root.DragonToken=Object.freeze({make,read,displayDate,normalizeOwner:L.normalize});
})(window);
