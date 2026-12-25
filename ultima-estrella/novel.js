'use strict';
const $=id=>document.getElementById(id);
const SAVE='ultima-estrella-visual-3';
const artNames=['bridge','laia','adria','terrace','observatory','map','worry','together'];
const chapters=['I · El senyal','II · El que s’amaga','III · La decisió'];
const locations={bridge:'Nau Meridià · Pont de comandament',laia:'Laboratori Meridià',adria:'Nau Meridià',terrace:'Mirador de l’estació',observatory:'Aster 7 · Observatori Helios',map:'Observatori Helios · Sala del mapa',worry:'Observatori Helios · Emergència',together:'Nau Meridià · Finestra d’observació'};
let state, history=[], muted=true, audio=null, musicTimer=null, activeVoices=[], noticeTimer=null;
const fresh=()=>({node:'prologue',bond:0,approach:'',memory:'',risk:'',broadcast:'',relationship:'',decisions:[],finished:false});
const n=(act,art,speaker,text,next,choices=null)=>({act,art,speaker,text,next,choices});
const c=(label,next,effect={})=>({label,next,effect});
const story={
prologue:n(1,'bridge','Narrador','Aster 7, a quatre anys llum de la Terra. El planeta dels anells omple la finestra de la Meridià. La nau acaba de sortir d’un llarg viatge. A la seva dreta, Adrià Ardent veu una dona que mira les estrelles com si fossin antigues conegudes.','meeting'),
meeting:n(1,'laia','Laia','Adrià? Sóc la Laia Ferrer, la responsable científica. L’altre dia no ens vam poder presentar. Estic intentant entendre per què un observatori abandonat fa un segle acaba d’enviar-nos una transmissió.','signal'),
signal:n(1,'adria','Adrià','Cent anys sense cap senyal i ara decideix saludar-nos just quan arribem? No em sembla una coincidència. Què has pogut desxifrar?','wave'),
wave:n(1,'laia','Laia','El senyal és un pols que apareix cada onze segons. Correspon a una estrella que, segons els nostres catàlegs, ja no existeix. No puc dir-te que no em faci respecte. Però si ho deixem passar, potser ningú no ho entendrà mai.','firstChoice'),
firstChoice:n(1,'bridge','Narrador','Els motors es mantenen en punt mort. Nox, l’ordinador de bord, calcula dues rutes. La primera és més ràpida però es desconeix l’estat de l’atmosfera. La segona donarà més temps per verificar les dades. Quina decisió prens?',null,[
 c('Baixem tan aviat com tinguem una ruta segura.','quick',{approach:'decidit',bond:1,log:'He confiat en el criteri de la Laia i hem iniciat el descens.'}),
 c('Fem una segona lectura abans d’arriscar-nos.','careful',{approach:'prudent',log:'Hem verificat la trajectòria abans de baixar.'})]),
quick:n(1,'laia','Laia','Gràcies per confiar en mi. No és que vulgui córrer riscos absurds. És només que fa molt de temps que busco un senyal com aquest. Si hi ha algun perill, et prometo que t’ho diré.','night'),
careful:n(1,'laia','Laia','Ben pensat. El coneixement no val gaire si no hi ha ningú per explicar-lo. Et donaré totes les dades. I, si alguna cosa no encaixa, ens quedem a la nau.','night'),
night:n(1,'terrace','Narrador','Dues hores després, la Meridià toca terra. El cel es torna turquesa. Mentre Nox analitza el sòl, trobes la Laia asseguda al mirador de l’estació, amb les mans al voltant d’una tassa fumejant. Deixa espai al banc quan et veu.','smalltalk'),
smalltalk:n(1,'laia','Laia','Quan era petita, la meva mare em portava al terrat els dies de tempesta. Deia que els llamps eren una demostració que l’univers encara tenia energia per sorprendre’ns. Crec que és culpa seva que hagi acabat aquí.',null,[
 c('I tu? Quina va ser la primera cosa que et va sorprendre?','memoryTalk',{memory:'curiositat',bond:1,log:'Hem parlat de la infantesa de la Laia i del que la motiva.'}),
 c('La teva mare també treballava en ciència?','motherTalk',{memory:'mare',bond:1,log:'He preguntat per la mare de la Laia.'}),
 c('És una bona història. Però demà serà un dia llarg.','workTalk',{memory:'feina',log:'Hem deixat la conversa per a un altre moment.'})]),
memoryTalk:n(1,'laia','Laia','Un eclipsi total. Vaig entendre que podia observar una cosa extraordinària sense haver de ser-ne el centre. Quan vaig créixer, vaig descobrir que em costava molt més fer això amb les persones.','adriaMemory'),
motherTalk:n(1,'worry','Laia','Era física experimental. Va desaparèixer en una expedició fa dotze anys. Em va deixar una capsa amb notes i un diari ple d’errors. És estrany: els seus errors són el que més recordo. Eren la prova que era humana.','adriaMemory'),
workTalk:n(1,'laia','Laia','Tens raó. No et preocupis, no et robaré més temps. Demà anirem a l’Observatori. Alguna vegada t’explicaré per què odio les expedicions nocturnes.','morning'),
adriaMemory:n(1,'adria','Adrià','Jo vaig perdre el meu germà en un accident de transport. Des d’aleshores vaig aprendre una cosa que em va costar molt: no pots calcular totes les variables d’una vida. Només pots decidir amb qui vols passar-la.','morning'),
morning:n(1,'bridge','Nox','Bon dia, tripulació. He localitzat una via practicable fins a l’Observatori Helios. La previsió indica una tempesta d’electrons en sis hores. Recomano que no us entretingueu recollint pedres brillants.','arrival'),
arrival:n(2,'observatory','Narrador','La cúpula d’Helios emergeix entre el gel: una estructura de pedra i metall tan antiga que sembla formar part del paisatge. A sota, una porta s’obre sense que ningú no la toqui. Els sensors detecten energia al seu interior.','inside'),
inside:n(2,'map','Laia','Això no és tecnologia abandonada. Algú ha mantingut viu el reactor. I mira aquest mapa: les estrelles dibuixades no són les d’avui. Són les de la posició que tindran… d’aquí a trenta-set anys.','problem'),
problem:n(2,'adria','Adrià','Les posicions estel·lars es poden predir. Però el senyal que ens ha portat aquí no hauria de provenir d’un sistema que encara no ha existit. Com és possible?','voice'),
voice:n(2,'map','Nox','Canal de veu recuperat. Data de creació de la gravació: desconeguda. Detecto un patró de veu humà. Reproduint: «Laia, si em sents, no miris enrere. La ruta és Elysia.»','shock'),
shock:n(2,'worry','Laia','No. Atura-la. Aquesta veu… És la meva mare. Conec aquesta manera de pronunciar el meu nom. No pot ser una gravació d’aquí. No ha estat mai en aquest planeta.',null,[
 c('Seu amb ella. No cal trobar respostes ara.','sit',{bond:2,log:'He deixat espai per a la Laia abans de continuar.'}),
 c('Demana a Nox una verificació de la veu i la data.','verify',{bond:0,log:'Hem verificat la transmissió abans de donar-la per certa.'}),
 c('Pregunta-li si sabia que podia trobar aquí la seva mare.','honesty',{bond:-1,log:'He preguntat a la Laia si ens havia amagat informació.'})]),
sit:n(2,'worry','Laia','No em diguis que tot anirà bé, si us plau. He passat massa anys intentant creure això. Només queda’t aquí un moment. Gràcies.','truth'),
verify:n(2,'map','Nox','La coincidència fonètica és del 98,2% amb les gravacions familiars aportades per la doctora. No puc determinar si el missatge és una còpia, una veu sintetitzada o una transmissió genuïna.','truth'),
honesty:n(2,'worry','Laia','Vaig reconèixer el patró del pols abans que arribéssim. No n’estava segura i no vaig voler condicionar l’expedició. Però tens raó: t’ho hauria d’haver dit. No et demano que m’ho perdonis ara.','truth'),
truth:n(2,'laia','Laia','La meva mare treballava en un projecte sobre la propagació de senyals en regions extremes de l’espaitemps. No sabem si va morir. Tots els papers de l’expedició van ser classificats. He intentat no viure pendent d’això. Fins avui.','mapfind'),
mapfind:n(2,'map','Narrador','La projecció dibuixa una ruta cap a Elysia, un sistema que no consta en cap carta de navegació. Al centre hi ha una estrella massiva. Quan Adrià passa la mà per un punt de llum, tres coordenades noves apareixen. Nox confirma que el reactor s’està escalfant.','timer'),
timer:n(2,'map','Nox','Tempesta solar detectada. Queden set minuts abans que el camp elèctric inutilitzi el receptor. Puc copiar les coordenades ara mateix. Si mantenim el receptor actiu durant tres minuts més, potser podrem obtenir una nova transmissió.','riskChoice'),
riskChoice:n(2,'worry','Laia','Si tanquem el receptor, almenys tindrem la ruta. Si esperem, potser podré tornar a sentir-la. No vull decidir sola. Tinc por de confondre el que vull amb el que és prudent.',null,[
 c('Copiem les dades i sortim. La ruta ens dona una altra oportunitat.','safe',{risk:'segur',bond:1,log:'Hem prioritzat la seguretat i conservat les coordenades.'}),
 c('Intentem rebre un segon missatge. Prepararé un límit de retirada.','wait',{risk:'espera',bond:1,log:'Hem mantingut el receptor actiu amb un límit de retirada.'})]),
safe:n(2,'worry','Laia','Em costa molt acceptar-ho. Però sé que tens raó. No vull convertir la recerca de la meva mare en el motiu pel qual algú altre no torni a casa. Copiem el mapa.','exit'),
wait:n(2,'map','Nox','Iniciant extracció. He trobat una transmissió suplementària: «No em busquis on em vas deixar. Busca’m on la llum triga a arribar». Darrere hi ha un segon conjunt de coordenades.','wait2'),
wait2:n(2,'worry','Laia','Ja està. Prou. Hem rebut el missatge. Adrià, ara hem de marxar. No sacrificaré ningú per una altra frase.','exit'),
exit:n(2,'observatory','Narrador','Les portes de la cúpula tremolen. A fora, el vent ha convertit el camí en una cortina de gel. Nox projecta una ruta de retorn. La Laia rellisca en una placa metàl·lica i Adrià li ofereix el braç. Avancen junts, sense parlar.','return'),
return:n(3,'bridge','Narrador','Meridià, dotze hores més tard. La nau s’allunya de l’Observatori. El reactor es refreda i el cel recupera la seva calma habitual. Nox demana una ordre: el mapa pot enviar-se a l’Agència o conservar-se en privat mentre el verifiquem.','agency'),
agency:n(3,'laia','Laia','Si ho enviem ara, podran ajudar-nos a trobar Elysia. Però també podrien classificar-ho tot. Igual que van fer amb la meva mare. Si ho guardem, haurem d’assumir la responsabilitat nosaltres.','ethics'),
ethics:n(3,'adria','Adrià','Aquesta decisió no és només nostra. Si existeix una manera de comunicar-nos a través del temps, canviarà la vida de tothom. Però divulgar informació sense entendre-la també pot fer molt de mal.',null,[
 c('Compartim les dades amb l’Agència, exigint accés obert a la investigació.','public',{broadcast:'obert',log:'Hem decidit compartir les dades sota condicions de transparència.'}),
 c('Fem una còpia segura i verifiquem el descobriment abans de compartir-lo.','private',{broadcast:'privat',log:'Hem decidit verificar el mapa abans de divulgar-lo.'})]),
public:n(3,'bridge','Nox','Transmissió enviada. He inclòs la sol·licitud de publicar els resultats científics sense restriccions. No puc garantir que l’Agència compleixi la vostra petició.','quiet'),
private:n(3,'bridge','Nox','Còpia xifrada completada. Només la tripulació té accés al mapa. Recomano que l’estudi tingui un termini, per evitar que la prudència es converteixi en secretisme permanent.','quiet'),
quiet:n(3,'terrace','Narrador','Quan acabes el torn, trobes la Laia a la finestra. No hi ha cap alarma ni cap gràfic entre vosaltres. Només la llum del planeta que es va fent petit. Sembla cansada, però avui el seu silenci és diferent.','laiaThanks'),
laiaThanks:n(3,'together','Laia',s=>s.bond>=3?'El que has fet per mi avui no m’ho esperava. No has intentat arreglar-me la vida ni decidir per mi. M’has deixat ser qui soc, fins i tot quan tenia por. Fa molt que no em sentia així amb algú.':'Avui hem entès moltes coses, però encara ens en queden més per entendre. Gràcies per no convertir la meva por en una decisió irreversible. Espero que puguem confiar més l’un en l’altre a partir d’ara.','adriaFeel'),
adriaFeel:n(3,'adria','Adrià','Mira les estrelles. Hi ha bilions de llocs on anar, però avui, quan penso on vull ser, no em ve al cap cap coordenada. Em ve al cap una conversa que encara no hem acabat.','romanceChoice'),
romanceChoice:n(3,'together','Narrador','La Laia et mira sense dir res. Deixa uns segons perquè decideixis si vols trencar aquell silenci. No et demana una promesa.',null,[
 c('M’agradaria conèixer-te millor, si tu també ho vols.','romance',{relationship:'romance',log:'He expressat a la Laia que vull conèixer-la millor.'}),
 c('Vull que siguem bons companys. Deixem que el temps decideixi.','slow',{relationship:'slow',log:'Hem decidit deixar que la relació evolucioni sense presses.'}),
 c('Ets una bona companya. La missió és la meva prioritat.','friends',{relationship:'friends',log:'He decidit mantenir una relació de companyonia.'})]),
romance:n(3,'together','Laia',s=>s.bond>=3?'Jo també. Però no et prometré grans coses avui. M’agradaria que, quan tinguem un dia normal, sense estrelles impossibles ni alarmes, encara vulguis seure al meu costat.':'Em fa il·lusió que m’ho diguis. També necessito temps per saber si estic buscant companyia o una altra cosa. Em pots donar aquest temps?','final'),
slow:n(3,'terrace','Laia','Això m’agrada. Ningú no sap què passarà demà. Podem començar per una tassa de cafè, una conversa i una missió que no acabi amb nosaltres corrent a través d’una tempesta.','final'),
friends:n(3,'laia','Laia','Ho entenc. I m’agrada poder confiar en tu com a company. No cal donar-li un nom més gran al que acabem de construir. Tenim un viatge per davant.','final'),
final:n(3,'bridge','Nox',s=>s.risk==='espera'?'Preparant ruta a Elysia. Dues coordenades disponibles. Haurem de decidir quina de les dues correspon al missatge suplementari. Propulsió a punt.':'Preparant ruta a Elysia. Primera coordenada verificada. La possibilitat de trobar un segon receptor és real, encara que la ruta continuï sent desconeguda. Propulsió a punt.','ending'),
ending:n(3,'together','FI DEL PRIMER ARC',s=>{const rel=s.relationship==='romance'?(s.bond>=3?'La Laia se seu al teu costat. No heu promès tornar junts. Heu decidit començar a caminar en la mateixa direcció.':'La Laia somriu, reservada. Sabeu que la confiança requereix temps.') : s.relationship==='slow'?'Acordeu una conversa l’endemà. És una possibilitat, no una obligació.':'La confiança entre companys de tripulació serà la vostra força.';return rel+'\n\nLa Meridià apunta cap a Elysia. Algú, en un lloc que encara desconeixeu, us està esperant.\n\nCONTINUARÀ.'},null)
};
// Give longer passages and decisions their own screens: no dense text + choices on small phones.
for(const [id,node] of Object.entries(story)){
 if(node.choices&&typeof node.text==='string'&&node.text.length>95){
   const decision=id+'-decision';
   story[decision]=n(node.act,node.art,'La teva decisió','Què vols fer?',null,node.choices);
   node.next=decision;node.choices=null;
 }
}
const order=Object.keys(story);const finishId='ending';
function safeLoad(){try{const raw=localStorage.getItem(SAVE);if(!raw)return null;const p=JSON.parse(raw);return p.state&&story[p.state.node]?p:null}catch{return null}}
function persist(show=false){try{localStorage.setItem(SAVE,JSON.stringify({state,history:history.slice(-150)}));if(show)notice('Partida desada en aquest dispositiu.')}catch{if(show)notice('No s’ha pogut desar la partida.')}updateResume()}
function updateResume(){$('resume').hidden=!safeLoad()}
function notice(t){$('notice').hidden=false;$('notice').textContent=t;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('notice').hidden=true,2200)}
function begin(resume=false){const loaded=resume?safeLoad():null;state=loaded?loaded.state:fresh();history=loaded?loaded.history||[]:[];$('home').hidden=true;$('game').hidden=false;render();persist();if(!muted)musicStart()}
function select(node,effect={}){if(!story[node])return;history.push(JSON.parse(JSON.stringify(state)));for(let [k,v] of Object.entries(effect)){if(k==='log'){state.decisions.push(v)}else if(k==='bond'){state.bond+=v}else state[k]=v}state.node=node;state.finished=node===finishId;render();persist()}
function advance(){if(!state||!$('overlay').hidden)return;const s=story[state.node];if(s.choices)return;if(s.next)select(s.next);else if(state.finished)endingPanel()}
function back(){if(!history.length)return;state=history.pop();render();persist()}
let previousImage='';
function render(){
 const s=story[state.node];$('actName').textContent=chapters[s.act-1];$('sceneCount').textContent='ACTE '+['I','II','III'][s.act-1]+' · ESCENA '+String(history.length+1).padStart(2,'0');
 $('progressBar').style.width=Math.min(100,(s.act-1)*33.33+Math.min(33.33,Math.max(3,((history.length+1)/50)*33.33)))+'%';if(state.finished)$('progressBar').style.width='100%';
 const photo='art/'+s.art+'.webp';if(previousImage!==photo){const img=$('sceneImage');img.classList.add('fade');img.src=photo;img.onload=()=>img.classList.remove('fade');setTimeout(()=>img.classList.remove('fade'),230);previousImage=photo}
 $('location').textContent=locations[s.art];$('timestamp').textContent=s.act===1?'ASTER 7 · CICLE 04':s.act===2?'HELIOS · CICLE 05':'MERIDIÀ · CICLE 06';
 $('speaker').textContent=s.speaker;$('text').textContent=typeof s.text==='function'?s.text(state):s.text;$('text').className=s.speaker==='Narrador'?'narrator':'';
 $('choices').replaceChildren();if(s.choices){s.choices.forEach((v,i)=>{const b=document.createElement('button');b.className='choice';const num=document.createElement('span');num.className='num';num.textContent=String(i+1).padStart(2,'0');b.append(num,document.createTextNode(v.label));b.onclick=()=>select(v.next,v.effect);$('choices').append(b)})}
 $('next').hidden=!!s.choices;$('next').innerHTML=state.finished?'Veure el desenllaç <span>›</span>':'Continua <span>›</span>';$('back').disabled=!history.length;$('artHint').textContent=s.choices?'TRIA LA TEVA RESPOSTA':state.finished?'FI DEL PRIMER ARC':'TOCA LA IMATGE PER CONTINUAR';$('art').style.cursor=s.choices?'default':'pointer';
 $('narrative').scrollTop=0;$('reader').scrollTop=0;try{document.activeElement?.blur()}catch{}
}
function panel(title,body){$('modalTitle').textContent=title;$('modalBody').replaceChildren(...body);$('overlay').hidden=false}
function add(tag,t,cls=''){let e=document.createElement(tag);e.textContent=t;if(cls)e.className=cls;return e}
function button(t,action,cl='outline'){let b=add('button',t,cl);b.onclick=action;return b}
function close(){$('overlay').hidden=true}
function journal(){if(!state)return;const body=[add('h2','Registre de la Meridià'),add('p','Has arribat a l’acte '+['I','II','III'][story[state.node].act-1]+'. Les teves decisions s’han anat incorporant a la història.')];if(!state.decisions.length)body.push(add('p','Encara no has pres cap decisió important.'));state.decisions.forEach((x,i)=>body.push(add('div',String(i+1).padStart(2,'0')+' · '+x,'entry')));body.push(add('p','El teu progrés es desa en aquest navegador.'));panel('DIARI DE BORD',body)}
function endingPanel(){const text=state.relationship==='romance'?'Un vincle que comença':state.relationship==='slow'?'Temps per descobrir':'Companys de viatge';panel('DESENLLAÇ DEL PRIMER ARC',[add('h2',text),add('p','Ruta: Elysia · '+(state.risk==='espera'?'Dues transmissions recuperades':'Coordenades recuperades sense risc addicional')+'.'),add('p','Has pres '+state.decisions.length+' decisions que han definit la relació i la missió.'),button('Torna al menú',()=>{close();home()},'primary'),button('Rejuga l’última decisió',()=>{close();while(history.length&&state.node!=='romanceChoice-decision')state=history.pop();render();persist()})])}
function home(){persist();$('game').hidden=true;$('home').hidden=false;updateResume();musicStop()}
function menu(){panel('PAUSA',[add('h2','L’última estrella'),add('p','Es desa automàticament quan avances. Pots continuar la història més endavant.'),button('Continua',close,'primary'),button('Desa i torna al menú',()=>{close();home()}),button('Augmenta o redueix la lletra',()=>{toggleFont();close()})])}
function newGame(){if(safeLoad()){panel('NOVA PARTIDA',[add('h2','Començar de nou?'),add('p','Això substituirà la partida que tens desada en aquest dispositiu.'),button('Comença de nou',()=>{close();begin(false)},'primary'),button('Conserva la partida',close)])}else begin(false)}
function toggleFont(){document.documentElement.classList.toggle('large-text');try{localStorage.setItem('ultima-estrella-font',document.documentElement.classList.contains('large-text')?'1':'0')}catch{}}
try{if(localStorage.getItem('ultima-estrella-font')==='1')document.documentElement.classList.add('large-text')}catch{}
$('start').onclick=newGame;$('resume').onclick=()=>begin(true);$('next').onclick=advance;$('back').onclick=back;$('art').onclick=advance;$('save').onclick=()=>persist(true);$('menu').onclick=menu;$('journal').onclick=journal;$('dismiss').onclick=close;$('font').onclick=toggleFont;
document.addEventListener('keydown',e=>{if(!$('game').hidden){if(e.key==='Escape'){if(!$('overlay').hidden)close();else menu()}if($('overlay').hidden){if(['ArrowRight',' ','Enter'].includes(e.key)&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();advance()}if(e.key==='ArrowLeft')back();if(['1','2','3'].includes(e.key)){const b=$('choices').children[Number(e.key)-1];if(b)b.click()}}}});
// Original ambient underscore. User can enable voluntarily; no network audio or third-party tracks.
const chords=[[50,57,62,65,69],[46,53,58,62,65],[48,55,60,64,67],[45,52,57,60,64],[43,50,55,58,62],[46,53,58,62,65],[48,55,60,64,67],[50,57,62,65,69]];let chordIndex=0;
function playTone(m,start,d,volume,wave='sine'){if(!audio)return;const osc=audio.createOscillator(),gain=audio.createGain(),filter=audio.createBiquadFilter();osc.type=wave;osc.frequency.value=440*Math.pow(2,(m-69)/12);filter.type='lowpass';filter.frequency.value=wave==='triangle'?850:1500;gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(volume,start+Math.min(.9,d*.17));gain.gain.setValueAtTime(volume,start+d*.65);gain.gain.exponentialRampToValueAtTime(.0001,start+d);osc.connect(filter);filter.connect(gain);gain.connect(audio.destination);osc.start(start);osc.stop(start+d+.02);activeVoices.push(osc);osc.onended=()=>activeVoices=activeVoices.filter(x=>x!==osc)}
function musicStep(){if(muted||!audio)return;const t=audio.currentTime+.05;let notes=chords[chordIndex++%chords.length];notes.forEach((m,i)=>{playTone(m,t,6.8,i===0?.016:.008,i===0?'sine':'triangle');if(i>1)playTone(m+12,t+i*.46,2.4,.004,'sine')});musicTimer=setTimeout(musicStep,5600)}
function musicStart(){if(muted||musicTimer)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();audio.resume();musicStep()}catch{}}
function musicStop(){clearTimeout(musicTimer);musicTimer=null;activeVoices.forEach(o=>{try{o.stop()}catch{}});activeVoices=[]}
$('sound').onclick=()=>{muted=!muted;$('sound').textContent=muted?'♪':'♫';$('sound').setAttribute('aria-label',muted?'Música apagada':'Música encesa');if(muted)musicStop();else musicStart();notice(muted?'Música desactivada':'Música ambiental activada')};
artNames.forEach(name=>{new Image().src='art/'+name+'.webp'});updateResume();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
