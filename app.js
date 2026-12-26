'use strict';
const app=$('#app'), safeget=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},
save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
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
let fav=safeget('fav6',importSaved());
const recent=()=>safeget('recent6',[]).filter(v=>owns(foods,v.id));
const bt=(act,body,cls='',attrs='')=>'<button type="button" class="'+cls+'" data-do="'+esc(act)+'" '+attrs+'>'+body+'</button>';
const row=(act,icon,name,sub='',cls='')=>bt(act,'<span class="picture">'+photo(icon)+'</span><span class="left">'+esc(name)+(sub?'<small>'+esc(sub)+'</small>':'')+'</span>'+ic('next',23),'row '+cls);
const h=t=>'<h1 tabindex="-1">'+esc(t)+'</h1>';
const para=(t,cls='')=>t?'<p class="'+cls+'">'+esc(t)+'</p>':'';
const sub=t=>'<h2>'+esc(t)+'</h2>';
const link=(ref,name)=>'<a href="'+esc(sources[ref])+'" target="_blank" rel="noopener noreferrer">'+esc(name)+' ↗</a>';
const msg=t=>{clearTimeout(timer);$('#status').textContent=t;timer=setTimeout(()=>$('#status').textContent='',3800)};
const cta=(act,title,icon='arrow',cls='')=>bt(act,esc(title)+ic(icon,30),'cta '+cls);
const problem=(act='info:stop')=>bt(act,ic('stop',24)+'Jak przerwać?','stoplink');
const repeat=()=>bt('repeat',ic('sound',24)+'Powtórz','link');
const wide=(title,body)=>'<div class="page">'+h(title)+body+'</div>';
function speak(){
 const synth=window.speechSynthesis;
 if(!synth||!window.SpeechSynthesisUtterance){msg('Brak odczytu. Pomoc → Nie słyszę głosu.');return}
 synth.cancel();
 const phrase=narration.replace(/°C/g,' stopni').replace(/(\d+) W\b/g,'$1 watów').replace(/(\d+) min\b/g,(_,x)=>x+' '+(+x===1?'minucie':(+x%10>=2&&+x%10<=4&&(+x%100<12||+x%100>14))?'minuty':'minut')).replace(/(\d+):(\d+)/g,(_,a,b)=>a==='00'?(+b)+' sekund':b==='00'?(+a)+' minut':(+a)+' minut '+(+b)+' sekund').replace(/(\d)–(\d)/g,'$1 do $2').replace(/\bAUTO\b/g,'auto').replaceAll('‹ ›','strzałki');
 const u=utter=new window.SpeechSynthesisUtterance(phrase);
 u.lang='pl-PL';u.rate=.88;
 const pl=synth.getVoices().filter(v=>/^pl/i.test(v.lang));
 if(pl.length)u.voice=pl.find(v=>v.localService)||pl[0];
 u.onerror=e=>{if(utter===u&&!['interrupted','canceled'].includes(e.error))msg('Sprawdź polski głos w telefonie. Pomoc → Nie słyszę głosu.')};
 synth.speak(u);
}
function voiceButton(){return bt('voice',ic('sound',26)+(voice?'Wycisz':'Czytaj'),'voice '+(voice?'on':''),'aria-pressed="'+voice+'"')}
function appHeader(){
 return '<header>'+(state.p==='home'?'<div class="logo">'+ic('brand',39)+'Mój piekarnik</div>':bt('back',ic('back',28)+'Wróć','back'))+voiceButton()+'</header>';
}
function bottom(){
 return '<nav aria-label="Menu">'+[['home','home','Start'],['fav','heart','Zapisane'],['help','help','Pomoc'],['info:stop','stop','Jak przerwać?']].map(([a,i,t])=>bt(a,ic(i,27)+t,(state.p===a?'active ':'')+(i==='stop'?'red':''))).join('')+'</nav>';
}
const category=k=>bt('cat:'+k,photo(cats[k][1])+'<span>'+cats[k][0]+'</span>','tile tile-'+k);
const choices=ids=>'<div class="rows">'+ids.map(id=>{
 const f=foods[id];let name=f.name,detail=f.detail;
 if(state.p!=='cat'||state.k!==f.cat){if(f.cat==='def')name='Rozmroź • '+name;if(f.cat==='warm'&&id!=='micro')name='Podgrzej • '+name}
 return row('food:'+id,f.pic,name,detail)
}).join('')+'</div>';
const quick=(c,i,group)=>row(group+':'+i,foods[c.id].pic,foods[c.id].name,c.t?target(c)+'  ·  '+duration(c):foods[c.id].detail);
const custom=()=>row('cat:own','manual','Znam ustawienia','Stopnie, czas lub ręczne zatrzymanie','blue');
function home(){
 narration='Co przygotowujesz? Wybierz obrazek. Mięso, ciasta i ciastka, warzywa, ryby, pizza i obiad, pieczywo, podgrzej lub rozmroź.';
 return '<div class="homeview">'+h('Co przygotowujesz?')+
 '<div class="lookup">'+bt('search',ic('search',26)+'Znajdź danie','find')+bt('cat:own',ic('manual',26)+'Ustaw ręcznie','own')+'</div>'+
 '<div class="tiles">'+Object.keys(cats).slice(0,8).map(category).join('')+'</div>'+
 '<div class="rows">'+row('cat:frozen','snow','Mrożonki do pieczenia')+row('keys','sun','Co nacisnąć na piecu?')+'</div>'+
 (recent().length?sub('Ostatnio')+'<div class="rows">'+recent().slice(0,2).map((c,i)=>quick(c,i,'recent')).join('')+'</div>':'')+
 bt('about','Amica AMMB44E2GCW X-TYPE '+ic('info',21),'model')+'</div>';
}
function group(k){
 const [title,,hint]=cats[k],ids=Object.keys(foods).filter(id=>foods[id].cat===k);
 narration=title+'. '+hint+'. '+ids.slice(0,5).map(x=>foods[x].name).join('. ')+'.';
 let extra='';
 if(k==='meat'||k==='fish')extra='<div class="pair">'+bt('cat:def',ic('snow',23)+'Zamrożone','soft')+bt('cat:warm',ic('micro',23)+'Już gotowe','soft')+'</div>';
 if(k==='cake')extra=bt('food:fan',ic('therm',23)+'Mam własne stopnie','soft');
 if(k==='own')extra='';
 const filters=k==='meat'?[['Drób',0,7],['Wieprzowina',7,15],['Wołowina',15,18]]:k==='cake'?[['Pierniki',0,2],['Ciasta',1,13],['Ciastka',13,17]]:[];
 const shown=state.filter?ids.slice(state.filter[0],state.filter[1]):ids;
 if(k==='cake'&&state.filter?.[0]===13)shown.unshift('cookie');
 const bar=filters.length?'<div class="filter">'+[['Wszystko',0,0],...filters].map(([label,a,b])=>bt('filter:'+a+','+b,label,((!b&&!state.filter)||state.filter?.[1]===b)?'sel':'')).join('')+'</div>':'';
 return '<div class="catalog">'+h(title)+para(hint,'hint')+extra+bar+choices(shown)+(related[k]?sub('Może chodzi o…')+choices(related[k]):'')+(k!=='own'?custom():row('auto','auto','Programy AUTO','P01 do P13')+row('info:top','fan','Mam przepis góra–dół'))+'</div>';
}
function bookmarks(){
 narration='Zapisane ustawienia. '+(fav.length?fav.map(c=>foods[c.id].name).join('. '):'Dotknij serca przy wybranym daniu, żeby je tu zapisać.');
 return '<div class="catalog">'+h('Zapisane')+(fav.length?'<div class="rows">'+fav.map((c,i)=>quick(c,i,'saved')).join('')+'</div>':para('Dotknij serca przy wybranym daniu. Tutaj znajdziesz je następnym razem.')+cta('home','Wybierz danie'))+
 (recent().length?sub('Ostatnio')+'<div class="rows">'+recent().map((c,i)=>quick(c,i,'recent')).join('')+'</div>':'')+'</div>';
}
const norm=v=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ł','l').replace(/[^a-z0-9 ]/g,' ').replace(/ +/g,' ').trim();
const stems=s=>norm(s).split(' ').filter(x=>!['z','na','w','do','chce','upiec','zrobic','piec','i','pieca','jak','przygotowac','piekarnika','prosze','mam'].includes(x)).map(x=>x.length>5?x.replace(/(ami|ow|em|ie|a|u|i|y|e|o)$/,''):x);
function searchResults(q){
 const words=stems(q);
 if(!words.length)return sub('Na przykład')+choices(['cookie','breast','loin','neck','pie','fish','thin']);
 const ranked=Object.values(foods).map(f=>{
  const pool=[f.name,f.kw,cats[f.cat][0],f.detail].map(x=>norm(x));
  const scores=words.map(w=>Math.max(...pool.map((s,i)=>s.includes(w)?[10,7,5,2][i]:0)));
  return [f.id,scores.every(Boolean)?scores.reduce((a,b)=>a+b,0):0]
 }).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
 const troubleHit=Object.keys(trouble).filter(k=>words.every(w=>norm(trouble[k][0]).includes(w)));
 return troubleHit.map(k=>row('info:'+k,trouble[k][2],trouble[k][0])).join('')+(ranked.length?choices(ranked.map(a=>a[0])):!troubleHit.length?para('Spróbuj jednego słowa albo wybierz obrazek.')+'<div class="tiles">'+Object.keys(cats).slice(0,8).map(category).join('')+'</div>':'')+custom();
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
 const tip=c.extra?'Dopiekaj pod nadzorem.':c.tuned?(f.cat==='frozen'?'Sprawdź też zalecenia na opakowaniu.':'Twoje ustawienia.'):f.note;
 const check=b?when(c):weight(c)?'Ustaw wagę samej żywności.':f.safety?'Po grzaniu zamieszaj i sprawdź.':c.mode==='def'?'Po rozmrożeniu surową żywność od razu ugotuj lub upiecz.':'Sprawdź zalecenia na opakowaniu.';
 const prevent=b?(c.pre?'Nagrzej bez jedzenia. Bez rusztu.':'Bez nagrzewania.'):'Bez metalu. Wstaw jedzenie przed startem.';
 const id=b?'sun':c.mode;
 
 const favbtn=bt('heart',ic('heart',32,isFav),'heart '+(isFav?'saved':''),'aria-label="'+(isFav?'Usuń z zapisanych':'Zapisz w ulubionych')+'" aria-pressed="'+isFav+'"');
 const title=c.extra?'Dopieczenie':f.name;
 const detail=c.extra?f.name:f.detail;
 narration=[title,detail,tip,modes[c.mode][0],target(c),weight(c)?duration(c):'Ustaw '+duration(c),check,inside(f),prevent,'Dotknij Pokaż przyciski.'].filter(Boolean).join('. ');
 return '<div class="page plan"><div class="foodhead">'+photo(f.pic)+'<div>'+h(title)+'<small>'+esc(detail)+'</small></div>'+(c.extra?'':favbtn)+'</div>'+summary(c)+
 '<div class="observations">'+para(check,'strong')+ (f.safety?bt('info:probe',ic('therm',25)+inside(f)+ic('help',22),'measurement'):'')+para(tip)+
 '</div><div class="brief">'+ic(b?'sun':c.mode,36)+'<div><b>'+(b?'Słoneczko nad AUTO':c.mode==='def'?'Śnieżynka':'Trzy fale')+'</b><small>'+prevent+'</small></div></div>'+
 cta('begin','Pokaż przyciski')+bt('overview',ic('manual',24)+'Przyciski w skrócie','alt')+
 '<div class="pair">'+(!weight(c)?bt('edit',ic('manual',24)+'Zmień','soft'):'')+bt('info:stop',ic('stop',24)+'Jak przerwać?','soft red')+'</div>'+
 (b?bt('info:spin',ic('repeat',25)+'Talerz się kręci?','link'):'')+
 (c.tuned||c.extra||f.cat==='frozen'||f.cat==='own'?'':sourceLinks(f))+'</div>';
}
function selector(field,title,values,value,label=String){
 return '<label class="picker">'+esc(title)+'<select id="'+field+'">'+values.map(x=>'<option value="'+x+'" '+(x===value?'selected':'')+'>'+esc(label(x))+'</option>').join('')+'</select></label>';
}
const range=(start,end,step=1)=>Array.from({length:Math.floor((end-start)/step)+1},(_,i)=>start+i*step);
function edit(c){
 const f=foods[c.id],b=bake(c),mode=modes[c.mode],gr=c.mode==='grill',frozen=f.cat==='frozen';
 const intro=c.extra?'Piec jest już gorący.':frozen?'Wybierz z opakowania tylko wartości dla termoobiegu.':c.mode==='def'?'Użyj czasu podanego dla rozmrażania.':mode[1]||'Wybierz moc oraz czas.';
 let body='';
 if(!c.extra&&c.mode!=='def')body+=selector('temp',b?gr?'Poziom grilla':'Temperatura pieca':'Moc mikrofal',[0,...(b?range(mode[2],mode[3],gr?1:5):[100,300,450,700,900])],c.t,t=>t?target({...c,t}):'Wybierz');
 if(b){
  if(!frozen)body+='<div class="seg">'+bt('timed','Z czasem',c.manual?'':'on')+bt('untimed','Zatrzymam ręcznie',c.manual?'on':'')+'</div>';
  if(c.manual)body+=para('Piec odlicza minimum 10 minut. Możesz przerwać wcześniej kwadratem.','caution');
  else body+=selector('mins','Ile minut?',[0,...range(1,mode[4])],c.m,x=>x?minText(x):'Wybierz');
  if(c.mode==='fan'&&!c.extra)body+='<div class="seg">'+bt('pre','Nagrzej najpierw',c.pre?'on':'')+bt('cold','Bez nagrzewania',!c.pre?'on':'')+'</div>';
  if(!c.manual&&c.m>0&&c.m<10)body+=para('Ustawisz 10 min. Po '+c.m+' min zatrzymaj piec kwadratem.','caution');
 }else{
  body+='<div class="pair">'+selector('mins','Minuty',range(0,c.t===900?30:90),Math.floor(c.m/60))+selector('secs','Sekundy',range(0,59,5),c.m%60,pad)+'</div>';
 }
 narration=f.name+'. '+intro+'. '+(b?'Ustaw stopnie lub moc grilla i wybierz czas.':'Podaj minuty i sekundy.');
 return wide(c.extra?'Ile dopiec?':f.name,para(intro)+body+cta('apply','Pokaż ustawienia')+bt(b?'info:short':'info:cookware',ic('help',22)+(b?'Bez czasu lub poniżej 10 min':'Jakie naczynie?'),'link'));
}
function stepPage(c,i){
 const f=foods[c.id],list=flow(c),s=list[i], isKey=keys.includes(s.key)||s.key==='pm';
 const icon=s.key==='in'?oven(true):s.key==='pm'?ic('minus',50)+ic('plus',50):ic(s.key,55);
 const alert=s.guard?'Waty lub trzy fale? Nie włączaj.':s.notice;
 const subhead=s.lead||'';
 const action=s.key==='sun'?'Odszukaj na piecu':'Na piecu';
 const value=s.value||(s.check&&!weight(c)?target(c):'');
 narration=[subhead,s.title,s.body,s.hint,alert,s.value,s.end&&f.safety?'Jeżeli temperatura jest niższa, podgrzej dłużej.':''].filter(Boolean).join(' ');
 const guide=s.key==='sun'?'<div class="match">'+ic(c.mode,53)+'<div><small>'+action+'</small><b>'+s.hint+'</b></div></div>':'';
 let pic=isKey?panel(s.key,s.screen||''):'';
 const hero=s.key==='in'?icon:'<span class="bigkey '+(isKey?'lit':'')+'">'+icon+'</span>';
 return '<div class="page guide"><div class="track"><strong>'+esc(f.name)+'</strong><span>'+target(c)+' · '+duration(c)+'</span></div>'+
 '<div class="progress" aria-label="Krok '+(i+1)+' z '+list.length+'">'+list.map((_,j)=>'<i class="'+(j<=i?'done':'')+'"></i>').join('')+'</div>'+
 para(subhead,'lead')+'<div class="stepTitle">'+hero+h(s.title)+'</div>'+pic+
 (value?'<div class="value">'+(s.check?ic(c.mode,42):'')+esc(value)+'</div>':'')+
 para(s.body)+guide+para(alert,'caution')+
 (s.therm?bt('info:probe',ic('help',23)+'Gdzie zmierzyć?','link'):'')+
 '<div class="actions">'+cta(s.end?'finish':'next',s.go,s.end?'check':'arrow')+
 (s.other?bt(s.link,ic(s.end?'plus':'help',25)+esc(s.other),'alt'):'')+'</div>'+
 '<div class="footline">'+repeat()+problem()+'</div>'+bt('home',ic('home',24)+'Początek','link')+'</div>';
}
function mismatch(c){
 narration='Jaki znak widzisz na piecu? Dotknij go tutaj. Gdy widzisz trzy fale lub moc w watach, przerwij kwadratem.';
 return wide('Co widać na piecu?',para('Dotknij podobnego znaku.')+
 row('wrong','micro','Trzy fale lub W','Także obok wiatraczka','red')+
 Object.keys(modes).slice(0,4).map(id=>row(c.mode===id?'next':'cycle',id,modes[id][0],id===c.mode?'Takiego szukamy':modes[id][1],id===c.mode?'blue':'')).join('')+
 row('wrong','help','Inny znak lub brak znaku'));
}
function keyPad(k){
 const i=keys.indexOf(k), title=k?keynames[i]:'Co robi przycisk?';
 narration=k?title+'. '+keyinfo[i]:'Wybierz na telefonie znak z lewej lub prawej strony pieca.';
 return wide(title,(k?panel(k)+para(keyinfo[i])+ (['sun','micro','auto','def','hot','combo','stop','time'].includes(k)?row(({sun:'cat:own',micro:'cat:warm',auto:'auto',def:'cat:def',hot:'info:heatup',combo:'info:combo',stop:'info:lock',time:'info:time'})[k],k,'Pokaż więcej'):''):para('Dotknij tutaj przycisku, który widzisz na piecu.'))+
 [0,6].map((n,j)=>sub(j?'Prawa strona':'Lewa strona')+'<div class="keygrid">'+keys.slice(n,n+6).map((id,i)=>bt('key:'+id,ic(id,42)+'<small>'+['Fale','Pieczenie','Łączony','Rozmroź','Auto','Nagrzej','Zegar','Ustaw','Start','Minus','Plus','Stop'][n+i]+'</small>',id===k?'chosen':'')).join('')+'</div>').join(''));
}
function auto(i){
 if(i===undefined){
  narration='Programy automatyczne. Wybierz kod z pieca. Część programów używa mikrofal.';
  return wide('Programy AUTO',para('Wybierz numer, który widzisz na piecu.')+programs.map((title,j)=>bt('auto:'+j,'<b>P'+pad(j+1)+'</b><span>'+title+'</span>'+ic('next',20),'program')).join(''));
 }
 const n=i+1,name='P'+pad(n)+' · '+programs[i],isMicro=[1,2,8,9,10].includes(n),isHot=[3,5,6,7,11,12,13].includes(n);
 const desc=isMicro?'Tylko mikrofale. Włóż potrawę przed startem.':isHot?'Najpierw nagrzewanie. Wstaw potrawę po sygnale i miganiu znaku nagrzewania.':'Tryb łączony z mikrofalami. Wstaw porcje przed startem.';
 const body='Dotknij AUTO. Wybierz P'+pad(n)+' plusem lub minusem. Dotknij strzałek. Ustaw wagę bez naczynia.';
 const alert=isMicro?'Tylko naczynie do mikrofal. Bez metalu.':'Naczynie do piekarnika i mikrofal. Bez metalu.';
 const last='Przed trójkątem sprawdź program i wagę.'+([3,4].includes(n)?' Przy sygnale obrócenia odwróć potrawę. Następny etap rusza automatycznie.':'');
 narration=[name,desc,alert,body,last].join('. ');
 return wide(name,panel('auto','P'+pad(n))+para(desc,'strong')+para(alert,'caution')+para(body)+para(last)+para('Nie miga waga? Nie uruchamiaj. W części instrukcji wybór wagi jest pod zegarem.')+problem()+link('am','Amica • s. 18–19'));
}
function overview(c){
 const b=bake(c),f=foods[c.id],D=duration(c),T=target(c),lines=[];
 function line(icon,txt,icon2=''){lines.push([icon,txt,icon2])}
 if(b){
  line('sun','Nad AUTO. Plusem lub minusem wybierz pokazany znak.',c.mode);
  line('set','Strzałki, potem − lub + do '+T+'.');
  line('time','Zegar, potem − lub + do '+D+'.');
  if(c.pre){
   line('hot','Bez jedzenia. Kółko obok AUTO, potem trójkąt.','start');
   line('mit','Po 3 sygnałach wstaw danie. Zamknij. Sprawdź odliczanie.');
  }else line('start','Wstaw danie. Zamknij. Dotknij trójkąta.');
  line('stop',(!c.extra&&f.tip?f.tip+' ':'')+when(c)+' Kwadrat zatrzymuje piec.');
 }else{
  line('dish','Wstaw jedzenie. Naczynie do mikrofal bez metalu. Zamknij.');
  if(c.mode==='def')line('def','Śnieżynka, potem − lub + do '+T+'.');
  else line('micro','Dotknij trzech fal.');
  if(weight(c))line('set','Strzałki, potem − lub + do wagi jedzenia w gramach.');
  else{
   if(c.mode==='micro')line('set','Strzałki, potem − lub + do '+T+'.');
   line('time','Zegar, potem − lub + do '+D+'.');
  }
  line('start','Sprawdź program i zamknięcie drzwi. Dotknij trójkąta.');
  line('mit',flow(c).slice(-1)[0].body);
 }
 const warn=b?'Przed startem sprawdź znak. Waty lub fale? Przerwij kwadratem.':'Tylko z jedzeniem. Bez metalu.';
 narration=[f.name,warn,...lines.map(x=>x[1]),inside(f)].join(' ');
 return wide(f.name,para(warn,'caution')+'<ol class="steps">'+lines.map(([k,t,k2])=>'<li>'+(keys.includes(k)?'<details><summary>'+ic(k,34)+'<span>'+t+'</span>'+(k2?ic(k2,40):'')+'</summary>'+panel(k,k==='sun'?c.mode:'')+(k2==='start'?panel(k2):'')+'</details>':ic(k,34)+'<span>'+t+'</span>')+'</li>').join('')+'</ol>'+para(inside(f),'strong')+cta('begin','Po jednym przycisku')+problem());
}
function help(){
 narration='Pomoc. Jak zatrzymać piec, co zrobić kiedy talerz się kręci, twarde mięso, blokada lub brak grzania.';
 return wide('W czym pomóc?',row('keys','sun','Pokaż przyciski','','blue')+row('auto','auto','Programy P01–P13')+
 Object.keys(trouble).map(k=>row('info:'+k,trouble[k][2],trouble[k][0],'',['stop','smoke'].includes(k)?'red':'')).join('')+row('about','info','Model i źródła'));
}
function info(k){
 const [title,one,icon,two,dest,label]=trouble[k];
 narration=[title,one,two].join(' ');
 let extra='';
 if(k==='symbols'||k==='spin')extra='<div class="keygrid">'+['fan','lower','topfan','grill','micro','combo'].map(x=>bt(x==='combo'?'info:combo':x==='micro'?'info:empty':'food:'+x,ic(x,37)+'<small>'+({fan:'Pieczenie',lower:'Dół',topfan:'Grill i nawiew',grill:'Grill',micro:'Mikrofale',combo:'Łączony'})[x]+'</small>',x==='fan'?'chosen':'')).join('')+'</div>';
 if(k==='install')extra=para(ready?'Aplikacja zapisana do użycia offline.':'Nie potwierdzono jeszcze zapisu offline. Otwórz z internetem i odczekaj chwilę.','strong');
 return wide(title,(keys.includes(icon)?panel(icon):'<div class="bigkey">'+ic(icon,55)+'</div>')+para(one,'strong')+para(two)+extra+
 (dest?cta(dest,label):'')+ (k==='stop'?row('info:smoke','alert','Dym lub ogień','','red'):'')+repeat());
}
function about(){
 narration='Mój piekarnik. Pomoc do białego piekarnika Amica. Telefon nie steruje piecem.';
 return wide('Mój piekarnik',para('Amica AMMB44E2GCW X-TYPE / TKI 44 CXW','strong')+panel('')+
 para('Poradnik do obsługi panelu. Telefon nie łączy się z piecem i nie wyłącza grzania.')+
 row('info:install','home','Ikona i działanie offline')+
 sub('Dobór ustawień')+para('Czasy są orientacyjne. Sprawdź wielkość porcji. Dla produktów gotowych użyj czasu i temperatury z opakowania dla termoobiegu.')+
 para('Tabela Amica wymienia małą kratkę przy niektórych ciastach. Instrukcja zastrzega stojak z zestawu do grilla. Nie zakładamy, że to ten sam element.')+
 para('Dla mięs, ryb i wypieków spoza tabeli użyto wskazówek dla piekarników z nawiewem. Szczegóły przy daniu. Pierwszą kontrolę czasem proponujemy wcześniej.')+
 link('am','Amica • polska instrukcja')+link('am2','Amica • inne wydanie')+link('safe','FoodSafety.gov • termometr')+link('gis','Sanepid • mięso')+link('deff','USDA • rozmrażanie')+link('warm','USDA • podgrzewanie')+
 para('Zdjęcia są ilustracjami. Symbole panelu są powiększone. Ulubione i ostatnie wybory pozostają na tym urządzeniu.')+linkLocal());
}
function linkLocal(){return '<a href="OFL.txt">Licencja kroju pisma</a>'}
function special(page,c){
 let body='',title='',desc='',key='',act='back',label='Wróć do kroku';
 if(page==='wrong'){
  title='Zatrzymaj piec';key='stop';desc='Dotknij krótko kwadratu pod kluczykiem. Sprawdź, czy grzanie ustało. Gdy piec jest w spoczynku, ustaw od nowa.';act='reset';label='Ustaw od początku';
  body=row('info:lock','lock','Świeci kluczyk')+row('info:heat','help','Piec nie grzeje');
 }else if(page==='adjust'){
  title='Ustaw 180°C';key='set';desc='Dotknij strzałek. Zmień plusem lub minusem do 180°C.';act='next';label='Jest 180°C';body=bt('wrong','Nie mogę ustawić','alt');
 }else if(page==='resume'){
  title='Wciąż ten sam program?';desc='Widać sam zegar, fale lub waty? Nie dotykaj trójkąta. Tylko jeśli drzwi są domknięte i nadal widzisz swój tryb oraz czas pieczenia, dotknij raz trójkąta.';key='';act='next';label='Teraz odlicza';body=bt('wrong','Coś nie pasuje','alt');
 }else if(page==='cycle'){
  title='Zmień znak';key='pm';desc='Dotykaj plusa albo minusa po jednym razie. '+modes[c.mode][1]+' Widać fale lub waty? Przerwij kwadratem.';label='Mam ten znak';act='next';
  body=bt('wrong','Nie udaje się','alt');
 }else if(page==='finish'){
  title='Na koniec';key='stop';desc='Sprawdź na piecu, czy grzanie ustało. Wyjmij potrawę w rękawicach.';act='home';label='Wróć na początek';
  if(bake(c)&&!c.safety&&!c.extra&&['cake','bun'].includes(foods[c.id].cat))body=row('batch','repeat','Kolejna porcja','Piec jest już gorący');
 }
 narration=title+'. '+desc;
 return wide(title,(key?panel(key,page==='cycle'?c.mode:''):'')+para(desc)+cta(act,label)+body);
}
let wake;
function releaseScreen(){if(wake){wake.release().catch(()=>{});wake=null}}
async function keepScreen(){
 if(wake||!navigator.wakeLock||document.hidden||state.p!=='guide')return;
 try{const lock=await navigator.wakeLock.request('screen');wake=lock;lock.addEventListener('release',()=>{if(wake===lock)wake=null});if(state.p!=='guide')releaseScreen()}catch{}
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)keepScreen()});
function show(keep=false){
 const {p,k,c,i}=state;
 utter=null;window.speechSynthesis?.cancel();
 const views={home,cat:()=>group(k),fav:bookmarks,search,plan:()=>plan(c),edit:()=>edit(c),guide:()=>stepPage(c,i),overview:()=>overview(c),match:()=>mismatch(c),keys:()=>keyPad(k),auto:()=>auto(i),help,info:()=>info(k),about};
 let body=owns(views,p)?views[p]():special(p,c);
 let guide=['guide','resume','cycle','match','wrong','adjust','finish'].includes(p);
 app.innerHTML=appHeader()+'<main class="'+(guide?'guided':'')+'">'+body+'</main>'+(guide?'':bottom());
 if(!keep){window.scrollTo(0,0);if(p==='search')$('#q').focus();else document.querySelector('h1')?.focus({preventScroll:true})}
 if(voice&&!keep&&p!=='search')speak();
 if(p==='guide')keepScreen();else releaseScreen();
}
function go(s){
 stack.push(state);history.pushState({guide6:true},'');state=s;show();
}
function replace(s){state=s;show()}
function start(){
 state={p:'home'};stack=[];history.replaceState({guide6:true},'');show();
}
function remember(c){
 if(c.extra)return;
 save('recent6',[c,...recent().filter(x=>x.id!==c.id)].slice(0,5));
}
function updateEdit(){
 const c=state.c;
 if($('#temp'))c.t=+$('#temp').value;
 if($('#mins'))c.m=bake(c)?+$('#mins').value:+$('#mins').value*60 + (+$('#secs').value);
 if(!bake(c)&&c.t===900&&c.m>1800){c.m=1800;msg('Przy 900 W najwyżej 30 minut.')}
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
 case 'cat':case 'info':case 'help':case 'about':case 'fav':case 'search':case 'keys':
  go({p:a,k});break;
 case 'filter':{const pair=k.split(',').map(Number);state.filter=pair[1]?pair:null;show(true);break}
 case 'key':(p==='keys'&&state.k?replace:go)({p:'keys',k});break;
 case 'auto':go({p:a,i:k===undefined?undefined:Number(k)});break;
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
  save('fav6',fav);show(true);msg(j>=0?'Usunięto z zapisanych':'Dodano do zapisanych');break;
 }
 case 'edit':go({p:'edit',c:{...c}});break;
 case 'pre':case 'cold':case 'untimed':case 'timed':
  updateEdit();
  if(['timed','untimed'].includes(a))c.manual=a==='untimed';else c.pre=a==='pre';
  show(true);break;
 case 'apply':
  updateEdit();
  if(c.manual)c.m=10;
  if(!c.t||!c.m||!bake(c)&&c.m>(c.t===900?1800:5400)){msg(!c.t?'Najpierw wybierz moc lub stopnie.':'Wybierz prawidłowy czas.');return}
  go({p:'plan',c:{...c,tuned:true}});break;
 case 'begin':remember(c);go({p:'guide',c,i:0});break;
 case 'overview':case 'match':case 'adjust':case 'cycle':case 'wrong':case 'resume':case 'finish':go({p:a,c,i});break;
 case 'next':
  if(i+1<flow(c).length)go({p:'guide',c,i:i+1});break;
 case 'reset':go({p:'plan',c});break;
 case 'extend':
  if(bake(c))go({p:'edit',c:{...c,m:foods[c.id].cat==='meat'?5:2,manual:false,extra:true,pre:false}});
  else if(weight(c))go({p:'edit',c:getConfig('deftime')});
  else go({p:'edit',c:{...c,m:30,tuned:true}});break;
 case 'batch':go({p:'plan',c:{...c,pre:false}});break;
 }
}
document.addEventListener('click',e=>{const el=e.target.closest('button[data-do]');if(el)dispatch(el.dataset.do)});
document.addEventListener('input',e=>{if(e.target.id==='q'){state.q=e.target.value;$('#results').innerHTML=searchResults(state.q)}});
document.addEventListener('change',e=>{if(state.p==='edit'&&e.target.tagName==='SELECT'){updateEdit();show(true)}});
window.addEventListener('popstate',()=>{if(stack.length)replace(stack.pop());else start()});
window.addEventListener('pagehide',()=>{utter=null;window.speechSynthesis?.cancel()});
if('serviceWorker' in navigator&&location.protocol==='https:'){
 navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>ready=true).catch(()=>{ready=false});
}
start();
