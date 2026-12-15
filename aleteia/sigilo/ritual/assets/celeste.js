(function(root){
  'use strict';
  const A=root.Astronomy, $=id=>document.getElementById(id);
  const defaultSite={lat:-15.7939,lon:-47.8828,tz:'America/Sao_Paulo',name:'Brasília'};
  const palette=['Nova','Crescente','Quarto crescente','Gibosa crescente','Cheia','Gibosa minguante','Quarto minguante','Minguante'];
  const kinds={penumbral:'penumbral',annular:'anular',partial:'parcial',total:'total'};
  const cache=new Map(), key='sigillum.sky.v1';
  const now=()=>new Date(), hour=3600000;
  let place=defaultSite, observer, sky, year, locSeq=0;
  function valid(s){
    if(!s||!Number.isFinite(s.lat)||!Number.isFinite(s.lon)||Math.abs(s.lat)>90||Math.abs(s.lon)>180||typeof s.tz!=='string')return false;
    try{new Intl.DateTimeFormat('pt-BR',{timeZone:s.tz});return true;}catch{return false;}
  }
  try{const s=JSON.parse(localStorage.getItem(key));if(valid(s))place=s;}catch{}
  function fmt(d,params){return new Intl.DateTimeFormat('pt-BR',{timeZone:place.tz,...params}).format(d);}
  const hm=d=>fmt(d,{timeStyle:'short'}),yr=d=>Number(fmt(d,{year:'numeric'})),date=d=>fmt(d,{day:'2-digit',month:'short'});
  function horizon(body,d){
    const eq=A.Equator(body,d,observer,true,true);
    return A.Horizon(d,observer,eq.ra,eq.dec,'normal');
  }
  function events(y){
    if(cache.has(y))return cache.get(y);
    const start=new Date(Date.UTC(y-1,11,30)),list=[];
    const add=(time,title,info,other={})=>{if(yr(time)===y)list.push({time,title,info,...other});};
    const seasons=['Outono','Inverno','Primavera','Verão'];
    for(const [i,t]of Object.values(A.Seasons(y)).entries()){
      const season=seasons[(i+(place.lat<0?0:2))%4];
      add(t.date,(i%2?'Solstício':'Equinócio')+' de '+season.toLowerCase(),place.lat<0?'Hemisfério sul':'Hemisfério norte');
    }
    for(let e=A.SearchLunarEclipse(start);yr(e.peak.date)<=y;e=A.NextLunarEclipse(e.peak)){
      const d=e.peak.date,span=e.sd_penum*60000;
      const atPeak=horizon('Moon',d).altitude>0;
      let visible=atPeak;
      for(let t=+d-span;!visible&&t<=+d+span;t+=300000)visible=horizon('Moon',new Date(t)).altitude>0;
      add(d,'Eclipse lunar '+kinds[e.kind],atPeak?'Lua acima do horizonte no máximo':visible?'Lua visível em parte do evento':'Lua abaixo do horizonte',{lunar:true,span,central:e.sd_partial*60000});
    }
    let local=A.SearchLocalSolarEclipse(start,observer);
    for(let e=A.SearchGlobalSolarEclipse(start);yr(e.peak.date)<=y;e=A.NextGlobalSolarEclipse(e.peak)){
      const d=e.peak.date;
      while(+local.peak.time.date<+d-12*hour)local=A.NextLocalSolarEclipse(local.peak.time,observer);
      const here=Math.abs(+local.peak.time.date-d)<12*hour;
      const detail=here?'Local, '+kinds[local.kind]+' às '+hm(local.peak.time.date)+(local.peak.altitude<0?' · máximo sob o horizonte':''):'Fora da faixa de visibilidade local';
      add(d,'Eclipse solar '+kinds[e.kind],detail,{solar:here?local:null});
    }
    list.sort((a,b)=>a.time-b.time);
    if(cache.size>6)cache.clear();
    cache.set(y,list);return list;
  }
  function state(d){
    const phase=A.MoonPhase(d),sun=horizon('Sun',d),moon=horizon('Moon',d);
    const fraction=A.Illumination('Moon',d).phase_fraction, label=palette[Math.round(phase/45)%8];
    const day=Math.min(1,Math.max(0,(sun.altitude+9)/24));
    const when=sun.altitude<-8?'Noite':sun.altitude<8?(sun.azimuth<180?'Amanhecer':'Entardecer'):'Dia';
    const ev=events(yr(d));
    const lunar=ev.find(e=>e.lunar&&Math.abs(d-e.time)<e.span&&moon.altitude>0);
    const solar=ev.find(e=>e.solar&&d>=e.solar.partial_begin.time.date&&d<=e.solar.partial_end.time.date&&sun.altitude>0)?.solar;
    let shade=0;
    if(solar){
      const peak=solar.peak.time.date;
      shade=solar.obscuration*(1-Math.abs(d-peak)/Math.max(1,Math.abs(peak-(d<peak?solar.partial_begin:solar.partial_end).time.date)));
    }
    return {phase,label,when,moon,sun,fraction,day:day*(1-.92*shade),lunar,solar,shade,localYear:yr(d),d};
  }
  const veil=document.createElement('canvas');
  veil.width=veil.height=640;veil.id='sky-title';veil.setAttribute('aria-hidden','true');
  document.querySelector('.intro').prepend(veil);
  function coverSky(){
    const c=veil.getContext('2d');
    c.clearRect(0,0,640,640);
    const wash=c.createLinearGradient(0,120,0,520);
    const dawn=sky.when==='Amanhecer'||sky.when==='Entardecer';
    const tone=dawn?'245,123,75':'132,200,246';
    const level=dawn?.29:sky.day*.32;
    wash.addColorStop(0,'rgba('+tone+',0)');wash.addColorStop(.3,'rgba('+tone+','+level+')');wash.addColorStop(1,'rgba('+tone+',0)');
    c.fillStyle=wash;c.fillRect(0,0,640,640);
    const disk=c.createRadialGradient(368,255,20,368,255,34);
    const ink=dawn?'#7c435a':sky.day>.6?'#544b98':'#321860';
    disk.addColorStop(0,ink);disk.addColorStop(1,ink+'00');c.fillStyle=disk;c.fillRect(330,217,76,76);
    if(sky.solar){
      c.fillStyle='#ffdeb3';c.beginPath();c.arc(368,255,14,0,6.2832);c.fill();
      c.fillStyle=ink;c.beginPath();c.arc(368+14*(1-sky.shade),255,13,0,6.2832);c.fill();
    }else orb(c,368,255,15,sky.phase,sky.lunar?['#ed986e','#c97351',ink]:['#ffedc6','#edc8ed',ink]);
  }
  const trigger=document.createElement('button');
  trigger.type='button';trigger.id='sky-button';trigger.setAttribute('aria-haspopup','dialog');
  trigger.innerHTML='<canvas width="40" height="40" aria-hidden="true"></canvas><span><b></b><small></small></span><i aria-hidden="true"></i>';
  $('who').before(trigger);
  const panel=document.createElement('dialog');panel.id='sky-dialog';panel.setAttribute('aria-labelledby','sky-heading');
  panel.innerHTML='<div class="sky-top"><h2 id="sky-heading">Calendário celeste</h2><button type="button" data-icon="close" aria-label="Fechar"></button></div>'+
    '<div class="sky-now"><canvas width="72" height="72" aria-hidden="true"></canvas><div><strong></strong><p id="sky-place"></p><p id="sky-time"></p></div></div>'+
    '<details id="sky-details"><summary>Local e fuso horário</summary><p>O jogo usa Brasília por padrão. A posição escolhida fica só nesta sessão. Salve as coordenadas neste navegador se quiser reutilizá-las.</p>'+
    '<form id="sky-settings"><label>Latitude<input required type="number" step="any" name="lat" min="-90" max="90"></label><label>Longitude<input required type="number" step="any" name="lon" min="-180" max="180"></label>'+
    '<label class="wide">Fuso horário<select name="tz"></select></label><label class="wide"><input type="checkbox" name="remember"> Lembrar neste navegador</label>'+
    '<button type="button" id="sky-here">Usar minha localização</button><button type="button" id="sky-reset">Brasília</button><button type="submit" class="wide primary">Aplicar local</button></form><p id="sky-response" role="status"></p></details>'+
    '<section><h3>Próximas fases</h3><div id="sky-phases"></div></section>'+
    '<section><div class="sky-top"><h3 id="sky-year"></h3><div><button id="sky-prev" type="button" data-icon="back" aria-label="Ano anterior"></button> <button id="sky-next" type="button" data-icon="next" aria-label="Próximo ano"></button></div></div><div id="sky-events"></div></section>'+
    '<p class="sky-foot">Datas no fuso escolhido. Os eclipses mostram o máximo global e a visibilidade estimada no local, sem considerar nuvens e obstáculos. A Lua do cenário representa a fase atual, mesmo abaixo do horizonte. Cálculos de Astronomy Engine.</p>';
  document.body.append(panel);
  const form=$('sky-settings'),fields=form.elements;
  const zones=Array.from(new Set(['America/Sao_Paulo',Intl.DateTimeFormat().resolvedOptions().timeZone,place.tz,'UTC',...(Intl.supportedValuesOf?.('timeZone')||[])]));
  for(const zone of zones)fields.tz.add(new Option(zone.replaceAll('_',' '),zone));
  function toForm(s){
    fields.lat.value=s.lat.toFixed(4);fields.lon.value=s.lon.toFixed(4);fields.tz.value=s.tz;
    try{fields.remember.checked=Boolean(localStorage.getItem(key));}catch{}
  }
  function setSite(s){
    place=s;observer=new A.Observer(s.lat,s.lon,0);
    cache.clear();year=yr(now());refresh();
  }
  function row(title,desc,time){
    const line=document.createElement('article');
    const text=document.createElement('div'),name=document.createElement('b'),sub=document.createElement('small'),at=document.createElement('time');
    name.textContent=title;sub.textContent=desc;text.append(name,sub);at.dateTime=time.toISOString();at.textContent=date(time)+' · '+hm(time);
    line.append(text,at);return line;
  }
  function display(){
    const {d,when,moon,phase,sun}=sky;
    const c=panel.querySelector('canvas').getContext('2d');c.clearRect(0,0,72,72);orb(c,36,36,32,phase);
    panel.querySelector('.sky-now strong').textContent=caption();
    $('sky-place').textContent=place.name+' · '+fmt(d,{dateStyle:'short',timeStyle:'short'})+' · '+when;
    $('sky-time').textContent='Altura da Lua '+moon.altitude.toFixed(1)+'° · Sol '+sun.altitude.toFixed(1)+'°';
    const quarters=['Lua nova','Quarto crescente','Lua cheia','Quarto minguante'];
    const steps=[];
    for(let q=A.SearchMoonQuarter(d);steps.length<4;q=A.NextMoonQuarter(q)){
      const el=row(quarters[q.quarter],'',q.time.date);
      const icon=document.createElement('canvas');icon.width=icon.height=22;orb(icon.getContext('2d'),11,11,9,q.quarter*90);
      el.prepend(icon);steps.push(el);
    }
    $('sky-phases').replaceChildren(...steps);
    $('sky-year').textContent='Eventos de '+year;
    $('sky-prev').disabled=year<=1901;$('sky-next').disabled=year>=2099;
    const next=events(year).find(e=>e.time>d);
    $('sky-events').replaceChildren(...events(year).map(e=>{
      const el=row(e.title,e.info,e.time);if(e===next&&year===sky.localYear)el.classList.add('upcoming');return el;
    }));
  }
  $('sky-prev').onclick=()=>{year--;display();};$('sky-next').onclick=()=>{year++;display();};
  trigger.onclick=()=>{toForm(place);year=yr(now());panel.showModal();panel.scrollTop=0;refresh();};
  panel.querySelector('[aria-label="Fechar"]').onclick=()=>panel.close();
  panel.onclose=()=>{locSeq++;$('sky-response').textContent='';$('sky-details').open=false;};
  $('sky-reset').onclick=()=>{locSeq++;toForm(defaultSite);$('sky-response').textContent='Brasília selecionada. Clique em Aplicar local.';};
  $('sky-here').onclick=()=>{
    const seq=++locSeq;
    const fail=()=>{if(seq===locSeq)$('sky-response').textContent='Localização indisponível. Informe as coordenadas e o fuso manualmente.';};
    if(!navigator.geolocation)return fail();
    $('sky-response').textContent='Aguardando a localização do aparelho…';
    navigator.geolocation.getCurrentPosition(p=>{
      if(seq!==locSeq)return;
      toForm({lat:p.coords.latitude,lon:p.coords.longitude,tz:Intl.DateTimeFormat().resolvedOptions().timeZone});
      $('sky-response').textContent='Posição recebida. Confira o fuso do aparelho e clique em Aplicar local.';
    },fail,{timeout:10000,maximumAge:600000});
  };
  form.onsubmit=e=>{
    e.preventDefault();locSeq++;
    const lat=fields.lat.valueAsNumber,lon=fields.lon.valueAsNumber,tz=fields.tz.value;
    const site=lat===defaultSite.lat&&lon===defaultSite.lon&&tz===defaultSite.tz?defaultSite:{lat,lon,tz,name:lat.toFixed(2)+'°, '+lon.toFixed(2)+'°'};
    if(!valid(site))return;
    setSite(site);$('sky-response').textContent='Local atualizado.';
    try{if(fields.remember.checked)localStorage.setItem(key,JSON.stringify(site));else localStorage.removeItem(key);}
    catch{$('sky-response').textContent='O navegador só permite usar o local nesta sessão.';}
  };
  const light=()=>Math.round(sky.fraction*100)+'%';
  const caption=()=>(sky.solar?'Eclipse solar':sky.lunar?'Eclipse lunar':sky.label.startsWith('Quarto')?sky.label:'Lua '+sky.label.toLowerCase())+' · '+light();
  function refresh(){
    sky=state(now());coverSky();
    const c=trigger.querySelector('canvas').getContext('2d');c.clearRect(0,0,40,40);orb(c,20,20,16,sky.phase);
    trigger.querySelector('b').textContent=caption();
    trigger.querySelector('small').textContent=place.name+' · '+hm(sky.d)+' · '+sky.when;
    trigger.setAttribute('aria-label',caption()+'. Abrir calendário celeste');
    trigger.title='Calendário celeste · '+place.name+' · '+place.tz;
    if(panel.open)display();
  }
  function orb(c,x,y,r,phase,colors=['#fcebc2','#d7b798','#352946']){
    const a=phase*Math.PI/180,sign=place.lat<0?-1:1;
    const [hi,lo,dark]=colors;
    for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
      const z=r*r-i*i-j*j;if(z<0)continue;
      const illuminated=i*Math.sin(a)*sign-Math.sqrt(z)*Math.cos(a)>0;
      const mote=(i+Math.floor(r*.29))**2+(j-Math.floor(r*.22))**2<r*r*.049||
        (i-Math.floor(r*.49))**2+(j+Math.floor(r*.24))**2<r*r*.029||
        (i+Math.floor(r*.31))**2+(j+Math.floor(r*.52))**2<r*r*.015;
      c.fillStyle=illuminated?(mote||z<r?lo:hi):z<r*1.7?'#9483ad':dark;
      c.fillRect(x+i,y+j,1,1);
    }
  }
  const painted=new WeakMap();
  function landscape(c,source,room){
    const k=Number(Boolean(sky.solar))+'|'+place.lat+'|'+Math.round(sky.sun.altitude)+'|'+sky.when+'|'+Math.round(sky.day*32)+'/'+Math.round(sky.phase*2)+'/'+Boolean(sky.lunar)+'/'+Math.round(sky.shade*30);
    let old=painted.get(source);
    if(old?.key===k){c.drawImage(old.canvas,0,0);return;}
    const canvas=old?.canvas||document.createElement('canvas');
    canvas.width=640;canvas.height=360;
    const g=canvas.getContext('2d',{willReadFrequently:true});
    g.imageSmoothingEnabled=false;g.drawImage(source,0,0);
    const train=room==='training',mx=train?118:515,my=train?26:24;
    const light=sky.day,warm=Math.max(0,1-Math.abs(sky.sun.altitude-1)/10);
    const img=g.getImageData(0,0,640,360),buf=img.data,raw=buf.slice();
    // Grade sky, stone and distant haze separately in the original pixel grid.
    for(let y=0;y<360;y++)for(let x=0;x<640;x++){
      const i=(x+y*640)*4;
      let r=buf[i],green=buf[i+1],b=buf[i+2];
      const reach=Math.hypot(x-mx,y-my);
      if(reach<26){
        const opacity=Math.min(1,(26-reach)/6);
        const sample=(Math.min(y,42)*640+mx-29)*4;
        r+=((train?4:raw[sample])-r)*opacity;green+=((train?58:raw[sample+1])-green)*opacity;b+=((train?88:raw[sample+2])-b)*opacity;
      }
      const skyTone=Math.max(0,Math.min(1,(train?b-r:b-green)*.019))*(1-Math.min(1,y/183));
      const bright=light*(.11+skyTone*.50);
      const haze=warm*(.14+skyTone*.66);
      buf[i]=r+(251-r)*bright*.51+(255-r)*haze*.9;
      buf[i+1]=green+(240-green)*bright*.98+(148-green)*haze*.72;
      buf[i+2]=b+(255-b)*bright+(136-b)*haze*.6;
    }
    g.putImageData(img,0,0);
    g.save();
    if(sky.solar){g.fillStyle='#0b071b';g.globalAlpha=sky.shade*.58;g.fillRect(0,0,640,360);g.globalAlpha=1;}
    const moon=sky.lunar?(Math.abs(sky.d-sky.lunar.time)<sky.lunar.central?['#ef8457','#c25b48','#512847']:['#e5bea2','#b48786','#493558']):
      light>.62?['#fff8d9','#eaded6',train?'#437d99':'#716baa']:train?['#c4fff0','#85dcca','#103952']:['#fff3cc','#d7c2f6','#3a2668'];
    const halo=g.createRadialGradient(mx,my,9,mx,my,29);
    halo.addColorStop(0,moon[0]+'55');halo.addColorStop(1,moon[0]+'00');g.fillStyle=halo;if(!sky.solar)g.fillRect(mx-30,my-30,60,60);
    if(!sky.solar)orb(g,mx,my,train?15:16,sky.phase,moon);
    if(light>.12||sky.solar){
      const sx=train?523:225,sy=Math.round(67-36*Math.min(1,Math.max(0,sky.sun.altitude/68)));
      const sun=g.createRadialGradient(sx,sy,5,sx,sy,57);sun.addColorStop(0,'#ffefacaa');sun.addColorStop(1,'#ffdc7b00');
      g.fillStyle=sun;g.fillRect(sx-58,sy-58,116,116);
      if(sky.sun.altitude>0){
        g.save();g.beginPath();g.arc(sx,sy,10,0,Math.PI*2);g.clip();g.fillStyle='#fff3bc';g.fillRect(sx-10,sy-10,20,20);
        if(sky.solar){g.beginPath();g.arc(sx+(sky.d<sky.solar.peak.time.date?-1:1)*(1-sky.shade)*17,sy,9.8,0,Math.PI*2);g.fillStyle='#17142d';g.fill();}
        g.restore();
      }
    }
    g.restore();painted.set(source,{key:k,canvas});c.drawImage(canvas,0,0);
  }
  let medallion,mark;
  function altar(c){
    c.save();c.globalAlpha=.09*sky.day;
    c.fillStyle=sky.when==='Dia'?'#ffeaaf':'#ff955e';c.fillRect(0,0,640,360);
    c.globalAlpha=1;
    if(mark!==sky){
      mark=sky;
      medallion=medallion||document.createElement('canvas');
      medallion.width=medallion.height=36;
      const m=medallion.getContext('2d');
      root.VivaArt.oval(m,18,18,16,16,'#1c0f26');root.VivaArt.ring(m,18,18,16,'#c69267');
      orb(m,18,18,13,sky.phase,sky.lunar?['#ff9456','#cf6352','#352946']:undefined);
    }
    c.drawImage(medallion,300,0);
    c.restore();
  }
  setSite(place);
  root.SkyClock={landscape,altar,state,events,refresh};
  setInterval(()=>{if(!document.hidden)refresh();},30000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});
})(window);
