'use strict';
const bake=c=>!['micro','def'].includes(c.mode);
const weight=c=>c.mode==='def'&&c.t<3;
const minText=n=>n+' min';
const clock=n=>pad(Math.floor(n/60))+':'+pad(n%60);
const shortTime=n=>[n>=60?Math.floor(n/60)+' min':'',n%60?n%60+' s':''].filter(Boolean).join(' ');
const ovenTime=c=>c.dial||Math.max(10,c.m);
const duration=c=>weight(c)?(c.t===1?'200–1000 g':'100–500 g'):bake(c)?minText(ovenTime(c)):clock(c.m);
const target=c=>c.mode==='def'?'D0'+c.t:c.mode==='micro'?c.t+' W':c.mode==='grill'?'Poziom '+c.t:c.t+'°C';
const getConfig=id=>{
 const f=foods[id];
 return {id,t:f.t,m:f.m,mode:f.mode,pre:f.mode==='fan'&&!f.combined&&id!=='neck',manual:false};
};
// Optional fallback for panels that do not offer the full duration in one go.
function splitTime(c) {
 const parts=Math.ceil(c.m/90),m=Math.ceil(c.m/parts);
 const part={...c,m,remaining:c.m-m,split:true};delete part.dial;return part;
}
function followingPart(c) {
 const next={...c,m:c.remaining,remaining:0,pre:false,subsequent:true};delete next.dial;
 return next.m>90?splitTime(next):next;
}
function early(c){
 const f=foods[c.id];
 return c.manual?0:!c.extra&&!c.tuned&&!c.split&&f.cat!=='meat'&&c.m===f.m&&c.t===f.t?f.first:c.m;
}
const autoPics=['veg','boiled','jacket','leg','babka','pie','quiche','soup','meal','sauce','pizza','fries','lasagne'];
function programData(n){
 const micro=[1,2,8,9,10].includes(n);
 const pre=[3,5,6,7,11,12,13].includes(n);
 return {n,micro,pre,flip:n===3||n===4,code:'P'+pad(n),title:programs[n-1],pic:autoPics[n-1]};
}
const isCombi=c=>!!foods[c.id].combined;
const recipeMode=c=>c.static?'static':isCombi(c)?'combo':c.mode;
// The stored value is always the temperature to set on the appliance.
// Only the recipe input uses a conventional temperature.
const fanDelta=20;
const recipeDegrees=c=>c.static&&c.t?c.t+fanDelta:c.t;
const fanDegrees=degrees=>{
 const t=degrees-fanDelta;
 return Number.isInteger(t)&&t%5===0&&t>=modes.fan[2]&&t<=modes.fan[3]?t:0;
};
const powerLevels=[100,300,450,700,900];
const limits=c=>{
 const [,,min,max,minutes]=modes[c.mode];
 return {lo:min,hi:max,limit:isCombi(c)?90:minutes};
};
const configured=c=>{
 if(!c||typeof c.id!=='string'||!Object.prototype.hasOwnProperty.call(foods,c.id)||foods[c.id].mode!==c.mode)return false;
 const {lo,hi,limit}=limits(c);
 if(c.dial!==undefined&&(!bake(c)||!Number.isInteger(c.dial)||c.dial<=Math.max(10,c.m)||c.dial>limit))return false;
 if(!Number.isInteger(c.m)||!Number.isInteger(c.t))return false;
 if(c.pre&&(c.mode!=='fan'||isCombi(c))||c.static&&(c.id!=='fan'||fanDegrees(recipeDegrees(c))!==c.t)||c.manual&&(!bake(c)||c.m!==10||isCombi(c)))return false;
 if(isCombi(c)&&![100,300,450,700].includes(c.power))return false;
 if(bake(c))return c.t>=lo&&c.t<=hi&&(c.mode==='grill'||c.t%5===0)&&c.m>0&&c.m<=limit;
 if(c.mode==='def')return c.t===foods[c.id].t&&(weight(c)?c.m===0:c.m>0&&c.m<=5400);
 return powerLevels.includes(c.t)&&c.m>0&&c.m<=(c.t===900?1800:5400);
};
const autoAlternative={
 1:['cat:veg','Wybierz warzywo do pieczenia'],2:['quick:potheat','Podgrzej ziemniaki'],3:['food:jacket','Upiecz małe ziemniaki w skórce'],
 4:['portions','Wybierz kurczaka lub rybę'],5:['cat:cake','Wybierz ciasto'],6:['food:pie','Upiecz szarlotkę'],
 7:['own','Wybierz tryb z przepisu'],8:['quick:soup','Podgrzej zupę'],9:['quick:dinner','Podgrzej obiad'],
 10:['quick:sauce','Podgrzej sos lub gulasz'],11:['food:pizza','Upiecz według opakowania'],12:['food:fries','Upiecz według opakowania'],13:['food:lasagne','Upiecz według opakowania']
};
const settingName={fan:'Wiatraczek w kółku, bez kresek',lower:'Wiatraczek z kreską na dole',topfan:'Wiatraczek z kreską u góry',grill:'Kreska u góry bez wiatraczka'};
// Each screen has a single purpose. Advancing always requires a user action.
const stove=(key,title,hint='',display='',options={})=>({key,title,hint,display,...options});
const scene=(art,title,hint='',options={})=>({art,title,hint,...options});
const foodName=(c,n)=>n?programs[n-1]:foods[c.id].cat==='own'?'Inna potrawa':foods[c.id].name;
const tempName=c=>c.mode==='grill'?'poziom '+c.t:c.t+'°C';
const kitchenTime=c=>c.manual?'Ręcznie do 10 min':bake(c)?minText(early(c)):shortTime(c.m);
function summary(c,n){
 if(n){const a=programData(n);return {title:a.title,pic:a.pic,mode:'Program AUTO',value:a.code,detail:'Waga jedzenia bez naczynia',weighted:true}}
 const f=foods[c.id],co=isCombi(c);
 const value=weight(c)?target(c)+' · '+duration(c):c.mode==='def'?shortTime(c.m):[target(c),co?c.power+' W':'',kitchenTime(c)].filter(Boolean).join(' · ');
 const mode=bake(c)?ovenNames[c.mode]+(co?' z mikrofalami':' bez mikrofal'):c.mode==='def'?'Rozmrażanie na czas':c.id==='reheat'?'Podgrzewanie':f.cat==='warm'&&c.id!=='micro'?'Na początek':'Podgrzewanie w mikrofalówce';
 const detail=c.split?(c.remaining?'Ten etap · potem jeszcze '+minText(c.remaining):'Ostatni etap'):c.extra?'Dopieczenie w gorącym piecu':c.static?'W przepisie '+recipeDegrees(c)+'°C góra–dół':f.cat==='own'||f.cat==='frozen'||c.id==='micro'||(c.mode==='def'&&c.id!=='defbread')?'':f.detail;
 return {title:foodName(c),pic:f.cat==='own'?'book':f.pic,mode,value,detail,weighted:weight(c)};
}
// The oven counts down. Never base an exit cue on time spent on a phone screen.
const minutesLeft=c=>ovenTime(c)-early(c);
function stopAt(n){
 const few=n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14);
 return n===1?'Gdy zostanie 1 minuta':few?'Gdy zostaną '+n+' minuty':'Gdy zostanie '+n+' minut';
}
function setTime(c){
 const b=bake(c),v=duration(c),d=b?ovenTime(c):c.m;
 if((b&&d===10)||(c.mode==='micro'&&d===60)){
  return [stove('time','Dotknij zegara',b?(c.manual||early(c)<10?'Zostaw 10 min. To najkrótszy czas.':'Zostaw 10 min.'):'Zostaw 01:00, czyli minutę.',v,{kind:'default',voice:!b?'Dotknij zegara. Zostaw jedną minutę.':''})];
 }
 const dir=b?1:c.mode==='micro'?Math.sign(d-60):null;
 return [stove('time','Dotknij zegara','Po prawej od wyświetlacza.'),
  stove('pm',b?'Ustaw czas':'Ustaw '+shortTime(d),'',v,
   {kind:'time',split:b&&c.m>90,direction:dir,fallback:b&&c.m<limits(c).limit,entered:!!c.dial})];
}
function weigh(n,c){
 return [stove('set','Dotknij strzałek','Sprawdź, czy przy liczbie jest „g”.', '',{grams:!!n,defGrams:!n}),
  stove('pm','Ustaw wagę jedzenia',n?'Gramy bez naczynia. Nie zgaduj.':duration(c)+' bez naczynia.','g',{weight:true})];
}
function symbolSteps(c){
 const co=isCombi(c),gr=c.mode==='grill',v=tempName(c),dir=co&&c.mode==='fan'?null:Math.sign(c.t-(gr?3:180));
 const seq=[
  stove(co?'combo':'sun',co?'Dotknij słoneczka z falami':'Dotknij słoneczka',co?'Na wyświetlaczu szukaj fal i słoneczka.':'Nad napisem AUTO. Bez fal.',co?'comboStart':''),
  stove('plus','Znajdź ten znak','Inny znak? Naciskaj plus.',c.mode,
   {goal:true,plain:!co,voice:'Spójrz na wyświetlacz pieca. '+modes[c.mode][1]+' Jeśli widzisz inny znak, naciskaj plus, aż pojawi się właściwy.'}),
  stove('set','Dotknij strzałek',dir===0?'Zostaw '+v+'.':'Jeden przycisk obok zegara.',dir===0?(gr?String(c.t):v):'')
 ];
 if(dir!==0)seq.push(stove('pm',gr?'Ustaw poziom grilla':'Ustaw temperaturę','',gr?String(c.t):v,{kind:'temperature',direction:dir}));
 if(co){
  seq.push(stove('set','Dotknij strzałek ponownie',c.power===300?'Zostaw 300 W.':'Teraz ustawisz moc mikrofal.',c.power===300?'300 W':''));
  if(c.power!==300)seq.push(stove('pm','Ustaw moc','',c.power+' W',{direction:Math.sign(c.power-300)}));
 }
 return seq;
}
const stopCue=()=>stove('stop','Zatrzymaj grzanie','Dotknij krótko przycisku pod kluczykiem.','',{stop:true,voice:'Na dole po prawej dotknij krótko przycisku pod kluczykiem. Nie przytrzymuj. Sprawdź, czy grzanie ustało.'});
function setup(c,n){
 const a=n?programData(n):null,seq=[];
 const pre=!a&&c.pre,mw=a?a.micro:!bake(c),combined=a?!mw:isCombi(c);
 const grill=!n&&['topfan','grill'].includes(c.mode),def=c?.mode==='def';
 const liquid=[8,10].includes(n)||['soup','sauce'].includes(c?.id);
 if(c&&foods[c.id].cat==='frozen'&&!c.extra&&!c.subsequent)
  seq.push(scene('package','Sprawdź opakowanie','Piecz tylko, jeśli podano termoobieg bez rozmrażania. Sprawdź czas i temperaturę.'));
 if(mw||combined){
  const title=mw?'Naczynie do mikrofal':grill?'Naczynie do mikrofal i grilla':'Naczynie do mikrofal i piekarnika';
  let note='Bez metalu. Nie zamykaj szczelnie.';
  if(grill)note='Szkło odporne na 300°C. Bez metalu.';
  else if(def)note='Zdejmij opakowanie i klipsy. Bez metalu.';
  else if(liquid)note='Zamieszaj. Wyjmij łyżkę. Bez metalu i szczelnej pokrywki.';
  else if(c?.id==='reheat')note='Bez metalu. Płyny zamieszaj. Wyjmij łyżkę. Przykryj luźno.';
  else if(c?.id==='pierogi'&&!c.repeatHeat)note='Skrop pierogi wodą. Przykryj luźno. Bez metalu.';
  else if(c?.id==='dinner')note='Rozłóż jedzenie równomiernie. Przykryj luźno. Bez metalu.';
  else if(['cabbage','slices'].includes(c?.id))note='Zamieszaj sos. Wyjmij łyżkę. Przykryj luźno. Bez metalu.';
  else if(c?.id==='micro')note='Bez metalu i szczelnej pokrywki. Płyny zamieszaj. Wyjmij łyżkę.';
  else if(mw)note='Przykryj luźno. Bez metalu.';
  seq.push(scene('dish',title,combined&&!grill?'Szkło odporne na co najmniej '+(n===4?'300':'250')+'°C. '+note:note));
  if(c?.id==='rice'&&!c.repeatHeat)seq.push(scene('dish','Sprawdź ryż','Tylko schłodzony w ciągu godziny i trzymany w lodówce do 24 godzin. Odgrzej tylko raz.'));
 }else if(grill)seq.push(scene('dish','Naczynie do grilla','Odporne na 300°C. Bez plastiku.'));
 if(c&&!c.extra&&!c.subsequent){
  const liquidTips={turkey:'Podlej warzywa wodą',neck:'Wlej szklankę wody do naczynia z mięsem.',loin:'Wlej pół szklanki soku jabłkowego do mięsa.',bigloin:'Wlej pół szklanki soku jabłkowego do mięsa.',golabki:'Podlej gołąbki rosołem.'};
  if(liquidTips[c.id])seq.push(scene('pour',liquidTips[c.id],c.id==='turkey'?'Na nich połóż indyka. Przykryj pokrywką do piekarnika.':'Przykryj pokrywką do piekarnika.'));
 }
 if(c?.id==='turnover'&&!c.extra&&!c.subsequent)seq.push(scene('dish','Zrób otworek w każdym rożku','Przez otworek w cieście ujdzie para.'));
 if(c?.id==='jacket'&&!c.extra&&!c.subsequent)seq.push(scene('dish','Nakłuj skórkę widelcem','Ułóż ziemniaki w naczyniu do pieczenia.'));
 if(c&&!c.extra&&!c.subsequent&&['apple','beef'].includes(c.id)){
  seq.push(scene('dish',c.id==='apple'?'Natnij skórkę jabłka':'Przykryj gulasz',c.id==='apple'?'Natnij dookoła.':'Użyj naczynia do piekarnika.'));
 }
 if(pre){
  seq.push(scene('empty','Zostaw tylko talerz obrotowy','Talerz na rolkach. Zamknij drzwi.'));
 }else{
  const title=c?.subsequent?'Zostaw danie w piecu':c?.id==='neck'&&!c.extra?'Wstaw do zimnego pieca':c?.extra||c?.repeatHeat?'Wstaw naczynie ponownie':'Wstaw naczynie z jedzeniem';
  seq.push(scene('insert',title,c?.extra||c?.batch||c?.subsequent||c?.repeatHeat?'Użyj rękawic. Zamknij drzwi.':'Postaw na środku talerza obrotowego. Zamknij drzwi.'));
 }
 return seq;
}
function afterHeat(c){
 const soon=!c.manual&&minutesLeft(c)>0?stopAt(minutesLeft(c)).toLowerCase():'';
 return [
  scene('heat','Czekaj na 3 sygnały','Piec się nagrzewa. Nie otwieraj drzwi.',{wait:true,button:'Były 3 sygnały',voice:'Poczekaj na trzy sygnały. Nie otwieraj wcześniej.'}),
  scene('insert','Wstaw danie','W rękawicach postaw naczynie do pieczenia na środku talerza. Zamknij drzwi.',{resume:true,soon})
 ];
}
function midway(kind,title){
 const stir=kind==='mix';
 return scene(kind,title,stir?'Zamieszaj. Wyjmij łyżkę i zamknij drzwi.':'Obróć potrawę. Użyj rękawic i zamknij drzwi.',{resume:stir,wait:true});
}
function finishTip(c){
 const f=foods[c.id];
 if(c.extra||c.manual||c.remaining||c.t!==f.t||(!c.split&&c.m!==f.m))return '';
 // Keep the moment of uncovering relative to the end of the last timer segment.
 if(c.id==='beef'||c.id==='turkey'){
  const last=c.id==='beef'?30:20;
  if(c.m<=last)return '';
  return stopAt(last+minutesLeft(c))+', zdejmij pokrywkę.';
 }
 if(c.split)return '';
 const half={leg:20,whole:45,chop:10}[c.id];
 if(half&&c.dial)return f.tip.replace(stopAt(half),stopAt(c.dial-half));
 return f.tip;
}
function finishBake(c){
 const f=foods[c.id],tip=finishTip(c),left=minutesLeft(c),seq=[];
 if(c.remaining){
  const more={end:true,advance:'another',button:'Kolejny etap'};
  if(c.dial)return [stove('stop',stopAt(left),'Dotknij krótko pod kluczykiem.',minText(left),{...more,earlyStop:true,stop:true})];
  return [scene('wait','Poczekaj na koniec','Gdy grzanie ustanie, ustaw kolejny etap.',more)];
 }
 if(tip){
  const look=c.id==='cinn';
  seq.push(scene(look?'wait':'turn',tip,look?'Spójrz przez szybę.':tip.includes('pokrywkę')?'Użyj rękawic. Uważaj na parę. Zamknij drzwi.':'Użyj rękawic. Zamknij drzwi.',{wait:true,resume:!look}));
 }
 if(c.manual||left>0){
  const title=c.manual?'Zatrzymaj, gdy zechcesz':stopAt(left);
  const hint=c.manual?'Możesz zatrzymać grzanie wcześniej. Po 10 min piec sam przestanie grzać.':stopAt(left)+', zatrzymaj grzanie.';
  seq.push(stove('stop',title,'Dotknij krótko pod kluczykiem. Sprawdź, czy grzanie ustało.',c.manual?'':minText(left),{stop:true,earlyStop:true,wait:true,button:'Już nie grzeje',voice:hint+' Dotknij krótko przycisku pod kluczykiem. Poczekaj, aż grzanie ustanie.'}));
 }else seq.push(scene('wait','Poczekaj na koniec','Gdy piec przestanie grzać, wyjmij danie w rękawicach.',{wait:true,button:'Wyjęte'}));
 const safety=f.safety||(['lasagne','fchick'].includes(c.id)?74:['fingers','ffish'].includes(c.id)?'Surowa ryba 63°C · odgrzewana 74°C':0);
 const rest=({breast:5,turkey:20,loafmeat:5,loin:15,bigloin:15,tenderloin:5,gratin:5})[c.id]||(f.safety===70?3:0);
 const meat=f.cat==='meat'||['waf','fchick'].includes(c.id);
 let title='Sprawdź potrawę',note='Sprawdź środek według przepisu.';
 if(f.cat==='veg')note='Sprawdź widelcem, czy warzywa są miękkie.';
 if(f.cat==='frozen')note='Sprawdź zgodnie z opakowaniem.';
 if(['cake','bun'].includes(f.cat))note=f.taste||'Sprawdź, czy środek się dopiekł.';
 if(['babka','sponge','ginger','nuts','cherry','muffin','lemon','banana'].includes(c.id))note='Wbij patyczek w środek. Nie powinno być na nim surowego ciasta.';
 if(c.id==='cookie')note='Sprawdź środek. Brzegi powinny być lekko złote.';
 if(c.id==='thin')note='Sprawdź, czy spód się dopiekł.';
 if(c.id==='openroll')note='Ser powinien się roztopić, a bułka lekko zrumienić.';
 if(c.id==='toast')note='Sprawdź, czy środek jest gorący, a chleb złocisty.';
 if(safety===71&&!meat)note='Środek powinien być ścięty.';
 if(safety===63)note='Mięso ryby ma być nieprzezroczyste i łatwo się rozdzielać.';
 if(safety===74&&!meat)note=c.id==='gratin'?'Ziemniaki mają być miękkie i gorące w środku.':'Środek musi być gorący i parować.';
 if(meat){
  title='Sprawdź środek mięsa';
  note='Przekrój najgrubszy kawałek. Środek powinien być gorący i parować.';
  if(['breast','thigh','quarter','leg','whole','wing','nuggets','turkey','fchick'].includes(c.id))note='Przekrój najgrubsze miejsce. Środek ma parować, bez różowego mięsa.';
  if(c.id==='whole')note='Sprawdź pierś, udo i miejsce przy skrzydle. Mięso ma być gorące do samej kości.';
  if(c.id==='ribs')note='Mięso ma być gorące w środku i zrumienione na wierzchu.';
  if(c.id==='beef'||c.id==='neck')note='Mięso w środku gorące, miękkie pod widelcem. Twarde? Piecz dłużej.';
  if(c.id==='waf')note='Sprawdź kiełbaskę w środku i spód ciasta.';
  if(c.id==='minced')note='Przekrój najgrubszy kotlet. Środek ma być gorący, bez surowego mięsa.';
  if(c.id==='balls')note='Sprawdź mięso obok sera. Musi być gorące w środku.';
 }
 if(f.cat==='frozen'&&safety)note='Sprawdź środek. Jeśli opakowanie wymaga wyższej temperatury, zastosuj ją.';
 if(c.manual||left>0)seq.push(scene('out','Wyjmij danie','Użyj rękawic. Uważaj na gorącą parę.'));
 seq.push(scene('done',title,note,{safety,meat,rest,extra:!isCombi(c),batch:!c.extra&&!c.manual&&!c.split&&['cake','bun'].includes(f.cat),end:!rest,button:rest?'Odczekam':'Zakończ'}));
 if(rest)seq.push(scene('rest','Odczekaj '+minText(rest),c.id==='gratin'?'Potem podziel na porcje.':'Potem pokrój mięso.',{end:true,button:'Zakończ'}));
 return seq;
}
function bakeJourney(c){
 const co=isCombi(c),seq=[...setup(c),...symbolSteps(c),...setTime(c)];
 if(c.pre)seq.push(stove('hot','Dotknij kółka z falami','Na dole, po prawej od AUTO.','heatDisplay'));
 const hint=co?'Sprawdź moc w watach. Jedzenie w środku, bez metalu.':c.pre?'Tylko gdy widać znak nagrzewania. Bez mikrofal.':'Danie w środku. Bez mikrofal.';
 const soon=!c.pre&&!c.manual&&minutesLeft(c)>0?stopAt(minutesLeft(c)).toLowerCase():'';
 seq.push(stove('start','Dotknij trójkąta',hint,c.pre?'heatDisplay':'',{plain:!co,soon}));
 if(c.pre)seq.push(...afterHeat(c));
 return seq.concat(finishBake(c));
}
function waveJourney(c){
 const mw=c.mode==='micro',liquid=['soup','sauce'].includes(c.id),byWeight=weight(c);
 const seq=setup(c);
 if(mw)seq.push(
  stove('micro','Fale, potem strzałki','Dotknij obu po kolei, bez przerwy.','',{follow:'set',voice:'Znajdź fale po lewej i strzałki po prawej. Dotknij fal i od razu strzałek.'}),
  stove('pm','Ustaw moc','',target(c),{checkPower:true})
 );
 else seq.push(stove('def','Dotknij śnieżynki','Na dole po lewej.'),
  stove('plus','Znajdź '+target(c)+' na piecu','Inny numer? Naciskaj plus po jednym razie.',target(c)));
 seq.push(...(byWeight?weigh(null,c):setTime(c)));
 seq.push(stove('start','Dotknij trójkąta',byWeight?'Tylko gdy waga się zgadza.':['reheat','micro'].includes(c.id)&&c.m<30?'Jedzenie w środku. Bez metalu. Płyny zamieszaj w połowie czasu.':'Jedzenie w środku. Bez metalu.','',{kind:'start'}));
 if(mw&&c.id!=='micro'&&(c.m>=30||liquid||['cabbage','slices'].includes(c.id))){
  const turn={cabbage:'Obróć gołąbek. Wymieszaj sos.',slices:'Obróć plastry. Wymieszaj sos.',chopheat:'Obróć kotlet.',dinner:'Przemieszaj dodatki i obróć mięso.',pierogi:'Obróć pierogi.',crepe:'Obróć naleśnik.'}[c.id];
  const title=c.m===60?'Gdy zostanie 30 s, otwórz drzwi':c.m===30?'Gdy zostanie 15 s, otwórz drzwi':'W połowie grzania otwórz drzwi';
  if(turn)seq.push(scene('turn',title,turn+' Wyjmij sztućce. Zamknij drzwi.',{resume:true,wait:true}));
  else if(c.id==='reheat')seq.push(scene('mix',title,'Zamieszaj lub obróć jedzenie. Wyjmij sztućce i zamknij drzwi.',{resume:true,wait:true}));
  else seq.push(midway('mix',title));
 }
 if(c.id==='micro'&&c.m>=30)seq.push(scene('mix','W połowie otwórz drzwi','Płyny zamieszaj. W innych daniach sprawdź przepis. Wyjmij łyżkę. Zamknij drzwi.',{resume:true}));
 let hint=liquid||c.id==='micro'||c.id==='reheat'?'Chwilę odczekaj. Płyny zamieszaj. Wyjmij w rękawicach.':'Odczekaj chwilę. Wyjmij w rękawicach. Uważaj na parę.';
 if(['cabbage','slices'].includes(c.id))hint='Odczekaj chwilę. Wymieszaj sos. Wyjmij w rękawicach.';
 if(['potheat','vegheat'].includes(c.id))hint='Odczekaj chwilę. Wyjmij w rękawicach i przemieszaj.';
 if(!mw)hint='Wyjmij ostrożnie w rękawicach. Rozdziel kawałki.';
 seq.push(scene('wait','Poczekaj na koniec',hint,{wait:true,button:'Sprawdzam'}));
 const note=c.id==='soup'?'Doprowadź zupę do wrzenia. Uważaj na gorącą parę.':
  c.id==='sauce'?'Sos doprowadź do wrzenia. Sprawdź też środek kawałków mięsa.':
  c.id==='cabbage'?'Przekrój gołąbek. Farsz ma parować. Sos doprowadź do wrzenia.':
  c.id==='slices'?'Sprawdź środek plastrów. Sos doprowadź do wrzenia.':
  c.id==='pierogi'?'Przekrój pieroga. Farsz ma być gorący. Zimny środek? Grzej dalej.':mw?(c.id==='micro'?'Sprawdź według przepisu lub opakowania.':'Całość ma parować. Chłodne miejsca? Grzej dalej.'):
  c.id==='defbread'?'Sprawdź, czy środek się rozmroził.':c.id==='deftime'?'Surowe od razu ugotuj. Gotowe danie od razu podgrzej.':['defveg','timedVeg'].includes(c.id)?'Po rozmrożeniu od razu ugotuj warzywa.':c.id==='timedFish'?'Sprawdź środek ryby. Po rozmrożeniu od razu ugotuj lub upiecz.':'Sprawdź środek mięsa. Po rozmrożeniu od razu ugotuj lub upiecz.';
 seq.push(scene('done',mw?(c.id==='micro'?'Sprawdź efekt':'Sprawdź kilka miejsc'):'Sprawdź rozmrożenie',note,{end:true,safety:foods[c.id].safety,extra:!byWeight,button:'Zakończ'}));
 return seq;
}
function autoJourney(n){
 const a=programData(n),drink=n===8||n===10;
 // The AUTO table never specifies when to load food for starred programs.
 if(a.pre)return [];
 const seq=[...setup(null,n),stove('auto','Dotknij AUTO','Pod słoneczkiem.'),
  stove('plus','Znajdź '+a.code+' na piecu','Inny numer? Naciskaj plus po jednym razie.',a.code),...weigh(n),
  stove('start','Dotknij trójkąta','Jedzenie w środku. Waga musi się zgadzać.','',{kind:'start'})];
 if(a.flip)seq.push(scene('turn','Po sygnale otwórz drzwi','Obróć potrawę. Wyjmij sztućce i zamknij drzwi. Piec sam wznowi pracę.',{wait:true,resume:true}));
 if(drink||n===9)seq.push(n===9?scene('turn','W połowie otwórz drzwi','Przemieszaj jedzenie. Wyjmij sztućce. Zamknij drzwi.',{wait:true,resume:true}):midway('mix','W połowie otwórz drzwi'));
 seq.push(scene('wait','Poczekaj na koniec',drink?'Odczekaj chwilę. Zamieszaj i wyjmij w rękawicach.':'Wyjmij potrawę w rękawicach.',{wait:true,button:'Sprawdzam'}));
 const safety=({2:'Przy odgrzewaniu 74°C',4:'Kurczak 74°C · ryba 63°C',8:'Zupa 74°C',9:74,10:74})[n];
 const hint=n===4?'Przekrój najgrubsze miejsce. Kurczak bez różowego środka. Ryba nieprzezroczysta.':n===2?'Sprawdź widelcem, czy ziemniaki są miękkie i gorące w środku.':n<=3?'Sprawdź widelcem, czy są miękkie.':n===8?'Zupę doprowadź do wrzenia. Uważaj na gorący napój.':n===10?'Sos doprowadź do wrzenia. Sprawdź środek kawałków mięsa.':n>=8?'Cała porcja ma parować. Sprawdź kilka miejsc.':'Sprawdź, czy środek się dopiekł.';
 seq.push(scene('done','Sprawdź potrawę',hint,{safety,meat:n===4,end:true,button:'Zakończ'}));
 return seq;
}
const journey=(c,n)=>n?autoJourney(n):bake(c)?bakeJourney(c):waveJourney(c);
