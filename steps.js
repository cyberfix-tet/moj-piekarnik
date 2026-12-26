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
function early(c){
 const f=foods[c.id];
 return c.manual?0:c.tuned||c.extra?c.m:f.first;
}
function when(c){
 if(c.manual)return 'Pilnuj i zatrzymaj ręcznie. Piec odlicza 10 min.';
 const e=early(c),left=Math.max(c.m,10)-e;
 return left>0?'Sprawdź po '+e+' min, gdy '+(left===1?'zostanie 1 minuta.':'pozostanie '+left+' min.'):'Sprawdź po '+e+' min.';
}
function inside(f){
 return f.safety?'W środku co najmniej '+f.safety+'°C.':'';
}
function finishText(f){
 return (f.safety?'Zmierz termometrem w najgrubszym miejscu, z dala od kości. ':'')+
 (f.taste||(f.safety?'Jeśli temperatura jest niższa, dopiecz i zmierz ponownie.':
 f.cat==='veg'?'Sprawdź widelcem, czy środek jest miękki.':f.cat==='cake'?'Wbij patyczek w środek. Surowe ciasto na patyczku? Dopiecz.':'Sprawdź dopieczenie przed podaniem.'));
}
function flow(c){
 const f=foods[c.id], a=[], T=target(c), D=duration(c), m=c.mode;
 const step=(title,key,body,go,more={})=>a.push({title,key,body,go,...more});
 const right='Po prawej u góry.';
 if(bake(c)){
  const foodFirst=(!c.pre&&c.id==='neck'&&!c.extra);
  const slot=c.pre?'Zamknij piec. W środku tylko talerz na rolkach.':foodFirst?'Wstaw przykryte naczynie do zimnego pieca. Zamknij drzwi.':'Przygotuj potrawę. Wyłącz poprzednie grzanie.';
  step('Dotknij słoneczka','sun','Nad AUTO. Plusem lub minusem wybierz ten znak.','Widzę ten znak',{screen:m,lead:slot,hint:modes[m][1],other:'Inny znak',link:'match',guard:true});
  if(!(c.t===180&&m!=='grill')){
   step('Dotknij strzałek','set','Jeden przycisk między zegarem i trójkątem.','Dalej',{screen:m});
   step('Ustaw '+T,'pm','Naciskaj minus lub plus, aż zobaczysz '+T+'.','Jest '+T,{screen:m==='grill'?String(c.t):T,other:'Brak tej wartości',link:'wrong'});
  }else{
   step('Czy jest 180°C?',m,'To zwykłe ustawienie po wybraniu tego trybu.','Tak, jest 180°C',{screen:T,other:'Inna temperatura',link:'adjust'});
  }
  step('Dotknij zegara','time',right+' Tuż obok wyświetlacza.','Dalej',{screen:m});
  step('Ustaw '+D,'pm',Math.max(10,c.m)===10?'Gdy widać 10 minut, zostaw tak. W razie potrzeby użyj plusa lub minusa.':'Naciskaj plus lub minus. Zatrzymaj się na '+D+'.','Czas ustawiony',{notice:c.manual||early(c)<Math.max(10,c.m)?when(c):'',value:''});
  step('Sprawdź tryb',m,modes[m][1],'Znak się zgadza',{check:true,other:'Widzę coś innego',link:'wrong',guard:true});
  if(c.pre){
   step('Włącz nagrzewanie','hot','Dotknij kółka z falami na dole, obok AUTO. Jedzenie zostaje na blacie.','Jest znak grzania',{other:'Nie widzę znaku',link:'wrong',screen:'hot'});
   step('Dotknij trójkąta','start',right+' Poczekaj na trzy sygnały. Nie otwieraj wcześniej.','Były 3 sygnały',{notice:'Tylko nagrzewanie. Bez mikrofal.',other:'Nie ma sygnału',link:'info:heat'});
  }
  if(!foodFirst){
   step(c.pre?'Teraz wstaw potrawę':'Wstaw potrawę','in','W rękawicach postaw naczynie żaroodporne na środku talerza. Zamknij drzwi.','Wstawione',{notice:'Naczynie musi swobodnie się obracać.'});
  }
  if(c.pre){
   step('Czy czas maleje?','time','Spójrz na piec. Jeśli odlicza czas pieczenia, nic już nie naciskaj.','Tak, odlicza',{other:'Czas stoi',link:'resume',value:''});
  }else{
   step('Dotknij trójkąta','start','Zamknięte drzwi i potrawa w środku? '+right+' Uruchom tylko przy wybranym trybie.','Czas maleje',{check:true,guard:true,other:'Coś się nie zgadza',link:'wrong'});
  }
  step(c.manual?'Pilnuj potrawy':'Kiedy zajrzeć?','stop',when(c)+' '+(!c.extra&&f.tip||'')+(c.id==='cookie'?' Złote brzegi? Zatrzymaj piec.':''),'Piec zatrzymany',{notice:'Żeby zatrzymać wcześniej, dotknij kwadratu na piecu.',value:''});
  step(f.safety?'Sprawdź środek':'Sprawdź potrawę',f.safety?'therm':'mit','Wyjmij w rękawicach. '+finishText(f),'Gotowe',{value:inside(f),other:'Trzeba dopiec',link:'extend',end:true,therm:!!f.safety});
 }else{
  const soup=c.id==='soup',mw=m==='micro',byWeight=weight(c);
  step('Wstaw jedzenie','in','Użyj naczynia do mikrofal. Postaw na talerzu. Zamknij drzwi.','Wstawione',{notice:'Bez metalu, folii i szczelnej pokrywki.'});
  step(mw?'Dotknij trzech fal':'Dotknij śnieżynki',m,mw?'U góry, pierwsze pole od lewej.':'Na dole, po lewej od AUTO.','Dalej',{screen:mw?'micro':''});
  if(!mw)step('Wybierz '+T,'pm','Plusem lub minusem wybierz '+T+'.','Widzę '+T,{screen:T,other:'Nie widzę',link:'wrong'});
  if(mw||byWeight){
   step('Dotknij strzałek','set','Jeden przycisk między zegarem i trójkątem.','Dalej');
   step(byWeight?'Ustaw wagę w gramach':'Ustaw '+T,'pm',byWeight?'Ustaw wagę jedzenia bez naczynia. Zakres '+D+'.':'Naciskaj minus lub plus, aż pojawi się '+T+'.',byWeight?'Waga się zgadza':'Jest '+T,{screen:byWeight?'g':T,other:byWeight?'Nie znam wagi':'Coś nie pasuje',link:byWeight?'info:weight':'wrong'});
  }
  if(!byWeight){
   step('Dotknij zegara','time',right+' Tuż obok wyświetlacza.','Dalej');
   step('Ustaw '+D,'pm','Minuty po lewej, sekundy po prawej. Zmień plusem lub minusem.','Jest '+D,{screen:D});
  }
  step('Sprawdź przed startem',m,byWeight?'Czy widzisz '+T+' i dobrą wagę?':'Czy ustawiono '+T+' i czas '+D+'?','Tak, potrawa w środku',{notice:'Bez metalu. Nigdy na pusto.',other:'Nie zgadza się',link:'wrong',check:true});
  step('Dotknij trójkąta','start',right+' Pozostań przy urządzeniu.'+(soup?' W połowie zatrzymaj, zamieszaj i dokończ.':''),'Grzanie zakończone',{});
  step(mw?'Sprawdź temperaturę':'Sprawdź rozmrożenie','mit',mw?
    (soup?'Odczekaj chwilę. Ostrożnie zamieszaj przed wyjęciem. Uwaga na parę. Doprowadź zupę do wrzenia.':f.safety?'Odczekaj chwilę. W rękawicach wyjmij, wymieszaj i zmierz w kilku miejscach.':'Odczekaj chwilę. Wyjmij w rękawicach. Sprawdź zgodnie z opakowaniem.'):
    'Ostrożnie wyjmij. Rozdziel kawałki. Surowe mięso lub rybę od razu ugotuj albo upiecz.','Gotowe',{value:inside(f),notice:f.safety?'Za zimne? Jeszcze krótko podgrzej i sprawdź.':'',other:mw?'Jeszcze za zimne':'Jeszcze zamrożone',link:'extend',end:true});
 }
 return a;
}
