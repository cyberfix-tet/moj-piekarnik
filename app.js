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
 if(!c||typeof c.id!=='string'||!owns(foods,c.id)||c.mode!==foods[c.id].mode||!Number.isInteger(c.m)||!Number.isInteger(c.t))return false;
 if(c.pre&&c.mode!=='fan'||c.extra||c.batch||c.split||c.repeatHeat||c.manual&&!bake(c))return false;
 if(bake(c)){const [, ,lo,hi,max]=modes[c.mode];return c.m>=1&&c.m<=max&&c.t>=lo&&c.t<=hi&&(!c.manual||c.m===10)}
 if(c.mode==='def')return c.t===foods[c.id].t&&(weight(c)?c.m===0:c.m>0&&c.m<=5400);
 return [100,300,450,700,900].includes(c.t)&&c.m>0&&c.m<=(c.t===900?1800:5400);
}
const validList=a=>Array.isArray(a)?a.filter(validConfig):[];
let fav=validList(safeget('fav6',importSaved()));
let latestFoods=validList(safeget('recent6',[]));
const bt=(act,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-do="'+esc(act)+'" '+attrs+'>'+body+'</button>';
const h=t=>'<h1 tabindex="-1">'+esc(t)+'</h1>';
const para=(t,cls='')=>t?'<p class="'+cls+'">'+esc(t)+'</p>':'';
const sub=t=>'<h2>'+esc(t)+'</h2>';
const link=(ref,name)=>'<a href="'+esc(sources[ref])+'" target="_blank" rel="noopener noreferrer">'+esc(name)+' ↗</a>';
const msg=t=>{clearTimeout(timer);$('#status').textContent=t;timer=setTimeout(()=>$('#status').textContent='',3800)};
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

let state={p:'home'},trail=[],timer,ready=false,wake=null;
let counts=safeget('kitchen.counts',{}),speech=[],utter=null;
if(typeof counts!=='object'||Array.isArray(counts))counts={};
const activeFeed=()=>state.n?autoSheet(state.n):sheet(state.c);
const groupIds=cat=>Object.keys(foods).filter(id=>foods[id].cat===cat);
const titleOf=s=>s.n?programs[s.n-1]:foods[s.c.id].name;
const row=(act,pic,name,subtext='',cls='')=>bt(act,
 (pic?'<span class="pic">'+photo(pic)+'</span>':'')+'<span class="copy">'+esc(name)+(subtext?'<small>'+esc(subtext)+'</small>':'')+'</span>'+ic('next',22),'row '+cls);
const minor=(act,k,name,cls='')=>bt(act,(k?ic(k,25):'')+esc(name),'minor '+cls);
const goBtn=(act,t)=>bt(act,esc(t)+ic('arrow',28),'primary');
const fold=(name,body,icon='')=>'<details><summary>'+(icon?ic(icon,26):'')+'<span>'+esc(name)+'</span>'+ic('down',21)+'</summary>'+body+'</details>';
const list=rows=>'<div class="list">'+rows.join('')+'</div>';
const problem=()=>minor('info:stop','stop','Jak przerwać?','danger');
const back=()=>minor('back','back','Wróć','back');
const topBar=()=>'<header>'+(state.p==='home'?'<div class="brand">'+ic('brand',38)+'Mój piekarnik</div>'+minor('search','search','Szukaj'):
 (state.p==='focus'?minor('dismiss','back','Cała lista'):back())+minor('home','home','Menu'))+'</header>';
const readBtn=()=>bt('speak',ic('sound',26)+'Czytaj','read','aria-label="Czytaj na głos"');
const entry=(id,context=false)=>{
 const f=foods[id],prefix=context?(f.cat==='def'?'Rozmroź • ':f.cat==='warm'&&id!=='micro'?'Podgrzej • ':''):'';
 return row('food:'+id,f.pic,prefix+f.name,f.detail);
};
const autoRow=n=>{const a=programData(n);return row('auto:'+n,a.pic,a.title,a.code)};
const favIndex=c=>fav.findIndex(x=>['id','t','m','pre','manual'].every(k=>x[k]===c[k]));
function brief(c){
 if(weight(c))return target(c)+' • '+duration(c);
 if(c.manual)return target(c)+' • ręczne zatrzymanie';
 if(!bake(c))return target(c)+' • '+shortTime(c.m);
 if(bake(c)&&c.m<10)return target(c)+' • przerwij po '+c.m+' min';
 return target(c)+' • '+duration(c);
}
const savedRow=(c,i,a)=>row(a+':'+i,foods[c.id].pic,(c.mode==='def'?'Rozmroź • ':c.mode==='micro'&&c.id!=='micro'?'Podgrzej • ':'')+foods[c.id].name,brief(c));
function remember(c){
 if(!validConfig(c))return;
 latestFoods=[{...c},...latestFoods.filter(x=>x.id!==c.id)].slice(0,6);
 save('recent6',latestFoods);
 const v=counts[c.id];
 if(!v||!Number.isFinite(v.n)||Date.now()-v.last>600000)counts[c.id]={n:Math.min(999,(Number(v?.n)||0)+1),last:Date.now()};
 save('kitchen.counts',counts);
}
function home(){
 return '<section class="home">'+h('Co chcesz zrobić?')+
 list([row('food:fan','book','Mam własny przepis','Ustawię stopnie i czas','book'),
 row('bake','babka','Chcę coś upiec','Dobierz ustawienia','cake'),
 row('cat:warm','soup','Podgrzać jedzenie','','warm'),
 row('cat:def','bread','Rozmrozić','','cool')])+
 '<div class="quick">'+minor('auto','auto','Programy AUTO','auto')+minor('help','help','Pomoc')+'</div>'+
 (fav.length||latestFoods.length?minor('saved','heart','Moje dania','mine'):'')+
 '</section>';
}
function bakeMenu(){
 const ids=['meat','cake','meal','fish','veg','bun','frozen'];
 const quick=fav.map((c,i)=>[c,i,'saved']).filter(([c])=>bake(c));
 for(let [i,c] of latestFoods.entries())if(bake(c)&&counts[c.id]?.n>=2&&favIndex(c)<0&&!c.tuned)quick.push([c,i,'recent']);
 return h('Co pieczesz?')+(quick.length?list(quick.slice(0,2).map(args=>savedRow(...args))):'')+
 '<div class="categories">'+ids.map(k=>bt('cat:'+k,photo(cats[k][1])+'<span>'+esc(cats[k][0])+'</span>','category '+k)).join('')+
 bt('search',ic('search',36)+'Szukaj','category find')+'</div>';
}
const groups={
 meat:[['Kurczak i indyk','breast thigh leg whole wing nuggets turkey'],['Wieprzowina','loin bigloin neck chop ribs tenderloin ham saus'],['Wołowina','balls loafmeat beef']],
 cake:[['Pierniki','cookie ginger'],['Ciasta','babka sponge pie cheese muffin nuts tart cherry brown lemon banana'],['Ciastka i inne wypieki','biscuit oats cinn meringue apple crumble']],
 veg:[['Ziemniaki i frytki','potato chips sweet'],['Pozostałe warzywa','carrot broc cauli pumpkin pumpkin2 zucchini pepper beet asparagus tomato mush aub']]
};
function choices(k){
 const ids=groupIds(k);
 let t=({warm:'Co podgrzać?',def:'Co rozmrozić?',meat:'Jakie mięso?',cake:'Co upiec?',fish:'Jaka ryba?'})[k]||cats[k][0];
 const frequent=ids.filter(id=>!['micro','deftime'].includes(id)&&(counts[id]?.n>=2||fav.some(c=>c.id===id)));
 const first=ids.length>6?frequent.sort((a,b)=>(counts[b]?.n||0)-(counts[a]?.n||0)).slice(0,2):[];
 const head=first.length&&ids.length>6?sub('Często wybierane')+list(first.map(id=>entry(id))):'';
 const sections=groups[k];
 const remaining=items=>items.filter(id=>!first.includes(id)).map(id=>entry(id));
 const content=sections?sections.map(([title,items])=>{
  const rows=remaining(items.split(' '));return rows.length?sub(title)+list(rows):'';
 }).join(''):(first.length?sub('Pozostałe'):'')+list(remaining(ids));
 return h(t)+(k==='warm'?para('Gotowe jedzenie z lodówki.','caption'):k==='fish'?para('Świeża lub całkiem rozmrożona.','caption'):'')+
 (ids.length>6?minor('search','search','Szukaj po nazwie','searchlink'):'')+head+content+
 (k==='def'?minor('info:weight','help','Nie znam wagi'):'');
}
function savedView(){
 const other=latestFoods.map((c,i)=>favIndex(c)===-1?savedRow(c,i,'recent'):'').filter(Boolean);
 return h('Moje dania')+(fav.length?sub('Zapisane')+list(fav.map((c,i)=>savedRow(c,i,'saved'))):'')+
 (other.length?sub('Ostatnio wybrane')+list(other):'')+(!other.length&&!fav.length?para('Przy daniu otwórz „Więcej opcji i pomoc”, żeby je zapisać.'):'');
}
function autoMenu(){
 return h('Programy AUTO')+para('Zważ jedzenie bez naczynia.','caption')+
 list(programs.map((_,i)=>autoRow(i+1)))+minor('info:autoWeight','help','Nie znam wagi');
}
const norm=v=>v.toLowerCase().replaceAll('ł','l').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/ +/g,' ').trim();
const stem=t=>t.length>=5?t.replace(/(ami|ego|ow|em|ie|a|u|i|y|e|o)$/,''):t;
const tokens=t=>norm(t).split(' ').filter(x=>x&&!['z','a','na','w','do','chce','upiec','zrobic','piec','i','pieca','jak','przygotowac','piekarnika','prosze','mam','ile','minut','stopni','dobre','mi','co','sie','jest','ustawic','zrob','dlugo'].includes(x)).map(stem);
function searchResults(q){
 const raw=norm(q),compact=raw.replaceAll(' ','');
 const code=compact.match(/^(?:auto)?p?0?([1-9]|1[0-3])$/);
 if(code)return autoRow(+code[1]);
 if(/^d0?[1-3]$/.test(compact))return entry(['defmeat','defveg','deftime'][+compact.slice(-1)-1],true);
 if(!raw)return list(['cookie','breast','loin','neck','soup'].map(id=>entry(id,true)));
 for(let [pattern,k] of [[/dym|ogien/,'smoke'],[/blok|klucz/,'lock'],[/przerw|^stop$|wylacz|zatrzym/,'stop'],[/gorai?dol/,'top'],[/nagrz|rozgrz/,'heatup'],[/kreci|obraca/,'spin'],[/tward/,'hard'],[/zegar|godzin|0000/,'time'],[/niegrzej/,'heat']]){
  if(pattern.test(compact))return row('info:'+k,trouble[k][2],trouble[k][0]);
 }
 if(/^(?:czas|recznie|bez czasu|bez zegara)$/.test(raw))return row('info:short','stop','Zatrzymam ręcznie')+row('food:fan','book','Mam własny przepis');
 if(/przycisk|znak|symbol/.test(raw))return row('keys','manual','Przyciski pieca');
 const settings=raw.match(/^(\d{2,3}) *(stopni[a-z]*|c|w|wat[a-z]*) +(\d{1,3}) *(min[a-z]*|sek[a-z]*)$/);
 if(settings){
  const [,v,u,d,unit]=settings,id=u.startsWith('w')?'micro':'fan';
  const c={...getConfig(id),t:+v,m:id==='micro'&&unit.startsWith('min')?60*d:+d};
  if(validConfig(c)&&!(id==='fan'&&unit.startsWith('sek'))&&c.t%5===0&&c.m%(id==='fan'?1:5)===0)
   return row('preset:'+id+','+c.t+','+c.m,id,modes[c.mode][0],brief(c)+' • sprawdź ustawienia');
  return entry(id);
 }
 if(/^(moj przepis|pieczenie|wlasny przepis|mam wlasny przepis|przepis|stopni|termoobieg|\d+ *(?:stopni|c))$/.test(raw))return entry('fan');
 const words=tokens(raw),auto=/auto|program/.test(raw);
 if(auto){
  const asked=words.filter(w=>!/^aut|^program/.test(w));
  const hits=programs.map((t,i)=>asked.every(w=>norm(t).includes(w))?autoRow(i+1):'').filter(Boolean);
  return hits.length?list(hits):row('auto','auto','Pokaż programy AUTO');
 }
 if(/zup|rosol|pomidorow/.test(raw)&&!/rozmro/.test(raw))return entry('soup',true);
 if(/^(sos|obiad|gotowy obiad)$/.test(raw))return entry(raw==='sos'?'sauce':'dinner',true);
 if(/^(mikrofal\w*|waty)$/.test(raw))return entry('micro')+row('cat:warm','soup','Podgrzej jedzenie');
 if(/podgrz|odgrz|zagrz|mikrofal|waty/.test(raw)){
  if(/zup|rosol|pomidorow/.test(raw))return entry('soup',true);
  if(/gulasz|sos/.test(raw))return entry('sauce',true);
  if(/warzyw|ziemniak/.test(raw))return entry('vegheat',true);
  if(/obiad|kotlet|kurcz|schab|mies/.test(raw))return entry('dinner',true);
  return list(groupIds('warm').map(id=>entry(id,true)));
 }
 if(/rozmro/.test(raw)){
  if(/mies|schab|kurcz|indyk|wieprz/.test(raw))return entry('defmeat',true);
  if(/warzyw/.test(raw))return entry('defveg',true);
  if(/chleb|bul|pieczy/.test(raw))return entry('defbread',true);
  return list(groupIds('def').map(id=>entry(id,true)));
 }
 if(/schab/.test(raw)&&!/kotlet/.test(raw)){
  const grams=raw.match(/\d+(?: +\d+)? *(kg|g)\b/);
  if(/poltora/.test(raw))return entry('bigloin');
  if(grams){
   const g=Number(grams[0].replace(/[a-z]/g,'').trim().replace(' ','.'))*(grams[1]==='kg'?1000:1);
   if(g===1500)return entry('bigloin');
   if(g===1000)return entry('loin');
   return para('Brak ustawień dla tej wagi.')+row('food:fan','book','Mam własny przepis');
  }
 }
 if(/pierni/.test(raw))return list((/duz|keks|ciasto/.test(raw)?['ginger','cookie']:['cookie','ginger']).map(id=>entry(id)));
 if(/caly |w calosci|calego/.test(raw)&&/kurcz/.test(raw))return entry('whole');
 if(/piers.*kurcz|kurcz.*piers|filet.*kurcz/.test(raw))return entry('breast');
 if(/^(?:kurczak|kurczaka|kurcz|kurcze|kurczaki)$/.test(raw))return list(['whole','breast','thigh','leg','wing'].map(id=>entry(id)));
 if(/fryt/.test(raw))return list((/mroz/.test(raw)?['fries','chips']:['chips','fries']).map(id=>entry(id)));
 if(/pizz/.test(raw))return list((/mroz/.test(raw)?['pizza','thin']:['thin','pizza']).map(id=>entry(id)));
 const terms=words.filter(x=>!/^pieczo|^kilogram|^kg$|^\d+$/.test(x));
 const ranked=Object.values(foods).filter(f=>!['def','warm'].includes(f.cat)).map(f=>{
  const pool=[f.name,f.kw,cats[f.cat][0],f.detail].map(x=>norm(x));
  const scores=terms.map(w=>Math.max(...pool.map((s,i)=>s.includes(w)?[11,7,5,2][i]:0)));
  return [f.id,scores.every(Boolean)?scores.reduce((a,b)=>a+b,0):0]
 }).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 if(ranked.length)return list(ranked.map(([id])=>entry(id)));
 return para('Spróbuj jednego słowa.')+row('bake','babka','Wybierz z obrazków')+row('food:fan','book','Mam własny przepis');
}
function searchPage(){
 return h('Czego szukasz?')+'<label class="input">'+ic('search',26)+'<input type="search" enterkeyhint="done" id="q" aria-label="Szukaj" placeholder="Np. pierniki, schab" value="'+esc(state.q)+'" maxlength="70"></label><div id="results">'+searchResults(state.q||'')+'</div>';
}
const range=(start,end,step=1)=>Array.from({length:Math.floor((end-start)/step)+1},(_,i)=>start+i*step);
const pick=(id,label,items,val,format=String)=>'<label class="picker">'+esc(label)+'<select id="'+id+'">'+items.map(n=>'<option value="'+n+'" '+(n===val?'selected':'')+'>'+esc(format(n))+'</option>').join('')+'</select></label>';
const opt=(a,k,title,active)=>bt(a+':'+k,esc(title),active?'sel':'','aria-pressed="'+!!active+'"');
function ownAlternatives(){
 return list([row('info:top','book','W przepisie mam góra–dół'),row('food:micro','micro','Mikrofale','Moc w watach'),row('auto','auto','Programy AUTO','Znam wagę jedzenia'),
 ...['lower','topfan','grill','deftime'].map(id=>entry(id,true)),row('info:combo','combo','Pieczenie z mikrofalami')]);
}
function editView(c){
 const f=foods[c.id],b=bake(c),[name,,lo,hi,max]=modes[c.mode],gr=c.mode==='grill',own=f.cat==='own',fr=f.cat==='frozen',byTime=c.mode==='def';
 const heading=c.extra?'Ile dopiec?':c.id==='fan'?'Mam własny przepis':byTime?'Czas rozmrażania':f.name;
 const title=c.extra?brief({...c,m:10}).split(' • ')[0]+' • piec jest gorący':fr?'Odczytaj stopnie i czas dla termoobiegu z opakowania.':own?name:byTime?'Podaj czas dla rozmrażania.':name;
 let html=h(heading)+(own&&!c.extra?'<div class="modeChoice">'+ic(c.mode,36)+'<strong>'+esc(title)+'</strong>'+minor('modes','down','Inny tryb')+'</div>':para(title,'caption'));
 if(!c.extra&&fr&&autoByFood[c.id])html+=row('auto:'+autoByFood[c.id],'auto','Znam wagę • użyję AUTO','Sprawdź na opakowaniu','auto');
 if(b){
  if(!c.extra){
   const values=gr?[1,2,3]:[160,170,180,200];
   html+=sub(gr?'Poziom grilla':'Ile stopni?')+'<div class="options">'+values.map(x=>opt('temp',x,gr?x:x+'°',c.t===x)).join('')+'</div>';
   if(!gr)html+=pick('temp',c.t?'Temperatura':'Inna temperatura',[0,...range(lo,hi,5)],c.t,t=>t?t+'°C':'Wybierz');
  }
  html+=sub('Ile minut?');
  const times=c.extra?[1,2,5,10]:[10,20,30,45,60];
  html+='<div class="options">'+times.map(x=>opt('mins',x,x,c.m===x&&!c.manual)).join('')+'</div>'+
   pick('mins',c.m&&!c.manual?'Czas':'Inny czas',[0,...range(1,max)],c.manual?0:c.m,m=>m?m+' min':'Wybierz');
  if(!c.extra&&!fr)html+=bt('manual',ic(c.manual?'check':'timer',25)+'Zatrzymam ręcznie','toggle '+(c.manual?'sel':''),'aria-pressed="'+!!c.manual+'"');
  if(c.manual||c.m&&c.m<10)html+=para(c.manual?'Ustawisz 10 min. Możesz przerwać wcześniej kwadratem.':'Ustawisz 10 min i przerwiesz po '+c.m+' min.','note');
 }else{
  if(!byTime)html+=sub('Ile watów?')+'<div class="options">'+[100,300,450,700,900].map(x=>opt('temp',x,x,c.t===x)).join('')+'</div>';
  const maxm=c.t===900?30:90;
  html+=sub('Jak długo?')+'<div class="options">'+[30,60,90,120].map(x=>opt('secs',x,clock(x),x===c.m)).join('')+'</div>'+
  '<div class="pair">'+pick('mins','Minuty',range(0,maxm),Math.floor(c.m/60))+pick('secs','Sekundy',range(0,c.m>=maxm*60?0:55,5),c.m%60,pad)+'</div>';
 }
 if(c.mode==='fan'&&!c.extra)html+=bt('pre',ic(c.pre?'check':'hot',26)+(c.pre?'Najpierw nagrzeję piec':'Bez nagrzewania'),'toggle '+(c.pre?'checked':''),'aria-pressed="'+!!c.pre+'"');
 html+='<div role="alert" id="warning"></div>'+goBtn('apply','Pokaż przyciski');

 return html;
}
function stageString(s){
 if(s.icon==='micro')return 'Znajdź cztery fale u góry po lewej i strzałki obok zegara. Dotknij fal i od razu strzałek. '+s.actions[2].text;
 return s.actions.map(x=>x.text).join(' ');
}
const guideIcon=k=>k==='in'?ic('dish',34):ic(k,37);
function stepRow(s,i){
 const extra=s.icon==='hot'||s.icon==='micro';
 const ico='<span class="key '+(extra?'dual':'')+'">'+guideIcon(s.icon)+(extra?ic(s.icon==='hot'?'start':'set',30):'')+'</span>';
 return '<li id="line-'+i+'">'+bt('focus:'+i,'<span class="num">'+(i+1)+'</span>'+ico+'<span class="copy">'+esc(s.title)+'<small>'+esc(s.sub)+'</small></span>'+ic('zoom',20),'step','aria-label="'+esc((i+1)+'. '+s.title+'. '+s.sub+' Powiększ krok')+'"')+'</li>';
}
function readPlan(s){
 const {c,n}=state;
 const source=c&&foods[c.id],favourite=c&&favIndex(c)>=0;
 speech=[{txt:[titleOf(state),s.detail,s.mode].filter(Boolean).join('. ')+'. '+s.caution+' '+s.before},
  ...s.steps.map((item,i)=>({txt:'Krok '+(i+1)+'. '+stageString(item),i})),
  {txt:s.finish+' '+s.safety}];
 let controls='';
 if(c?.remaining)controls+=goBtn('another','Grzanie ustało • dalej');
 if(n)controls+=minor('noGrams','help','Nie widzę wagi');
 if(c&&bake(c)&&c.m>90)controls+=minor('divide','time','Nie mogę ustawić tylu minut');
 if(s.resume)controls+=minor('resume','time','Czas stoi?');
 const addMore=c&&!c.remaining&&!weight(c)?minor('extra','plus',bake(c)?'Dopiecz dłużej':c.mode==='micro'?'Podgrzej dłużej':'Rozmrażaj dłużej'):'';
 const batch=c&&bake(c)&&!c.manual&&!c.extra&&!c.split&&['cake','bun'].includes(source.cat)?minor('batch','repeat','Kolejna porcja • piec gorący'):'';
 const canEdit=c&&!c.split&&!weight(c);
 const alt=c&&!c.tuned&&!c.split&&!c.extra&&autoByFood[c.id];
 const condition=n===4?row('food:whole','whole','Piekę całego kurczaka'):n===5?row('food:cookie','cookie','Piekę pierniczki'):'';
 const moreBody=condition+s.more.map(t=>para(t)).join('')+(s.safety?minor('info:probe','therm','Jak zmierzyć temperaturę?'):'')+
  addMore+batch+(canEdit?minor('edit','manual','Zmień ustawienia'):'')+
  (alt?row('auto:'+alt,'auto','Program '+programData(alt).code,'Gdy znasz wagę potrawy'):'')+
  (n?minor('info:autoWeight','dish','Nie znam wagi'):'')+
  (c&&bake(c)?minor('info:spin','repeat','Talerz się kręci'):'')+
  minor('info:cookware','dish','Jakie naczynie?')+minor('keys','manual','Przyciski pieca')+
  (c&&validConfig(c)?minor('heart','heart',favourite?'Usuń z moich dań':'Zapisz w moich daniach',favourite?'hearted':''):'')+
  minor('help','help','Pomoc')+link('am','Instrukcja Amica')+
  (source?.ref&&source.ref!=='am'&&!c.tuned?link(source.ref,'Wskazówki dla potrawy'):'')+
  (s.safety?link('safe','Temperatura w środku'):'')+(source?.safety===70?link('gis','Zalecenia Sanepidu'):'');
 const modeLine='<div class="readout"><div class="modeIcon">'+ic(s.symbol,46)+'</div><div><span>'+esc(s.mode)+'</span><strong>'+esc(s.setting)+'</strong></div></div>';
 return '<section class="guide"><div class="headline">'+h(titleOf(state))+readBtn()+'</div>'+para(s.detail,'portion')+modeLine+
 '<div class="before">'+para(s.caution,'care')+para(s.before)+'</div>'+
 '<div class="stepsLabel"><b>Na piecu po kolei</b><span>'+ic('zoom',20)+' Powiększ krok</span></div>'+
 '<ol>'+s.steps.map(stepRow).join('')+'</ol>'+
 '<section class="finish">'+ic(s.safety?'therm':'timer',31)+'<div>'+para(s.finish)+para(s.safety,'safe')+'</div></section>'+
 controls+fold('Więcej opcji i pomoc',moreBody)+'</section>';
}
function focusView(s,i){
 const item=s.steps[i];
 const cards=item.actions.map(a=>{
  const isKey=keys.includes(a.key)||a.key==='pm';
  return '<section class="detailAction">'+(isKey?panel(a.key,a.display||''):a.key==='waitHeat'?panel('','hot'):'')+
   (loc[a.key]?para(loc[a.key],'spot'):'')+para(a.text,'instruction')+'</section>';
 }).join('');
 const last=i===s.steps.length-1;
 speech=[{txt:i===0?s.mode+'. '+s.caution+' '+s.before:''},{txt:stageString(item)},{txt:last?s.finish+' '+s.safety:''}].filter(x=>x.txt);
 return '<div class="focus"><div class="headline"><b>Krok '+(i+1)+' z '+s.steps.length+'</b>'+readBtn()+'</div>'+h(item.title)+
 (i===0?para(s.caution+' '+s.before,'note'):'')+cards+
 (last?para(s.finish+' '+s.safety,'note'):'')+
 (state.n&&item.icon==='set'?minor('noGrams','help','Nie widzę wagi'):'')+
 (state.c&&state.c.m>90&&bake(state.c)&&item.icon==='time'?minor('divide','time','Nie mogę ustawić tylu minut'):'')+
 (s.resume&&last?minor('resume','time','Czas stoi'):'')+
 '<div class="stepNav">'+(i?minor('prev','back','Poprzedni'):'')+(last?goBtn('dismiss','Cała lista'):goBtn('next','Dalej'))+'</div></div>';
}
function rescue(page){
 const {c,n}=state;
 const sheetNow=activeFeed();
 let title='',text='',k='',end='';
 if(page==='noGrams'){
  title='Nie widać gramów?';k='time';
  text='Po wybraniu '+programData(n).code+' spróbuj zegara. Gdy pojawi się waga, ustaw ją plusem lub minusem.';
  end=goBtn('back','Wróć do instrukcji')+minor('info:autoWeight','help','Nie mam właściwej wagi');
 }else if(page==='resume'){
  title='Czas stoi';k='start';
  text='W trakcie nagrzewania zaczekaj na sygnał. Po włożeniu potrawy zamknij drzwi.';
  if(!n&&c&&!bake(c)||n&&programData(n).micro)text='Wyjmij łyżkę. Jedzenie zostaje w środku. Zamknij drzwi.';
  text+=' Jeśli nadal widać właściwy program i pozostały czas, a czas stoi, dotknij trójkąta raz.';
  end=goBtn('back','Wróć do instrukcji');
 }else if(page==='divide'){
  const part=splitTime(c);
  title='Podziel czas pieczenia';
  text='Ustaw najpierw '+part.m+' min. Po tym czasie wróć do telefonu. Zostanie jeszcze '+part.remaining+' min.';
  end=goBtn('split','Pokaż pierwszy etap');
 }
 const alert=page==='noGrams'?'Brak właściwej wagi? Przerwij kwadratem.':page==='resume'?'Widzisz samą godzinę lub inny tryb? Nie uruchamiaj pieca.':'';
 speech=[{txt:title+'. '+text+' '+alert}];
 return '<div class="headline">'+h(title)+readBtn()+'</div>'+para(text)+(k?panel(k):'')+para(alert,'care')+end;
}
function helpMenu(){
 const cards=['stop','lock','spin','heat','hard','smoke'];
 const more=Object.entries(trouble).filter(([id])=>!cards.includes(id)).map(([id,t])=>row('info:'+id,t[2],t[0]));
 return h('W czym pomóc?')+row('keys','manual','Przyciski pieca')+
 list(cards.map(k=>row('info:'+k,trouble[k][2],trouble[k][0],'',['stop','smoke'].includes(k)?'danger':'')))+
 fold('Inne pytania',list(more))+minor('about','info','O aplikacji i aktualizacje');
}
function helpItem(k){
 const [title,one,icon,two,dest,label]=trouble[k];
 speech=[{txt:title+'. '+one},{txt:two}];
 const destAct=dest==='cat:own'?'food:fan':dest;
 return '<div class="headline">'+h(title)+readBtn()+'</div>'+
  (keys.includes(icon)&&!['time','heatup','empty','combo','weight','short'].includes(k)?panel(icon):'<div class="helpIcon">'+ic(icon,55)+'</div>')+
  para(one,'lead')+para(two)+(k==='stop'?row('info:smoke','alert','Dym lub ogień','','danger'):'')+
  (dest?goBtn(destAct,label):'')+(k==='stop'&&['guide','focus'].includes(trail[trail.length-1]?.p)?minor('back','back','Wróć do instrukcji'):'');
}
function keyView(k){
 const i=keys.indexOf(k);
 const names=['Mikrofale','Pieczenie','Łączony','Rozmroź','AUTO','Nagrzej','Zegar','Ustaw','Start','Minus','Plus','Stop'];
 const draw=j=>'<div class="keygrid">'+keys.slice(j,j+6).map((id,pos)=>bt('key:'+id,ic(id,42)+esc(names[j+pos]),id===k?'sel':'')).join('')+'</div>';
 const to={sun:'food:fan',micro:'cat:warm',def:'cat:def',auto:'auto',combo:'info:combo',hot:'info:heatup',time:'info:time',stop:'info:lock'};
 const title=i<0?'Który przycisk?':keynames[i];
 speech=[{txt:title+'. '+(i<0?'Wybierz znak z lewej lub prawej strony pieca.':keyinfo[i])}];
 return '<div class="headline">'+h(title)+readBtn()+'</div>'+(i<0?'':panel(k)+para(keyinfo[i],'lead')+(to[k]?minor(to[k],k,k==='stop'?'Blokada':'Pokaż więcej'):''))+
 sub('Po lewej')+draw(0)+sub('Po prawej')+draw(6);
}
function about(){
 return h('Mój piekarnik')+para('Amica AMMB44E2GCW X-TYPE • 1103167')+panel('')+
 para('Poradnik pokazuje, co nacisnąć. Telefon nie włącza ani nie wyłącza grzania.')+
 para('Czasy są orientacyjne. Sprawdź wielkość porcji. Przy mrożonkach stosuj wskazówki z opakowania.')+
 para(ready?'Aplikacja zapisana do użycia bez internetu.':'Otwórz z internetem, aby zapisać aplikację na telefonie.','note')+
 minor('update','repeat','Sprawdź aktualizację')+minor('info:sound','sound','Nie słyszę głosu')+
 fold('Model i źródła',para('Wersja 4. Ostatnie wybory i zapisane dania są na tym urządzeniu.')+
 link('pan','Karta produktu Amica')+link('am','Instrukcja Amica')+link('am2','Drugie wydanie instrukcji')+
 link('safe','Temperatury w środku potraw')+link('warm','Odgrzewanie')+link('deff','Rozmrażanie')+link('gis','Sanepid')+
 '<a href="OFL.txt">Licencja kroju pisma</a>');
}
// Voice is opt-in. Chunking at each setting lets the reader follow the visible highlight.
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
 if(!synth||!window.SpeechSynthesisUtterance){msg('Brak odczytu. Włącz polski głos w telefonie.');return}
 const pl=(synth.getVoices?.()||[]).filter(v=>/^pl/i.test(v.lang));
 const queue=speech.slice();
 function play(){
  document.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));
  if(!queue.length){utter=null;readState(false);return}
  const {txt,i}=queue.shift();
  const u=utter=new window.SpeechSynthesisUtterance(spoken(txt.replaceAll('waty (W)','moc w watach').replaceAll(' · ','. ')));
  if(pl.length)u.voice=pl.find(v=>v.localService)||pl[0];
  u.lang='pl-PL';u.rate=.84;
  if(i!=null||state.p==='guide'){
   const el=$(i!=null?'#line-'+i:queue.length?'.before':'.finish');
   if(el){el.classList.add('speaking');const pos=el.getBoundingClientRect();
    if(pos.bottom>window.innerHeight-76||pos.top<92)el.scrollIntoView({block:'center'})}
  }
  u.onend=()=>{if(utter===u)play()};
  u.onerror=()=>{if(utter===u){clearVoice();msg('Sprawdź polski głos w ustawieniach telefonu.')}};
  synth.speak(u);
 }
 readState(true);play();
}
function render(){
 switch(state.p){
 case 'home':return home();
 case 'bake':return bakeMenu();
 case 'cat':return choices(state.k);
 case 'search':return searchPage();
 case 'saved':return savedView();
 case 'auto':return autoMenu();
 case 'edit':return editView(state.c);
 case 'modes':return h('Co jest w przepisie?')+row('food:fan','fan','Termoobieg','Stopnie i czas')+ownAlternatives();
 case 'guide':return readPlan(activeFeed());
 case 'focus':return focusView(activeFeed(),state.i);
 case 'resume':case 'noGrams':case 'divide':return rescue(state.p);
 case 'keys':return keyView(state.k);
 case 'info':return helpItem(state.k);
 case 'about':return about();
 case 'help':return helpMenu();
 default:return home();
 }
}
const instruction=()=>['guide','focus','resume','noGrams','divide'].includes(state.p);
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
 app.innerHTML=topBar()+'<main class="view-'+state.p+'">'+screen+'</main>'+
 (instruction()?'<footer>'+problem()+'</footer>':'');
 if(!keep){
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
 state=old;show();
 document.querySelectorAll('details').forEach((el,i)=>{if(state.open?.[i])el.open=true});
 window.scrollTo(0,state.scroll||0);
}
function start(){state={p:'home'};trail=[];history.replaceState(marker(),'');show()}
function guide(c){
 remember(c);go({p:'guide',c:{...c}});
}
function chosen(id){
 const c=getConfig(id);
 if(validConfig(c))guide(c);else go({p:'edit',c});
}
function capture(){
 const c=state.c;
 if($('#temp'))c.t=+$('#temp').value;
 if($('#mins')&&!c.manual)c.m=bake(c)?+$('#mins').value:+$('#mins').value*60+(+$('#secs').value);
}
function limitTime(c){
 if(bake(c))return false;
 const max=c.t===900?1800:5400;
 if(c.m<=max)return false;
 c.m=max;return true;
}
function editChange(a,k){
 const c=state.c;
 capture();
 if(a==='manual'){c.manual=!c.manual;if(c.manual){c.beforeManual=c.m;c.m=10}else{c.m=c.beforeManual||0;delete c.beforeManual}}
 if(a==='pre')c.pre=!c.pre;
 if(a==='mins'){c.manual=false;c.m=Number(k)}
 if(a==='secs')c.m=Number(k);
 if(a==='temp')c.t=Number(k);
 const clamped=limitTime(c);
 show(true);
 if(clamped)msg('Maksymalny czas to '+(c.m/60)+' minut.');
}
function apply(){
 const c=state.c;capture();if(c.manual)c.m=10;
 if(!c.t||!c.m||limitTime(c)||!validConfig({...c,extra:false,batch:false,repeatHeat:false})){
  const issue=!c.t?(c.mode==='grill'?'Wybierz poziom grilla.':bake(c)?'Wybierz temperaturę.':'Wybierz moc w watach.'):'Wybierz czas.';
  $('#warning').textContent=issue;
  const el=$(!c.t?(c.mode==='micro'||c.mode==='grill'?'.options button':'#temp'):'#mins');
  el?.focus();return;
 }
 const orig=getConfig(c.id);
 guide({...c,tuned:!!(c.extra||c.repeatHeat||c.manual||c.t!==orig.t||c.m!==orig.m||c.pre!==orig.pre)});
}
function dispatch(action){
 const [a,k]=action.split(':'),{c,p,i}=state;
 switch(a){
 case 'home':if(trail.length&&history.go)history.go(-trail.length);else start();break;
 case 'back':case 'dismiss':if(trail.length)history.back();else start();break;
 case 'speak':speak();break;
 case 'search':go({p:a,q:''});$('#q')?.focus();break;
 case 'cat':case 'info':case 'about':case 'bake':case 'modes':case 'keys':case 'help':go({p:a,k});break;
 case 'auto':if(!k)go({p:'auto'});else go({p:'guide',n:Number(k)});break;
 case 'food':chosen(k);break;
 case 'preset':{
  const [id,t,m]=k.split(',');
  const preset={...getConfig(id),t:+t,m:+m};
  if(validConfig(preset))go({p:'edit',c:preset});
  break;
 }
 case 'key':if(state.k){state.k=k;state.scroll=0;show()}else go({p:'keys',k});break;
 case 'saved':if(k===undefined){go({p:a});break}if(fav[k])guide(fav[k]);break;
 case 'recent':if(latestFoods[k])guide(latestFoods[k]);break;
 case 'heart':{
  const idx=favIndex(c);if(idx<0)fav.unshift({...c});else fav.splice(idx,1);
  const kept=save('fav6',fav);
  const el=$('[data-do="heart"]');
  if(el)el.outerHTML=minor('heart','heart',idx<0?'Usuń z moich dań':'Zapisz w moich daniach',idx<0?'hearted':'');
  msg(kept?idx<0?'Zapisano w „Moje dania”':'Usunięto z „Moje dania”':'Zmiana tylko do zamknięcia aplikacji.');
  break;
 }
 case 'resume':case 'noGrams':case 'divide':go({...state,p:a,scroll:0});break;
 case 'focus':go({...state,p:'focus',i:Number(k),scroll:0});break;
 case 'prev':case 'next':{
  const j=i+(a==='next'?1:-1);
  if(p==='focus'&&j>=0&&j<activeFeed().steps.length){state.i=j;state.scroll=0;show()}break;
 }
 case 'split':guide(splitTime(c));break;
 case 'another':guide(followingPart(c));break;
 case 'batch':guide({...c,batch:true,pre:false});break;
 case 'extra':{
  let next=bake(c)?{...c,subsequent:false,split:false,remaining:0,m:c.id==='beef'&&!c.extra?30:foods[c.id].cat==='meat'?5:2,manual:false,extra:true,pre:false}:{...c,m:30,repeatHeat:true};
  go({p:'edit',c:next});break;
 }
 case 'edit':go({p:'edit',c:{...c}});break;
 case 'temp':case 'mins':case 'secs':case 'manual':case 'pre':editChange(a,k);break;
 case 'apply':apply();break;
 case 'update':checkUpdate(true);break;
 }
}
document.addEventListener('click',e=>{const el=e.target.closest('button[data-do]');if(el)dispatch(el.dataset.do)});
document.addEventListener('input',e=>{if(e.target.id==='q'){state.q=e.target.value;$('#results').innerHTML=searchResults(state.q)}});
document.addEventListener('change',e=>{
 if(state.p!=='edit'||e.target.tagName!=='SELECT')return;
 const id=e.target.id;
 if(id==='mins')state.c.manual=false;
 editChange('select');$('#'+id)?.focus({preventScroll:true});
});
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',e=>{
 if(e?.state?.piec4&&e.state.depth===0)start();
 else restore();
 refreshHome();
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
if('serviceWorker' in navigator&&location.protocol==='https:'){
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
