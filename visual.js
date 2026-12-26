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
time:'<circle cx="20" cy="20" r="16"/><path d="M20 8v12l7 4"/>',
stop:'<rect x="5" y="15" width="21" height="21" rx=".7"/><path d="M27 8a4.6 4.6 0 1 1 0-3h10v4"/>',
start:'<path d="M10 6v28l22-14Z"/>',
set:'<path d="m13 8-10 12 10 12m14-24 10 12-10 12"/>',
minus:'<path d="M6 20h28"/>',
plus:'<path d="M6 20h28M20 6v28"/>',
hot:'<path d="M4 20A16.3 16.3 0 0 1 36 16M.9 16.5l3.1 3.5 3.4-4M36 20A16.3 16.3 0 0 1 4 24m35-.5L36 20l-3.4 4M14.4 13c4 6-4 8 0 14M20 13c4 6-4 8 0 14M25.6 13c4 6-4 8 0 14"/>',
sun:'<path d="M20 3v6M8 8l4.3 4.3M3 20h6M8 32l4.3-4.3M20 31v6M27.7 27.7 32 32"/>',
micro:'<path stroke-width="2.9" d="M4 19C4 8 19 15 19 4M9.5 24.5C9.5 13.5 24.5 20.5 24.5 9.5M15 30C15 19 30 26 30 15M20.5 35.5C20.5 24.5 35.5 31.5 35.5 20.5"/>',
wave:'<path d="M5 13c10-9 20 8 30-1M5 21c10-9 20 8 30-1M5 29c10-9 20 8 30-1"/>',
def:'<g stroke-width="2.25"><path d="M10 2v16M3 6l14 8M3 14l14-8M7.5 3.5 10 5.5l2.5-2m-5 13 2.5-2 2.5 2M4 9l2-1-1-3m10 10-1-3 3-1M4 11l2 1-1 3M15 5l-1 3 3 1M10 23C8 27 5 30 5 33a5 5 0 0 0 10 0c0-3-3-6-5-10ZM22 12v5h15l-2-11H26m0-4h6v4"/><circle cx="30" cy="30" r="7.5"/><path d="M30 25v5l3 2"/></g>',
auto:'<text x="20" y="25" text-anchor="middle" fill="currentColor" stroke="none" font-family="Arial, sans-serif" font-size="12.6" font-weight="bold">AUTO</text>',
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
symbols.combo='<path d="M18 3v6M6 8l4.3 4.3M2 20h6M6 32l4.3-4.3M18 31v6"/><g transform="translate(12 5) scale(.74)">'+symbols.micro+'</g>';
symbols.mwDisplay='<rect x="1.5" y="4" width="37" height="32"/><g transform="translate(6 6) scale(.7)">'+symbols.wave+'</g>';
const rotor=[0,120,240].map(a=>'<path transform="rotate('+a+' 20 20)" fill="currentColor" stroke="none" d="M19 21C10 15 18 7 24 12C26 14 22 15 21 21Z"/>').join('');
symbols.fan='<rect x="1.5" y="4" width="37" height="32"/><circle cx="20" cy="20" r="12"/>'+rotor;
symbols.lower='<rect x="1.5" y="3" width="37" height="34"/><path d="M7 32h26"/><g transform="translate(2 0) scale(.9)"><circle cx="20" cy="20" r="12"/>'+rotor+'</g>';
symbols.topfan=symbols.grill+'<g transform="translate(0 3)">'+rotor+'</g>';
function ic(k,n=29,solid=false){return '<svg aria-hidden="true" class="ico ico-'+k+'" width="'+n+'" height="'+n+'" viewBox="0 0 40 40" fill="'+(solid?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">'+(symbols[k]||symbols.info)+'</svg>'}
const keys=['micro','sun','combo','def','auto','hot','time','set','start','minus','plus','stop'];
const keynames=['Mikrofale','Pieczenie','Tryb łączony','Rozmrażanie','AUTO','Nagrzewanie','Zegar','Wybór ustawienia','Start','Minus','Plus','Stop i blokada'];
const pad=x=>String(x).padStart(2,'0');
let panelNumber=0;
function panel(k,show=''){
const gid='glass'+(++panelNumber);
const sel=k==='pm'?['minus','plus']:[k];
return '<svg class="panel" role="img" aria-label="Panel piekarnika. '+(k==='pm'?'Minus i plus':keynames[keys.indexOf(k)]||'Wyświetlacz')+'" viewBox="0 0 420 125" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><defs><linearGradient id="'+gid+'"  x2="0.15" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#eeedec"/></linearGradient></defs><rect x="2" y="6" width="416" height="111" rx="10" fill="url(#'+gid+')" stroke="#a9a59f" stroke-width="1.5"/><path stroke-width="4" stroke="#413c39" d="M12 118h396"/><path stroke-width="1.5" stroke="#adaaa6" d="M12 62h119m158 0h119"/><rect x="146" y="30" width="128" height="64" rx="2" fill="#211f20" stroke="#575551" stroke-width="1.5"/>'+
(symbols[show]?'<g color="#ffad85" stroke="#ffad85" transform="translate(185 37) scale(1.25)">'+symbols[show]+'</g>':'<text x="210" y="70" text-anchor="middle" stroke="none" fill="#ff9378" font-size="25" font-family="Dom, sans-serif" font-weight="bold">'+esc(show)+'</text>')+
keys.map((v,i)=>{const hit=sel.includes(v),x=(i<6?29:307)+42*(i%3),y=(i%6<3?37:87);
return '<g transform="translate('+x+' '+y+')" color="'+(hit?'#211a15':'#414854')+'" stroke="currentColor">'+(hit?'<circle r="19" class="flash" fill="#ffda54" stroke="#962c12" stroke-width="3"/>':'')+'<g transform="scale('+(hit?.80:v==='auto'?.8:.665)+') translate(-20 -20)">'+symbols[v]+'</g></g>'}).join('')+'</svg>'}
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
 polish:'boiled jacket quiche nuggets cod carp golabki tenderloin beet tomato aub gratin baguette waf cherry tart',
 garden:'carrot broccoli cauli pumpkin zucchini pepper mush asparagus biscuit brownie bun meringue twists lemon banana loaf'
})){
 const n=file==='start'?2:4;
 ids.split(' ').forEach((k,i)=>pics[k]='background-image:url('+file+'.webp);background-size:'+n*100+'%;background-position:'+i%n*100/(n-1)+'% '+Math.floor(i/n)*100/(n-1)+'%');
}
function photo(k){return pics[k]?'<span aria-hidden="true" class="food" style="'+pics[k]+'"></span>':ic(k,42)}
symbols.zoom='<circle cx="17" cy="17" r="12"/><path d="m26 26 10 10M11 17h12m-6-6v12"/>';
symbols.down='<path d="m8 14 12 12 12-12" stroke-width="3.5"/>';
symbols.pause='<path d="M13 8v24m14-24v24" stroke-width="6"/>';
symbols.bell='<path d="M6 28h28q-4-4-4-12a10 10 0 0 0-20 0q0 8-4 12M16 33q4 5 8 0M18 5V3h4v2"/>';
symbols.star='<path d="M20 3l5.2 11 12 1.4-8.8 8.5 2.4 12L20 30l-10.8 5.9 2.4-12-8.8-8.5L14.8 14Z"/>';
