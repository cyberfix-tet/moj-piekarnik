'use strict';
const bake=c=>!['micro','def'].includes(c.mode);
const weight=c=>c.mode==='def'&&c.t<3;
const minText=n=>n+' min';
const clock=n=>pad(Math.floor(n/60))+':'+pad(n%60);
const shortTime=n=>[n>=60?Math.floor(n/60)+' min':'',n%60?n%60+' s':''].filter(Boolean).join(' ');
const duration=c=>weight(c)?(c.t===1?'200–1000 g':'100–500 g'):bake(c)?minText(Math.max(10,c.m)):clock(c.m);
const target=c=>c.mode==='def'?'D0'+c.t:c.mode==='micro'?c.t+' W':c.mode==='grill'?'Poziom '+c.t:c.t+'°C';
const getConfig=id=>{
 const f=foods[id];
 return {id,t:f.t,m:f.m,mode:f.mode,pre:f.mode==='fan'&&id!=='neck',manual:false};
};
// Optional fallback for panels that do not offer the full duration in one go.
function splitTime(c) {
 const parts=Math.ceil(c.m/90),m=Math.ceil(c.m/parts);
 return {...c,m,remaining:c.m-m,split:true};
}
function followingPart(c) {
 const next={...c,m:c.remaining,remaining:0,pre:false,subsequent:true};
 return next.m>90?splitTime(next):next;
}
function early(c){
 const f=foods[c.id];
 return c.manual?0:c.extra?c.m:c.m===f.m&&c.t===f.t?f.first:c.m;
}
const autoPics=['veg','boiled','jacket','leg','babka','pie','quiche','soup','meal','sauce','pizza','fries','lasagne'];
const autoByFood={breast:4,thigh:4,leg:4,wing:4,fish:4,carp:4,broc:1,cauli:1,soup:8,dinner:9,sauce:10,pizza:11,fries:12,lasagne:13,pie:6};
function programData(n){
 const micro=[1,2,8,9,10].includes(n);
 const pre=[3,5,6,7,11,12,13].includes(n);
 return {n,micro,pre,flip:n===3||n===4,code:'P'+pad(n),title:programs[n-1],pic:autoPics[n-1]};
}
// A single sequence powers the card, magnified diagrams and Polish speech.
// Each action names a physical control. Group the presses by the setting being made.
const loc={
 sun:'Po lewej stronie, u góry na środku.', micro:'Lewy górny róg. Cztery ukośne fale.',
 def:'Lewy dolny róg. Śnieżynka nad kroplą.', auto:'Po lewej, u dołu na środku.',
 hot:'Po lewej od wyświetlacza, na dole.',set:'Jeden przycisk między zegarem a trójkątem.',
 pm:'Po prawej stronie, na dole.', time:'Po prawej od wyświetlacza, u góry.',
 start:'Trójkąt w prawym górnym rogu.',stop:'Kwadrat pod kluczykiem, po prawej na dole.'
};
const press=(key,text,display='')=>({key,text,display});
const lineStep=(icon,title,sub,actions)=>({icon,title,sub,actions});
const choose=(t,display=t)=>press('pm','Plusem lub minusem ustaw '+t+'.',display);
const enterTime=(v,display='')=>lineStep('time','Zegar • '+v,'Zmień plusem lub minusem.',[
 press('time','Dotknij zegara.'),choose(v,display)]);
const startKey=()=>press('start','Zamknij drzwi. Dotknij trójkąta.');
const ovenReady='W rękawicach ustaw naczynie na środku talerza. Zamknij drzwi.';
const readout='Jeśli czas maleje, nic nie naciskaj.';
const liquidAfter='Po grzaniu odczekaj chwilę. Ostrożnie zamieszaj przed wyjęciem.';
function bakeSheet(c,f){
 const isGrill=c.mode==='grill',grilling=isGrill||c.mode==='topfan',T=target(c),D=duration(c);
 const note=(!c.extra&&!c.subsequent?f.note:'')||'';
 const prep=note.split('Zwykle')[0].replace('Obracanie talerza jest normalne.','').replace('Wstaw do zimnego pieca.','').trim();
 const before=c.pre?'Zostaw tylko talerz na rolkach. Zamknij drzwi.':
 c.subsequent?'Grzanie ustało? Zostaw potrawę w środku.':
 c.id==='neck'&&!c.extra?'Wstaw do zimnego pieca. Zamknij drzwi.':
 'Wstaw potrawę. Zamknij drzwi.';
 const warning=grilling?'Naczynie do grilla, odporne na 300°C.':'';
 const steps=[
  lineStep('sun','Dotknij słoneczka','Wybierz plusem lub minusem '+({fan:'wiatraczek w kółku.',lower:'wiatraczek z kreską na dole.',topfan:'wiatraczek z kreską u góry.',grill:'kreskę u góry bez wiatraczka.'})[c.mode],[
   press('sun','Dotknij słoneczka nad AUTO, bez fal.'),
   press('pm',modes[c.mode][1]+' Jeśli znak jest inny, zmień plusem lub minusem.',c.mode)
  ]),
  lineStep('set',c.t===180?'Sprawdź 180°C':'Strzałki • '+T,(c.t===180?'Gdy jest inaczej, użyj strzałek i + lub −.':'Zmień plusem lub minusem.'),[
   ...(c.t===180?[press('set','Jest 180°C? Pomiń ten krok. Jeśli nie, dotknij strzałek i ustaw 180°C plusem lub minusem.',T)]:
    [press('set','Dotknij strzałek.'),choose(T,isGrill?String(c.t):T)])
  ]),
  enterTime(D)
 ];
 if(Math.max(10,c.m)===10)steps[2].sub='Jeśli trzeba, zmień + lub −.';
 if(early(c)<c.m&&!c.manual&&!c.split)steps[2].sub='Zmień + lub −. Sprawdź po '+early(c)+' min.';
 if(c.m<10)steps[2].sub='Przerwij po '+c.m+' min kwadratem.';
 if(c.m<=10)steps[2].actions[1].text='Jeśli trzeba, ustaw 10 minut plusem lub minusem.';
 if(!c.manual&&early(c)<Math.max(10,c.m)&&!c.remaining)steps[2].actions[1].text+=c.m<10?' Przerwij po '+c.m+' min kwadratem.':' Sprawdź po '+early(c)+' min.';
 if(c.pre)steps.push(lineStep('hot','Nagrzej piec','Kółko z falami obok AUTO, potem trójkąt.',[
  press('hot','Dotknij kółka z falami obok AUTO. Jedzenie zostaje na blacie.','hot'),
  press('start','Dotknij trójkąta. Czekaj na trzy sygnały.')
 ]));
 else steps.push(lineStep('start','Dotknij trójkąta','Potrawa w środku, drzwi zamknięte.',[startKey()]));
 const after=c.pre?[lineStep('in','Po 3 sygnałach wstaw jedzenie','Zamknij drzwi. Sprawdź odliczanie.',[press('in','Po trzech sygnałach otwórz drzwi. '+ovenReady+' '+readout)])]:[];
 const left=Math.max(c.m,10)-early(c);
 let finish=c.remaining?'Po sygnale przejdź do kolejnego etapu.':
  c.manual?'Pilnuj potrawy. Po 10 min piec sam się zatrzyma.':
  c.m<10?'Po '+c.m+' min przerwij kwadratem. Nie czekaj do zera.':
  'Sprawdź po '+early(c)+' min.'+(c.id==='cookie'?' Złote brzegi? Zatrzymaj piec.':'');
 if(c.remaining)finish+=' Do ustawienia jeszcze '+c.remaining+' min.';
 if(left>0&&!c.manual&&!c.remaining&&c.m<10)finish+=' Na zegarze '+left+' min.';
 let safety=f.safety?'Zmierz w środku. Minimum '+f.safety+'°C.':'';
 if(c.remaining)safety='';
 if(!c.remaining&&f.id==='beef')safety+=' Sprawdź też miękkość.';
 if(f.cat==='frozen'&&!c.remaining)safety=(['fchick','lasagne'].includes(c.id)?'W środku co najmniej 74°C. ':'')+'Sprawdź dopieczenie według opakowania.';
 if(f.id==='cookie'&&after[0]&&!c.extra&&!c.tuned){
  after[0].sub='Zamknij drzwi. Talerz może się kręcić.';
  after[0].actions[0].text+=' Talerz może się kręcić.';
 }
 const essential=['cheese','loin','bigloin','neck','beef','golabki','apple','chop','potato','sweet','turkey','ribs'].includes(f.id);
 const tip=!c.tuned&&!c.extra&&!c.split?f.tip:'';
 return {mode:modes[c.mode][0]+' bez mikrofal',symbol:c.mode,setting:T+' · '+D,detail:c.extra?'Dopieczenie w gorącym piecu':f.cat==='own'?'':f.detail,
  before:[warning,essential?prep:'',before].filter(Boolean).join(' '),steps:steps.concat(after),finish:[tip,finish].filter(Boolean).join(' '),safety,
  caution:(c.m<10?'Przerwij po '+c.m+' min kwadratem. ':c.manual?'Pilnuj czasu. Po 10 min piec się zatrzyma. ':'')+'Widzisz waty (W)? Przerwij kwadratem.',resume:c.pre,
  more:[!essential?prep:'',!c.tuned&&!c.extra&&f.note?.includes('Zwykle')?'Zwykle'+f.note.split('Zwykle')[1]:'',!c.extra&&!c.tuned?f.taste:'',f.id==='cookie'?'Talerz obraca się także przy pieczeniu.':'','Użyj naczynia do pieczenia. Musi się swobodnie obracać. Wyjmij w rękawicach.'].filter(Boolean)};
}
function waveSheet(c,f){
 const T=target(c),D=duration(c),mw=c.mode==='micro',byWeight=weight(c);
 const liquid=['soup','sauce'].includes(c.id);
 const steps=[];
 if(mw){
  steps.push(lineStep('micro','Fale, od razu strzałki','Ustaw '+T+' plusem lub minusem.',[
   press('micro','Najpierw znajdź fale i strzałki. Dotknij fal.'),
   press('set','Od razu dotknij strzałek.'),choose(T)
  ]));
 }else{
  steps.push(lineStep('def','Śnieżynka • '+T,'Wybierz plusem lub minusem.',[press('def','Dotknij śnieżynki.'),choose(T)]));
 }
 if(byWeight)steps.push(weighStep(c.t===1?'Od 200 g do 1 kg.':'Od 100 do 500 g.'));
 else steps.push(enterTime(D,D));
 steps.push(lineStep('start','Dotknij trójkąta',byWeight?'Tylko gdy waga się zgadza.':'Zostań przy piecu.',[startKey()]));
 if(liquid)steps.push(stirStep());
 const safety=f.safety?'Zmierz w kilku miejscach. Minimum 74°C.':'';
 const finish=!mw?(c.id==='defbread'?'Sprawdź, czy pieczywo odmarzło.':'Surowe mięso lub rybę od razu ugotuj albo upiecz.'):
  liquid?liquidAfter:c.id==='micro'?'Płyny ostrożnie zamieszaj po chwili, przed wyjęciem.':'Odczekaj chwilę i sprawdź całą porcję.';
 const before=byWeight?'Zważ jedzenie bez naczynia. Wstaw do pieca i zamknij drzwi.':
  (liquid?'Zamieszaj. ':c.id==='micro'?'Płyny zamieszaj przed grzaniem i w połowie. ':c.id==='defbread'?'Zdejmij woreczek i klipsy. ':'')+'Wstaw jedzenie. Zamknij drzwi.';
 return {mode:mw?'Mikrofale':'Rozmrażanie',symbol:mw?'micro':'def',setting:T+' · '+(byWeight?D:shortTime(c.m)),detail:byWeight?'':f.detail,steps,before,
  caution:'Naczynie do mikrofal. Bez metalu i szczelnej pokrywki.',finish,safety,resume:liquid||c.id==='micro',
  more:[!liquid&&c.id!=='defbread'&&!c.tuned?f.note:'',mw?'Czas na piecu to minuty i sekundy.':'Rozdziel rozmrożone kawałki.','Użyj rękawic. Uważaj na gorącą parę.'].filter(Boolean)};
}
function weighStep(range=''){
 return lineStep('set','Strzałki • waga','Plusem lub minusem ustaw gramy.',[
  press('set','Dotknij strzałek.'),press('pm','Plusem lub minusem ustaw wagę bez naczynia. '+range+' Jeśli jej nie ma, nie włączaj pieca.','g')]);
}
function stirStep(){return lineStep('dish','W połowie zamieszaj','Wyjmij łyżkę i zamknij drzwi.',[
 press('dish','W połowie czasu otwórz drzwi. Ostrożnie zamieszaj. Wyjmij łyżkę i zamknij drzwi. '+readout)])}
function autoSheet(n){
 const a=programData(n),drink=n===8||n===10;
 const steps=[
  lineStep('auto','AUTO • '+a.code,'Wybierz plusem lub minusem.',[press('auto','Dotknij AUTO na piecu.'),choose(a.code)]),
  weighStep(),lineStep('start','Dotknij trójkąta','Tylko gdy waga się zgadza.',[startKey()])
 ];
 if(a.pre)steps.push(lineStep('in','Po sygnale, gdy znak miga','Wstaw danie i zamknij drzwi.',[
  press('waitHeat','Czekaj na sygnał i miganie znaku. Czas na razie stoi.','hot'),
  press('in','Po trzech sygnałach otwórz drzwi. '+ovenReady+' '+readout)
 ]));
 if(a.flip)steps.push(lineStep('mit',n===3?'Po kolejnym sygnale':'Po sygnale','Obróć '+(n===3?'ziemniaki':'kawałki')+' i zamknij drzwi.',[press('mit','Po sygnale załóż rękawice. Obróć potrawę i zamknij drzwi. Następny etap rusza sam.')]));
 if(drink)steps.push(stirStep());
 const finish=(drink?liquidAfter:n<=3?'Sprawdź widelcem, czy warzywa są miękkie.':n===4?'Zmierz temperaturę w środku kawałków.':n>=11?'Sprawdź dopieczenie według opakowania.':n===9?'Zmierz temperaturę w kilku miejscach.':'Sprawdź dopieczenie w środku.');
 const safety=({4:'Kurczak co najmniej 74°C. Ryba co najmniej 63°C.',7:'Masa jajeczna co najmniej 71°C.',8:'Zupa co najmniej 74°C w całej porcji.',9:'Co najmniej 74°C.',10:'Co najmniej 74°C w całej porcji.',13:'W środku co najmniej 74°C.'})[n]||'';
 const special=n===3?'Nakłuj skórkę. ':n===4?'Tylko kawałki. ':n===5?'Do pierniczków użyj termoobiegu. ':n>=11?'Sprawdź, czy opakowanie dopuszcza ten tryb. ':drink?'Zamieszaj. ':'';
 return {mode:'Program AUTO',symbol:'auto',setting:a.code,detail:'Zważ jedzenie bez naczynia.',steps,safety,finish,resume:a.pre||drink,
  before:special+(a.pre?'Zostaw sam talerz na rolkach. Zamknij drzwi.':'Wstaw jedzenie. Zamknij drzwi.'),
  caution:(a.micro?'Naczynie do mikrofal. Bez szczelnej pokrywki.':'Naczynie do piekarnika i mikrofal.')+' Bez metalu.',
  more:['Jeśli nie ma właściwej wagi, przerwij kwadratem.','Użyj rękawic. Nie powtarzaj całego cyklu, żeby dogrzać danie.']};
}
function sheet(c){const f=foods[c.id];return bake(c)?bakeSheet(c,f):waveSheet(c,f)}
