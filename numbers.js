'use strict';
// Times stored in c.m are whole minutes for baking, seconds for D03 and microwaves.
// A dial correction belongs only to the current walkthrough, never to the recipe.
const timeLimit=c=>bake(c)?limits(c).limit:c.t===900?1800:5400;
function quickTimes(c){
 if(bake(c))return c.extra?[1,2,3,5,8,10]:[10,15,20,30,45,60];
 if(c.repeatHeat)return [10,15,20,30,45,60];
 return [15,30,60,90,120,180];
}
function valueRules(c,field){
 if(field==='temp'){
  const [min,max]=temperatureRange(c);
  return {min,max,step:5,initial:recipeDegrees(c)||180};
 }
 const max=timeLimit(c);
 if(field==='dial'){
  const min=Math.max(10,c.m)+1;
  return {min,max,step:1,initial:c.dial||Math.min(max,Math.ceil(min/5)*5)};
 }
 if(field==='secs')return {min:5,max,step:5,initial:c.m||(c.repeatHeat?30:60)};
 return {min:1,max,step:1,initial:c.m||(c.extra?5:10)};
}
function openPicker(field){
 const {p,c}=state;
 if(!c||state.field)return;
 if(field==='dial'){
  if(p!=='walk'||!activeFeed()[state.i].fallback)return;
 }else if(p!=='edit'||(field==='temp'?(!bake(c)||c.mode==='grill'):field!==(bake(c)?'mins':'secs')))return;
 const limits=valueRules(c,field);
 if(limits.min>limits.max)return;
 go({p:field==='dial'?'dial':'edit',c:{...c},field,draft:limits.initial,change:state.change});
}
function isAllowedValue(v,bounds){
 return Number.isInteger(v)&&v>=bounds.min&&v<=bounds.max&&v%bounds.step===0;
}
const pickerFormat=(v,field)=>field==='secs'?shortTime(v):field==='temp'?v+'°C':minText(v);
function hoursLabel(minutes){
 const rest=minutes%60;
 return Math.floor(minutes/60)+' godz.'+(rest?' '+minText(rest):'');
}
function pickerPanel(){
 const {field,c,draft:v}=state,{min,max}=valueRules(c,field);
 const seconds=field==='secs',temp=field==='temp',dial=field==='dial';
 const formatted=pickerFormat(v,field);
 const delta=(by,label,small=false)=>{
  const negative=by<0;
  const disabled=v+by<min||v+by>max;
  const title=(negative?'Zmniejsz':'Zwiększ')+' o '+label;
  const text=small?(negative?'−':'+')+' '+label:ic(negative?'minus':'plus',33);
  return bt('adjust:'+by,text,small?'adjustBy':'nudge','aria-label="'+esc(title)+'"'+(disabled?' disabled':''));
 };
 const unit=(amount,suffix,step,label,hint='')=>'<div class="degreeControl">'+delta(-step,label)+
  '<output>'+amount+' <span>'+suffix+'</span>'+(hint?'<small>'+esc(hint)+'</small>':'')+'</output>'+delta(step,label)+'</div>';
 const pair=(step,label)=>'<div class="jumpPair">'+delta(-step,label,true)+delta(step,label,true)+'</div>';
 const jumps=(marks,format)=>{
  const items=marks.filter(n=>n>=min&&n<=max);
  return items.length?'<div class="degreeJump" style="--count:'+items.length+'">'+items.map(n=>opt('jump',n,format(n),v===n)).join('')+'</div>':'';
 };
 let controls;
 if(temp){
  controls=unit(v,'°C',5,'5 stopni')+jumps([min,150,200,max],n=>n+'°C');
 }else if(seconds){
  controls=unit(Math.floor(v/60),'min',60,'1 minutę')+unit(v%60,'s',5,'5 sekund')+
   pair(600,'10 min')+jumps(max===1800?[30,300,900,1800]:[30,300,1800,3600],shortTime);
 }else{
  controls=unit(v,'min',1,'1 minutę',v>=60?hoursLabel(v):'');
  if(max-min>=5)controls+=pair(5,'5 min');
  if(max-min>=30)controls+=pair(30,'30 min');
  if(!dial)controls+=max>90?jumps([1,60,120,180],n=>n===1?'1 min':n/60+' godz.'):jumps([30,60,90],minText);
 }
 const action=dial?'confirmDial':field+':'+v;
 return '<div class="adjustBox">'+controls+
   bt(action,(dial?'Na piecu ':'Wybierz ')+esc(formatted),'pickDegrees','aria-label="'+esc((dial?'Na piecu ':'Wybierz ')+spoken(formatted))+'"')+
   '</div>';
}
function dialView(){
 return h('Czas na piecu')+para('Wybierz pierwszy dłuższy czas, który pokazuje piec.','caption')+
  pickerPanel()+para('Pokażę, kiedy zatrzymać grzanie.','defhint');
}
function updatePicker(action,k){
 const {field,c,draft}=state;
 if(!field||!c)return;
 const bounds=valueRules(c,field),n=Number(k);
 const v=action==='jump'?n:draft+n;
 if(!isAllowedValue(v,bounds)||v===draft)return;
 state.draft=v;
 // Keep the focused control in place and announce the result, even after rapid taps.
 const selector='[data-do="'+action+':'+k+'"]';
 const focused=document.activeElement?.matches?.(selector);
 show(true);
 if(focused)$(selector)?.focus({preventScroll:true});
 $('#statusValue').textContent=spoken(pickerFormat(v,field));
}
function acceptPicker(){
 const {field,c,draft}=state,prev=trail[trail.length-1];
 if(!field||!prev||!isAllowedValue(draft,valueRules(c,field)))return;
 if(field==='dial'&&prev.p==='walk'){
  prev.c={...prev.c,dial:draft};
 }else if(prev.p==='edit'&&field!=='dial'){
  const updated={...prev.c};
  if(field==='temp')updated.t=updated.static?fanDegrees(draft):draft;
  else {updated.m=draft;updated.manual=false}
  prev.c=updated;prev.scroll=0;
  delete prev.change;
 }else return;
 history.back();
}
