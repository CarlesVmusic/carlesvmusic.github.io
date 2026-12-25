'use strict';
const $=id=>document.getElementById(id), W=384,H=240,T=16, GW=24,GH=15;
const ctx=$('world').getContext('2d');ctx.imageSmoothingEnabled=false;
const bc=$('battleCanvas').getContext('2d');bc.imageSmoothingEnabled=false;
const STORE='ultima-estrella-v1'; let muted=true, started=false, modal=false, inCombat=false, moving=false, queue=[], dialogCallback=null, dialogLines=[], battle=null, soundCtx, toastTimer, lastMove=0;
function fresh(){return {map:0,x:5,y:10,dir:1,hp:40,energy:4,meds:2,fragments:0,stage:0,bond:0,choice:'',log:['Hem aterrat a Aster 7 per investigar una emissió impossible.'],ended:false}}
let state=fresh();
const maps=[
 {name:'Aster 7 · Estació exterior',zone:'ESTACIÓ DE MERIDIÀ',weather:'CICLE 04 · CREPUSCLE',base:'#2c4551',rock:'#344552',walk:[[2,7,21,6],[9,3,10,5]],objects:[{id:'laia',x:10,y:9,name:'Laia',type:'person'},{id:'nox',x:17,y:5,name:'Nox-3',type:'robot'},{id:'ship',x:4,y:4,name:'Nau Meridià',type:'ship'},{id:'gate',x:21,y:9,name:'Porta del canyó',type:'gate'},{id:'cache',x:3,y:11,name:'Caixa de subministraments',type:'cache'}],start:[5,10]},
 {name:'Aster 7 · Canyó del vent',zone:'CANYÓ DEL VENT',weather:'RADIACIÓ BAIXA · VENT ESTEL·LAR',base:'#38434e',rock:'#544858',walk:[[2,7,10,5],[9,4,10,5],[17,4,5,9],[7,10,12,3]],objects:[{id:'back',x:2,y:9,name:'Estació',type:'gate'},{id:'relay',x:15,y:5,name:'Relé de senyal',type:'relay'},{id:'view',x:10,y:11,name:'Mirador',type:'view'},{id:'exit',x:21,y:11,name:'Observatori',type:'gate'},{id:'crystal',x:5,y:9,name:'Cristall lumínic',type:'crystal'}],start:[3,9]},
 {name:'Aster 7 · Observatori',zone:'OBSERVATORI HELIOS',weather:'CICLE 05 · SOTA LES ESTRELLES',base:'#253544',rock:'#2a3851',walk:[[2,8,20,5],[7,3,10,6]],objects:[{id:'return',x:2,y:10,name:'Canyó',type:'gate'},{id:'console',x:12,y:4,name:'Terminal Helios',type:'relay'},{id:'laiaFinal',x:14,y:7,name:'Laia',type:'person'},{id:'vault',x:20,y:10,name:'Finestra estel·lar',type:'view'}],start:[3,10]}
];
const marks=[
 {title:'Parla amb la Laia',desc:'Alguna cosa no quadra amb el senyal.'},
 {title:'Consulta Nox-3',desc:'El dron ha localitzat un relé al canyó.'},
 {title:'Reactiva el relé del canyó',desc:'Travessa la porta est i recupera les dades.'},
 {title:'Arriba a l’Observatori Helios',desc:'Segueix la ruta fins al terminal antic.'},
 {title:'Desxifra el senyal amb la Laia',desc:'Parla amb ella després d’activar el terminal.'},
 {title:'Capítol complet',desc:'El que hem descobert ens espera a les estrelles.'}
];
function rand(a,b,c=0){let z=Math.sin((a+1)*127.1+(b+3)*311.7+c*74.7)*43758.5453;return z-Math.floor(z)}
function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))}
function ellipse(c,x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
function path(c,pts,col){c.fillStyle=col;c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill()}
const pals={nil:{hair:'#262432',hairLight:'#59536a',skin:'#e3ae86',shade:'#b87c69',suit:'#315879',light:'#7fb2b9',dark:'#1d334d'},laia:{hair:'#5d303b',hairLight:'#b06e5a',skin:'#f1c7a2',shade:'#b97c75',suit:'#347c74',light:'#9fd2bb',dark:'#24494d'},nox:{hair:'#3b5261',hairLight:'#7eb4bb',skin:'#81ddd6',shade:'#338f98',suit:'#546d7b',light:'#c3ddd7',dark:'#203d50'}};
function portrait(c,name,size=64){
 const p=pals[name]||pals.nil;let s=size/32; c.save();c.scale(s,s);c.clearRect(0,0,32,32);rect(c,0,0,32,32,'#172a39');for(let i=0;i<60;i++){let x=Math.floor(rand(i,5)*32),y=Math.floor(rand(i,6)*32);rect(c,x,y,1,1, i%3?'#1e3946':'#2f5058')}
 if(name==='nox'){rect(c,4,8,24,17,'#243a49');rect(c,6,6,20,17,p.suit);rect(c,8,9,16,10,'#0e242d');rect(c,10,12,4,3,p.skin);rect(c,19,12,3,3,p.skin);rect(c,14,18,5,1,'#6eb6b7');rect(c,13,2,6,4,p.hairLight);rect(c,8,24,16,8,p.dark);rect(c,11,26,10,3,p.light);c.restore();return}
 path(c,[[2,32],[4,25],[10,22],[22,22],[28,25],[30,32]],p.dark);rect(c,7,27,18,5,p.suit);rect(c,13,20,7,6,p.shade);rect(c,12,24,9,3,p.skin);rect(c,4,27,4,5,p.light);rect(c,25,26,3,6,p.light);
 rect(c,8,6,16,15,p.hair);rect(c,6,10,3,9,p.hair);rect(c,23,10,3,10,p.hair);rect(c,10,9,13,11,p.skin);rect(c,10,17,13,4,p.shade);rect(c,12,19,9,3,p.skin);rect(c,8,13,2,4,p.shade);rect(c,23,13,2,4,p.shade);rect(c,11,12,4,1,'#573d46');rect(c,19,12,3,1,'#573d46');rect(c,13,13,2,2,'#192831');rect(c,19,13,2,2,'#192831');rect(c,16,15,2,3,p.shade);rect(c,15,19,4,1,'#9b5b59');rect(c,9,5,14,5,p.hair);rect(c,11,4,9,3,p.hair);rect(c,11,6,8,1,p.hairLight);rect(c,9,9,6,2,p.hair);rect(c,20,7,4,4,p.hair);
 if(name==='laia'){rect(c,6,16,4,10,p.hair);rect(c,23,15,4,10,p.hair);rect(c,7,15,1,7,p.hairLight);rect(c,25,15,1,7,p.hairLight);rect(c,10,19,1,2,'#fdc879')}
 rect(c,12,30,8,2,p.light);c.restore()
}
function sprite(c,x,y,name,dir=1,walk=0,large=1){
 const p=pals[name];c.save();c.translate(Math.floor(x),Math.floor(y));c.scale(large,large);
 ellipse(c,8,15,7,2,'#0c182b88');
 if(name==='nox'){rect(c,3,3,10,9,p.dark);rect(c,4,2,8,8,p.suit);rect(c,5,4,6,3,'#10232e');rect(c,6,5,2,1,p.skin);rect(c,10,5,1,1,p.skin);rect(c,7,0,2,2,p.light);rect(c,5,11,6,2,p.light);rect(c,4,13,2,1,'#c7e9ef');rect(c,10,13,2,1,'#c7e9ef');c.restore();return}
 const a=walk?Math.sin(Date.now()/80)>0?1:-1:0;rect(c,5,11+a,3,4,p.dark);rect(c,9,11-a,3,4,p.dark);rect(c,4,14+a,4,2,'#121d2a');rect(c,9,14-a,4,2,'#121d2a');rect(c,3,7,10,6,p.suit);rect(c,5,7,6,1,p.light);rect(c,3,9,2,3,p.dark);rect(c,11,9,2,3,p.dark);rect(c,2,10,2,2,p.skin);rect(c,12,10,2,2,p.skin);rect(c,5,1,7,7,p.hair);rect(c,6,2,5,5,p.skin);rect(c,5,1,7,3,p.hair);rect(c,6,1,5,1,p.hairLight);rect(c,dir===-1?6:9,4,1,1,'#18262f');rect(c,7,6,3,1,p.shade);if(name==='laia'){rect(c,4,4,2,6,p.hair);rect(c,11,4,2,6,p.hair);rect(c,4,5,1,3,p.hairLight)}rect(c,7,10,2,1,'#bde6d7');c.restore()
}
function sky(c,variant,t){
 rect(c,0,0,W,H,'#0c162b');const g=c.createLinearGradient(0,0,0,120);g.addColorStop(0,'#0b172a');g.addColorStop(.58,variant===1?'#554858':'#2c5868');g.addColorStop(1,'#bc897a');c.fillStyle=g;c.fillRect(0,0,W,115);
 for(let i=0;i<110;i++){let x=Math.floor(rand(i,1,variant)*W),y=Math.floor(rand(i,2,variant)*103),a=rand(i,3);rect(c,x,y,a>.94?2:1,1,a>.8?'#dce9d5':'#6d8b99')}
 let px=292,py=50;ellipse(c,px,py,36,36,'#657c88');ellipse(c,px-3,py-2,33,33,'#b9bca6');for(let i=0;i<110;i++){let a=rand(i,12)*Math.PI*2,r=35*Math.sqrt(rand(i,13)),x=px+Math.cos(a)*r,y=py+Math.sin(a)*r;rect(c,x,y,2,1,i%3?'#aab49b':'#9d9f91')}
 c.strokeStyle='#d2c9abb0';c.lineWidth=2;c.beginPath();c.ellipse(px,py,49,10,-.3,0,Math.PI*2);c.stroke();
 for(let layer=0;layer<3;layer++){const pts=[[0,H]];for(let x=0;x<=W;x+=8){let y=79+layer*11+Math.sin(x*.025+layer*2)*9+rand(x,layer,variant)*15;pts.push([x,y])}pts.push([W,H]);path(c,pts,['#2d4258','#293846','#23343f'][layer])}
}
function tileWalk(map,x,y){return maps[map].walk.some(([a,b,w,h])=>x>=a&&x<a+w&&y>=b&&y<b+h)}
function pass(map,x,y){return x>=0&&y>=0&&x<GW&&y<GH&&tileWalk(map,x,y)&&!maps[map].objects.some(o=>o.x===x&&o.y===y&&o.type!=='view')}
function drawTile(c,map,x,y){let a=x*T,b=y*T,r=rand(x,y,map),is=tileWalk(map,x,y);if(is){
 const cols=map===0?['#516467','#4b5e62','#526469','#4d6064']:map===1?['#5d5865','#555363','#5a5865','#575966']:['#3c5361','#435b68','#405765','#3d5664'];
 rect(c,a,b,T,T,cols[Math.floor(r*4)]);
 if(map!==1){rect(c,a,b,16,1,'#718482');rect(c,a,b+15,16,1,'#293b48');rect(c,a+15,b,1,16,'#2c414b');rect(c,a+2,b+2,1,1,'#9eaaa2');rect(c,a+13,b+13,1,1,'#1c323e')}
 else{for(let i=0;i<10;i++){let xx=Math.floor(rand(x+i,y,8)*15),yy=Math.floor(rand(x,y+i,9)*15);rect(c,a+xx,b+yy,1,1,i%2?'#74727b':'#414654')}}
 }else{
 let col=map===1?'#353b4c':map===2?'#233b4a':'#364955';rect(c,a,b,T,T,col);
 for(let i=0;i<9;i++){let xx=Math.floor(rand(x+i,y,map+9)*15),yy=Math.floor(rand(x,y+i,map+12)*15);rect(c,a+xx,b+yy,1,1,i%3?'#40545e':'#586472')}
 if(r<.63){let yy=b+6+Math.floor(rand(x,y,11)*5);path(c,[[a+1,yy+7],[a+2,yy-2],[a+8,yy-7],[a+15,yy-1],[a+16,yy+6]],map===1?'#4b4354':'#3e5660');path(c,[[a+2,yy-2],[a+8,yy-7],[a+12,yy-3],[a+8,yy+1]],map===1?'#827075':'#60757b');rect(c,a+2,yy+6,13,2,'#253744')}
 if(r>.76){rect(c,a+7,b+8,2,6,'#133b42');rect(c,a+5,b+6,2,4,'#4e8d83');rect(c,a+8,b+3,2,7,'#77c3ac');rect(c,a+10,b+6,2,5,'#4e938e')}
 } }
function building(c,x,y,w,h,color){rect(c,x+3,y+6,w,h,'#14273388');rect(c,x,y+5,w,h-3,'#243b4c');rect(c,x,y,w,h-9,color);rect(c,x+2,y+2,w-4,h-13,'#445868');rect(c,x+2,y+3,w-4,2,'#667b86');rect(c,x+2,y+h-10,w-4,1,'#8ba69f');for(let j=7;j<w-6;j+=12){rect(c,x+j,y+h-7,7,5,'#13242e');rect(c,x+j+1,y+h-6,5,2,'#8de1c8')}rect(c,x+w-12,y+5,7,2,'#c5b284')}
function obj(c,o,t){
 let x=o.x*T,y=o.y*T;
 switch(o.type){
 case 'person':sprite(c,x,y,'laia',-1);break;
 case 'robot':sprite(c,x,y+Math.round(Math.sin(t/350)),'nox');break;
 case 'ship':building(c,x-18,y-13,60,35,'#657685');path(c,[[x-24,y-1],[x-8,y-18],[x+24,y-18],[x+37,y-1],[x+24,y+10],[x-9,y+10]],'#627686');rect(c,x+1,y-15,15,6,'#162a3d');rect(c,x+3,y-14,11,3,'#7bc6c3');rect(c,x-15,y,6,8,'#2e4854');rect(c,x+22,y,6,8,'#2e4854');rect(c,x-13,y+11,4,3,'#a1f9ce');rect(c,x+24,y+11,4,3,'#a1f9ce');break;
 case 'gate':rect(c,x-2,y-13,20,27,'#273946');rect(c,x,y-11,16,23,'#596c77');rect(c,x+4,y-8,8,20,'#142c3c');rect(c,x+2,y-9,2,17,'#86d8b9');rect(c,x+12,y-9,2,17,'#86d8b9');rect(c,x+7,y-12,2,2,'#e5bf76');break;
 case 'relay':rect(c,x+1,y+7,15,8,'#172d3a');rect(c,x+3,y-2,11,11,'#627987');rect(c,x+5,y,7,5,'#123144');rect(c,x+6,y+1,5,2,state.stage>=3?'#b0e8b8':'#e5a877');rect(c,x+7,y-12,3,10,'#778fa0');rect(c,x+3,y-13,11,2,'#87a6ad');rect(c,x+7,y-15,3,2,'#b1f8d7');break;
 case 'cache':rect(c,x+2,y+4,12,10,'#233a4b');rect(c,x+1,y+3,14,4,'#83988f');rect(c,x+4,y+7,2,5,'#e9c28d');rect(c,x+10,y+7,2,5,'#e9c28d');break;
 case 'crystal':if(!state.crystal){path(c,[[x+2,y+14],[x+5,y+5],[x+9,y],[x+13,y+5],[x+14,y+14]],'#428b93');path(c,[[x+5,y+5],[x+9,y],[x+10,y+12]],'#a4e1d3');rect(c,x+7,y+6,1,5,'#e5f4dd')}break;
 case 'view':rect(c,x+2,y+8,12,3,'#7b9b9f');rect(c,x+2,y+12,2,3,'#425768');rect(c,x+12,y+12,2,3,'#425768'); break;
 }
}
const goal=()=>state.stage===0?'laia':state.stage===1?'nox':state.stage===2?(state.map===0?'gate':'relay'):state.stage===3?(state.map===1?'exit':'console'):state.stage===4?'laiaFinal':'';
function draw(t){
 sky(ctx,state.map,t);
 let map=maps[state.map];for(let y=3;y<GH;y++)for(let x=0;x<GW;x++)drawTile(ctx,state.map,x,y);
 // Atmospheric edge, facilities, antennae, pipes and distant architecture
 if(state.map===0){building(ctx,126,37,96,39,'#526976');building(ctx,245,48,37,32,'#60777c');rect(ctx,139,25,3,22,'#87988f');rect(ctx,128,26,25,2,'#9ba6a2');rect(ctx,150,22,2,10,'#849b9b');rect(ctx,143,23,3,3,'#eac38a');for(let i=0;i<8;i++){rect(ctx,35+i*14,183,12,2,'#9aa79b');rect(ctx,35+i*14,187,12,1,'#283e49')}rect(ctx,20,204,345,2,'#697c7e');rect(ctx,20,208,345,1,'#273f49')}
 if(state.map===1){for(let i=0;i<25;i++){let x=(i*41)%384,y=68+Math.floor(rand(i,3)*152);if(!tileWalk(1,Math.floor(x/16),Math.floor(y/16))){path(ctx,[[x-4,y+10],[x,y-9],[x+7,y-3],[x+10,y+10]],'#345f67');path(ctx,[[x,y-9],[x+3,y+5],[x+7,y-3]],'#81bab6')}}}
 if(state.map===2){building(ctx,110,35,162,55,'#566878');ellipse(ctx,192,42,37,28,'#395a70');ellipse(ctx,190,40,33,26,'#72939b');ellipse(ctx,183,34,24,18,'#8aaba8');rect(ctx,153,51,78,3,'#d0decb');rect(ctx,189,12,6,44,'#506c80');rect(ctx,188,12,9,2,'#edd3a0');for(let i=0;i<9;i++)rect(ctx,126+i*16,78,9,2,'#8ddbd0')}
 // Environmental detailing: light strips, route paint, instrumentation and crystal pools.
 if(state.map===0){
   for(let x=42;x<332;x+=19){rect(ctx,x,135,10,1,'#a8b7ae');rect(ctx,x,136,10,1,'#6e847d')}
   for(let y=116;y<207;y+=14){rect(ctx,302,y,2,7,'#72999a');rect(ctx,305,y,1,7,'#3b5560')}
   for(let j=0;j<4;j++){let x=74+j*16;rect(ctx,x,120,12,8,'#2a4454');rect(ctx,x+1,121,10,2,'#829897');rect(ctx,x+3,124,3,2,'#dfba76')}
   for(let y of [114,205])for(let x of [38,126,222,342]){rect(ctx,x-2,y-2,5,5,'#223b47');rect(ctx,x-1,y-1,3,3,'#9be5be')}
 }else if(state.map===1){
  for(let i=0;i<42;i++){let x=Math.floor(rand(i,5,1)*W),y=100+Math.floor(rand(i,6,1)*125);if(tileWalk(1,Math.floor(x/16),Math.floor(y/16))){rect(ctx,x,y,2,1,'#898493');rect(ctx,x+2,y+1,2,1,'#353f50')}}
  for(let [x,y] of [[74,147],[182,177],[230,113],[312,201]]){let glow=ctx.createRadialGradient(x,y,0,x,y,17);glow.addColorStop(0,'#83e3d650');glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(x-17,y-17,34,34)}
 }else{
  for(let x=49;x<330;x+=12){rect(ctx,x,192,6,1,'#486e7e');rect(ctx,x,194,6,1,'#79abac')}
  for(let y=107;y<204;y+=12){rect(ctx,191,y,2,7,'#83b1af');rect(ctx,194,y,1,7,'#3d626e')}
  for(let x of [118,264]){rect(ctx,x,110,9,7,'#213848');rect(ctx,x+2,112,5,2,'#83d8c6');rect(ctx,x+4,116,1,2,'#ddc18f')}
 }
 for(const o of map.objects)if(o.y<=state.y)obj(ctx,o,t);
 sprite(ctx,state.x*T,state.y*T,'nil',state.dir,moving);
 for(const o of map.objects)if(o.y>state.y)obj(ctx,o,t);
 // Gold diamond objective marker, nearby interact prompt
 const g=map.objects.find(o=>o.id===goal());if(g&&started){let x=g.x*T+8,y=g.y*T-8+Math.round(Math.sin(t/220)*2);path(ctx,[[x,y-5],[x+4,y],[x,y+5],[x-4,y]],'#f6d594');rect(ctx,x,y-2,1,4,'#ad7149')}
 const near=nearObj();if(near&&started&&!modal&&!inCombat){let x=near.x*T+8,y=near.y*T-19;rect(ctx,x-8,y-3,17,12,'#122333e8');rect(ctx,x-7,y-2,15,1,'#a8d1c5');ctx.fillStyle='#f4e3b4';ctx.font='8px monospace';ctx.textAlign='center';ctx.fillText('E',x,y+5)}
 // Moving dust motes, foreground vignette
 for(let i=0;i<30;i++){let x=(rand(i,0)*W+t*.009*(1+i%3))%W,y=(rand(i,7)*H+t*.002)%H;rect(ctx,x,y,1,1,i%4===0?'#abdbc4b0':'#b8bdb047')}
 const grad=ctx.createRadialGradient(W/2,H/2,80,W/2,H/2,236);grad.addColorStop(0,'transparent');grad.addColorStop(1,'#07142490');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 requestAnimationFrame(draw)
}
function sound(freq=420,length=.055){if(muted)return;try{soundCtx ||= new (window.AudioContext||window.webkitAudioContext)();if(soundCtx.state==='suspended')soundCtx.resume();let o=soundCtx.createOscillator(),g=soundCtx.createGain();o.type='triangle';o.frequency.setValueAtTime(freq,soundCtx.currentTime);g.gain.setValueAtTime(.034,soundCtx.currentTime);g.gain.exponentialRampToValueAtTime(.001,soundCtx.currentTime+length);o.connect(g);g.connect(soundCtx.destination);o.start();o.stop(soundCtx.currentTime+length)}catch(e){}}
function update(){const m=maps[state.map];$('area').textContent=m.zone;$('weather').textContent=m.weather;$('status').textContent=m.name;$('hpBar').style.width=state.hp/40*100+'%';$('hpText').textContent=state.hp+' / 40 PV';$('invMeds').textContent=state.meds;$('invEnergy').textContent=state.energy+' / 4';$('invRelic').textContent=state.fragments;$('medCount').textContent='×'+state.meds;$('combatHP').textContent='PV '+state.hp+'/40';$('combatEN').textContent='EN '+state.energy+'/4';$('bond').textContent=state.bond>2?'Confiança especial':state.bond>0?'Confiança creixent':'Companys';$('questTitle').textContent=marks[state.stage].title;$('questDesc').textContent=marks[state.stage].desc;$('steps').innerHTML=marks.slice(0,5).map((m,i)=>'<div class="step '+(i<state.stage?'done':i===state.stage?'active':'')+'"><i>'+(i<state.stage?'✓':i===state.stage?'◆':'◇')+'</i><span>'+m.title+'</span></div>').join('');try{$('continueGame').hidden=!localStorage.getItem(STORE)}catch(e){$('continueGame').hidden=true}}
function save(quiet=true){try{localStorage.setItem(STORE,JSON.stringify(state));if(!quiet)notify('Partida desada.')}catch(e){if(!quiet)notify('No s’ha pogut desar.')}update()}
function notify(msg){$('toast').hidden=false;$('toast').textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2400)}
function record(txt){state.log.push(txt)}
function stage(n,txt){state.stage=n;if(txt)record(txt);save();notify(marks[n].title)}
function changeMap(i,x,y){state.map=i;state.x=x;state.y=y;queue=[];save();sound(330,.12);notify(maps[i].zone)}
function begin(load=false){if(load){try{state={...fresh(),...JSON.parse(localStorage.getItem(STORE))}}catch(e){state=fresh()}}else state=fresh();started=true;$('title').hidden=true;update();if(load&&state.ended){notify('Capítol complet · Pots tornar a explorar.')}if(!load){save();speak([{who:'nox',text:'Meridià aterrada. Temperatura exterior: menys dotze graus. El senyal arriba de l’Observatori Helios.'},{who:'nil',text:'Una estació abandonada fa cent anys que acaba d’enviar un missatge. Què ens hi espera?'},{who:'laia',text:'Vine quan estiguis preparat. He trobat una cosa que vull ensenyar-te.'}])}}
function nearObj(){return maps[state.map].objects.filter(o=>Math.abs(o.x-state.x)+Math.abs(o.y-state.y)<=1).sort((a,b)=>a.id===goal()?-1:b.id===goal()?1:0)[0]}
function move(dx,dy){if(!started||modal||inCombat||!$('ending').hidden||Date.now()-lastMove<90)return false;lastMove=Date.now();const x=state.x+dx,y=state.y+dy;if(dx)state.dir=dx<0?-1:1;if(!pass(state.map,x,y))return false;state.x=x;state.y=y;moving=true;clearTimeout(move.stop);move.stop=setTimeout(()=>moving=false,145);save();return true}
const actor={nil:'Adrià Ardent',laia:'Laia Ferrer',nox:'Nox-3',sys:'MERIDIÀ · SISTEMA'};
function speak(lines,after){modal=true;queue=[];dialogLines=[...lines];dialogCallback=after||null;$('dialog').hidden=false;nextLine()}
function nextLine(){if(!dialogLines.length){$('dialog').hidden=true;modal=false;const cb=dialogCallback;dialogCallback=null;if(cb)cb();return}const line=dialogLines.shift();$('speaker').textContent=actor[line.who]||line.who;portrait($('portrait').getContext('2d'),line.who==='sys'?'nox':line.who);$('dialogText').textContent=line.text;$('choices').innerHTML='';$('next').hidden=!!line.choices;if(line.choices){line.choices.forEach(ch=>{let b=document.createElement('button');b.className='choice';b.textContent=ch.label;b.onclick=()=>{sound(600);if(ch.effect)ch.effect();if(ch.follow)dialogLines=[...ch.follow,...dialogLines];nextLine()};$('choices').append(b)})}}
function interact(){if(!started)return;if(modal||inCombat){if(!$('dialog').hidden&&!$('next').hidden)nextLine();return}const o=nearObj();if(!o){notify('Acosta’t a un personatge o un objecte.');return}sound(540);switch(o.id){
case 'laia':if(state.stage===0)speak([{who:'laia',text:'Mira les coordenades del senyal. No sembla una crida d’auxili. És el pols d’una estrella que ja no hauria d’existir.'},{who:'nil',text:'I tu et fies d’una veu enmig del no-res?',choices:[{label:'Si tu hi creus, jo també.',effect:()=>{state.bond++;record('He decidit donar confiança a la Laia.')},follow:[{who:'laia',text:'T’ho agraeixo. Estic acostumada a haver d’excusar la meva curiositat.'}]},{label:'Vull evidències abans de creure-ho.',follow:[{who:'laia',text:'Justament. Però pensar que no és possible tampoc és una prova.'}]}]}],()=>stage(1,'La Laia ha detectat una estrella impossible. Cal consultar Nox-3.'));else speak([{who:'laia',text:'El canyó no és gaire bonic per fer turisme, però hi ha coses que val la pena veure.'}]);break;
case 'nox':if(state.stage===1)speak([{who:'nox',text:'Relé R-17 localitzat al canyó. La porta oriental està operativa. Hi ha rastres de moviment mecànic al sector.'},{who:'nil',text:'Ho traduïm com a «no anar badant»?'},{who:'nox',text:'Traducció acceptada. Recomano una quantitat moderada de valentia.'}],()=>stage(2,'Nox ha marcat el relé R-17 al canyó.'));else speak([{who:'nox',text:'Recordatori: disposes de dos medkits inicials. Defensa per recuperar energia i aprofita el pols iònic.'}]);break;
case 'ship':speak([{who:'sys',text:'MERIDIÀ. Sistemes estables. El reactor de propulsió està en repòs.'},{who:'nil',text:'De moment ens quedem a terra.'}]);break;
case 'cache':if(!state.cache){state.cache=true;state.meds++;save();notify('Has obtingut un medkit.');record('Hem trobat provisions a l’estació.')}else notify('La caixa és buida.');break;
case 'gate':if(state.stage<2){notify('Parla primer amb la Laia i Nox-3.');return}changeMap(1,3,9);break;
case 'back':changeMap(0,20,9);break;
case 'crystal':if(!state.crystal){state.crystal=true;state.fragments++;save();notify('Fragment lumínic recuperat.');record('Hem trobat un cristall que conserva energia estel·lar.')}else notify('Ja l’has recollit.');break;
case 'view':if(!state.view)speak([{who:'laia',text:'Quan era petita volia arribar a tocar una estrella. No sabia que necessitaria uns quants milers de graus de protecció.'},{who:'nil',text:'Et veig capaç de construir-la.',choices:[{label:'M’agradaria veure què més somies fer.',effect:()=>{state.bond++;state.view=true;record('Hem compartit una estona al mirador.')},follow:[{who:'laia',text:'Potser algun dia t’ho explicaré. Ara mateix no tinc pressa.'}]},{label:'Tenim un relé per reparar.',effect:()=>{state.view=true},follow:[{who:'laia',text:'És cert. Som-hi.'}]}]}],()=>save());else speak([{who:'laia',text:'Amb el planeta així, costa recordar que la missió té pressa.'}]);break;
case 'relay':if(state.stage<3)speak([{who:'nox',text:'Accés al relé autoritzat. Iniciant reinici… Espera. Una unitat de defensa s’acosta!'},{who:'laia',text:'Adrià! Protegeix el relé. Jo intentaré acabar la seqüència.'}],()=>startBattle('Sentinella R-17',36,1));else notify('El relé funciona correctament.');break;
case 'exit':if(state.stage<3){notify('Activa el relé abans de seguir.');return}changeMap(2,3,10);break;
case 'return':changeMap(1,20,11);break;
case 'console':if(state.stage===3)speak([{who:'nox',text:'Terminal Helios. Dades autèntiques, datades fa 114 anys. Però la transmissió es repeteix cada segon.'},{who:'laia',text:'És... un mapa. Algú va ocultar una ruta a través de les estrelles. Hi ha una destinació marcada: Elysia.'},{who:'nil',text:'I si algú ens està esperant?'},{who:'nox',text:'Activació del terminal detectada. La unitat de seguretat s’ha despertat.'}],()=>startBattle('Guardià Helios',44,2));else notify('El terminal conserva la ruta a Elysia.');break;
case 'laiaFinal':if(state.stage<4){speak([{who:'laia',text:'Mira l’arquitectura. L’Observatori sembla construït per algú que volia tornar a casa.'}]);return}if(state.ended){speak([{who:'laia',text:'Elysia… Em pregunto quin cel veurem quan hi arribem.'}]);return}
 speak([{who:'laia',text:'Saps què és estrany? Després de tant de temps buscant respostes, avui m’he adonat que les persones amb qui les busques també importen.'},{who:'nil',text:'Laia…',choices:[{label:'M’agradaria que féssim aquest viatge junts.',effect:()=>{state.bond++;state.choice='junts';record('He proposat compartir el pròxim viatge amb la Laia.')},follow:[{who:'laia',text:'Jo també. Però deixem que el temps ens expliqui què significa això.'}]},{label:'Som un bon equip. Descobrim què hi ha a Elysia.',effect:()=>{state.choice='equip';record('Hem acordat continuar com a equip.')},follow:[{who:'laia',text:'Un bon equip és una cosa poc habitual entre les estrelles.'}]}]}],()=>{state.ended=true;stage(5,'Hem recuperat la ruta a Elysia. Comença un viatge nou.');finish()});break;
case 'vault':speak([{who:'nil',text:'El planeta llunyà sembla un far. Quants altres mons deuen esperar que algú els descobreixi?'}]);break;
}}
function drawBattle(name){sky(bc,1,0);rect(bc,0,100,384,80,'#303f4b');for(let i=0;i<250;i++){let x=rand(i,1)*384,y=100+rand(i,2)*80;rect(bc,x,y,rand(i,3)*3+1,1,i%3?'#50616a':'#263946')}ellipse(bc,77,151,36,7,'#122a39');ellipse(bc,299,151,46,8,'#142a3b');
 // custom combat-scale characters; keep the map sprites distinct.
 function fighter(x,y,p,scale=1){bc.save();bc.translate(x,y);bc.scale(scale,scale);
  rect(bc,11,25,9,17,p.dark);rect(bc,24,25,8,17,p.dark);rect(bc,9,40,12,4,'#101d2a');rect(bc,23,40,12,4,'#101d2a');rect(bc,11,28,5,8,p.suit);rect(bc,26,28,4,8,p.suit);
  path(bc,[[8,15],[15,11],[29,11],[36,17],[32,29],[12,29]],p.dark);rect(bc,12,15,20,13,p.suit);rect(bc,12,16,19,3,p.light);rect(bc,19,20,5,8,'#264e63');rect(bc,19,22,4,2,'#a7ded1');
  path(bc,[[8,16],[3,19],[1,28],[7,32],[12,27],[11,19]],p.suit);rect(bc,3,25,5,5,p.skin);path(bc,[[31,17],[36,18],[42,24],[39,30],[33,27],[29,21]],p.suit);rect(bc,36,25,5,5,p.skin);
  rect(bc,13,1,17,14,p.hair);rect(bc,15,3,13,11,p.skin);rect(bc,14,1,16,4,p.hair);rect(bc,16,0,11,2,p.hairLight);rect(bc,27,6,2,4,p.shade);rect(bc,24,7,2,2,'#172a32');rect(bc,23,12,4,1,p.shade);rect(bc,15,9,2,3,p.shade);rect(bc,18,14,8,3,p.shade);
  if(p===pals.laia){rect(bc,12,5,3,13,p.hair);rect(bc,28,5,4,13,p.hair);rect(bc,30,6,1,8,p.hairLight)}
  bc.restore()}
 fighter(16,93,pals.laia,1.15);fighter(63,85,pals.nil,1.5);
 // enemy custom mechanical sprite
 let x=278,y=70;rect(bc,x-8,y+18,60,31,'#203742');rect(bc,x,y+4,43,48,'#465c69');rect(bc,x+5,y+1,33,30,'#758c91');rect(bc,x+8,y+7,27,14,'#142b3a');rect(bc,x+10,y+11,23,4,'#e38a73');rect(bc,x+7,y+26,29,8,'#526c75');rect(bc,x-9,y+19,13,21,'#647d85');rect(bc,x+39,y+19,13,21,'#647d85');rect(bc,x-6,y+41,9,11,'#202e3b');rect(bc,x+41,y+41,9,11,'#202e3b');rect(bc,x+4,y+49,10,16,'#324653');rect(bc,x+29,y+49,10,16,'#324653');rect(bc,x+2,y+61,13,6,'#283b49');rect(bc,x+29,y+61,13,6,'#283b49');rect(bc,x+18,y+32,9,5,'#bcd5cc');rect(bc,x+19,y+33,7,3,'#8cc6bf');rect(bc,x+4,y+24,2,17,'#90a4a7');rect(bc,x+36,y+24,2,17,'#273b48');rect(bc,x+8,y+7,27,2,'#8fa6a9');for(let i=0;i<4;i++){rect(bc,x+10+i*7,y+44,4,2,'#263b47');rect(bc,x+10+i*7,y+47,4,1,'#8aa6a9')}rect(bc,x-7,y+23,2,11,'#a0b6b5');rect(bc,x+49,y+23,2,11,'#263b47');
 if(name==='Guardià Helios'){rect(bc,x-7,y-4,9,28,'#c1a06f');rect(bc,x+42,y-4,9,28,'#c1a06f');rect(bc,x+14,y-6,16,5,'#e2cb8c')}
}
function startBattle(name,hp,num){inCombat=true;queue=[];battle={name,hp,max:hp,turn:1,num,locked:false,oldHP:state.hp,oldEnergy:state.energy,oldMeds:state.meds};$('combat').hidden=false;$('enemyName').textContent=name;$('battleLog').textContent='Selecciona una acció. Defensa per recuperar energia.';drawBattle(name);battleUI()}
function battleUI(){if(!battle)return;$('round').textContent='TORN '+battle.turn;$('enemyHP').style.width=Math.max(0,battle.hp/battle.max)*100+'%';document.querySelectorAll('[data-act]').forEach(b=>b.disabled=battle.locked||(b.dataset.act==='pulse'&&state.energy<2)||(b.dataset.act==='heal'&&state.meds<=0));update()}
function act(type){if(!battle||battle.locked)return;if(type==='pulse'&&state.energy<2||type==='heal'&&state.meds<=0)return;let log='',dmg=0,guard=false;
 if(type==='strike'){dmg=8+(battle.turn%3);state.energy=Math.min(4,state.energy+1);log='Atac directe: '+dmg+' de dany.'}
 if(type==='pulse'){dmg=15;state.energy-=2;log='Pols iònic: 15 de dany.'}
 if(type==='guard'){guard=true;state.energy=Math.min(4,state.energy+1);log='Posició defensiva. Energia recuperada.'}
 if(type==='heal'){state.meds--;state.hp=Math.min(40,state.hp+17);log='Medkit: recuperes punts de vida.'}
 battle.hp-=dmg;battle.locked=true;$('battleCanvas').classList.remove('hit');if(dmg){void $('battleCanvas').offsetWidth;$('battleCanvas').classList.add('hit');}sound(type==='pulse'?180:300,.16);$('battleLog').textContent=log;battleUI();
 setTimeout(()=>{if(!battle)return;if(battle.hp<=0){const num=battle.num;inCombat=false;battle=null;$('combat').hidden=true;state.energy=4;state.hp=Math.min(40,state.hp+9);state.fragments++;if(num===1)speak([{who:'nox',text:'Unitat defensiva neutralitzada. Laia ha restaurat la transmissió.'},{who:'laia',text:'Has confiat en mi. Gràcies. Ara ja sabem com entrar a l’observatori.'}],()=>stage(3,'Relé reparat. Hem obert la ruta a Helios.'));else speak([{who:'nox',text:'Unitat Helios desactivada. La ruta espacial està a la nostra disposició.'},{who:'laia',text:'Ho hem aconseguit. Vine al costat de la cúpula…'}],()=>stage(4,'Hem recuperat les coordenades d’Elysia. La Laia vol parlar.'));update();return}
 let hit=guard?2:(battle.num===1?6:8)+(battle.turn%2);state.hp-=hit;$('battleLog').textContent=log+' '+battle.name+' et causa '+hit+' de dany.';
 if(state.hp<=0){state.hp=battle.oldHP;state.energy=battle.oldEnergy;state.meds=battle.oldMeds;let name=battle.name,max=battle.max,num=battle.num;inCombat=false;battle=null;$('combat').hidden=true;speak([{who:'nox',text:'Simulació de derrota. He restaurat el teu punt de control; no perds els recursos.'},{who:'nil',text:'Ho tornarem a provar amb una estratègia diferent.'}],()=>startBattle(name,max,num));return}
 battle.turn++;battle.locked=false;battleUI()},620)
}
function finish(){$('endingText').textContent=state.choice==='junts'&&state.bond>=2?'La Laia es queda uns segons contemplant el cel al teu costat. No heu promès res impossible. Només un viatge junts. I, potser, això ja ho canvia tot.':'Amb el mapa d’Elysia, la tripulació de la Meridià torna a tenir un destí. Les respostes quedaran més enllà de les estrelles.';$('endingStats').textContent='Fragments recuperats: '+state.fragments+' · '+(state.bond>=2?'Confiança especial':'Un equip que creix');$('ending').hidden=false}
$('newGame').onclick=()=>begin();$('continueGame').onclick=()=>begin(true);$('next').onclick=nextLine;$('interact').onclick=interact;$('returnGame').onclick=()=>{$('ending').hidden=true};$('restart').onclick=()=>{$('ending').hidden=true;begin()};$('save').onclick=()=>{if(started&&!inCombat)save(false);else notify('Desa en acabar el combat o iniciar la partida.')};$('sound').onclick=()=>{muted=!muted;$('sound').innerHTML=(muted?'◉':'◍')+' <span>So</span>';sound(440,.13);notify(muted?'Efectes desactivats':'Efectes activats')};
$('journal').onclick=()=>{if(!started)return;$('journalEntries').replaceChildren(...state.log.map((t,i)=>{let p=document.createElement('p');p.textContent=(i+1).toString().padStart(2,'0')+' · '+t;return p}));$('journalModal').hidden=false;queue=[]};$('closeJournal').onclick=()=>{$('journalModal').hidden=true};document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act));
let hold;function dir(n){const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[n];if(!$('journalModal').hidden)return;queue=[];move(...d)}document.querySelectorAll('[data-dir]').forEach(b=>{b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);dir(b.dataset.dir);clearInterval(hold);hold=setInterval(()=>dir(b.dataset.dir),135)});['pointerup','pointercancel','lostpointercapture'].forEach(k=>b.addEventListener(k,()=>clearInterval(hold)))});
window.addEventListener('keydown',e=>{const key=e.key.toLowerCase(),dirs={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'};if(dirs[key]){e.preventDefault();dir(dirs[key])}if(key==='e'||key===' '){e.preventDefault();if(!e.repeat&&$('journalModal').hidden)interact()}if(key==='escape')$('journalModal').hidden=true});
function tapPath(tx,ty){const target=maps[state.map].objects.find(o=>o.x===tx&&o.y===ty);const goal=(x,y)=>target?Math.abs(x-tx)+Math.abs(y-ty)<=1:x===tx&&y===ty;let visited=new Set([state.x+','+state.y]),q=[[state.x,state.y,[]]];while(q.length){let [x,y,p]=q.shift();if(goal(x,y)){queue=p;if(target)queue.push('interact');return}for(let [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){let a=x+dx,b=y+dy,k=a+','+b;if(!visited.has(k)&&pass(state.map,a,b)){visited.add(k);q.push([a,b,[...p,[dx,dy]]])}}}}
$('world').addEventListener('click',e=>{if(!started||modal||inCombat)return;let r=e.currentTarget.getBoundingClientRect();tapPath(Math.floor((e.clientX-r.left)/r.width*GW),Math.floor((e.clientY-r.top)/r.height*GH))});
setInterval(()=>{if(!queue.length||modal||inCombat)return;let next=queue.shift();if(next==='interact')interact();else move(...next)},145);
portrait($('p1').getContext('2d'),'nil',32);portrait($('p2').getContext('2d'),'laia',32);portrait($('p3').getContext('2d'),'nox',32);update();requestAnimationFrame(draw);

if ('serviceWorker' in navigator && location.protocol==='https:') navigator.serviceWorker.register('./sw.js').catch(()=>{});
