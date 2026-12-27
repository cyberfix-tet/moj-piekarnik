'use strict';
const app=$('#app'), safeget=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},
save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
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
 return configured(c)&&!c.dial&&!c.extra&&!c.batch&&!c.split&&!c.repeatHeat;
}
// The old editor saved the minimum on the dial, even when the food was
// meant to be checked early. Keep the original target on old favourites.
const validList=a=>Array.isArray(a)?a.filter(validConfig).map(c=>
 !c.tuned&&!c.manual&&c.id==='beef'&&c.t===140&&c.m===150?{...c,m:180}:
 !c.tuned&&!c.manual&&c.m===10&&['cookie','thin','mush'].includes(c.id)?{...c,m:8}:c):[];
let fav=validList(safeget('fav6',importSaved()));
let latestFoods=validList(safeget('recent6',[]));
const bt=(act,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-do="'+esc(act)+'" '+attrs+'>'+body+'</button>';
const h=t=>'<h1 tabindex="-1">'+esc(t)+'</h1>';
const para=(t,cls='')=>t?'<p class="'+cls+'">'+esc(t)+'</p>':'';
const sub=t=>'<h2>'+esc(t)+'</h2>';
const link=(ref,name)=>'<a href="'+esc(sources[ref])+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a>';
const msg=t=>{clearTimeout(timer);$('#status').textContent=t;timer=setTimeout(()=>$('#status').textContent='',3800)};
function spoken(text){
 const count=(n,singular,few,many)=>n===1?singular:n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?few:many;
 const mins=n=>n===1?'jedną minutę':n+' '+count(n,'minutę','minuty','minut');
 const secs=n=>n===1?'jedną sekundę':n+' '+count(n,'sekundę','sekundy','sekund');
 return text
 .replaceAll('\u00a0',' ')
 .replaceAll('·',', ').replaceAll(' / ',' lub ')
 .replaceAll('3 sekundy','trzy sekundy').replaceAll('3 sygnały','trzy sygnały')
 .replaceAll('„g”','litera gie').replaceAll('literę W','literę wu').replaceAll('literą W','literą wu').replaceAll('Litera W','Litera wu')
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
 .replace(/(\d+) mm\b/g,'$1 milimetrów')
 .replace(/(\d+) kg\b/g,'$1 kilogramów')
 .replace(/(\d+) cm\b/g,(_,x)=>x+' '+count(+x,'centymetr','centymetry','centymetrów'))
 .replaceAll('•',',').replaceAll('ok. ','około ')
 .replace(/(\d{2}):(\d{2})/g,(_,m,s)=>[+m?mins(+m):'',+s?secs(+s):''].filter(Boolean).join(' i '))
 .replace(/\b([PD])(\d)(\d)\b/g,(_,letter,x,y)=>{
  const digits=['zero','jeden','dwa','trzy','cztery','pięć','sześć','siedem','osiem','dziewięć'];
  return (letter==='P'?'pe':'de')+' '+digits[x]+' '+digits[y];
 })
 .replace(/(\d+)°C/g,(_,n)=>n+' '+count(+n,'stopień','stopnie','stopni'))
 .replace(/\bmin\. (?=\d)/g,'minimum ')
 .replace(/(\d+) W\b/g,'$1 watów')
 .replace(/(\d+) godz\./g,(_,n)=>+n===1?'jedna godzina':n+' '+count(+n,'godzina','godziny','godzin'))
 .replace(/(\d+)–(\d+)/g,'od $1 do $2')
 .replace(/\b([Pp]o) (\d+) min\b/g,(_,p,x)=>p+' '+(+x===1?'jednej minucie':x+' minutach'))
 .replace(/([Zz]ostan(?:ą|ie)) (\d+) min\b/g,(_,w,x)=>w+' '+(+x===1?'jedna minuta':mins(+x)))
 .replace(/do (\d+) min\b/g,(_,x)=>'do '+x+' minut')
 .replace(/(\d+) min\b/g,(_,x)=>mins(+x))
 .replace(/Po (\d+) s\b/g,(_,x)=>'Po '+(+x===1?'jednej sekundzie':x+' sekundach'))
 .replace(/([Zz]ostan(?:ą|ie)) (\d+) s\b/g,(_,w,x)=>w+' '+(+x===1?'jedna sekunda':secs(+x)))
 .replace(/(\d+) s\b/g,(_,x)=>secs(+x))
 .replace(/\bAUTO\b/g,'auto').replaceAll('‹ ›','strzałki')
 .replaceAll('− lub +','minus lub plus').replaceAll('°C','stopnie Celsjusza')
 .replaceAll('×','na').replace(/\.\s*\./g,'.').replaceAll('?.','?');
}

let state={p:'home'},trail=[],timer,ready=false,wake=null;
let speech=[],utter=null;
const activeFeed=()=>journey(state.c,state.n);
const groupIds=cat=>Object.keys(foods).filter(id=>foods[id].cat===cat);
const row=(act,pic,name,subtext='',cls='')=>bt(act,
 (pic?'<span class="pic">'+photo(pic)+'</span>':'')+'<span class="copy">'+esc(name)+(subtext?'<small>'+esc(subtext)+'</small>':'')+'</span>','row '+cls);
const minor=(act,k,name,cls='')=>bt(act,(k?ic(k,25):'')+esc(name),'minor '+cls);
const goBtn=(act,t)=>bt(act,esc(t),'primary');
const fold=(name,body,icon='')=>'<details><summary>'+(icon?ic(icon,26):'')+'<span>'+esc(name)+'</span>'+ic('down',21)+'</summary>'+body+'</details>';
const list=rows=>'<div class="list">'+rows.join('')+'</div>';
const back=()=>minor('back','back','Wróć','back');
function topBar(){
 const menu=minor('home','home','Menu');
 if(state.p==='home')return '<header class="homeHeader"><div class="brand">'+ic('brand',36)+'Mój piekarnik</div></header>';
 if(state.p==='walk'||state.p==='rescue')return '<header class="walkHeader">'+voiceToggle()+(state.p==='rescue'&&!state.wrong?'':menu)+'</header>';
 return '<header>'+back()+menu+'</header>';
}
const readBtn=()=>bt('speak',ic('sound',26)+'Czytaj','read','aria-label="Czytaj na głos"');
const entry=(id,context=false)=>{
 const f=foods[id],prefix=context?(f.cat==='def'?'Rozmroź • ':f.cat==='warm'&&id!=='micro'?'Podgrzej • ':''):'';
 return row('food:'+id,f.pic,prefix+f.name,f.detail);
};
const autoRow=n=>{const a=programData(n);return row('auto:'+n,a.pic,a.title,a.code)};
const favIndex=c=>fav.findIndex(x=>['id','t','m','pre','manual','static','power'].every(k=>x[k]===c[k]));
const oldBread=c=>c.id==='defbread'&&!c.tuned&&c.m===30;
function brief(c){
 if(oldBread(c))return 'Wybierz czas';
 if(weight(c))return target(c)+' • '+duration(c);
 return [target(c),isCombi(c)?c.power+' W':'',kitchenTime(c)].filter(Boolean).join(' • ');
}
const savedRow=(c,i,a)=>row(a+':'+i,foods[c.id].pic,(c.mode==='def'?'Rozmroź • ':c.mode==='micro'&&c.id!=='micro'?'Podgrzej • ':'')+foods[c.id].name,brief(c));
function remember(c){
 if(!validConfig(c))return;
 latestFoods=[{...c},...latestFoods.filter(x=>x.id!==c.id)].slice(0,6);
 save('recent6',latestFoods);
}
const tile=(action,pic,label,cls='',code='')=>bt(action,photo(pic)+
 '<span>'+esc(label)+'</span>'+(code?'<small>'+esc(code)+'</small>':''),'choice '+cls);
const grid=buttons=>'<div class="gallery">'+buttons.join('')+'</div>';
const customDish=act=>tile(act,'book','Inna potrawa');
const foodTile=id=>['reheat','deftime'].includes(id)?customDish('food:'+id):tile('food:'+id,foods[id].pic,foods[id].name);
const gallery=ids=>grid(ids.map(foodTile));
const autoGallery=ids=>grid(ids.map(n=>{
 const a=programData(n);
 return tile('auto:'+n,a.pic,a.title,'program',a.code);
}));
const mealMenus={
 warm:['reheat','dinner','soup','pierogi','chopheat','potheat','vegheat','pastawarm','bigos','sauce','crepe','cabbage','slices','rice'],
 def:['deftime','timedMeat','timedVeg','defbread','timedFish','timedBird'],
 portions:['breast','thigh','quarter','leg','wing','fish','cod','carp','trout']
};
let idleCatalog='';
function catalog(title,body,placeholder='Szukaj dania',note=''){
 idleCatalog=body;
 const query=state.q||'';
 return h(title)+note+
 '<div class="lookup" role="search"><label class="input">'+ic('search',27)+
 '<input id="q" type="search" enterkeyhint="done" maxlength="70" autocomplete="off" placeholder="'+esc(placeholder)+'" aria-label="'+esc(placeholder)+'" value="'+esc(query)+'"></label>'+
 bt('clear',ic('cross',26),'erase','aria-label="Wyczyść wyszukiwanie"'+(query?'':' hidden'))+'</div>'+
 '<div id="results" aria-live="polite">'+(query.trim()?liveResults(query):body)+'</div>';
}
function home(){
 return catalog('Co chcesz zrobić?','<div class="gallery mainChoices">'+
 tile('own','book','Inna potrawa','book')+tile('bake','babka','Chcę coś upiec','cake')+
 tile('cat:warm','soup','Podgrzać','warm')+tile('cat:def','bread','Rozmrozić','cool')+'</div>'+
 '<div class="quick">'+minor('auto','auto','Programy AUTO','auto')+minor('help','help','Pomoc')+'</div>'+
 (fav.length||latestFoods.length?minor('saved','heart','Moje dania','mine'):''),'Szukaj, np. pierniki');
}
function bakeMenu(){
 const ids=['meat','cake','bun','meal','veg','frozen','fish'];
 return catalog('Co pieczesz?',grid([customDish('own'),...ids.map(k=>tile('cat:'+k,cats[k][1],cats[k][0]))]));
}
const groups={
 meat:[['Kurczak i indyk','breast thigh quarter leg whole wing nuggets turkey'],['Wieprzowina','minced chop loin bigloin neck ribs tenderloin ham saus'],['Wołowina','balls loafmeat beef']],
 cake:[['Pierniki','cookie ginger'],['Ciasta','babka sponge pie cheese yeast carrotcake muffin nuts tart cherry brown lemon banana'],['Ciastka i inne wypieki','biscuit oats cinn meringue turnover apple crumble']],
 veg:[['Ziemniaki i frytki','potato jacket chips sweet'],['Pozostałe warzywa','carrot broc cauli sprouts pumpkin pumpkin2 zucchini pepper beet asparagus tomato mush aub']]
};
function customHeatButton(){
 return gallery(['reheat']);
}
function choices(k){
 const title=({warm:'Co podgrzać?',def:'Co rozmrozić?',portions:'Co pieczesz?',meat:'Jakie mięso?',cake:'Co upiec?',fish:'Jaka ryba?'})[k]||cats[k][0];
 const note=({warm:'Danie z lodówki. Odgrzej tylko raz.',def:'Rozmrażanie bez ważenia.',fish:'Świeża lub rozmrożona.'})[k];
 if(k==='frozen')return catalog(title,gallery(groupIds(k)),'Szukaj dania',para('Do pieczenia bez rozmrażania. Sprawdź opakowanie.','caption'));
 if(mealMenus[k])return catalog(title,gallery(mealMenus[k]),'Szukaj dania',para(note,'caption'));
 const sections=groups[k];
 const tabs=sections&&k!=='cake'&&k!=='veg';
 const active=state.group||0;
 const content=tabs?'<div class="tabs">'+['Drób','Wieprzowina','Wołowina'].map((name,i)=>opt('group',i,name,i===active)).join('')+'</div>'+gallery(sections[active][1].split(' ')):
 sections?sections.map(([title,items],i)=>(i?sub(title):'')+gallery(items.split(' '))).join(''):gallery(groupIds(k));
 return catalog(title,content,'Szukaj dania',para(note,'caption'));
}
function savedView(){
 const other=latestFoods.map((c,i)=>favIndex(c)===-1?savedRow(c,i,'recent'):'').filter(Boolean);
 return h('Moje dania')+(fav.length?sub('Zapisane')+list(fav.map((c,i)=>savedRow(c,i,'saved'))):'')+
 (other.length?sub('Ostatnio wybrane')+list(other):'')+(!other.length&&!fav.length?para('Dotknij serca przy daniu, żeby je zapisać.'):'');
}
function autoMenu(){
 return catalog('Programy AUTO',autoGallery(programs.map((_,i)=>i+1)),'Szukaj dania lub numeru');
}
const norm=v=>v.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/ +/g,' ').trim();
const stem=t=>t.length>=5?t.replace(/(ami|ego|ow|em|ie|a|u|i|y|e|o)$/,''):t;
const tokens=t=>norm(t).split(' ').filter(x=>x&&!['z','a','na','w','do','chce','upiec','zrobic','piec','i','pieca','jak','przygotowac','piekarnika','prosze','mam','ile','minut','stopni','dobre','mi','co','sie','jest','ustawic','zrob','dlugo'].includes(x)).map(stem);
function thawId(raw){
 if(/pierog|nalesnik|bigos|makaron|golab|\bryz|zup|\bsos|gulasz|inn[ae] (?:danie|potraw)/.test(raw))return 'deftime';
 const grams=/wedlug wag|wg wag|na wage|\bgram/.test(raw)&&!/bez wag/.test(raw);
 if(/ryb|losos|dorsz|karp|pstrag|mintaj/.test(raw))return 'timedFish';
 if(/kurcz|drob|indyk|udk|skrzyde/.test(raw))return grams?'defbird':'timedBird';
 if(/mies|schab|wieprz|wolow|kotlet|mielon|szynk|karkow|zeberk|lopatk|\bpieczen\b/.test(raw))return grams?'defmeat':'timedMeat';
 if(/warzyw|brokul|bruksel|kalafior|marchew|cebul|grosz|szpinak|fasolk/.test(raw))return grams?'defveg':'timedVeg';
 if(/chleb|\bbul|pieczy|bagiet|kajzer/.test(raw))return 'defbread';
 if(/czas|bez wag|bez waz/.test(raw))return 'deftime';
 return '';
}
function foodWarning(raw,context=''){
 if(/\bdym(?:i|u|ienie|ia)?\b|ogien|pozar/.test(raw))return row('info:smoke','alert','Dym lub ogień');
 if(/niemowl|butelk.*mlek|mlek.*butelk|cal[eay] jaj|jaj.*skorup|jaj.*na twardo|ugotowan[aey] jaj|zamkniet[yem] sloik|wod.*z (?:olej|tluszcz)|olej.*z wod/.test(raw)||(/\bjaj(?:ko|ka|o|a)\b/.test(raw)&&(context==='warm'||/podgrz|odgrz|mikrofal/.test(raw))))return row('info:unsafe','alert','Nie podgrzewaj tego w mikrofalówce');
 if(/surow|nieugotowan|nieusmazon|nieupieczon/.test(raw)&&(/podgrz|zagrz|odgrz|mikrofal/.test(raw)||context==='warm')&&!/rozmro|odmro/.test(raw))return para('Podgrzewanie jest do gotowych potraw.')+row('bake','dish','Wybierz pieczenie');
 if(/\bryz(?:u|em)?\b/.test(raw)&&(/mroz/.test(raw)||context==='def'||context==='frozen'))
  return row('info:riceThaw','rice','Mrożony ryż','Rozmroź w lodówce');
 if(/bez rozmroz|nierozmroz|nie rozmroz/.test(raw))raw='mrozone '+raw.replace(/(?:bez |nie ?)?(?:roz|od)mroz[a-z]*/g,'');
 if(/rozmroz|odmroz/.test(raw)||/kluczyk|blokada|^stop$|^jak wylacz|przerw|zatrzym/.test(raw))return '';
 if(context==='def'&&/mroz/.test(raw))return gallery([thawId(raw)||'deftime']);
 if(context==='frozen'&&/kurcz|drob|mies|wieprz|indyk|wolow|schab|kotlet|szynk/.test(raw)&&!/nugget|pizz|lazan|lasag|zapiek|paluszk/.test(raw))
  return row('cat:def','def','Rozmroź mięso')+row('food:other','iceBag','Piecz według opakowania');
 if(context==='frozen'&&!/mroz|podgrz|zagrz|odgrz/.test(raw)){
  const matches=groupIds('frozen').filter(id=>norm(foods[id].name).includes(raw));
  if(matches.length)return gallery(matches);
 }
 if(/mroz/.test(raw)||context==='frozen'&&!/podgrz|zagrz|odgrz/.test(raw)){
  if(/zapiekank.*(?:makaron|ziemni)|(?:ziemniaczan|makaronow).*zapiekank|paluszk.*(?:ser|kurcz)|(?:serowe|drobiowe).*paluszk/.test(raw))return gallery(['other']);
  if(/pierog|nalesnik|bigos|makaron|golab|\bryz|zup/.test(raw))return para('Mrożone danie? Sprawdź sposób przygotowania na opakowaniu.')+row('cat:def','def','Rozmrażanie');

  const choice=[[/pizz/,'pizza'],[/fryt/,'fries'],[/lasag|lazan/,'lasagne'],[/paluszk/,'fingers'],[/nugget/,'fchick'],[/zapiekank|bagiet/,'baguette'],[/bulk|kajzer/,'froll'],[/warzyw|brokul|kalafior/,'fveg'],[/ryb|mintaj|dorsz|losos/,'ffish']].find(([match])=>match.test(raw));
  if((context==='auto'||/auto|program/.test(raw))&&choice&&['pizza','fries','lasagne'].includes(choice[1]))return '';
  if(choice)return gallery([choice[1]]);
  if(context==='frozen'&&/^(?:mrozonki|mrozonka|mrozone)$/.test(raw))return gallery(groupIds('frozen'));
  if(context==='frozen'||/inna mrozon/.test(raw))return gallery(['other']);
  if(/^(mrozonki|mrozonka)$/.test(raw))return row('cat:frozen','iceBag','Mrożonki','Ustawienia z opakowania');
  return row('cat:def','def','Rozmroź jedzenie')+row('cat:frozen','iceBag','Pieczenie według opakowania');
 }
 return '';
}
// Keep search in the current task. An already cooked dish is a different guide.
function warmMatch(raw){
 if(/zup|rosol|zurek|barszcz|krupnik|ogorkow/.test(raw)||(/pomidorow/.test(raw)&&!/\bsos|makaron|golab/.test(raw)))return 'soup';
 if(/losos|ryb|dorsz|karp|pstrag|mintaj/.test(raw))return 'reheat';
 if(/pierog|pierozk/.test(raw))return 'pierogi';
 if(/golab/.test(raw))return 'cabbage';
 if(/\bryz(?:u|em)?\b/.test(raw))return /obiad|kurcz|warzy|mies/.test(raw)?'dinner':'rice';
 if(/pieczen\b|(?:schab|szynk|mies).*(?:plastr|sos)|(?:plastr|sos).*(?:schab|szynk|mies)/.test(raw)&&!/kotlet/.test(raw))return 'slices';
 if(/bigos/.test(raw))return 'bigos';
 if(/nalesnik/.test(raw))return /z serem|z mies|z nadzien|z farsz|z dzem|z owoc|faszerow/.test(raw)?'reheat':'crepe';
 if(/makaron|spaghetti|spagetti/.test(raw))return 'pastawarm';
 if(/obiad|talerz/.test(raw))return 'dinner';
 if(/ziemni|kartof/.test(raw))return /kotlet|kurcz|schab|mies/.test(raw)?'dinner':'potheat';
 if(/kotlet|schabow/.test(raw)||/^mielon[ey]$/.test(raw))return 'chopheat';
 if(/warzy|broku|bruksel|kalafior|marchew/.test(raw))return 'vegheat';
 if(/gulas|\bsos/.test(raw))return 'sauce';
 if(/mies|kurcz|schab/.test(raw))return 'dinner';
 return '';
}
const manualHeatWords=/wlasn|reczn|niestandard|dowoln|inny czas|inn[ae] (?:danie|potraw|jedzenie)|cos innego|samodzielnie/;
function searchResults(q){
 const raw=norm(q).replace(/odmroz/g,'rozmroz'),compact=raw.replaceAll(' ','');
 if(/\b(?:roz|od)mrozon/.test(raw)&&!/nierozmroz|bez rozmroz|nie rozmroz/.test(raw))
  return searchResults(raw.replace(/(?:roz|od)mrozon[a-z]*/g,' ').trim());
 const warning=foodWarning(raw);
 if(warning)return warning;
 const code=compact.match(/^(?:auto)?p?0?([1-9]|1[0-3])$/);
 if(code)return autoRow(+code[1]);
 if(/^d0?[1-3]$/.test(compact))return entry(['defmeat','defveg','deftime'][+compact.slice(-1)-1],true);
 if(/gorai?dol|doligora/.test(compact)){
  if(/kombi|combi|mikro/.test(raw))return para('Ten piec nie łączy mikrofal z trybem góra–dół.')+row('info:combo','combo','Pieczenie z mikrofalami');
  if(/termoobieg|nawiew/.test(raw.replace(/bez (?:termoobiegu|nawiewu)/g,'')))return row('food:fan','fan','Użyj temperatury dla termoobiegu','Bez przeliczania');
  const deg=+(raw.match(/\b(\d{2,3})(?: ?(?:c|stopni\w*))?(?!\d)(?! *min)/)?.[1]||0);
  // A duration such as 1 h 30 min must never be treated as only 30 minutes.
  const hour=raw.match(/\b(\d+) *(?:godz\w*|h\b)/);
  const dur=/sek|\d+[.,]\d+ *?(?:h|godz|min)/i.test(q)?0:60*Number(hour?.[1]||0)+Number(raw.match(/\b(\d+) *min/)?.[1]||0);
  const fan=fanDegrees(deg),ok=!!fan;
  return row('recipe:static,'+(ok?deg:0)+','+(dur<=300?dur:0),'static','Góra–dół w przepisie',ok?'Termoobieg • około '+fan+'°C':'Przelicz na termoobieg');
 }
 if(/komb[iy]|combi|\blaczon|\bpieczenie\b.*mikro|mikro.*\bpieczenie\b/.test(raw))return row('recipe:combo','combo','Pieczenie z mikrofalami','Gdy przepis podaje moc mikrofal');
 if(/^(?:[0-9]{2,3} ?w|litera w|widze w|widze [0-9]{2,3} ?w|co oznacza w|co to w|w)$/.test(raw))return row('info:empty','stop','Widzę literę W przy liczbie');
 if(!raw)return list(['cookie','breast','loin','neck','soup'].map(id=>entry(id,true)));
 for(let [pattern,k] of [[/dym(?!k)|ogien/,'smoke'],[/blok|klucz/,'lock'],[/przerw|^stop$|wylacz|zatrzym/,'stop'],[/nagrz|rozgrz/,'heatup'],[/kreci|obraca/,'spin'],[/tward/,'hard'],[/zegar|godzin|0000/,'time'],[/niegrzej/,'heat']]){
  if(pattern.test(compact))return row('info:'+k,trouble[k][2],trouble[k][0]);
 }
 if(/^(?:czas|recznie|bez czasu|bez zegara)$/.test(raw))return row('info:short','stop','Zatrzymam ręcznie · do 10 min')+row('own','book','Inna potrawa');
 if(/przycisk|znak|symbol/.test(raw))return row('keys','manual','Przyciski pieca');
 const settings=raw.match(/^(\d{2,3}) *(stopni[a-z]*|c|w|wat[a-z]*) +(\d{1,3}) *(min[a-z]*|sek[a-z]*)$/);
 if(settings){
  const [,v,u,d,unit]=settings,id=u.startsWith('w')?'micro':'fan';
  const c={...getConfig(id),t:+v,m:id==='micro'&&unit.startsWith('min')?60*d:+d};
  if(validConfig(c)&&!(id==='fan'&&unit.startsWith('sek'))&&c.t%5===0&&c.m%(id==='fan'?1:5)===0)
   return row('preset:'+id+','+c.t+','+c.m,id,modes[c.mode][0],brief(c)+' • sprawdź ustawienia');
  return entry(id);
 }
 if(/^(inna potrawa|inne danie)$/.test(raw)&&state.p!=='bake')return row('own','book','Pieczenie')+row('food:reheat','soup','Podgrzewanie')+row('food:deftime','def','Rozmrażanie');
 if(/^(inna potrawa|inne danie|moj przepis|pieczenie|wlasny przepis|mam wlasny przepis|przepis|tryb|tryby)$/.test(raw))return row('own','book','Inna potrawa','Wybierz tryb');
 if(raw==='grill')return entry('grill')+entry('topfan');
 if(/^(stopni|termoobieg|\d+ *(?:stopni|c))$/.test(raw))return entry('fan');
 const words=tokens(raw),auto=/auto|program/.test(raw);
 if(auto){
  const asked=words.filter(w=>!/^aut|^program/.test(w));
  const hits=programs.map((t,i)=>asked.every(w=>norm(t).includes(w))?autoRow(i+1):'').filter(Boolean);
  return hits.length?list(hits):row('auto','auto','Pokaż programy AUTO');
 }

 if(!/rozmro|odmro/.test(raw)){
  if(/surow|nieugotowan|nieusmazon|nieupieczon/.test(raw)){
   if(/ryz|golab|pierog|nalesnik/.test(raw))return row('own','book','Inna potrawa','Użyj ustawień z przepisu');
   if(/mieso|miesa/.test(raw))return row('cat:meat','whole','Wybierz rodzaj mięsa');
   if(/nieugotowan|nieusmazon|nieupieczon/.test(raw))return row('bake','babka','Wybierz pieczenie');
  }
  const heat=/podgrz|odgrz|zagrz|ogrza|mikrofal|waty/.test(raw)||(!/\b(?:upiec|piecz|zapiecz|zapiekanka)\b/.test(raw)&&/ugotowan|usmazon|z lodowki/.test(raw));
  if(/^(mikrofal\w*|waty)$/.test(raw))return row('cat:warm','soup','Podgrzej jedzenie')+entry('micro');
  if(/\b(?:u?gotowac|ugotuj)\b/.test(raw))return para('Masz czas i moc z przepisu?')+row('food:micro','micro','Ustaw mikrofalówkę')+row('auto','auto','Sprawdź programy AUTO');
  if((heat&&manualHeatWords.test(raw))||/^(?:wlasne ustawienia|wlasny czas|moc i czas|czas i moc)$/.test(raw))return customHeatButton();
  if(!/surow/.test(raw)){
   const found=warmMatch(raw);
   if((found==='reheat'&&(heat||/nalesnik/.test(raw)))||(['pierogi','crepe','bigos'].includes(found)&&/piecz|upiec|zapie/.test(raw))){
    if(heat)return customHeatButton();
    return row('own','book','Pieczenie z przepisu')+row('cat:warm','soup','Podgrzej gotowe danie');
   }
   if(heat)return found?entry(found,true):customHeatButton()+row('cat:warm','soup','Wybierz gotowe danie');
   if(['soup','pierogi','bigos','crepe'].includes(found)||/^(sos|obiad|gotowy obiad)$/.test(raw))return entry(found,true);
   if(found==='pastawarm'&&!/zapiek|piecz|upiec/.test(raw))return entry(found,true)+entry('pasta');
  }
 }
 if(/rozmro|odmro/.test(raw)){
  const id=thawId(raw);
  if(id)return entry(id,true);
  return row('cat:def','def','Rozmroź jedzenie','Na czas lub według wagi');
 }

 if(/golab/.test(raw))return /piec|zapiek/.test(raw)?entry('golabki'):entry('golabki')+entry('cabbage',true);
 if(/\bryz(?:u|em)?\b/.test(raw)&&!/surow|zapiek|piec/.test(raw))return /obiad|kurcz|warzy|mies/.test(raw)?row('own','book','Pieczenie z przepisu')+entry('dinner',true):entry('rice',true);
 if(/^(?:frytk|pizza|lasa|nugget|zapiekank|paluszk|warzyw).*(?:z paczki|z opakowania|z zamrazar)/.test(raw))return foodWarning('mrozone '+raw);
 if(/^mies[oa]$/.test(raw))return row('cat:meat','whole','Wybierz rodzaj mięsa');
 if(/cwiartk.*kurcz|kurcz.*cwiartk|cale udk|cale ud[aor]|udk.*cal[eay]/.test(raw)&&!/indyk|kacz|ges|wieprz/.test(raw))return entry('quarter');
 if(/^(udka|udko|uda|nozki)( z)?( kurczak[a]?)?$/.test(raw))return list(['quarter','thigh','leg'].map(id=>entry(id)));
 if(/ziemni|kartof/.test(raw)&&/mundurk|skorc|cal[eay]|w calosci/.test(raw))return entry('jacket');
 if(/mielon/.test(raw)&&/kotlet|kotlec|wieprz|^mielone$/.test(raw)&&!/drobi|indyk|kurcz/.test(raw))return entry('minced');
 if(/zapiekank/.test(raw)&&/pieczark|bagiet|bulc/.test(raw))return entry('openroll')+entry('baguette');
 if(/schab/.test(raw)&&!/kotlet/.test(raw)){
  const grams=raw.match(/\d+(?: +\d+)? *(kg|g)\b/);
  if(/bez wag|bez waz|nie znam/.test(raw))return para('Dla całego schabu sprawdź wagę na opakowaniu.')+row('own','book','Inna potrawa');
  if(/poltora/.test(raw))return entry('bigloin');
  if(grams){
   const g=Number(grams[0].replace(/[a-z]/g,'').trim().replace(' ','.'))*(grams[1]==='kg'?1000:1);
   if(g===1500)return entry('bigloin');
   if(g===1000)return entry('loin');
   return para('Brak gotowego czasu dla tej wagi.')+row('own','book','Inna potrawa');
  }
 }
 if(/pierni/.test(raw))return list((/duz|keks|ciasto/.test(raw)?['ginger','cookie']:['cookie','ginger']).map(id=>entry(id)));
 if((/caly |w calosci|calego/.test(raw)||/kurczak[a]? *\d+(?: +\d+)? *(kg|g)\b/.test(raw))&&/kurcz/.test(raw)&&!/piers|filet|udk|pal[kce]|skrzyd/.test(raw)){
  const mass=raw.match(/\b(\d+(?: +\d+)?) *(kg|g)\b/);
  if(mass&&Number(mass[1].replace(' ','.'))*(mass[2]==='kg'?1000:1)!==1500)
   return para('Ustawienia dla kurczaka są tylko na 1,5 kg.')+row('own','book','Inna potrawa');
  return entry('whole');
 }
 if(/piers.*kurcz|kurcz.*piers|filet.*kurcz/.test(raw))return entry('breast');
 if(/^(?:kurczak|kurczaka|kurcz|kurcze|kurczaki)$/.test(raw))return list(['whole','breast','quarter','thigh','leg','wing'].map(id=>entry(id)));
 const exact=Object.values(foods).find(f=>!['def','warm','own'].includes(f.cat)&&norm(f.name)===raw);
 if(exact)return entry(exact.id);
 if(/fryt/.test(raw))return list(['chips','fries'].map(id=>entry(id)));
 if(/pizz/.test(raw))return list(['thin','pizza'].map(id=>entry(id)));
 const terms=words.filter(x=>!/^pieczo|^kilogram|^kg$|^\d+$/.test(x));
 const ranked=Object.values(foods).filter(f=>!['def','warm'].includes(f.cat)&&!f.combined).map(f=>{
  const pool=[f.name,f.kw,cats[f.cat][0],f.detail].map(x=>norm(x));
  const scores=terms.map(w=>Math.max(...pool.map((s,i)=>s.includes(w)?[11,7,5,2][i]:0)));
  return [f.id,scores.every(Boolean)?scores.reduce((a,b)=>a+b,0):0]
 }).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 if(ranked.length)return list(ranked.map(([id])=>entry(id)));
 return para('Spróbuj jednego słowa.')+row('bake','babka','Wybierz z obrazków')+row('own','book','Inna potrawa');
}
function liveResults(q){
 const raw=norm(q),words=tokens(raw);
 if(!raw)return para('Wpisz nazwę potrawy.');
 const warning=foodWarning(raw,state.p==='cat'?state.k:state.p);
 if(warning)return warning;
 if(state.k!=='def'&&/rozmroz|odmroz/.test(raw))return searchResults(q);
 if(state.k!=='warm'&&state.p!=='auto'&&/podgrz|odgrz|zagrz/.test(raw)&&!/rozmroz|odmroz/.test(raw))return searchResults(q);
 if(/dym(?!k)|ogien|^stop$|^jak wylacz|kluczyk|blokada|przerw|zatrzym/.test(raw))return searchResults(q);
 if(state.p==='auto'){
  const n=raw.replace(/^(auto *)?p?0?/,'');
  if(/^\d+$/.test(n))return Number(n)>0&&Number(n)<=13?autoGallery([Number(n)]):para('Wybierz program od P01 do P13.');
  const ids=programs.map((_,i)=>i+1).filter(i=>String(i)===n||words.length&&words.every(w=>norm(programs[i-1]+' '+programData(i).code+' auto').includes(w)));
  return ids.length?autoGallery(ids):para('Nie ma takiego programu AUTO.')+minor('clear','back','Pokaż wszystkie');
 }
 if(state.p==='cat'||state.p==='portions'){
  const cat=state.p==='cat'?state.k:'portions';
  const empty=()=>para('Nie ma takiej potrawy na liście.')+minor('clear','back','Pokaż wszystkie');
  if(cat==='portions'){
   const found=mealMenus.portions.filter(id=>words.length&&words.every(w=>norm(foods[id].name+' '+foods[id].kw).includes(w)));
   return found.length?gallery(found):empty();
  }
  // Match the current task first, especially when a food can be baked or reheated.
  if(/^(?:inna potrawa|inne danie|inna|inne|wlasne ustawienia|samodzielnie)$/.test(raw)){
   if(cat==='warm')return customHeatButton();
   if(cat==='def'||cat==='frozen')return gallery([cat==='def'?'deftime':'other']);
   return grid([customDish('own')]);
  }
  if(cat==='warm'){
   if(/^\d{2,3} *w +\d+ *(?:min\w*|sek\w*)$/.test(raw))return searchResults(raw);
   if(/^(?:upiec|piecz|zapiecz)\b/.test(raw))return searchResults(raw);
   if(/\b(?:u?gotowac|ugotuj)\b/.test(raw))return para('Tu podgrzejesz tylko gotowe danie.');
   if(/auto/.test(raw))return searchResults(raw);
   if(manualHeatWords.test(raw)||/^(?:waty|mikrofal\w*|moc|czas|inne|inna|\d+ *w)$/.test(raw))return customHeatButton();
   const found=warmMatch(raw);
   if(found==='reheat')return customHeatButton();
   if(found)return gallery([found]);
  }
  if(cat==='def'&&/^(?:upiec|piecz|zapiecz)\b/.test(raw))return searchResults(raw);
  if(cat==='def'&&/^(d0?[123]|rozmro.*d0?[123])$/.test(raw))return searchResults(raw.slice(raw.lastIndexOf('d')));
  if(cat==='def'){const id=thawId(raw);if(id)return gallery([id])}
  if(/surow|nieugotowan|nieusmazon|nieupieczon/.test(raw)&&cat!=='def')return searchResults(q);
  if(cat==='meat'&&/^(?:udka|udko|uda|nozki)( z)?( kurczak[a]?)?$/.test(raw))return gallery(['quarter','thigh','leg']);
  if(cat==='meat'&&/schab|kurcz/.test(raw)&&/\d|poltora|bez wag|nie znam/.test(raw))return searchResults(q);
  const hits=groupIds(cat).filter(id=>{
   if(['defmeat','defbird','defveg','reheat','micro'].includes(id))return false;
   const f=foods[id],s=norm(f.name+' '+f.kw);
   return words.length&&words.every(w=>s.includes(w));
  });
  if(hits.length)return gallery(hits);
  if(cat==='warm')return para('Nie ma takiego dania na liście.')+customHeatButton()+minor('clear','back','Pokaż wszystkie');
  if(cat==='def')return gallery(['deftime'])+minor('clear','back','Pokaż wszystkie');
  if(cat==='frozen')return gallery(['other'])+minor('clear','back','Pokaż wszystkie');
 }
 return searchResults(q);
}
function filterMenu(q){
 state.q=q;
 $('#results').innerHTML=q.trim()?liveResults(q):idleCatalog;
 $('.erase').hidden=!q;
}
const opt=(a,k,title,active)=>bt(a+':'+k,esc(title),active?'sel':'','aria-pressed="'+!!active+'"');
const recipeLabels={...ovenNames,micro:'Mikrofalówka',def:'Rozmrażanie',combo:'Pieczenie z mikrofalami'};
function chooseScreen(){
 const {current,base}=state;
 const selected=current?(base?(isCombi(current)?current.mode:''):recipeMode(current)):'';
 const direct=!base&&!state.replace&&trail[trail.length-1]?.p==='home';
 const ids=base?combinations:direct?['static','fan','micro','def','grill','topfan','lower','combo']:['static','fan','micro','grill','lower','topfan','combo'];
 return h(base?'Co połączyć z mikrofalami?':'Wybierz tryb')+
  para(base?'Tylko gdy przepis podaje moc, np. 300 W.':direct?'':'Tak jak w przepisie.','caption')+
  '<div class="modeGrid">'+ids.map(id=>{
   const sel=id===selected;
   if(id==='def')return bt('food:deftime',ic(id,44)+'<span>'+recipeLabels[id]+'</span>','tile'+(sel?' selected':''),'aria-pressed="'+sel+'"');
   return bt((base?'base:':'mode:')+id,ic(id,44)+'<span>'+esc(recipeLabels[id])+'</span>'+(sel?ic('check',24):''),
    'tile'+(sel?' selected':'')+(id==='combo'&&!direct?' pairMode':''),'aria-pressed="'+sel+'"');
  }).join('')+'</div>';
}
function modeGroup(c){
 const k=recipeMode(c),label=isCombi(c)?recipeLabels[c.mode]+' z mikrofalami':recipeLabels[k];
 return bt('remode',ic(k,38)+'<strong>'+esc(label)+'</strong><span>Zmień tryb</span>','modeCurrent',
  'aria-label="'+esc(label)+'. Zmień tryb"');
}
// A recipe temperature can be chosen only in steps supported by the selected mode.
function temperatureRange(c){
 const {lo,hi}=limits(c),offset=c.static?fanDelta:0;
 return [lo+offset,hi+offset];
}
function chosenValue(key,name,value){
 return bt('change:'+key,'<span>'+esc(name)+'</span><strong>'+esc(value)+'</strong><span>Zmień</span>','chosenValue','aria-label="'+esc(name+' '+value+'. Zmień')+'"');
}
function choicesOfValues(key,title,values,selected,format,more='',cls=''){
 const tiles=values.map(n=>opt(key,n,format(n),selected===n)).join('');
 return '<div class="fieldset">'+sub(title)+'<div class="valueGrid '+cls+'">'+tiles+'</div>'+more+'</div>';
}
const otherValue=(action,label)=>bt(action,esc(label)+ic('down',23),'moreValue');
function temperature(c){
 const t=recipeDegrees(c);
 if(t&&state.change!=='temp')return chosenValue('temp',c.static?'W przepisie':'Temperatura',t+'°C');
 return choicesOfValues('temp',c.static?'Temperatura w przepisie':foods[c.id].cat==='frozen'?'Termoobieg z opakowania':'Temperatura',[150,160,170,180,190,200],t,n=>n+'°C',otherValue('customTemp','Inna temperatura'));
}
function timeTitle(c){
 if(c.extra||c.repeatHeat)return 'Dodatkowy czas';
 if(!bake(c))return c.mode==='def'?'Czas rozmrażania':'Czas grzania';
 return ({own:'Czas z przepisu',frozen:'Czas z opakowania'})[foods[c.id].cat]||'Czas pieczenia';
}
function timeChoice(c){
 const key=bake(c)?'mins':'secs',format=bake(c)?minText:shortTime;
 if(c.m&&state.change!==key)return chosenValue(key,'Czas',format(c.m));
 return choicesOfValues(key,timeTitle(c),quickTimes(c),c.m,n=>format(n).replace(/(\d) (min|s)\b/g,'$1\u00a0$2'),otherValue('number:'+key,'Inny czas'),'timeValues');
}
function powerChoice(c){
 const combo=isCombi(c),key=combo?'power':'temp',v=combo?c.power:c.t;
 if(v&&state.change!==key)return chosenValue(key,'Moc',v+' W');
 return choicesOfValues(key,combo?'Moc z przepisu':'Moc mikrofal',combo?powerLevels.slice(0,-1):powerLevels,v,n=>n+' W','',combo?'paired':'');
}
function grillChoice(c){
 return c.t&&state.change!=='temp'?chosenValue('temp','Grill','Poziom '+c.t):choicesOfValues('temp','Poziom grilla',[1,2,3],c.t,String);
}
function pickerView(){
 const {c,field}=state;
 const title=field==='temp'?(c.static?'Temperatura w przepisie':foods[c.id].cat==='frozen'?'Termoobieg z opakowania':'Temperatura'):timeTitle(c);
 return '<section class="picker">'+h(title)+pickerPanel()+'</section>';
}
function dishHeading(c,heading){
 const f=foods[c.id];
 let detail=c.mode==='def'?'':modes[c.mode][0];
 if(c.extra)detail=target(c)+' · piec jest gorący';
 else if(c.repeatHeat)detail=f.name;
 else if(f.cat==='frozen')detail='Tylko gdy opakowanie podaje termoobieg bez rozmrażania.';
 else if(c.id==='reheat')detail='Gotowe danie z lodówki';
 else if(c.id==='deftime')detail='Bez ważenia';
 else if(f.cat==='warm')detail='Podgrzewanie';
 else if(c.id==='defbread')detail='Kromka chleba lub mała bułka';
 return '<div class="dishHeading">'+photo(f.pic)+'<div>'+h(heading)+para(detail)+'</div></div>';
}
function editView(c){
 if(state.field)return pickerView();
 const f=foods[c.id],b=bake(c),gr=c.mode==='grill',own=f.cat==='own',fr=f.cat==='frozen',byTime=c.mode==='def',co=isCombi(c);
 const custom=(own||c.id==='micro')&&!c.extra&&!c.repeatHeat;
 const heading=c.extra?'Dopiekanie':c.repeatHeat?(byTime?'Dalsze rozmrażanie':'Dalsze grzanie'):custom?'Inna potrawa':c.id==='reheat'?'Podgrzewanie':c.id==='deftime'?'Rozmrażanie':f.name;
 const total=recipeDegrees(c);
 let html=custom?h(heading)+modeGroup(c):dishHeading(c,heading);
 if(b){
  if(!c.extra){
   html+=gr?grillChoice(c):temperature(c);
   if(c.static)html+='<div class="convert">'+ic('fan',34)+'<span>'+
    (total&&state.change!=='temp'?'<strong>Termoobieg · ok. '+c.t+'°C</strong>Ten piec nie ma trybu góra–dół.':'Piec nie ma trybu góra–dół. Przeliczę na termoobieg.')+'</span></div>';
   if(!c.t||state.change==='temp')return html;
   if(co)html+=powerChoice(c);
  }
  if(co&&(!c.power||state.change==='power'))return html;
  if(c.manual)html+=bt('manual',ic('time',24)+'<strong>Ręcznie do 10 min</strong><span>Zmień</span>','chosenValue');
  else{
   html+=timeChoice(c);
   if(!c.extra&&!fr&&!co&&(!c.m||state.change==='mins'))html+=bt('manual',ic('time',23)+'Zatrzymam ręcznie · do 10 min','flatToggle');
  }
 }else{
  if(c.id==='reheat'){
   // Standard reheating power is already visible. Only time needs choosing.
   if(state.change==='temp')return html+powerChoice(c);
   html+=timeChoice(c)+'<div class="warmPower">'+powerChoice(c)+'</div>';
  }else{
   if(!byTime)html+=powerChoice(c);
   if(!c.t||state.change==='temp')return html;
   html+=timeChoice(c);
  }
  if(byTime&&(!c.m||state.change==='secs')&&!c.repeatHeat){
   html+=para('Nie znasz czasu? Rozmrażaj w lodówce.','defhint');
   const alt=({timedMeat:'defmeat',timedBird:'defbird',timedVeg:'defveg'})[c.id];
   if(alt)html+=optionRow('food:'+alt,'scale','Rozmrażanie według wagi',foods[alt].detail,'defWeight');
  }
 }
 if(!c.m||state.change)return html;
 if(c.mode==='fan'&&!c.extra&&!co&&!c.batch&&c.id!=='neck')html+='<div class="switches">'+opt('pre',1,'Nagrzeję piec',c.pre)+opt('pre',0,'Bez nagrzewania',!c.pre)+'</div>';
 if(configured(c)&&!state.change){
  const keep=validConfig(c)?heartButton(c):'';
  html+='<div class="goRecipe">'+bt('apply','Zaczynamy','primary')+keep+'</div>';
 }
 return html;
}
function chooseMode(k,base){
 if(state.p!=='modes')return;
 if(k==='combo'&&!base){
  go({p:'modes',base:true,current:state.current,replace:state.replace,fromGrid:true});return;
 }
 const old=state.current,combo=k==='combo';
 const id=combo?comboId(base):k==='static'?'fan':k;
 let next=getConfig(id);
 if(k==='static')next.static=true;
 if(old&&recipeMode(old)===k&&old.id===id)next={...old};
 else if(old&&['static','fan'].includes(k)&&old.id==='fan'){
  // Keep the number printed in the recipe, never subtract the offset twice.
  const degrees=recipeDegrees(old),t=next.static?fanDegrees(degrees):degrees;
  const {lo,hi}=limits(next);
  if(t>=lo&&t<=hi)next.t=t;
  next.m=old.m;next.pre=old.pre;next.manual=old.manual;
 }
 if(state.replace){
  const count=state.fromGrid?2:1,prev=trail[trail.length-count];
  if(prev?.p!=='edit')return;
  prev.c=next;prev.scroll=0;delete prev.change;
  const prior=trail[trail.length-count-1];
  if(prior?.p==='modes'){
   prior.current={...next};
   if(prior.base&&!prior.fromGrid&&!combo)prior.base=false;
  }
  if(count===2)history.go(-2);else history.back();
 }else {
  state.current={...next};go({p:'edit',c:next});
 }
}
function selectRecipe(k,deg=0,mins=0){
 if(k==='combo'){go({p:'modes',base:true});return}
 const c=getConfig(k==='static'?'fan':k);
 if(k==='static'){c.static=true;c.t=fanDegrees(deg)}
 if(mins>0&&mins<=limits(c).limit)c.m=mins;
 go({p:'edit',c});
}
function limitTime(c){
 if(bake(c))return false;
 const max=timeLimit(c);
 if(c.m<=max)return false;
 c.m=0;return true;
}
function editChange(a,k){
 const c=state.c;
 if(state.p!=='edit'||!c)return;
 if(state.field){
  if(a===state.field&&+k===state.draft)acceptPicker();
  return;
 }
 if((a==='mins'||a==='secs')&&(a!==(bake(c)?'mins':'secs')||!isAllowedValue(+k,valueRules(c,a))))return;
 if(a==='temp'&&bake(c)&&c.mode!=='grill'){
  const [min,max]=temperatureRange(c);
  if(!Number.isInteger(+k)||+k<min||+k>max||+k%5)return;
 }
 delete state.change;
 if(a==='manual'){c.manual=!c.manual;c.m=c.manual?10:0}
 if(a==='pre')c.pre=k==='1';
 if(a==='mins'){c.manual=false;c.m=Number(k)}
 if(a==='secs')c.m=Number(k);
 if(a==='power')c.power=Number(k);
 if(a==='temp')c.t=c.static?fanDegrees(Number(k)):Number(k);
 const clamped=limitTime(c);
 show(true);
 if(clamped)msg('Dla 900 W wybierz najwyżej 30 minut.');
}
function preserveEdits(c){
 const orig=getConfig(c.id);
 return {...c,tuned:!!(c.extra||c.repeatHeat||c.manual||c.t!==orig.t||c.m!==orig.m||c.pre!==orig.pre)};
}
function apply(){
 const c=state.c;
 if(state.p!=='edit'||state.change||state.field)return;
 if(!configured(c)){
  const key=!c.t?'temp':isCombi(c)&&!c.power?'power':bake(c)?'mins':'secs';
  const el=$('[data-do^="'+key+':"]');
  el?.focus();el?.scrollIntoView({block:'center'});
  msg($('.pending')?.textContent||'Sprawdź ustawienia.');return;
 }
 const readyConfig=preserveEdits(c);
 remember(readyConfig);go({p:'walk',i:0,c:readyConfig});
}
function heartButton(c){
 const on=favIndex(c)>=0;
 return bt('heart',ic('heart',27,on),'heartBtn'+(on?' hearted':''),'aria-pressed="'+on+'" aria-label="'+(on?'Usuń z moich dań':'Zapisz w moich daniach')+'"');
}
const optionRow=(act,icon,name,caption='',cls='')=>bt(act,
 '<span class="optionIcon">'+ic(icon,30)+'</span><span class="optionLabel">'+esc(name)+(caption?'<small>'+esc(caption)+'</small>':'')+'</span>','route '+cls);
function startChoices(c,n){
 const code=n?'AUTO '+programData(n).code:target(c);
 if(!n){
  const detail='Waga porcji bez naczynia';
  speech=[{txt:[foods[c.id].name,code,detail,duration(c)].join('. ')}];
  const fromTime=trail[trail.length-1]?.c;
  const timed=fromTime?.mode==='def'&&!weight(fromTime)?'back':'food:'+(c.id==='defbird'?'timedBird':c.t===1?'timedMeat':'timedVeg');
  return '<div class="setting">'+para(detail)+'<strong>'+duration(c)+'</strong></div>'+
   '<div class="routes">'+goBtn('begin','Rozmrażaj • '+code)+
    optionRow(timed,'time','Rozmrażaj na czas')+'</div>';
 }
 const [action,caption]=autoAlternative[n];
 if(programData(n).pre){
  const info='Amica nie podaje, kiedy włożyć danie. Wybierz pieczenie bez AUTO.';
  speech=[{txt:[programData(n).title,code,info,caption].join('. ')}];
  return para(code+' · z nagrzewaniem','where')+para(info,'portion')+goBtn(action,caption);
 }
 const hint=action.startsWith('quick:')?'Gotowe danie z lodówki · sprawdź po 1 min':'';
 const requirement='Potrzebna waga porcji w gramach';
 speech=[{txt:[programData(n).title,caption,hint,code,requirement].filter(Boolean).join('. ')}];
 const main=hint?bt(action,'<span>'+esc(caption)+'</span><small>'+esc(hint)+'</small>','primary withNote'):goBtn(action,caption);
 return '<div class="routes">'+main+
   optionRow('begin','scale','Użyj '+code,requirement)+'</div>';
}
function intro(){
 const {c,n}=state,s=summary(c,n);
 const hero='<div class="hero">'+photo(s.pic)+(c&&validConfig(c)?heartButton(c):'')+'</div>';
 const title=c?.id==='micro'?'Mikrofalówka':s.title;
 const start='<section class="summary">'+hero+h(title);
 if(s.weighted)return start+startChoices(c,n)+'</section><div class="tools">'+voiceToggle()+'</div>';
 const explain=s.detail;
 const mode=s.mode===s.title||c.id==='micro'?'':s.mode;
 const note=bake(c)&&!c.manual&&early(c)<10?'Pokażę, kiedy zatrzymać piec.':
  bake(c)&&!c.manual&&!c.tuned&&!c.split&&!c.batch&&foods[c.id].cat!=='own'&&foods[c.id].cat!=='frozen'?'Po tym czasie sprawdź danie.':
  c.mode==='micro'&&c.id!=='micro'?'Potem sprawdź całą porcję.':'';
 speech=[{txt:[title,explain,mode,s.value,note].filter(Boolean).join('. ')}];
 return start+para(explain,'portion')+
 '<div class="setting">'+para(mode)+'<strong>'+esc(s.value)+'</strong></div>'+para(note,'portion')+'</section>'+
 '<div class="dock">'+bt('begin','Zaczynamy','primary')+
 '<div class="tools">'+(!c.split&&!c.batch?minor('edit','manual','Zmień ustawienia'):'')+voiceToggle()+'</div></div>';
}
let autoRead=false;
function voiceToggle(){
 return bt('voice',ic(autoRead?'pause':'sound',25)+(autoRead?'Wycisz':'Czytaj'),'voice'+(autoRead?' on':''),'aria-pressed="'+autoRead+'" aria-label="'+(autoRead?'Wyłącz głos':'Czytaj każdy krok na głos')+'"');
}
function walkNav(action,label,finish=false,help=true){
 const mark=finish?ic('check',28):'';
 return '<div class="dock"><nav class="stepNav" aria-label="Kroki">'+back()+
 bt(action,'<span>'+esc(label)+'</span>'+mark,'primary'+(label.length>8?' long':''))+'</nav>'+
 (help?minor('info:stop','stop','Jak zatrzymać grzanie?','danger'):'')+'</div>';
}
function adjustment(x){
 const dir=x.direction;
 const side=dir>0?'plus':dir<0?'minus':'';
 const name=dir>0?'plus':'minus';
 const label=x.entered?'Zostaw ten czas':x.title;
 const hint=x.entered?'Pokażę, kiedy zatrzymać piec.':side?'Naciskaj '+name+' do tej wartości.':x.weight?x.hint:'Użyj plusa albo minusa.';
 const panel=x.entered?'':movingPanel({...x,key:side||'pm',choice:!side});
 const legend=side||x.entered?'':'<div class="legend"><span>Za dużo? '+ic('minus',26)+'</span><span>Za mało? '+ic('plus',26)+'</span></div>';
 const val=x.weight?'<div class="scaleArt">'+ic('scale',79)+'</div>':'<div class="dialText">'+esc(x.display)+'</div>';
 const voice=label+(x.weight||x.display.includes(':')?'. ':'. '+x.display+'. ')+(side||x.entered?hint:(x.weight?hint+' ':'')+'Na piecu minus zmniejsza, plus zwiększa. '+(x.weight?'Gdy liczba jest właściwa, wybierz Waga się zgadza.':'Gdy wartość się zgadza, wybierz Dalej.'));
 return {body:h(label)+val+para(hint,'hint')+panel+legend,voice};
}
function walk(){
 const {c,n,i}=state,seq=activeFeed(),pic=summary(c,n).pic;
 const x=state.otherKey&&seq[i].grams?{...seq[i],key:'time',title:'Dotknij zegara',hint:'Sprawdź, czy przy liczbie jest „g”.'}:seq[i];
 let more='',body='',voice=x.voice||[x.title,x.hint].filter(Boolean).join('. ');
 if(x.goal){
  body=h(x.title)+'<div class="zoom">'+closeUp(x)+'</div>'+para(settingName[x.display],'where')+
   para(x.hint,'hint')+movingPanel(x);
 }else if(x.key==='pm'){
  const a=adjustment(x);
  body=a.body;voice=a.voice;
 }else if(x.earlyStop){
  const cue=x.title;
  body=h(cue)+(c.manual?para('Po 10 min piec sam przestanie grzać.','detail'):'')+
   '<div class="zoom">'+closeUp(x)+'</div>'+para(x.hint,'hint')+movingPanel(x);
 }else if(x.key){
  body=h(x.title)+'<div class="zoom">'+closeUp(x)+'</div>'+para(x.hint,'hint')+movingPanel(x);
  if(!x.voice&&!x.title.includes('na piecu'))voice='Na piecu. '+voice;
  if(x.grams||x.defGrams)voice=voice.replace('„g”','litera gie')+' Bez tej litery nie włączaj programu.';
  if(x.key==='start'&&x.plain)voice=c.pre?'Dotknij trójkąta tylko wtedy, gdy widać znak nagrzewania i nie ma mocy mikrofal.':'Dotknij trójkąta tylko wtedy, gdy danie jest w środku i nie widać mocy mikrofal.';
 }else body=h(x.title)+actionArt(x,pic)+para(x.hint,'hint');
 if(x.soon){
  const note='Zatrzymaj, '+x.soon+'.';
  body+=para(note,'where');voice+=' '+note;
 }
 if(x.safety){
  const safe=x.meat?'Sam kolor nie wystarczy.':'';
  const temp=typeof x.safety==='number'?x.safety+'°C':x.safety;
  const measurement=x.safety===70?'Cel w środku · 70°C':typeof x.safety==='number'?'W środku co najmniej '+temp:temp;
  body+=para(safe,'detail')+'<div class="measureNote">'+ic('therm',25)+'<span>'+esc(measurement)+'</span></div>';
  voice+=' '+safe+' Sprawdź termometrem. '+measurement+'.';
 }
 if(x.kind==='temperature'&&c.mode!=='grill'&&c.t%10===5){
  const fallback='Brak '+c.t+'°C? Nie włączaj pieca. Sprawdź przepis.';
  body+=para(fallback,'detail');voice+=' '+fallback;
 }
 if(x.art==='done'&&c&&(foods[c.id].cat==='own'||c.id==='micro'||c.id==='other'))more+=optionRow('info:probe','therm','Jak sprawdzić środek?');
 if(x.defGrams||x.weight)more+=optionRow('info:noWeight','help',x.weight?'Nie mogę ustawić wagi':'Nie widzę litery „g”');
 if(x.checkPower)more+=optionRow('info:noPower','help','Nie widzę mocy w watach');
 if(x.kind==='time'&&(!bake(c)||(!x.fallback&&!x.split)))more+=optionRow('info:noTime','help','Nie ma takiego czasu');
 if(x.plain)more+=optionRow('wrong','help',x.goal?'Nie widzę tego znaku':c.pre?'Brak znaku lub widzę W':'Widzę literę W przy liczbie');
 if(x.grams)more+=optionRow(state.otherKey?'info:grams':'otherKey','help','Nie widzę litery „g”');
 if(x.fallback)more+=optionRow('number:dial','time',x.entered?'Zmień czas na wyświetlaczu':'Nie ma '+minText(c.m)+' na piecu');
 if(x.split)more+=optionRow('divide','time','Podziel na krótsze czasy');
 if(x.resume)more+=optionRow('info:stalled','help','Piec nie odlicza czasu');
 if(x.extra)more+=optionRow('extra','time',bake(c)?'Piecz dłużej':c.mode==='micro'?'Grzej dłużej':'Rozmrażaj dłużej');
 if(x.batch)more+=optionRow('batch','repeat','Kolejna porcja');
 const label=x.grams||x.defGrams?'Widzę „g”':x.weight?'Waga się zgadza':x.button||'Dalej',next=x.end?x.advance||'home':'next:'+i;
 speech=[{txt:voice}];
 return '<div class="progress"><div style="width:'+(100*(i+1)/seq.length)+'%"></div></div>'+
 '<div class="count">Krok '+(i+1)+' z '+seq.length+'</div>'+
 '<div class="step'+(x.goal?' modeGoal':'')+'">'+body+'</div>'+
 (more?'<div class="assist">'+more+'</div>':'')+walkNav(next,label,x.end&&!x.advance,!x.earlyStop);
}
function rescue(){
 const bad=state.wrong;
 const title=bad?'Nie włączaj pieca':'Jak zatrzymać grzanie?';
 const subtitle=bad?'Sprawdź tryb. Litera W po liczbie oznacza moc mikrofal.':'Na piecu, na dole po prawej.';
 const cue=stopCue();
 const check=bad?'Zacznij od nowa dopiero, gdy widać godzinę.':trouble.stop[3];
 speech=[{txt:title+'. '+subtitle+' '+cue.voice+' '+check}];
 return '<div class="step">'+h(title)+para(subtitle,'where')+
 '<div class="zoom">'+closeUp(cue)+'</div>'+para(cue.hint,'hint')+
 movingPanel(cue)+para(check,'detail')+'</div>'+
 '<div class="assist">'+(bad?'':minor('info:smoke','alert','Dym lub ogień','danger'))+'</div>'+
 walkNav(bad?'restart':'home',bad?'Od kroku 1':'Menu',false,false);
}
function changeStep(d){
 if(d<0){history.back();return}
 const i=state.i+d;
 if(i>=activeFeed().length)return;
 go({p:'walk',i,c:state.c,n:state.n});
}
function divide(){
 const part=splitTime(state.c);
 const plan='Najpierw '+part.m+' min. Potem zostanie '+part.remaining+' min.';
 const reset='Przerwij ustawianie przyciskiem pod kluczykiem. Poczekaj, aż wróci godzina.';
 speech=[{txt:'Podziel czas pieczenia. '+plan+' '+reset}];
 return h('Podziel czas pieczenia')+para(plan)+panel('stop')+para(reset)+goBtn('split','Pokaż pierwszy etap')+readBtn();
}
function helpMenu(){
 const cards=ids=>list(ids.map(k=>row('info:'+k,trouble[k][2],trouble[k][0],'',['stop','smoke'].includes(k)?'danger':'')));
 return h('W czym pomóc?')+row('keys','manual','Przyciski pieca')+
 cards(['stop','lock','spin','heat','smoke'])+
 fold('Pieczenie i naczynia',cards(['hard','heatup','empty','top','cookware','unsafe','short','probe','autoWeight','weight','riceThaw']),'dish')+
 fold('Zegar, głos i czyszczenie',cards(['time','stalled','sound','clean']),'time')+
 minor('about','info','O aplikacji i źródła');
}
function listTemperatures(){
 return fold('Temperatury w środku',para('Drób i odgrzewane potrawy · 74°C')+para('Mięso mielone wołowe lub wieprzowe i dania z jaj · 71°C')+para('Ryba · 63°C')+para('Schab w całości · cel 70°C, potem odczekaj co najmniej 3 min')+para('Czas i kolor nie dają pewności. Sprawdź termometrem.')+link('safe','Pełna tabela temperatur'),'therm');
}
function helpItem(k){
 const [title,one,icon,two,dest,label]=trouble[k];
 speech=[one,two].filter(Boolean).map((txt,i)=>({txt:i?txt:title+'. '+txt}));
 const destAct=dest==='cat:own'?'own':dest;
 return '<div class="headline">'+h(title)+readBtn()+'</div>'+
  (keys.includes(icon)&&!['time','heatup','empty','combo','weight','short'].includes(k)?panel(icon):'<div class="helpIcon">'+ic(icon,55)+'</div>')+
  para(one,'lead')+para(two)+(k==='probe'?listTemperatures():'')+(k==='stop'?row('info:smoke','alert','Dym lub ogień','','danger'):'')+
  (dest?goBtn(destAct,label):'')+(trail[trail.length-1]?.p==='walk'?minor('back','back','Wróć do instrukcji'):'');
}
function keyView(k){
 const i=keys.indexOf(k);
 const names=['Mikrofalówka','Pieczenie','Pieczenie z mikrofalami','Rozmroź','AUTO','Nagrzej','Zegar','Ustaw','Start','Minus','Plus','Stop'];
 const draw=j=>'<div class="keygrid">'+keys.slice(j,j+6).map((id,pos)=>bt('key:'+id,ic(id,42)+esc(names[j+pos]),id===k?'sel':'')).join('')+'</div>';
 const to={sun:'food:fan',micro:'cat:warm',def:'cat:def',auto:'auto',combo:'recipe:combo',hot:'info:heatup',time:'info:time',stop:'info:lock'};
 const title=i<0?'Który przycisk?':keynames[i];
 speech=[{txt:title+'. '+(i<0?'Wybierz znak z lewej lub prawej strony pieca.':keyinfo[i])}];
 return '<div class="headline">'+h(title)+readBtn()+'</div>'+(i<0?'':panel(k)+para(keyinfo[i],'lead')+(to[k]?minor(to[k],k,k==='stop'?'Blokada':k==='combo'?'Ustaw tryb z mikrofalami':'Pokaż więcej'):''))+
 (i<0?sub('Po lewej')+draw(0)+sub('Po prawej')+draw(6):minor('back','back','Inne przyciski'));
}
function about(){
 return h('Mój piekarnik')+para('Amica AMMB44E2GCW X-TYPE • 1103167')+panel('')+
 para('Poradnik pokazuje, co nacisnąć. Telefon nie włącza ani nie wyłącza grzania.')+
 para('Czasy są orientacyjne. Sprawdź wielkość porcji. Przy mrożonkach stosuj wskazówki z opakowania.')+
 para('Wersja 14','caption')+para(ready?'Aplikacja zapisana do użycia bez internetu.':'Połącz telefon z internetem, aby zapisać aplikację.','note')+minor('update','repeat','Sprawdź aktualizację')+minor('info:sound','sound','Nie słyszę głosu')+
 fold('Model i źródła',para('Ostatnie wybory i zapisane dania są na tym urządzeniu.')+
 link('pan','Karta produktu Amica')+link('product','Opis modelu Amica')+link('am','Instrukcja Amica · 2018')+link('am2','Instrukcja Amica · 2026')+link('conversion','Przeliczanie temperatury')+
 para('Góra–dół na termoobieg to orientacyjnie 20°C mniej. Pierwszeństwo ma przepis na termoobieg.')+
 para('W programach AUTO z nagrzewaniem instrukcja nie określa, kiedy włożyć jedzenie. Dla tych programów pokazujemy pieczenie bez AUTO.')+
 para('W AUTO instrukcja z 2018 r. pokazuje strzałki, a z 2026 r. zegar. Przed startem sprawdź gramy.')+
 para('Czasy dla dań wskazują moment pierwszej kontroli. Zależą od grubości i wielkości porcji. Instrukcja nie podaje wszystkich dostępnych odstępów czasu i temperatury.')+
 para('Przy odgrzewaniu sprawdź kilka miejsc. Jedzenie odgrzewaj tylko raz. Przy zbyt chłodnym środku od razu grzej dalej.')+
 link('checks','Jak sprawdzić potrawę')+link('safe','Temperatury w środku potraw')+link('warm','Odgrzewanie')+link('rice','Ryż i mięso po ugotowaniu')+link('deff','Rozmrażanie')+link('gis','Główny Inspektorat Sanitarny')+
 '<a href="OFL.txt">Licencja kroju pisma</a>')+
 fold('Ustawienia potraw',Object.values(foods).filter(f=>f.ref&&f.ref!=='deff'&&f.ref!=='warm'&&(f.ref!=='am'||f.cat==='cake')&&sources[f.ref]).map(f=>link(f.ref,f.name)).join(''));
}
// Voice is opt-in. Chunking at each setting lets the reader follow the visible highlight.
function updateVoice(){const v=$('.voice');if(v&&['guide','walk','rescue'].includes(state.p))v.outerHTML=voiceToggle()}
function readState(on){
 const btn=$('.read');
 if(btn){btn.innerHTML=ic(on?'pause':'sound',26)+(on?'Wycisz':'Czytaj');btn.setAttribute('aria-label',on?'Przerwij czytanie':'Czytaj na głos')}
}
function clearVoice(){
 document.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));
 if(utter){utter=null;window.speechSynthesis?.cancel()}
 readState(false);
}
function speak(){
 if(utter){clearVoice();return}
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance){autoRead=false;updateVoice();msg('Brak odczytu. Włącz polski głos w telefonie.');return}
 const pl=(synth.getVoices?.()||[]).filter(v=>/^pl/i.test(v.lang));
 const queue=speech.slice();
 function play(){
  document.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));
  if(!queue.length){utter=null;readState(false);return}
  const {txt}=queue.shift();
  const u=utter=new window.SpeechSynthesisUtterance(spoken(txt.replaceAll(' · ','. ')));
  if(pl.length)u.voice=pl.find(v=>v.localService)||pl[0];
  u.lang='pl-PL';u.rate=.84;
  u.onend=()=>{if(utter===u)play()};
  u.onerror=()=>{if(utter===u){autoRead=false;updateVoice();clearVoice();msg('Sprawdź polski głos w ustawieniach telefonu.')}};
  synth.speak(u);
 }
 readState(true);play();
}
function render(){
 switch(state.p){
 case 'home':return home();
 case 'bake':return bakeMenu();
 case 'cat':return choices(state.k);

 case 'saved':return savedView();
 case 'auto':return autoMenu();
 case 'modes':return chooseScreen();
 case 'edit':return editView(state.c);
 case 'dial':return dialView();
 case 'portions':return choices('portions');
 case 'guide':return intro();
 case 'walk':return walk();
 case 'rescue':return rescue();
 case 'divide':return divide();
 case 'keys':return keyView(state.k);
 case 'info':return helpItem(state.k);
 case 'about':return about();
 case 'help':return helpMenu();
 default:return home();
 }
}
const instruction=()=>['guide','divide','walk','rescue','dial'].includes(state.p);
function releaseWake(){if(wake){wake.release().catch(()=>{});wake=null}}
async function keepAwake(){
 if(wake||!navigator.wakeLock||document.hidden||!instruction())return;
 try{const req=await navigator.wakeLock.request('screen');
  if(wake||!instruction()){req.release().catch(()=>{});return}
  wake=req;req.addEventListener('release',()=>{if(wake===req)wake=null});
 }catch{}
}
function show(keep=false){
 clearVoice();speech=[];$('#status').textContent='';
 const screen=render();
 app.innerHTML=topBar()+'<main class="view-'+state.p+'">'+screen+'</main>';
 if((['guide','walk','rescue','divide'].includes(state.p)||state.p==='info'&&trail[trail.length-1]?.p==='walk')&&autoRead)speak();
 if(!keep){
  $('#statusValue').textContent='';
  $('h1')?.focus({preventScroll:true});
  window.scrollTo(0,state.scroll||0);
 }
 if(instruction())keepAwake();else releaseWake();
}
const marker=()=>({piec4:true,depth:trail.length});
function go(next){
 state.scroll=window.scrollY||0;
 state.open=Array.from(document.querySelectorAll('details')).map(x=>x.open);
 trail.push(state);state=next;history.pushState(marker(),'');show();
}
function restore(){
 const old=trail.pop();
 if(!old){start();return}
 if(old.p==='modes'&&!old.replace&&state.p==='edit')old.current={...state.c};
 if(old.p==='modes'&&old.base&&old.fromGrid&&!old.replace&&old.current&&!isCombi(old.current)){
  // A corrected non-combined recipe must not go back to the microwave sub-menu.
  const grid=trail[trail.length-1];
  if(grid?.p==='modes')grid.current=old.current;
  history.back();return;
 }
 state=old;show();
 document.querySelectorAll('details').forEach((el,i)=>{if(state.open?.[i])el.open=true});
 window.scrollTo(0,state.scroll||0);
}
function start(){state={p:'home'};trail=[];history.replaceState(marker(),'');show()}
function openSaved(c){
 // Old default for bread was a guessed 30 seconds. Only carry over user choices.
 if(oldBread(c))return chosen(c.id);
 guide(c);
}
function guide(c){
 remember(c);go({p:'guide',c:{...c}});
}
function chosen(id){
 const c=getConfig(id);
 if(c.mode==='def'&&!weight(c)){
  // D03 has no weight-based time estimate. Let the user enter a known duration.
  go({p:'edit',c:{...c,m:0}});return;
 }
 if(validConfig(c))guide(c);else go({p:'edit',c});
}
function dispatch(action){
 const [a,k]=action.split(':'),{c,p,i}=state;
 switch(a){
 case 'home':if(trail.length&&history.go&&(!history.length||history.length>trail.length)){returningHome=true;history.go(-trail.length)}else start();break;
 case 'back':if(p==='edit'&&!state.field&&state.change){delete state.change;show(true);break}if(p==='walk'){changeStep(-1);break}if(trail.length)history.back();else start();break;
 case 'speak':speak();break;
 case 'otherKey':if(p==='walk'&&activeFeed()[i].grams)go({p:'walk',c,n:state.n,i,otherKey:true});break;
 case 'wrong':if(p==='walk'&&activeFeed()[i].plain)go({p:'rescue',wrong:true,c});break;
 case 'restart':if(p==='rescue'&&state.wrong)go({p:'walk',c,i:0});break;
 case 'info':if(k==='stop'&&p==='walk')go({p:'rescue'});else go({p:'info',k});break;
 case 'clear':state.q='';state.scroll=0;show();break;
 case 'cat':case 'about':case 'bake':case 'portions':case 'keys':case 'help':go({p:a,k});break;
 case 'auto':if(!k)go({p:'auto'});else go({p:'guide',n:Number(k)});break;
 case 'food':chosen(k);break;
 case 'quick':{
  if(p!=='guide'||!state.n||autoAlternative[state.n][0]!==action)break;
  const dish=getConfig(k);
  if(validConfig(dish)){remember(dish);go({p:'walk',c:dish,i:0})}
  break;
 }
 case 'recipe':{const [key,deg,mins]=k.split(',');selectRecipe(key,+deg||0,+mins||0);break}
 case 'begin':if(p==='guide'&&(!state.n||!programData(state.n).pre))go({p:'walk',c,n:state.n,i:0});break;
 case 'voice':autoRead=!autoRead;updateVoice();if(autoRead)speak();else clearVoice();break;
 case 'next':if(p==='walk'&&i===Number(k))changeStep(1);break;
 case 'group':state.group=+k;show(true);break;
 case 'own':go({p:'modes'});break;
 case 'remode':if(p==='edit')go({p:'modes',current:{...c},replace:true});break;
 case 'customTemp':openPicker('temp');break;
 case 'adjust':case 'jump':updatePicker(a,k);break;
 case 'mode':chooseMode(k);break;
 case 'base':chooseMode('combo',k);break;
 case 'preset':{
  const [id,t,m]=k.split(',');
  const preset={...getConfig(id),t:+t,m:+m};
  if(validConfig(preset))go({p:'edit',c:preset});
  break;
 }
 case 'key':if(state.k){state.k=k;state.scroll=0;show()}else go({p:'keys',k});break;
 case 'saved':if(k===undefined){go({p:a});break}if(fav[k])openSaved(fav[k]);break;
 case 'recent':if(latestFoods[k])openSaved(latestFoods[k]);break;
 case 'heart':{
  const idx=favIndex(c);if(idx<0)fav.unshift(preserveEdits(c));else fav.splice(idx,1);
  const kept=save('fav6',fav);
  const el=$('[data-do="heart"]');
  if(el)el.outerHTML=heartButton(c);
  msg(kept?idx<0?'Zapisano w „Moje dania”':'Usunięto z „Moje dania”':'Zmiana tylko do zamknięcia aplikacji.');
  break;
 }
 case 'divide':go({...state,p:a,scroll:0});break;
 case 'split':guide(splitTime(c));break;
 case 'another':guide(followingPart(c));break;
 case 'batch':{const fresh={...c,batch:true,pre:false};delete fresh.dial;guide(fresh);break}
 case 'extra':{
  const next=bake(c)?{...c,subsequent:false,split:false,remaining:0,m:0,manual:false,extra:true,pre:false}:{...c,m:0,repeatHeat:true};
  delete next.dial;go({p:'edit',c:next});break;
 }
 case 'edit':go({p:'edit',c:{...c}});break;
 case 'temp':case 'power':case 'mins':case 'secs':case 'manual':case 'pre':editChange(a,k);break;
 case 'change':if(p==='edit'&&!state.field){state.change=k;show(true)}break;
 case 'number':if(['mins','secs','dial'].includes(k))openPicker(k);break;
 case 'confirmDial':if(p==='dial')acceptPicker();break;
 case 'apply':apply();break;
 case 'update':checkUpdate(true);break;
 }
}
let lastTap=null,returningHome=false;
document.addEventListener('click',e=>{
 const el=e.target.closest('button[data-do]');if(!el||el.disabled)return;
 const action=el.dataset.do;
 // Guard against accidental taps in the same spot after a screen changes.
 // Repeated adjustments may be deliberate. Guard the next screen after each tap.
 if(e.isTrusted&&e.detail>0){
  const now=Date.now();
  if(!/^(adjust:|jump:)/.test(action)&&lastTap&&now-lastTap.time<380&&Math.hypot(e.clientX-lastTap.x,e.clientY-lastTap.y)<36)return;
  lastTap={time:now,x:e.clientX,y:e.clientY};
 }
 dispatch(action);
});
document.addEventListener('input',e=>{
 if(e.target.id!=='q')return;
 filterMenu(e.target.value);
});
document.addEventListener('keydown',e=>{
 if(e.target.id==='q'&&e.key==='Enter'){e.preventDefault();e.target.blur()}
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',e=>{
 if(e?.state?.piec4&&e.state.depth===0&&(trail.length!==1||returningHome))start();
 else {
  // A mode correction can return from the second (combined mode) chooser.
  if(e?.state?.piec4&&e.state.depth>=0&&e.state.depth<trail.length-1)trail.length=e.state.depth+1;
  restore();
 }
 returningHome=false;refreshHome();
});
window.addEventListener('pagehide',()=>{clearVoice();releaseWake()});
let updateReady=false,checking=false,lastCheck=0;
async function checkUpdate(manual=false){
 if(manual&&updateReady){location.reload();return}
 if(!navigator.serviceWorker||navigator.onLine===false){if(manual)msg('Połącz telefon z internetem.');return}
 if(checking||!manual&&Date.now()-lastCheck<900000)return;
 checking=true;lastCheck=Date.now();
 try{
  const r=await navigator.serviceWorker.getRegistration();
  if(!r)throw Error();
  await r.update();
  if(manual)msg(r.installing||r.waiting?'Pobieranie zmian. Otwórz ponownie po chwili.':'Sprawdzono wersję.');
 }catch{if(manual)msg('Nie udało się sprawdzić. Spróbuj przy połączeniu z internetem.')}
 finally{checking=false}
}
function refreshHome(){
 if(updateReady&&state.p==='home'&&!document.hidden)location.reload();
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){keepAwake();refreshHome();checkUpdate()}
});
if(document.querySelector('link[rel=manifest]')&&'serviceWorker' in navigator&&location.protocol==='https:'){
 const sw=navigator.serviceWorker,previous=sw.controller;
 sw.addEventListener('controllerchange',()=>{
  if(!previous)return;
  updateReady=true;refreshHome();
 });
 sw.register('./sw.js',{updateViaCache:'none'}).then(()=>sw.ready).then(reg=>{
  ready=!!reg.active;
  if(state.p==='about')show(true);
 }).catch(()=>{ready=false});
}
start();
