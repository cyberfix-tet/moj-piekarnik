'use strict';
const bake=c=>!['micro','def'].includes(c.mode);
const weight=c=>c.mode==='def'&&c.t<3;
const minText=n=>n+' min';
const clock=n=>pad(Math.floor(n/60))+':'+pad(n%60);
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
function when(c){
 if(c.remaining)return 'To część pieczenia. Potem jeszcze '+c.remaining+' min.';
 if(c.manual)return 'Po 10 min piec sam się zatrzyma. Wcześniej zatrzymasz go kwadratem.';
 const e=early(c),left=Math.max(c.m,10)-e,remain=(left===2||left===3||left===4?'zostaną ':'zostanie ')+left+' min.';
 if(c.m<10)return 'Po '+e+' min zatrzymaj piec kwadratem. Na zegarze '+remain;
 if(left>0)return 'Sprawdź po '+e+' min. Na zegarze '+remain;
 return 'Sprawdź po '+e+' min.';
}
function inside(f){
 return f.safety?'W środku potrawy co najmniej '+f.safety+'°C.':'';
}
function finishText(f,c){
 if(f.safety){
  if(c.extra&&f.id==='beef')return 'Sprawdź temperaturę i miękkość mięsa. Uważaj na gorącą parę.';
  const check=f.id==='beef'?'Ostrożnie zdejmij pokrywkę. Zmierz temperaturę w kilku miejscach. ':
   f.cat==='meat'||f.cat==='fish'?'Zmierz w najgrubszym miejscu. Omiń kość. ':'Zmierz w kilku miejscach. ';
  return check+(f.taste||'');
 }
 return f.taste||(f.cat==='veg'?'Sprawdź widelcem, czy środek jest miękki.':f.cat==='cake'?'Wbij patyczek w środek. Surowe ciasto na patyczku? Dopiecz.':'Sprawdź dopieczenie przed podaniem.');
}
function flow(c){
 const f=foods[c.id], a=[], T=target(c), D=duration(c), m=c.mode;
 const step=(title,key,body,go,more={})=>a.push({title,key,body,go,...more});
 const right='U góry po prawej.';
 if(bake(c)){
  const foodFirst=!!c.subsequent||(!c.pre&&c.id==='neck'&&!c.extra);
  const slot=c.pre?'Zostaw sam talerz na rolkach. Zamknij piec.':c.subsequent?'Grzanie ustało? Zostaw potrawę w piecu. Zamknij drzwi.':foodFirst?'Wstaw przykryte naczynie do zimnego pieca. Zamknij drzwi.':'Sprawdź, czy poprzednie grzanie się skończyło.';
  step('Dotknij słoneczka','sun','Na piecu tuż nad AUTO. Wybierz samo słoneczko, bez fal.','Dotknięte na piecu',{lead:slot});
  step('Znajdź ten znak','pm','Znak się zgadza? Nic nie naciskaj. Inny? Użyj plusa lub minusa.','Widzę ten znak',{screen:m,hint:modes[m][1],other:'Inny znak',link:'match',guard:true});
  if(!(c.t===180&&m!=='grill')){
   step('Dotknij strzałek','set','To jeden przycisk między zegarem a trójkątem.','Dalej',{screen:m});
   step('Ustaw '+T,'pm','Użyj minusa lub plusa.','Jest '+T,{screen:m==='grill'?String(c.t):T,other:'Brak tej wartości',link:'wrong'});
  }else{
   step('Czy widać 180°C?',m,'Spójrz na wyświetlacz pieca.','Tak, jest 180°C',{screen:T,other:'Inna temperatura',link:'adjust'});
  }
  step('Dotknij zegara','time',right+' Tuż obok wyświetlacza.','Dalej',{screen:m});
  step('Ustaw '+D,'pm',Math.max(10,c.m)===10?'Gdy widać 10 minut, zostaw tak. W razie potrzeby użyj plusa lub minusa.':'Użyj plusa lub minusa.','Czas ustawiony',{notice:c.manual||c.remaining||early(c)<Math.max(10,c.m)?when(c):'',value:'',other:c.m>90?'Nie da się ustawić tyle minut':'Nie mogę ustawić czasu',link:c.m>90?'divide':'wrong'});
  step('Sprawdź ustawienia',m,modes[m][1]+' Ustawiono '+T+' i '+D+'?','Tak, wszystko się zgadza',{check:true,other:'Widzę coś innego',link:'wrong',guard:true});
  if(c.pre){
   step('Włącz nagrzewanie','hot','Dotknij kółka z pionowymi falami na prawo od AUTO. Jedzenie zostaje na blacie.','Widzę znak nagrzewania',{other:'Nie widzę znaku',link:'wrong',screen:'hot'});
   step('Dotknij trójkąta','start',right+' Poczekaj na trzy sygnały. Nie otwieraj wcześniej.','Były 3 sygnały',{notice:'Tylko nagrzewanie. Bez mikrofal.',other:'Nie ma sygnału',link:'info:heat'});
  }
  if(!foodFirst){
   step(c.pre?'Teraz wstaw potrawę':'Wstaw potrawę','in','W rękawicach postaw naczynie żaroodporne na środku talerza. Zamknij drzwi.','Wstawione',{notice:'Naczynie musi swobodnie się obracać.'});
  }
  if(c.pre){
   step('Czy czas maleje?','timer','Spójrz na piec. Jeśli odlicza czas pieczenia, nic już nie naciskaj.','Tak, odlicza',{other:'Czas stoi',link:'resume',value:''});
  }else{
   step('Dotknij trójkąta','start','Zamknięte drzwi i potrawa w środku? '+right+' Uruchom tylko przy wybranym trybie.','Czas maleje',{check:true,guard:true,other:'Coś się nie zgadza',link:'wrong'});
  }
  if(c.remaining){
   step('Poczekaj na koniec etapu','timer','Gdy odliczanie się skończy, sprawdź, czy grzanie ustało.','Grzanie ustało',{notice:when(c)});
   step('Następny etap','timer','Zostaw potrawę w piecu. Dalej ten sam tryb i temperatura.', 'Pokaż dalsze ustawienia',{moreTime:true,value:'Pozostało '+c.remaining+' min'});
   return a;
  }
  step(c.manual?'Pilnuj potrawy':'Kiedy sprawdzić?','timer',(!c.extra&&!c.tuned&&f.tip?f.tip+' ':'')+when(c)+(c.id==='cookie'?' Złote brzegi? Zatrzymaj piec.':''),'Grzanie ustało',{notice:c.m<10?'Nie czekaj do zera.':'Możesz przerwać wcześniej kwadratem na piecu.',value:''});
  step(f.safety?'Użyj termometru':'Sprawdź potrawę',f.safety?'therm':'mit','Wyjmij w rękawicach. '+finishText(f,c),f.safety?'Jest co najmniej '+f.safety+'°C':'Potrawa gotowa',{value:inside(f),other:'Dopiecz dłużej',link:'extend',end:true,therm:!!f.safety});
 }else{
  const soup=c.id==='soup'||c.id==='sauce',mw=m==='micro',byWeight=weight(c);
  step('Wstaw jedzenie','in',(soup?'Zamieszaj. ':c.id==='micro'?'Płyny zamieszaj przed grzaniem i w połowie. ':'')+'Naczynie do mikrofal postaw na talerzu. Zamknij drzwi.','Wstawione',{notice:'Bez metalu, folii i szczelnej pokrywki.'});
  step(mw?'Dotknij czterech ukośnych fal':'Dotknij śnieżynki',m,mw?'Znajdź oba przyciski przed dotknięciem. Po 10 sekundach piec zatwierdzi moc.':'Lewy dolny róg pieca. Śnieżynka jest nad kroplą.',mw?'Oba przyciski dotknięte':'Dalej',{follow:mw?'set':'',...(mw?{other:'Nie widzę mocy',link:'wrong'}:{})});
  if(!mw)step('Wybierz '+T,'pm','Plusem lub minusem wybierz '+T+'.','Widzę '+T,{screen:T,other:'Nie widzę',link:'wrong'});
  if(mw||byWeight){
   if(byWeight)step('Dotknij strzałek','set','To jeden przycisk między zegarem a trójkątem.','Dalej');
   step(byWeight?'Ustaw wagę w gramach':'Ustaw '+T,'pm',byWeight?'Ustaw wagę jedzenia bez naczynia. '+(c.t===1?'Od 200 g do 1 kg.':'Od 100 do 500 g.'):'Naciskaj minus lub plus, aż pojawi się '+T+'.',byWeight?'Waga się zgadza':'Jest '+T,{screen:byWeight?'g':T,other:byWeight?'Nie znam wagi':'Coś nie pasuje',link:byWeight?'info:weight':'wrong'});
  }
  if(!byWeight){
   step('Dotknij zegara','time',right+' Tuż obok wyświetlacza.','Dalej');
   step('Ustaw '+D,'pm','Minuty po lewej, sekundy po prawej. Zmień plusem lub minusem.','Jest '+D,{screen:D,other:'Nie ma takiego czasu',link:'wrong'});
  }
  step('Sprawdź przed startem',m,byWeight?'Czy widzisz '+T+' i dobrą wagę?':'Czy ustawiono '+T+' i '+D+'?','Tak, potrawa w środku',{notice:'Bez metalu. Nigdy na pusto.',other:'Nie zgadza się',link:'wrong',check:true,displayOnly:true});
  step('Dotknij trójkąta','start',right+' Zostań przy piecu.'+(soup?' W połowie otwórz drzwi. Zamieszaj, wyjmij łyżkę i zamknij drzwi.':''),'Grzanie ustało',soup?{other:'Czas stoi',link:'resume'}:{});
  step(mw?'Sprawdź temperaturę':'Sprawdź rozmrożenie','mit',mw?
    (soup?'Odczekaj chwilę. Ostrożnie zamieszaj przed wyjęciem. Uwaga na parę. Zmierz temperaturę.':f.safety?'Odczekaj chwilę. Wyjmij w rękawicach. Zmierz temperaturę w kilku miejscach.':'Odczekaj chwilę. Płyny ostrożnie zamieszaj. Wyjmij w rękawicach.'):
    'Ostrożnie wyjmij. Rozdziel kawałki. Surowe mięso lub rybę od razu ugotuj albo upiecz.',f.safety?'Jest co najmniej '+f.safety+'°C':mw?'Podgrzane':'Rozmrożone',{value:inside(f),other:mw?'Podgrzej dłużej':'Rozmrażaj dłużej',link:'extend',end:true});
 }
 return a;
}
