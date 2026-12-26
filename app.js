'use strict';
const app=$('#app'), safeget=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},
save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let state={p:'home'},stack=[],narration='',voice=!!safeget('piec4.voice',false),timer,ready=false,playing=false,utter;
const saved=safeget('piec4.fav',[]);
const owns=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function importSaved(){
 const result=[];
 for(const k of Object.keys(saved||{})){
  const old=saved[k], id=k==='custom'?'fan':k;
  if(!owns(foods,id)||!old||typeof old!=='object')continue;
  const c=getConfig(id);
  if(!c.t||!c.m&&!weight(c)||old.changed){
   if(!Number.isInteger(old.time)||old.time<1||!Number.isInteger(old.temp))continue;
   if(bake(c)&&(old.temp<50||old.temp>230||old.time>300))continue;
   if(c.mode==='micro'&&(![100,300,450,700,900].includes(old.temp)||old.time>(old.temp===900?1800:5400)))continue;
   if(c.mode==='def'&&(c.t!==3||old.time>5400))continue;
   if(c.mode!=='def')c.t=old.temp;
   c.m=old.noTimer?10:old.time;c.pre=bake(c)&&old.pre!==false;c.manual=!!old.noTimer;c.tuned=true;
  }
  result.push(c);
 }
 return result;
}
function validConfig(c){
 if(!c||typeof c.id!=='string'||!owns(foods,c.id)||c.mode!==foods[c.id].mode||!Number.isInteger(c.m)||!Number.isInteger(c.t))return false;
 if(c.pre&&c.mode!=='fan'||c.extra||c.batch||c.split||c.repeatHeat||c.manual&&!bake(c))return false;
 if(bake(c)){const [, ,lo,hi,max]=modes[c.mode];return c.m>=1&&c.m<=max&&c.t>=lo&&c.t<=hi&&(!c.manual||c.m===10)}
 if(c.mode==='def')return c.t===foods[c.id].t&&(weight(c)?c.m===0:c.m>0&&c.m<=5400);
 return [100,300,450,700,900].includes(c.t)&&c.m>0&&c.m<=(c.t===900?1800:5400);
}
const validList=a=>Array.isArray(a)?a.filter(validConfig):[];
let fav=validList(safeget('fav6',importSaved()));
let latestFoods=validList(safeget('recent6',[]));
const recent=()=>latestFoods;
const bt=(act,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-do="'+esc(act)+'" '+attrs+'>'+body+'</button>';
const row=(act,icon,name,sub='',cls='')=>bt(act,'<span class="picture">'+photo(icon)+'</span><span class="left">'+esc(name)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+ic('next',23),'row '+cls);
const h=t=>'<h1 tabindex="-1">'+esc(t)+'</h1>';
const para=(t,cls='')=>t?'<p class="'+cls+'">'+esc(t)+'</p>':'';
const sub=t=>'<h2>'+esc(t)+'</h2>';
const link=(ref,name)=>'<a href="'+esc(sources[ref])+'" target="_blank" rel="noopener noreferrer">'+esc(name)+' ↗</a>';
const msg=t=>{clearTimeout(timer);$('#status').textContent=t;timer=setTimeout(()=>$('#status').textContent='',3800)};
const cta=(act,title,icon='arrow',cls='')=>bt(act,esc(title)+ic(icon,30),'cta '+cls);
const problem=(act='info:stop')=>bt(act,ic('stop',24)+'Jak przerwać?','stoplink');
const repeat=()=>bt('repeat',ic('sound',24)+'Odczytaj tekst','link');
const wide=(title,body)=>'<div class="page">'+h(title)+body+'</div>';
function spoken(text){
 const count=(n,singular,few,many)=>n===1?singular:n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?few:many;
 const mins=n=>n===1?'jedną minutę':n+' '+count(n,'minutę','minuty','minut');
 const secs=n=>n===1?'jedną sekundę':n+' '+count(n,'sekundę','sekundy','sekund');
 return text
 .replace(/(\d+)–(\d+) min\b/g,'od $1 do $2 minut')
 .replace(/(\d+)–(\d+) g\b/g,'od $1 do $2 gramów')
 .replace(/(\d+)–(\d+) mm\b/g,'od $1 do $2 milimetrów')
 .replace(/(\d+)–(\d+) cm\b/g,'od $1 do $2 centymetrów')
 .replaceAll('Od 200 g do 1 kg','Od dwustu gramów do jednego kilograma')
 .replaceAll('Od 100 do 500 g','Od stu do pięciuset gramów')
 .replaceAll('Po 3 sygnałach','Po trzech sygnałach')
 .replaceAll('po 3 sygnałach','po trzech sygnałach')
 .replaceAll('czas 01:00','czas jednej minuty').replaceAll('Czas 01:00','Czas jednej minuty')
 .replaceAll('00:00','dwa zera, dwukropek, dwa zera')
 .replaceAll('1,5 kg','półtora kilograma').replaceAll('1 kg','jeden kilogram')
 .replaceAll('Ustaw 01:00','Ustaw jedną minutę')
 .replace(/(\d+) g\b/g,'$1 gramów')
 .replace(/(\d+) cm\b/g,'$1 centymetrów')
 .replaceAll('•',',')
 .replace(/(\d{2}):(\d{2})/g,(_,m,s)=>[+m?mins(+m):'',+s?secs(+s):''].filter(Boolean).join(' i '))
 .replace(/\b([PD])(\d)(\d)\b/g,(_,letter,x,y)=>(letter==='P'?'pe':'de')+' '+x+' '+y)
 .replace(/(\d+)°C/g,(_,n)=>n+' '+count(+n,'stopień','stopnie','stopni'))
 .replace(/\bmin\. (?=\d)/g,'minimum ')
 .replace(/(\d+) W\b/g,'$1 watów')
 .replace(/(\d+)–(\d+)/g,'od $1 do $2')
 .replace(/\b([Pp]o) (\d+) min\b/g,(_,p,x)=>p+' '+(+x===1?'jednej minucie':x+' minutach'))
 .replace(/([Zz]ostan(?:ą|ie)) (\d+) min\b/g,(_,w,x)=>w+' '+(+x===1?'jedna minuta':mins(+x)))
 .replace(/(\d+) min\b/g,(_,x)=>mins(+x))
 .replace(/\bAUTO\b/g,'auto').replaceAll('‹ ›','strzałki')
 .replaceAll('− lub +','minus lub plus').replaceAll('°C','stopnie Celsjusza')
 .replaceAll('×','na').replace(/\.\s*\./g,'.').replaceAll('?.','?');
}

function speak(){
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance){voice=false;save('piec4.voice',false);msg('Brak odczytu. Pomoc → Nie słyszę głosu.');return}
 synth.cancel();
 const phrase=spoken(narration);
 const u=utter=new window.SpeechSynthesisUtterance(phrase);
 u.lang='pl-PL';u.rate=.88;
 const pl=(synth.getVoices?.()||[]).filter(v=>/^pl/i.test(v.lang));
 if(pl.length)u.voice=pl.find(v=>v.localService)||pl[0];
 u.onerror=e=>{if(utter===u&&!['interrupted','canceled'].includes(e.error))msg('Sprawdź polski głos w telefonie. Pomoc → Nie słyszę głosu.')};
 synth.speak(u);
}
function voiceButton(){return bt('voice',ic('sound',26)+(voice?'Wycisz':'Czytaj'),'voice '+(voice?'on':''),'aria-pressed="'+voice+'"')}
function appHeader(){
 return '<header>'+(state.p==='home'?'<div class="logo">'+ic('brand',39)+'Mój piekarnik</div>':bt('back',ic('back',28)+'Wróć','back'))+voiceButton()+'</header>';
}
function bottom(){
 return '<nav aria-label="Menu">'+[['home','home','Menu'],['fav','heart','Moje dania'],['help','help','Pomoc'],['info:stop','stop','Jak przerwać?']].map(([a,i,t])=>bt(a,ic(i,27)+t,(state.p===a?'active ':'')+(i==='stop'?'red':''))).join('')+'</nav>';
}
const category=k=>bt('cat:'+k,photo(cats[k][1])+'<span>'+cats[k][0]+'</span>','tile tile-'+k);
const choices=ids=>'<div class="rows">'+ids.map(id=>{
 const f=foods[id];let name=f.name,detail=f.detail;
 if(state.p!=='cat'||state.k!==f.cat){if(f.cat==='def')name='Rozmroź • '+name;if(f.cat==='warm'&&id!=='micro')name='Podgrzej • '+name}
 return row('food:'+id,f.pic,name,detail)
}).join('')+'</div>';
const quick=(c,i,group)=>row(group+':'+i,foods[c.id].pic,foods[c.id].name,c.t?target(c)+'  ·  '+(c.manual?'Zatrzymam ręcznie':bake(c)&&c.m<10?'Przerwij po '+c.m+' min':duration(c)):foods[c.id].detail);
const shortcut=(act,icon,label,extra,cls='')=>bt(act,ic(icon,32)+'<span>'+label+'<small>'+extra+'</small></span>','shortcut '+cls);
const custom=()=>row('cat:own','book','Mam własny przepis','Stopnie, czas lub moc w watach','blue');
function home(){
 narration='Masz własny przepis? Wybierz pierwszy przycisk. Obok są programy auto. Możesz też wybrać obrazek dania.';
 return '<div class="homeview">'+h('Co przygotowujesz?')+
 '<div class="shortcuts">'+shortcut('cat:own','book','Mam własny przepis','Stopnie i czas','mainChoice')+
 shortcut('auto','auto','Programy AUTO','P01 – P13','autoChoice')+'</div>'+
 '<div class="lookup">'+bt('search',ic('search',25)+'Szukaj','find')+bt('keys',ic('manual',25)+'Przyciski pieca','own')+'</div>'+
 '<div class="tiles">'+Object.keys(cats).slice(0,8).map(category).join('')+'</div>'+
 '<div class="rows">'+row('cat:frozen','snow','Mrożonki do pieczenia')+row('info:heatup','hot','Jak nagrzać piec?')+row('info:lock','lock','Jak odblokować?')+row('info:time','time','Ustaw godzinę')+'</div>'+
 (recent().length?sub('Ostatnio wybrane dania')+'<div class="rows">'+recent().slice(0,2).map((c,i)=>quick(c,i,'recent')).join('')+'</div>':'')+
 bt('about','Amica AMMB44E2GCW X-TYPE '+ic('info',21),'model')+'</div>';
}
function ownMenu(){
 narration='Co podano w przepisie? Termoobieg ze stopniami, mikrofale z mocą w watach, czy inny tryb? Jeśli znasz wagę potrawy, możesz sprawdzić programy auto.';
 return wide('Mam własny przepis',para('Co jest w przepisie?','hint')+
 row('food:fan','fan','Termoobieg','Temperatura w °C i czas','blue')+
 row('food:micro','micro','Mikrofale','Moc w watach, np. 700 W')+
 row('info:top','book','Góra i dół','Czy mój piec ma tę funkcję?')+
 row('auto','auto','Programy AUTO','Znam danie i jego wagę')+
 sub('Inne ustawienia')+choices(['lower','topfan','grill','deftime'])+
 row('info:short','time','Chcę zatrzymać ręcznie')+row('info:combo','combo','Mikrofale z pieczeniem'));
}
function group(k){
 if(k==='own')return ownMenu();
 const [title,,hint]=cats[k],ids=Object.keys(foods).filter(id=>foods[id].cat===k);
 narration=title+'. '+hint+'. '+ids.slice(0,5).map(x=>foods[x].name).join('. ')+'.';
 let extra='';
 if(k==='meat'||k==='fish')extra='<div class="pair">'+bt('cat:def',ic('snow',23)+'Zamrożone','soft')+bt('cat:warm',ic('micro',23)+'Już gotowe','soft')+'</div>';
 if(k==='cake')extra=bt('cat:own',ic('book',23)+'Mam własny przepis','soft');
 
 const filters=k==='meat'?[['Drób',0,7],['Wieprzowina',7,15],['Wołowina',15,18]]:k==='cake'?[['Pierniki',0,2],['Ciasta',1,13],['Ciastka',13,17]]:[];
 const shown=state.filter?ids.slice(state.filter[0],state.filter[1]):ids;
 if(k==='cake'&&state.filter?.[0]===13)shown.unshift('cookie');
 if(state.filter)narration=title+'. '+shown.slice(0,5).map(x=>foods[x].name).join('. ')+'.';
 const bar=filters.length?'<div class="filter">'+[['Wszystko',0,0],...filters].map(([label,a,b])=>bt('filter:'+a+','+b,label,((!b&&!state.filter)||state.filter?.[1]===b)?'sel':'')).join('')+'</div>':'';
 return '<div class="catalog">'+h(title)+para(hint,'hint')+extra+bar+choices(shown)+(related[k]?sub('Może chodzi o…')+choices(related[k]):'')+custom()+'</div>';
}
function bookmarks(){
 narration='Moje dania. '+(fav.length?fav.map(c=>foods[c.id].name).join('. '):'Dotknij serca przy wybranym daniu, żeby je tu zapisać.');
 return '<div class="catalog">'+h('Moje dania')+(fav.length?'<div class="rows">'+fav.map((c,i)=>quick(c,i,'saved')).join('')+'</div>':para('Dotknij serca przy wybranym daniu. Tutaj znajdziesz je następnym razem.')+cta('home','Wybierz danie'))+
 (recent().length?sub('Ostatnio wybrane dania')+'<div class="rows">'+recent().map((c,i)=>quick(c,i,'recent')).join('')+'</div>':'')+'</div>';
}
const norm=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l').replace(/[^a-z0-9 ]/g,' ').replace(/ +/g,' ').trim();
const stems=s=>norm(s).split(' ').filter(x=>!['z','na','w','do','chce','upiec','zrobic','piec','i','pieca','jak','przygotowac','piekarnika','prosze','mam'].includes(x)).map(x=>x.length>5?x.replace(/(ami|ow|em|ie|a|u|i|y|e|o)$/,''):x);
function searchResults(q){
 const words=stems(q),query=norm(q).replace(/ /g,'');
 const code=query.match(/^(?:auto)?p?0?([1-9]|1[0-3])$/);
 if(code)return autoRow(+code[1]);
 if(['auto','program','programy','automatyczne','p','p0','programyauto'].includes(query))return programs.map((_,j)=>autoRow(j+1)).join('');
 if(/^d0?[1-3]$/.test(query))return choices([['defmeat','defveg','deftime'][Number(query.slice(-1))-1]]);
 if(['kluczyk','blokada','odblokuj','klucz','zablokowany','blok','odblokowac'].includes(query))return row('info:lock','lock','Jak odblokować?');
 if(['stop','wylacz','wylaczyc','przerwij','zatrzymaj'].includes(query))return row('info:stop','stop','Jak zatrzymać piec?','','red');
 if(['zegar','godzina','czas','0000'].includes(query))return row('info:time','time','Ustaw godzinę')+row('info:short','stop','Zatrzymam ręcznie')+custom();
 if(['nagrzac','nagrzewanie','rozgrzac','rozgrzewanie'].includes(query))return row('info:heatup','hot','Jak nagrzać?');
 if(query.startsWith('mikrofal')||query==='waty')return row('cat:warm','micro','Podgrzej potrawę')+choices(['micro'])+row('info:combo','combo','Mikrofale z pieczeniem');
 if(query.includes('goradol')||query.includes('goraidol'))return row('info:top','fan','Gdzie jest góra–dół?');
 if(query==='termoobieg')return choices(['fan','lower','topfan']);
 if(query==='pieczenie'||query==='mojprzepis')return custom();
 if(query.startsWith('rozmro'))return row('cat:def','def','Rozmroź')+choices(['defmeat','defveg','defbread','deftime']);
 if(query.startsWith('podgrz')||query.startsWith('odgrz'))return row('cat:warm','micro','Podgrzej')+choices(['dinner','soup','sauce','vegheat','micro']);
 const relevant=programs.map((title,i)=>[i,title]).filter(([i,t])=>words.length&&words.every(w=>norm('auto '+t).includes(w))).map(([i])=>autoRow(i+1)).join('');
 if(query.includes('auto')&&relevant)return relevant;

 if(!words.length)return sub('Na przykład')+choices(['cookie','breast','loin','neck','pie','fish','thin']);
 const ranked=Object.values(foods).map(f=>{
  const pool=[f.name,f.kw,cats[f.cat][0],f.detail].map(x=>norm(x));
  const scores=words.map(w=>Math.max(...pool.map((s,i)=>s.includes(w)?[10,7,5,2][i]:0)));
  return [f.id,scores.every(Boolean)?scores.reduce((a,b)=>a+b,0):0]
 }).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 const troubleHit=Object.keys(trouble).filter(k=>words.every(w=>norm(trouble[k][0]).includes(w)));
 return troubleHit.map(k=>row('info:'+k,trouble[k][2],trouble[k][0])).join('')+(ranked.length?choices(ranked.map(a=>a[0])):!troubleHit.length&&!relevant?para('Spróbuj jednego słowa albo wybierz obrazek.')+'<div class="tiles">'+Object.keys(cats).slice(0,8).map(category).join('')+'</div>':'')+(relevant?sub('Programy AUTO')+relevant:'')+custom();
}
function search(){
 narration='Wpisz nazwę albo wybierz danie poniżej.';
 return '<div class="catalog">'+h('Znajdź danie')+'<label class="input">'+ic('search',27)+'<input type="search" enterkeyhint="done" id="q" aria-label="Szukaj dania" placeholder="Np. pierniki, schab" value="'+esc(state.q)+'" maxlength="60"></label><div id="results">'+searchResults(state.q||'')+'</div></div>';
}
function matchFav(c){return fav.findIndex(x=>['id','t','m','pre','manual','extra'].every(k=>x[k]===c[k]))}
function summary(c){
 const f=foods[c.id],b=bake(c),key=b?c.mode:c.mode==='micro'?'micro':'def';
 return '<div class="summary"><div class="mode">'+ic(key,42)+'<strong>'+modes[c.mode][0]+'</strong>'+(b?'<span>bez mikrofal</span>':'')+'</div><div class="numbers"><div><small>'+(b?c.mode==='grill'?'Moc grilla':'Na piecu':c.mode==='micro'?'Moc':'Program')+'</small><b>'+target(c)+'</b></div><div><small>'+(weight(c)?'Waga':b?'Ustaw czas':'Minuty i sekundy')+'</small><b>'+duration(c)+'</b></div></div></div>';
}
const sourceLinks=f=>'<details><summary>Skąd te ustawienia?</summary>'+para('Przyciski według instrukcji Amica. Czas zależy od wielkości porcji, naczynia i początkowej temperatury.')+
 link('am','Amica • instrukcja PDF, s. 12–22')+
 (f.ref==='am'?'':link(f.ref,'Źródło dla tej potrawy'))+(f.id==='bigloin'?link('loin','Czas dla schabu'):f.id==='whole'?link('bird','Pomiar temperatury kurczaka'):'')+
 (f.safety?link('safe','FoodSafety.gov • temperatura w środku'):'')+(f.safety===70?link('gis','Sanepid • wieprzowina'):'')+
 (f.cat==='warm'?link('warm','USDA • odgrzewanie'):'')+'</details>';
function plan(c){
 const f=foods[c.id],b=bake(c),isFav=matchFav(c)>=0;
 const tip=c.split?'':c.extra?'Pilnuj pieca. Zatrzymaj po wybranym czasie.':c.tuned?(f.cat==='frozen'?'Sprawdź zalecenia z opakowania.':f.cat==='own'?'':'Ustawienia zmienione ręcznie.'):f.note;
 const check=b?when(c):weight(c)?'Ustaw wagę jedzenia bez naczynia.':c.repeatHeat&&f.safety?'Sprawdź, czy cała porcja jest gorąca.':f.safety?'Zacznij od tego czasu. Sprawdź całą porcję.':c.mode==='def'?'Po rozmrożeniu surową żywność od razu ugotuj lub upiecz.':'Sprawdź zalecenia na opakowaniu.';
 const prevent=b?(c.subsequent?'Potrawa zostaje w środku. Bez nagrzewania.':c.pre?'Nagrzej piec z samym talerzem.':c.mode==='grill'||c.mode==='topfan'?'Naczynie do grilla, odporne na 300°C.':'Bez nagrzewania.'):'Bez metalu. Wstaw jedzenie przed startem.';
 
 
 const favbtn=bt('heart',ic('heart',32,isFav),'heart '+(isFav?'saved':''),'aria-label="'+(isFav?'Usuń z zapisanych':'Zapisz w ulubionych')+'" aria-pressed="'+isFav+'"');
 const title=c.split?(c.subsequent?'Dalsze pieczenie':'Pierwszy etap'):c.extra?'Dopieczenie':f.name;
 const detail=c.extra||c.split?f.name:(f.cat==='own'?'Twoje ustawienia':f.detail);
 narration=[title,detail,title===modes[c.mode][0]?'':modes[c.mode][0],(b?'Na piecu ':'')+target(c),weight(c)?'':'Ustaw '+duration(c),check,inside(f),tip,prevent].filter(Boolean).join('. ');
 return '<div class="page plan"><div class="foodhead">'+photo(f.pic)+'<div>'+h(title)+'<small>'+esc(detail)+'</small></div>'+(c.extra||c.batch||c.split||c.repeatHeat?'':favbtn)+'</div>'+summary(c)+
 '<div class="observations">'+para(check,'strong')+ (f.safety?bt('info:probe',ic('therm',25)+inside(f)+ic('help',22),'measurement'):'')+para(tip)+
 '</div><div class="brief">'+ic(b?'sun':c.mode,36)+'<div><b>'+(b?'Słoneczko nad AUTO':c.mode==='def'?'Śnieżynka':'Cztery ukośne fale')+'</b><small>'+prevent+'</small></div></div>'+
 cta('begin','Pokaż przyciski')+(c.split||b&&c.m>90?'':bt('overview',ic('manual',24)+'Przyciski w skrócie','alt'))+
 (!weight(c)&&!c.split?bt('edit',ic('manual',24)+(b?'Zmień ustawienia':c.mode==='def'?'Zmień czas':'Zmień czas lub moc'),'soft'):'')+
 (!c.tuned&&!c.extra&&!c.split?suggestAuto(f.id):'')+
 (b?bt('info:spin',ic('repeat',25)+'Talerz się kręci?','link'):'')+
 (c.tuned||c.extra||c.split||f.cat==='frozen'||f.cat==='own'?'':sourceLinks(f))+'</div>';
}
function selector(field,title,values,value,label=String){
 return '<label class="picker">'+esc(title)+'<select id="'+field+'">'+values.map(x=>'<option value="'+x+'" '+(x===value?'selected':'')+'>'+esc(label(x))+'</option>').join('')+'</select></label>';
}
const range=(start,end,step=1)=>Array.from({length:Math.floor((end-start)/step)+1},(_,i)=>start+i*step);
function presets(field,list,chosen,suffix){
 return '<div class="presets">'+list.map(x=>bt('preset:'+field+','+x,x+suffix,chosen===x?'sel':'','aria-pressed="'+(x===chosen)+'"')).join('')+'</div>';
}
function edit(c){
 const f=foods[c.id],b=bake(c),mode=modes[c.mode],gr=c.mode==='grill',frozen=f.cat==='frozen';
 const intro=c.extra?'Dla gorącego pieca. Pilnuj czasu.':frozen?'Masz na opakowaniu czas i stopnie dla termoobiegu? Wybierz je poniżej.':c.mode==='def'?'Użyj czasu podanego dla rozmrażania.':mode[1]||'Wybierz moc oraz czas.';
 let body='';
 if(!c.extra&&c.mode!=='def')body+=selector('temp',b?gr?'Poziom grilla':'Temperatura pieca':'Moc mikrofal',[0,...(b?range(mode[2],mode[3],gr?1:5):[100,300,450,700,900])],c.t,t=>t?target({...c,t}):'Wybierz');
 if(b){
  if(!gr&&!c.extra)body+=presets('temp',[160,170,180,200],c.t,'°');
  if(!frozen&&!c.extra)body+='<div class="seg">'+bt('timed','Z czasem',c.manual?'':'on')+bt('untimed','Zatrzymam ręcznie',c.manual?'on':'')+'</div>';
  if(c.manual)body+=para('Piec odlicza minimum 10 minut. Możesz przerwać wcześniej kwadratem.','caution');
  else body+=selector('mins','Ile minut?',[0,...range(1,mode[4])],c.m,x=>x?minText(x):'Wybierz');
  if(!c.manual)body+=presets('mins',c.extra?[1,2,5,10]:[10,20,30,45,60],c.m,'');
  if(c.mode==='fan'&&!c.extra)body+='<div class="seg">'+bt('pre','Nagrzej najpierw',c.pre?'on':'')+bt('cold','Bez nagrzewania',!c.pre?'on':'')+'</div>';
  if(!c.manual&&c.m>0&&c.m<10)body+=para('Ustawisz 10 min. Po '+c.m+' min zatrzymaj piec kwadratem.','caution');
 }else{
  body+='<div class="pair">'+selector('mins','Minuty',range(0,c.t===900?30:90),Math.floor(c.m/60))+selector('secs','Sekundy',range(0,Math.floor(c.m/60)>=(c.t===900?30:90)?0:55,5),c.m%60,pad)+'</div>';
 }
 narration=f.name+'. '+intro+' '+(c.t&&c.mode!=='def'?target(c)+'. ':'')+(c.m&&!c.manual?'Czas '+(b?minText(c.m):duration(c))+'. ':'')+
 (c.manual?'Piec odlicza dziesięć minut. Jeśli potrawa będzie gotowa wcześniej, zatrzymaj piec kwadratem.':c.t&&c.m?'Wybierz Pokaż ustawienia.':!c.t?gr?'Wybierz poziom grilla.':b?'Wybierz temperaturę.':'Wybierz moc.':'Wybierz czas.');
 return wide(c.extra?'Ile dopiec?':f.name,para(intro)+(frozen&&!c.extra?suggestAuto(f.id):'')+body+cta('apply','Pokaż ustawienia')+bt(b?'info:short':'info:cookware',ic('help',22)+(b?'Bez czasu lub poniżej 10 min':'Jakie naczynie?'),'link'));
}
function progressBar(name,value,list,i){
 return '<div class="track"><strong>'+esc(name)+'</strong><span>'+esc(value)+'</span></div>'+
 '<div class="stepcount"><span>Krok '+(i+1)+' z '+list.length+'</span><div class="progress">'+list.map((_,j)=>'<i class="'+(j<=i?'done':'')+'"></i>').join('')+'</div></div>';
}
function stepVisual(s){
 if(s.follow)return '<div class="doubleKey">'+h('Na piecu po kolei')+
 '<div class="twoPress"><b>1</b>'+ic(s.key,41)+'<span>Cztery ukośne fale</span></div>'+panel(s.key)+
 '<div class="twoPress"><b>2</b>'+ic(s.follow,41)+'<span>Od razu strzałki</span></div>'+panel(s.follow)+'</div>';
 const where=keys.indexOf(s.key),real=!s.displayOnly&&(where!==-1||s.key==='pm');
 const icon=['in','oven'].includes(s.key)?oven(s.key==='in'):s.key==='pm'?ic('minus',45)+ic('plus',45):ic(s.key,53);
 const large=['in','oven'].includes(s.key)?icon:'<span class="bigkey '+(real?'lit':'')+'">'+icon+'</span>';
 return para(s.lead,'lead')+'<div class="stepTitle">'+large+h(s.title)+'</div>'+
 (real?panel(s.key,s.screen||''):'');
}
function stepFoot(){
 return '<div class="footline">'+repeat()+problem()+'</div>'+bt('home',ic('home',24)+'Menu główne','link');
}
function stepPage(c,i){
 const f=foods[c.id],list=flow(c),s=list[i],alert=s.guard?'Widać W lub znak mikrofal? Nie uruchamiaj pieca.':s.notice;
 const value=s.value||(s.check&&!weight(c)?target(c):'');
 narration=[s.lead,s.follow?'Najpierw posłuchaj. Znajdź cztery ukośne fale u góry po lewej. Znajdź strzałki między zegarem a trójkątem. Dotknij fal i od razu strzałek.':s.title+'.',s.value,s.follow?'':s.body,s.hint,alert,s.end&&f.safety?'Jeżeli temperatura jest niższa, podgrzej dłużej.':''].filter(Boolean).join(' ');
 if(s.guard)narration=narration.replace('Widać W lub','Widać moc w watach lub');
 const guide=s.hint?'<div class="match">'+ic(c.mode,53)+'<div><small>Na wyświetlaczu pieca</small><b>'+s.hint+'</b></div></div>':'';
 return '<div class="page guide">'+progressBar(f.name,target(c)+' · '+duration(c),list,i)+stepVisual(s)+
 (value?'<div class="value">'+(s.check?ic(c.mode,42):'')+esc(value)+'</div>':'')+
 para(s.body)+guide+(s.guard?'<div class="caution microwaveGuard">'+ic('mwDisplay',40)+'<span>'+esc(alert)+'</span></div>':para(alert,'caution'))+
 (s.therm?bt('info:probe',ic('help',23)+'Gdzie zmierzyć?','link'):'')+
 '<div class="actions">'+cta(s.moreTime?'nextPart':s.end?'finish':'next',s.go,s.end?'check':'arrow')+
 (s.other?bt(s.link,ic(s.end?'plus':'help',25)+esc(s.other),'alt'):'')+'</div>'+stepFoot()+'</div>';
}
function mismatch(c){
 narration='Jaki znak widzisz na piecu? Dotknij go tutaj. Gdy widzisz znak mikrofal lub moc w watach, przerwij kwadratem.';
 return wide('Co widać na piecu?',para('Dotknij podobnego znaku.')+
 row('wrong','mwDisplay','Znak mikrofal lub W','Także obok wiatraczka','red')+
 Object.keys(modes).slice(0,4).map(id=>row(c.mode===id?'next':'cycle',id,modes[id][0],id===c.mode?'Takiego szukamy':modes[id][1],id===c.mode?'blue':'')).join('')+
 row('wrong','help','Inny znak lub brak znaku'));
}
function keyPad(k){
 const i=keys.indexOf(k), title=k?keynames[i]:'Co robi przycisk?';
 narration=k?title+'. '+keyinfo[i]:'Wybierz na telefonie znak z lewej lub prawej strony pieca.';
 return wide(title,(k?panel(k)+para(keyinfo[i])+ (['sun','micro','auto','def','hot','combo','stop','time'].includes(k)?row(({sun:'cat:own',micro:'cat:warm',auto:'auto',def:'cat:def',hot:'info:heatup',combo:'info:combo',stop:'info:lock',time:'info:time'})[k],k,'Pokaż więcej'):''):para('Dotknij tutaj przycisku, który widzisz na piecu.'))+
 [0,6].map((n,j)=>sub(j?'Prawa strona':'Lewa strona')+'<div class="keygrid">'+keys.slice(n,n+6).map((id,i)=>bt('key:'+id,ic(id,42)+'<small>'+['Mikrofale','Pieczenie','Łączony','Rozmroź','Auto','Nagrzej','Zegar','Ustaw','Start','Minus','Plus','Stop'][n+i]+'</small>',id===k?'chosen':'')).join('')+'</div>').join(''));
}
const autoPics=['veg','boiled','jacket','leg','babka','pie','quiche','soup','meal','sauce','pizza','fries','lasagne'];
const autoByFood={breast:4,thigh:4,leg:4,wing:4,fish:4,carp:4,broc:1,cauli:1,soup:8,dinner:9,sauce:10,pizza:11,fries:12,lasagne:13,pie:6};
function programData(n){
 const micro=[1,2,8,9,10].includes(n);
 const pre=[3,5,6,7,11,12,13].includes(n);
 return {n,micro,pre,flip:n===3||n===4,code:'P'+pad(n),title:programs[n-1],pic:autoPics[n-1]};
}
function autoRow(n){
 const a=programData(n);
 return bt('auto:'+(n-1),photo(a.pic)+'<span>'+a.title+'</span><b>'+a.code+'</b>'+ic('next',20),'program');
}
function suggestAuto(id){
 const n=autoByFood[id];
 return n?row('auto:'+(n-1),'auto','AUTO P'+pad(n),n===4?'Znam wagę kawałków • z mikrofalami':n===1?'Świeże warzywa • tylko mikrofale':'Znam wagę potrawy','blue'):'';
}
function auto(i){
 if(i===undefined){
  narration='Programy auto. Zważ jedzenie bez naczynia. Wybierz danie lub numer z pieca.';
  return wide('Programy AUTO',para('Wybierz danie lub numer z pieca.','hint')+
   '<div class="autolist">'+programs.map((_,j)=>autoRow(j+1)).join('')+'</div>'+row('info:autoWeight','dish','Nie znam wagi'));
 }
 const a=programData(i+1);
 const hint=a.micro?'Tylko mikrofale.':a.n===4?'Tryb łączony z mikrofalami.':'Najpierw nagrzewanie.';
 const dish=a.micro?'Naczynie do mikrofal. Bez metalu.':'Naczynie do piekarnika i mikrofal. Bez metalu.';
 const note=a.n===3?'Jeśli ziemniaki są w skórce, nakłuj ją przed pieczeniem.':a.n===4?'Tylko kawałki. Całego kurczaka wybierz w dziale Mięso.':a.n===5?'Małe pierniczki mają osobne ustawienia.':a.n>=11?'Sprawdź, czy opakowanie dopuszcza ten tryb.':'';
 narration=a.code+'. '+a.title+'. Zważ jedzenie bez naczynia. '+hint+' '+dish+' '+note;
 return wide(a.title,'<div class="autohero">'+photo(a.pic)+'<div><b>AUTO '+a.code+'</b><small>'+hint+'</small></div></div>'+
 para('Zważ jedzenie bez naczynia.','strong')+para(dish,'caution')+para(note)+
 cta('astart','Znam wagę • pokaż przyciski')+
 bt('info:autoWeight','Nie znam wagi','alt')+
 (a.n===4?row('food:whole','whole','Piekę całego kurczaka','1,5 kg, bez nadzienia'):a.n===5?row('food:cookie','cookie','Piekę pierniczki'):'')+
 '<details><summary>Instrukcja Amica</summary>'+link('am','Programy AUTO • s. 18–19')+link('am2','Drugie wydanie • s. 26–27')+'</details>');
}
function autoSteps(a){
 const s=[];
 const add=(title,key,body,go,more={})=>s.push({title,key,body,go,...more});
 const drink=a.n===8||a.n===10;
 if(a.pre)add('Zostaw sam talerz','oven','Talerz obrotowy zostaje na rolkach. Zamknij drzwi.','Piec zamknięty',{notice:'Jedzenie zostaje na blacie do sygnału.'});
 else add('Wstaw potrawę','in',(drink?'Najpierw zamieszaj. ':'')+'Ustaw naczynie na środku talerza. Zamknij drzwi.','Wstawione',{notice:'Bez metalu i szczelnej pokrywki.'});
 add('Dotknij AUTO na piecu','auto','Na piecu po lewej, na dole pod słoneczkiem.','Widzę literę P',{other:'Nie widzę P',link:'afail'});
 add('Wybierz '+a.code,'pm','Użyj plusa lub minusa.','Widzę '+a.code,{screen:a.code,other:'Inny numer',link:'afail'});
 add('Dotknij strzałek','set','Między zegarem a trójkątem. Czy widzisz wagę w gramach?','Widzę wagę',{other:'Nie widzę wagi',link:'aclock'});
 add('Ustaw wagę','pm','Plusem lub minusem ustaw wagę jedzenia bez naczynia.','Waga się zgadza',{screen:'g',notice:'Jeśli brakuje tej wagi, nie zaczynaj.',other:'Nie ma tej wagi',link:'afail'});
 add('Sprawdź przed startem','auto','Czy wybrano '+a.code+' i właściwą wagę?',a.pre?'Tak, jedzenie na blacie':'Tak, jedzenie w środku',{notice:a.pre?'Zamknięty piec. W środku tylko talerz na rolkach.':'Piec zamknięty. Bez metalu.',other:'Nie zgadza się',link:'afail',displayOnly:true});
 if(a.pre){
  add('Dotknij trójkąta','start','Zaczekaj na sygnał i migający znak nagrzewania. Czas na razie stoi.','Był sygnał i znak miga',{other:'Brak nagrzewania',link:'afail'});
  add('Wstaw jedzenie','in','W rękawicach ustaw naczynie na środku talerza. Zamknij drzwi.','Czas maleje',{notice:'Bez metalu. Uważaj na gorący talerz.',other:'Czas stoi',link:'aresume'});
 }else add('Dotknij trójkąta','start','U góry po prawej. Zostań przy piecu.','Czas maleje',{other:'Nie rusza',link:'afail'});
 if(a.flip)add('Obróć potrawę po sygnale','mit','Otwórz drzwi. Użyj rękawic. Obróć '+(a.n===3?'ziemniaki':'kawałki')+'. Zamknij drzwi.','Potrawa obrócona',{notice:'Kolejny etap rusza sam.'});
 if(drink)add('Zamieszaj w połowie','mit','Otwórz drzwi. Ostrożnie zamieszaj i wyjmij łyżkę.','Potrawa zamieszana',{notice:'Zamknij drzwi. Sprawdź odliczanie.',other:'Czas stoi',link:'aresume'});
 add('Poczekaj na koniec','time','Gdy odliczanie się skończy, sprawdź, czy grzanie ustało.','Grzanie ustało',{displayOnly:true});
 const how=({4:'Sprawdź termometrem w środku. Kurczak co najmniej 74°C. Ryba co najmniej 63°C.',7:'Sprawdź środek termometrem. Masa jajeczna co najmniej 71°C.',8:'Odczekaj chwilę. Ostrożnie zamieszaj przed wyjęciem. Uwaga na parę. Zupę odgrzej w całej porcji do co najmniej 74°C.',9:'Sprawdź termometrem kilka miejsc. Obiad musi mieć co najmniej 74°C.',10:'Odczekaj chwilę. Ostrożnie zamieszaj przed wyjęciem. Sprawdź termometrem kilka miejsc. Co najmniej 74°C.',13:'Sprawdź środek termometrem. Co najmniej 74°C. Sprawdź też opakowanie.'})[a.n];
 add('Sprawdź potrawę','mit',how||([1,2,3].includes(a.n)?'Wyjmij w rękawicach. Sprawdź widelcem, czy warzywa są miękkie.':a.n>=11?'Wyjmij w rękawicach. Sprawdź, czy potrawa jest dopieczona zgodnie z opisem na opakowaniu.':'Wyjmij w rękawicach. Sprawdź, czy ciasto jest dopieczone.'),'Wróć do menu',{notice:how?'Nie podawaj niedogrzanej potrawy.':'',end:true,other:'Potrzeba więcej czasu',link:'afurther'});
 return s;
}
function autoGuide(i,j,page){
 const a=programData(i+1),list=autoSteps(a);
 let s=list[j];
 if(page==='aclock')s={title:'Dotknij zegara',key:'time',body:'Po prawej, tuż przy wyświetlaczu. Czy teraz widać gramy?',go:'Widzę wagę',other:'Nadal nie ma wagi',link:'afail'};
 if(page==='aresume')s={title:'Sprawdź program',key:'info',body:'Drzwi zamknięte? Czy nadal widać program '+a.code+' i czas do końca?',notice:'Potrawa w środku. Bez metalu ani łyżki.',go:'Tak, zgadza się',other:'Nie lub nie wiem',link:'afail'};
 if(page==='arestart')s={title:'Dotknij trójkąta raz',key:'start',body:'Sprawdź, czy czas na piecu maleje.',go:'Czas maleje',other:'Nadal stoi',link:'afail'};
 if(page==='afail')s={title:'Wstrzymaj ustawianie',key:'stop',body:'Dotknij krótko kwadratu na piecu. Sprawdź, czy grzanie ustało.',notice:'Nie zgaduj wagi. Nie wciskaj trójkąta.',go:'Wybierz inne ustawienia',other:'Sprawdź blokadę',link:'info:lock'};
 if(page==='afurther')s={title:'Sprawdź potrawę',key:'mit',body:'Zakończ poprzedni program. Nie powtarzaj całego cyklu AUTO.',go:[8,9,10].includes(a.n)?'Podgrzej krótko':a.micro?'Znam moc i czas':'Znam stopnie i czas',other:'Wróć do menu',link:'home'};
 narration=[s.title+'.',s.body,s.notice].filter(Boolean).join(' ');
 return '<div class="page guide">'+progressBar(a.title,a.code,list,j)+stepVisual(s)+para(s.body)+para(s.notice,'caution')+
 cta(s.end?'home':page==='aresume'?'arestart':page==='afail'?'cat:own':page==='afurther'?([8,9,10].includes(a.n)?'cat:warm':a.micro?'food:micro':'food:fan'):'anext',s.go)+
 (s.other?bt(s.link,ic('help',24)+s.other,'alt'):'')+stepFoot()+'</div>';
}
function overview(c){
 const b=bake(c),f=foods[c.id],D=duration(c),T=target(c),lines=[];
 function line(icon,txt,icon2=''){lines.push([icon,txt,icon2])}
 if(b){
  line('sun','Słoneczko nad AUTO. Plusem lub minusem wybierz znak obok.',c.mode);
  line('set','Strzałki. Plusem lub minusem ustaw '+T+'.');
  line('time','Zegar. Plusem lub minusem ustaw '+D+'.');
  if(c.pre){
   line('hot','Bez jedzenia. Kółko obok AUTO, potem trójkąt.','start');
   line('mit','Po 3 sygnałach wstaw danie. Zamknij. Sprawdź odliczanie.');
  }else line('start',c.subsequent?'Zostaw potrawę w środku. Zamknij drzwi. Dotknij trójkąta.':'Wstaw danie. Zamknij. Dotknij trójkąta.');
  line('timer',(!c.extra&&!c.tuned&&f.tip?f.tip+' ':'')+when(c)+' Wcześniej możesz przerwać kwadratem.');
 }else{
  line('dish','Wstaw jedzenie. Naczynie do mikrofal bez metalu. Zamknij.');
  if(c.mode==='def')line('def','Śnieżynka, potem − lub + do '+T+'.');
  else line('micro','Dotknij czterech ukośnych fal.');
  if(weight(c))line('set','Strzałki, potem − lub + do wagi jedzenia w gramach.');
  else{
   if(c.mode==='micro')line('set','Od razu strzałki. Plusem lub minusem ustaw '+T+'.');
   line('time','Zegar. Plusem lub minusem ustaw '+D+'.');
  }
  line('start','Sprawdź program i drzwi. Dotknij trójkąta.'+(['soup','sauce'].includes(c.id)?' W połowie otwórz drzwi, zamieszaj i wyjmij łyżkę.':''));
  line('mit',flow(c).slice(-1)[0].body);
 }
 const warn=b?'Przed startem sprawdź znak. Waty lub znak mikrofal? Przerwij kwadratem.':'Tylko z jedzeniem. Bez metalu.';
 narration=[f.name+'.',warn,...lines.map(x=>x[1]+(x[0]==='sun'?' '+modes[c.mode][1]:'')),inside(f)].join(' ');
 return wide(f.name,para(warn,'caution')+'<ol class="steps">'+lines.map(([k,t,k2])=>'<li>'+(keys.includes(k)?'<details><summary>'+ic(k,34)+'<span>'+t+'</span>'+(k2?ic(k2,40):'')+'</summary>'+panel(k,k==='sun'?c.mode:'')+(k2==='start'?panel(k2):'')+'</details>':ic(k,34)+'<span>'+t+'</span>')+'</li>').join('')+'</ol>'+para(inside(f),'strong')+cta('begin','Po jednym przycisku')+problem());
}
function help(){
 narration='Pomoc. Jak zatrzymać piec, co zrobić kiedy talerz się kręci, twarde mięso, blokada lub brak grzania.';
 const urgent=['lock','spin','heat','hard','smoke','stop'];
 return wide('W czym pomóc?', '<div class="urgent">'+urgent.map(k=>bt('info:'+k,ic(trouble[k][2],32)+({lock:'Blokada',spin:'Talerz się kręci',heat:'Nie grzeje',hard:'Twarde mięso',smoke:'Dym lub ogień',stop:'Jak przerwać?'})[k],['stop','smoke'].includes(k)?'red':'')).join('')+'</div>'+
 row('keys','sun','Przyciski pieca','','blue')+row('auto','auto','Programy AUTO')+
 Object.keys(trouble).filter(k=>!urgent.includes(k)).map(k=>row('info:'+k,trouble[k][2],trouble[k][0],'',['stop','smoke'].includes(k)?'red':'')).join('')+row('about','info','Model i źródła'));
}
function info(k){
 const [title,one,icon,two,dest,label]=trouble[k];
 narration=[title,one,two].join(' ');
 let extra='';
 if(k==='symbols'||k==='spin')extra='<div class="keygrid">'+['fan','lower','topfan','grill','micro','combo'].map(x=>bt(x==='combo'?'info:combo':x==='micro'?'info:empty':'food:'+x,ic(x,37)+'<small>'+({fan:'Pieczenie',lower:'Dół',topfan:'Grill i nawiew',grill:'Grill',micro:'Mikrofale',combo:'Łączony'})[x]+'</small>',x==='fan'?'chosen':'')).join('')+'</div>';
 if(k==='install')extra=para(ready?'Aplikacja zapisana do użycia offline.':'Nie potwierdzono jeszcze zapisu offline. Otwórz z internetem i odczekaj chwilę.','strong');
 return wide(title,(keys.includes(icon)&&!['combo','short','weight','heatup','time','empty'].includes(k)?panel(icon):'<div class="bigkey">'+ic(icon,55)+'</div>')+para(one,'strong')+para(two)+extra+
 (dest?cta(dest,label):'')+ (k==='stop'?row('info:smoke','alert','Dym lub ogień','','red'):'')+repeat());
}
function about(){
 narration='Mój piekarnik. Pomoc do białego piekarnika Amica. Telefon nie steruje piecem.';
 return wide('Mój piekarnik',para('Amica AMMB44E2GCW X-TYPE / TKI 44 CXW','strong')+panel('','12:00')+para('Kod 1103167 · 44 l · mikrofale do 900 W')+link('pan','Karta produktu Amica')+
 para('Poradnik do obsługi panelu. Telefon nie łączy się z piecem i nie wyłącza grzania.')+
 row('info:install','home','Ikona i działanie offline')+row('update','repeat','Sprawdź aktualizację')+
 sub('Dobór ustawień')+para('Czasy są orientacyjne. Sprawdź wielkość porcji. Dla produktów gotowych użyj czasu i temperatury z opakowania dla termoobiegu.')+
 para('Tabela Amica wymienia małą kratkę przy niektórych ciastach. Instrukcja zastrzega stojak z zestawu do grilla. Nie zakładamy, że to ten sam element.')+
 para('Dla mięs, ryb i wypieków spoza tabeli użyto wskazówek dla piekarników z nawiewem. Szczegóły przy daniu. Pierwszą kontrolę czasem proponujemy wcześniej.')+
 link('am','Amica • polska instrukcja')+link('am2','Amica • inne wydanie')+link('safe','FoodSafety.gov • termometr')+link('gis','Sanepid • mięso')+link('deff','USDA • rozmrażanie')+link('warm','USDA • podgrzewanie')+
 para('Zdjęcia są ilustracjami. Symbole panelu są powiększone. Ulubione i ostatnie wybory pozostają na tym urządzeniu.')+linkLocal());
}
function linkLocal(){return '<a href="OFL.txt">Licencja kroju pisma</a>'}
function special(page,c){
 let body='',title='',desc='',key='',act='back',label='Wróć do kroku';
 if(page==='divide'){
  title='Podziel czas pieczenia';const portion=splitTime(c);
  desc='Najpierw '+portion.m+' min. Po sygnale wróć do telefonu. Zostanie jeszcze '+portion.remaining+' min.';
  label='Pokaż pierwszy czas';act='splitTime';body=bt('wrong','Nie mogę ustawić','alt');
 }else if(page==='wrong'){
  title='Zatrzymaj piec';key='stop';desc='Dotknij krótko kwadratu pod kluczykiem. Sprawdź, czy grzanie ustało. Gdy piec jest w spoczynku, ustaw od nowa.';act='reset';label='Ustaw od początku';
  body=row('info:lock','lock','Świeci kluczyk')+row('info:heat','help','Piec nie grzeje');
 }else if(page==='adjust'){
  title='Ustaw 180°C';key='set';desc='Dotknij strzałek. Plusem lub minusem ustaw 180°C.';act='next';label='Jest 180°C';body=bt('wrong','Nie mogę ustawić','alt');
 }else if(page==='resume'){
  title='Wciąż ten sam program?';desc=bake(c)?'Widać samą godzinę albo waty? Nie uruchamiaj. Czy widać właściwy tryb i czas pieczenia, a drzwi są zamknięte?':'Łyżka wyjęta? Sprawdź, czy piec pokazuje pozostały czas i nadal jest ten sam program. Zamknij drzwi.';key='';act='continueBake';label='Tak, tryb i czas się zgadzają';body=bt('wrong','Nie lub nie wiem','alt');
 }else if(page==='continueBake'){
  title='Dotknij trójkąta raz';key='start';desc=bake(c)?'Tylko z potrawą w środku. Sprawdź, czy czas na piecu maleje.':'Potrawa w środku, bez łyżki. Zaczekaj do końca odliczania.';act='next';label=bake(c)?'Czas maleje':'Grzanie ustało';body=bt('wrong','Nadal stoi','alt');
 }else if(page==='cycle'){
  title='Zmień znak';key='pm';desc='Dotykaj plusa albo minusa po jednym razie. '+modes[c.mode][1]+' Widać znak mikrofal lub waty? Przerwij kwadratem.';label='Mam ten znak';act='next';
  body=bt('wrong','Nie udaje się','alt');
 }else if(page==='finish'){
  title='Na koniec';key='';desc='Sprawdź na piecu, czy grzanie ustało.';act='home';label='Wróć do menu';
  if(bake(c)&&!c.extra&&!c.manual&&!c.split&&['cake','bun'].includes(foods[c.id].cat))body=row('batch',foods[c.id].pic,'Upiecz kolejną porcję',foods[c.id].name+' • jeśli piec jest nadal gorący');
 }
 narration=title+'. '+desc;
 return wide(title,(key?panel(key,page==='cycle'?c.mode:''):'')+para(desc)+cta(act,label)+body+(page!=='finish'?stepFoot():''));
}
let wake;
function releaseScreen(){if(wake){wake.release().catch(()=>{});wake=null}}
async function keepScreen(){
 if(wake||!navigator.wakeLock||document.hidden||!['guide','aguide'].includes(state.p))return;
 try{const lock=await navigator.wakeLock.request('screen');wake=lock;lock.addEventListener('release',()=>{if(wake===lock)wake=null});if(!['guide','aguide'].includes(state.p))releaseScreen()}catch{}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)keepScreen()});
function show(keep=false){
 const {p,k,c,i}=state;
 utter=null;window.speechSynthesis?.cancel();
 const views={home,cat:()=>group(k),fav:bookmarks,search,plan:()=>plan(c),edit:()=>edit(c),guide:()=>stepPage(c,i),overview:()=>overview(c),match:()=>mismatch(c),keys:()=>keyPad(k),auto:()=>auto(i),aguide:()=>autoGuide(i,state.j,p),aclock:()=>autoGuide(i,state.j,p),aresume:()=>autoGuide(i,state.j,p),arestart:()=>autoGuide(i,state.j,p),afail:()=>autoGuide(i,state.j,p),afurther:()=>autoGuide(i,state.j,p),help,info:()=>info(k),about};
 let body=owns(views,p)?views[p]():special(p,c);
 let guide=['aguide','aclock','aresume','arestart','afail','afurther','guide','resume','cycle','match','divide','wrong','adjust','continueBake','finish'].includes(p);
 app.innerHTML=appHeader()+'<main class="'+(guide?'guided':'')+'">'+body+'</main>'+(guide?'':bottom());
 if(!keep){window.scrollTo(0,0);if(p==='search'&&!state.q)$('#q').focus();else document.querySelector('h1')?.focus({preventScroll:true})}
 if(voice&&!keep&&p!=='search')speak();
 if(p==='guide'||p==='aguide')keepScreen();else releaseScreen();
}
function go(s){
 state.scroll=window.scrollY||0;
 stack.push(state);history.pushState({guide6:true},'');state=s;show();
}
function replace(s){state=s;show()}
function start(){
 state={p:'home'};stack=[];history.replaceState({guide6:true},'');show();
}
function remember(c){
 if(c.extra||c.batch||c.split||c.repeatHeat)return;
 latestFoods=[{...c},...recent().filter(x=>x.id!==c.id)].slice(0,5);save('recent6',latestFoods);
}
function updateEdit(){
 const c=state.c;
 if($('#temp'))c.t=+$('#temp').value;
 if($('#mins'))c.m=bake(c)?+$('#mins').value:+$('#mins').value*60 + (+$('#secs').value);
 if(!bake(c)&&c.m>(c.t===900?1800:5400)){c.m=c.t===900?1800:5400;msg('Maksymalny czas to '+(c.m/60)+' minut.')}
}
function dispatch(action){
 const [a,k]=action.split(':'),{c,p,i}=state;
 switch(a){
 case 'back':if(stack.length)history.back();else start();break;
 case 'home':start();break;
 case 'voice':
  voice=!voice;save('piec4.voice',voice);
  if(voice)speak();else{utter=null;window.speechSynthesis?.cancel()}
  $('.voice').outerHTML=voiceButton();break;
 case 'repeat':speak();break;
 case 'update':{
  if(!navigator.serviceWorker||navigator.onLine===false){msg('Połącz telefon z internetem.');break}
  navigator.serviceWorker.getRegistration().then(async r=>{
   if(!r)throw Error();
   await r.update();
   if(r.installing||r.waiting)msg('Pobieranie zmian. Otwórz aplikację po zakończeniu.');
   else location.reload();
  }).catch(()=>msg('Nie udało się sprawdzić. Spróbuj przy połączeniu z internetem.'));
  break;
 }
 case 'cat':case 'info':case 'help':case 'about':case 'fav':case 'search':case 'keys':
  go({p:a,k});break;
 case 'filter':{const pair=k.split(',').map(Number);state.filter=pair[1]?pair:null;show(true);if(voice)speak();break}
 case 'key':(p==='keys'&&state.k?replace:go)({p:'keys',k});break;
 case 'auto':go({p:a,i:k===undefined?undefined:Number(k)});break;
 case 'astart':go({p:'aguide',i,j:0});break;
 case 'anext':if(state.j+1<autoSteps(programData(i+1)).length)go({p:'aguide',i,j:state.j+1});break;
 case 'aresume':case 'arestart':case 'afail':case 'afurther':case 'aclock':go({...state,p:a});break;
 case 'preset':{
  const [field,val]=k.split(',');
  updateEdit();
  if(field==='temp')c.t=Number(val);else c.m=Number(val);
  show(true);if(voice)speak();break;
 }
 case 'food':{
  const fresh=getConfig(k);
  go({p:!fresh.t||(!weight(fresh)&&!fresh.m)?'edit':'plan',c:fresh});break;
 }
 case 'saved':case 'recent':{
  const old=a==='saved'?fav[+k]:recent()[+k];if(old)go({p:'plan',c:{...old}});break;
 }
 case 'heart':{
  const j=matchFav(c);
  if(j>=0)fav.splice(j,1);else fav.unshift({...c});
  const kept=save('fav6',fav);show(true);msg(kept?(j>=0?'Usunięto z „Moje dania”':'Dodano do „Moje dania”'):'Zmiana tylko do zamknięcia aplikacji.');break;
 }
 case 'edit':go({p:'edit',c:{...c}});break;
 case 'pre':case 'cold':case 'untimed':case 'timed':
  updateEdit();
  if(['timed','untimed'].includes(a))c.manual=a==='untimed';else c.pre=a==='pre';
  show(true);if(voice)speak();break;
 case 'apply':
  updateEdit();
  if(c.manual)c.m=10;
  if(!c.t||!c.m||!bake(c)&&c.m>(c.t===900?1800:5400)){
   const warning=!c.t?c.mode==='grill'?'Wybierz poziom grilla.':bake(c)?'Wybierz temperaturę.':'Wybierz moc mikrofal.':'Wybierz czas.';
   msg(warning);narration=warning;if(voice)speak();
   $(!c.t?'#temp':'#mins')?.focus?.();return;
  }
  const proto=getConfig(c.id);
  const changed=c.t!==proto.t||c.m!==proto.m||c.manual||!!c.extra||c.pre!==proto.pre;
  go({p:'plan',c:{...c,tuned:changed}});break;
 case 'begin':remember(c);go({p:'guide',c,i:0});break;
 case 'overview':remember(c);go({p:a,c,i});break;
 case 'match':case 'adjust':case 'cycle':case 'wrong':case 'resume':case 'continueBake':case 'finish':go({p:a,c,i});break;
 case 'next':
  if(i+1<flow(c).length)go({p:'guide',c,i:i+1});break;
 case 'divide':go({p:'divide',c,i});break;
 case 'splitTime':go({p:'guide',c:splitTime(c),i});break;
 case 'nextPart':go({p:'plan',c:followingPart(c)});break;
 case 'reset':go({p:'plan',c});break;
 case 'extend':
  if(bake(c))go({p:'edit',c:{...c,subsequent:false,split:false,remaining:0,m:c.id==='beef'&&!c.extra?30:foods[c.id].cat==='meat'?5:2,manual:false,extra:true,pre:false}});
  else if(weight(c))go({p:'edit',c:getConfig('deftime')});
  else go({p:'edit',c:{...c,m:30,tuned:true,repeatHeat:true}});break;
 case 'batch':go({p:'plan',c:{...c,pre:false,batch:true}});break;
 }
}
document.addEventListener('click',e=>{const el=e.target.closest('button[data-do]');if(el)dispatch(el.dataset.do)});
document.addEventListener('input',e=>{if(e.target.id==='q'){state.q=e.target.value;$('#results').innerHTML=searchResults(state.q)}});
document.addEventListener('change',e=>{if(state.p==='edit'&&e.target.tagName==='SELECT'){
 const id=e.target.id;updateEdit();show(true);$('#'+id)?.focus?.({preventScroll:true});
 if(voice)speak();
}});
// Remove the one-time refresh marker once the current page is in control.
if(location.search==='?aktualizacja=3')history.replaceState(null,'',location.pathname);
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',()=>{
 if(stack.length){const prior=stack.pop();replace(prior);if(prior.scroll)window.scrollTo(0,prior.scroll)}
 else start()
});
window.addEventListener('pagehide',()=>{utter=null;window.speechSynthesis?.cancel()});
if('serviceWorker' in navigator&&location.protocol==='https:'){
 const sw=navigator.serviceWorker,previous=sw.controller;
 sw.addEventListener('controllerchange',()=>{
   if(!previous)return;
   if(state.p==='home'&&!document.hidden)location.reload();
   else ready=false;
 });
 sw.register('./sw.js',{updateViaCache:'none'}).then(()=>sw.ready).then(reg=>{
   ready=!!reg.active;
   if(state.p==='info'&&state.k==='install')show(true);
 }).catch(()=>{ready=false});

}
start();
