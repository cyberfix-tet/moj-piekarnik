const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[<>"'&]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const symbols={
brand:'<rect x="1" y="1" width="38" height="38" rx="11" fill="#aa391a" stroke="none"/><g stroke="white" stroke-width="2.1"><rect x="8" y="8" width="24" height="24" rx="4"/><path d="M8 15h24m-19-3.5h2m4 0h2m4 0h2M13 19h14M14 27c1-5 11-5 12 0z"/></g>',
home:'<path d="M4 19 20 5l16 14 M8 16v18h9V23h6v11h9V16"/>',
search:'<circle cx="17" cy="17" r="12"/><path d="m26 26 10 10"/>',
heart:'<path d="M20 35C17 32 4 25 4 14 4 4 15 2 20 10 25 2 36 4 36 14 36 25 23 32 20 35Z"/>',
help:'<circle cx="20" cy="20" r="16"/><path d="M14 15a6 6 0 1 1 10 4l-4 3v1m0 5v1"/>',
sound:'<path d="M4 15h6l9-8v26l-9-8H4ZM25 14q6 6 0 12m5-17q11 11 0 22"/>',
mic:'<rect x="14" y="4" width="12" height="21" rx="6"/><path d="M8 19a12 12 0 0 0 24 0M20 31v5m-6 0h12"/>',
check:'<path d="m6 22 9 9L34 9" stroke-width="4"/>',
repeat:'<path d="M6 17A14 14 0 1 1 9 30M5 8v10h10"/>',
book:'<path d="M4 6q9-2 16 3 6-5 16-3v26q-10-2-16 3-7-5-16-3ZM20 9v26M9 14h6m10 0h6M9 20h6m10 0h6"/>',
time:'<circle cx="20" cy="20" r="15"/><path d="M20 9v12l7 5"/>',
stop:'<rect x="7" y="14" width="23" height="22" rx="1"/><circle cx="22" cy="6" r="3.6"/><path d="M26 6h11v4m-5-4v3"/>',
start:'<path d="M9 5v30l24-15Z"/>',
set:'<path d="m14 7-10 13 10 13m12-26 10 13-10 13"/>',
minus:'<path d="M6 20h28"/>',
plus:'<path d="M6 20h28M20 6v28"/>',
hot:'<path d="M3 19C6-1 32-1 37 17m-6-4 6 4 1-7M37 21C34 41 8 41 3 23m6 4-6-4-1 7M14 27c-4-6 4-8 0-14M20 27c-4-6 4-8 0-14M26 27c-4-6 4-8 0-14"/>',
sun:'<path d="M20 4v8M4 20h8M20 28v8M8 8l6 6M8 32l6-6m12 0 6 6"/>',
micro:'<path transform="rotate(-32 20 20)" d="M4 13c11-10 21 9 32-1M4 21c11-10 21 9 32-1M4 29c11-10 21 9 32-1"/>',
wave:'<path d="M5 13c10-9 20 8 30-1M5 21c10-9 20 8 30-1M5 29c10-9 20 8 30-1"/>',
def:'<path d="M11 3v17M4 7l14 9M4 16l14-9M10 23Q0 35 10 35T10 23M27 21Q16 35 27 35T27 21M28 5Q19 17 28 17T28 5"/>',
auto:'<text x="20" y="25" text-anchor="middle" fill="currentColor" stroke="none" font-size="13" font-weight="bold">AUTO</text>',
lock:'<rect x="8" y="16" width="24" height="20" rx="3"/><path d="M13 16V9a7 7 0 0 1 14 0v7M20 24v4"/>',
timer:'<circle cx="20" cy="23" r="13"/><path d="M15 4h10M20 4v6m12 4 3-4M20 15v9l6 2"/>',
therm:'<path d="M15 23V9a5 5 0 0 1 10 0v14a8 8 0 1 1-10 0ZM20 15v15m10-20h4m-4 6h3"/><circle cx="20" cy="29" r="2"/>',
manual:'<path d="M5 10h13m8 0h9M5 20h5m8 0h17M5 30h18m8 0h4"/><circle cx="22" cy="10" r="4"/><circle cx="14" cy="20" r="4"/><circle cx="27" cy="30" r="4"/>',
save:'<path d="M10 4h20v32L20 29 10 36Z"/>',
alert:'<path d="M20 4 2 35h36ZM20 15v9m0 5v1"/>',
alarm:'<path d="M6 29h28l-3-5v-8a11 11 0 1 0-22 0v8ZM16 34q4 5 8 0M4 8l4-4m28 4-4-4"/>',
dish:'<path d="M3 19h34l-4 13H7ZM12 14c-4-5 4-5 0-10m8 10c-4-5 4-5 0-10m8 10c-4-5 4-5 0-10"/>',
mit:'<path d="M10 36h21v-8l3-14a10 10 0 0 0-20-4v8l-3-3c-6-4-10 1-7 6l6 8Zm0-7h21m-10-19v9m6-9v9"/>',
grill:'<rect x="2" y="5" width="36" height="30"/><path d="M8 11h24"/>',
more:'<circle cx="8" cy="20" r="2"/><circle cx="20" cy="20" r="2"/><circle cx="32" cy="20" r="2"/>',
info:'<circle cx="20" cy="20" r="16"/><path d="M20 19v10m0-18v1"/>',
cross:'<path d="M8 8l24 24M8 32 32 8"/>'
};
symbols.combo=symbols.sun+'<g transform="translate(15 -1) scale(.66)">'+symbols.micro+'</g>';
const rotor=[0,120,240].map(a=>'<path transform="rotate('+a+' 20 20)" fill="currentColor" stroke="none" d="M19 21C10 15 18 7 24 12C26 14 22 15 21 21Z"/>').join('');
symbols.fan='<rect x="1.5" y="4" width="37" height="32"/><circle cx="20" cy="20" r="12"/>'+rotor;
symbols.lower='<rect x="1.5" y="3" width="37" height="34"/><path d="M7 32h26"/><g transform="translate(2 0) scale(.9)"><circle cx="20" cy="20" r="12"/>'+rotor+'</g>';
symbols.topfan=symbols.grill+'<g transform="translate(0 3)">'+rotor+'</g>';
function ic(k,n=29,solid=false){return '<svg aria-hidden="true" class="ico ico-'+k+'" width="'+n+'" height="'+n+'" viewBox="0 0 40 40" fill="'+(solid?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+(symbols[k]||symbols.info)+'</svg>'}
const keys=['micro','sun','combo','def','auto','hot','time','set','start','minus','plus','stop'];
const keynames=['Mikrofale','Pieczenie','Tryb łączony','Rozmrażanie','AUTO','Nagrzewanie','Zegar','Wybór ustawienia','Start','Minus','Plus','Stop i blokada'];
const pad=x=>String(x).padStart(2,'0');
function panel(k,show=''){
const sel=k==='pm'?['minus','plus']:[k];
return '<svg class="panel" role="img" aria-label="Panel piekarnika. '+(k==='pm'?'Minus i plus':keynames[keys.indexOf(k)]||'Wyświetlacz')+'" viewBox="0 0 420 125" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="glass" x2="0.15" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#eeedec"/></linearGradient></defs><rect x="2" y="6" width="416" height="111" rx="10" fill="url(#glass)" stroke="#a9a59f" stroke-width="1.5"/><path stroke-width="4" stroke="#413c39" d="M12 118h396"/><path stroke-width="1.5" stroke="#adaaa6" d="M12 62h119m158 0h119"/><rect x="146" y="23" width="128" height="78" rx="2" fill="#211f20" stroke="#575551" stroke-width="1.5"/>'+
(symbols[show]?'<g color="#ff9e7e" transform="translate(188 40) scale(1.1)">'+symbols[show]+'</g>':'<text x="210" y="70" text-anchor="middle" stroke="none" fill="#ff9378" font-size="25" font-family="Dom, sans-serif" font-weight="bold">'+esc(show)+'</text>')+
keys.map((v,i)=>{const hit=sel.includes(v),x=(i<6?29:307)+42*(i%3),y=(i%6<3?37:87);
return '<g transform="translate('+x+' '+y+')" color="'+(hit?'#211a15':'#686560')+'">'+(hit?'<circle r="21" class="flash" fill="#ffda54" stroke="#962c12" stroke-width="3"/>':'')+'<g transform="scale('+(hit?.75:v==='auto'?.72:.59)+') translate(-20 -20)">'+symbols[v]+'</g></g>'}).join('')+'</svg>'}
function oven(full){return '<svg class="ovenArt" aria-hidden="true" viewBox="0 0 250 190" fill="none" stroke="#3b342c" stroke-width="3" stroke-linejoin="round"><rect x="5" y="5" width="240" height="177" rx="10" fill="#fff"/><path d="M6 44h238"/><rect x="92" y="15" width="66" height="20" fill="#312e2b"/>'+[45,60,75,175,190,205].map(x=>'<path d="M'+x+' 19v2m0 7v2" stroke-width="5"/>').join('')+'<rect x="19" y="56" width="212" height="112" rx="9" fill="#4a4741"/><path d="M23 70h204" stroke="#eee"/><ellipse cx="125" cy="144" rx="82" ry="13" fill="#dad6cf" stroke="#edeeeb"/><ellipse cx="125" cy="140" rx="82" ry="13" fill="#97948e" stroke="white"/>'+(full?'<path d="M62 105h126l-10 32q-52 15-106 0Z" fill="#86c3b4"/><ellipse cx="125" cy="105" rx="63" ry="12" fill="#ffbb4e" stroke="#c3efe5" stroke-width="6"/>':'')+'</svg>'}
symbols.next='<path d="m15 8 12 12-12 12" stroke-width="4"/>';
symbols.back='<path d="M22 7 9 20l13 13M10 20h25" stroke-width="3.5"/>';
symbols.arrow='<path d="M6 20h27m-12-12 12 12-12 12" stroke-width="3.5"/>';
symbols.snow='<path d="M20 3v34M6 12l28 16M6 28l28-16M15 6l5 4 5-4m-10 28 5-4 5 4M6 18l6-2-1-6m18 20-1-6 6-2M6 22l6 2-1 6m18-20-1 6 6 2"/>';
const pics={};
for(const [file,ids] of Object.entries({
 start:'babka soup bread book',
 foods:'cookie ginger pie cheese muffin sponge potato pizza apple fries lasagne toast meal sauce veg rolls',
 roast:'whole loin salmon veggies breast leg wing thigh ribs chops balls saus beef neck trout fingers',
 garden:'carrot broccoli cauli pumpkin zucchini pepper mush asparagus biscuit brownie bun meringue twists lemon banana loaf'
})){
 const n=file==='start'?2:4;
 ids.split(' ').forEach((k,i)=>pics[k]='background-image:url('+file+'.webp);background-size:'+n*100+'%;background-position:'+i%n*100/(n-1)+'% '+Math.floor(i/n)*100/(n-1)+'%');
}
function photo(k){return pics[k]?'<span aria-hidden="true" class="food" style="'+pics[k]+'"></span>':ic(k,42)}
