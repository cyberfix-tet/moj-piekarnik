'use strict';
// Times for baking are checkpoints in minutes. Microwave times are seconds.
const modes={
 fan:['Termoobieg','Wiatraczek w kółku. Bez kreski nad nim lub pod nim.',50,230,300],
 lower:['Grzanie od dołu z nawiewem','Wiatraczek w kółku z kreską na dole.',100,230,300],
 topfan:['Grill z nawiewem','Wiatraczek pod kreską u góry.',100,230,300],
 grill:['Grill','Tylko kreska u góry. Bez wiatraczka.',1,3,90],
 micro:['Mikrofale'],def:['Rozmrażanie']
};
const cats={
 meat:['Mięso','whole','Wybierz kawałek. Sprawdź wagę i opis.'],
 cake:['Ciasta i ciastka','babka','Wybierz wypiek i sprawdź wielkość formy.'],
 veg:['Warzywa','veggies','Wybierz warzywo'],
 fish:['Ryby','salmon','Świeże lub całkiem rozmrożone'],
 meal:['Pizza i obiad','pizza','Wybierz danie'],
 bun:['Pieczywo','rolls','Do upieczenia'],
 warm:['Podgrzej','soup','Gotowe jedzenie z lodówki'],
 def:['Rozmroź','bread','Według wagi albo czasu'],
 frozen:['Mrożonki','iceBag','Do pieczenia prosto z zamrażarki'],
 own:['Inna potrawa','book','Wybierz tryb']
};
const foods={};
function add(cat,raw){
 for(const line of raw.trim().split('\n')){
  const [id,pic,name,detail,t,m,ref,kw='',safety='',note='',taste='',first='',tip='']=line.split('|');
  foods[id]={cat,id,pic,name,detail,t:+t,m:+m,ref,kw,safety:+safety,note,taste,first:Number(first)||+m,tip,mode:'fan'};
 }
}
add('meat',`
breast|breast|Pierś kurczaka|Filet bez kości. Kilka filetów ułóż obok siebie.|180|20|breast|kurczak piersi filet kurczę drobiowy|74|Jedna warstwa. Zwykle 20–25 min.|Daj mięsu odpocząć 5 min.
thigh|thigh|Górne części udek|Z kością, skórą do góry|180|40|thigh:2|kurczak udko udziec uda udka nóżka nóżki|74|Skórą do góry. Zwykle 40–50 min.
quarter|quarter|Całe udka kurczaka|Udo z pałką, na podpieczonych warzywach|180|45|quarter|ćwiartki kurczaka nóżki całe udko ćwiartka|74|Sprawdź po 45 min.
leg|leg|Pałki kurczaka|Podudzia z kością|180|40|leg|kurczak udka pałeczki nóżki pałka podudzie|74|Zwykle 40–45 min.|||Gdy zostanie 20 minut, obróć pałki.
whole|whole|Cały kurczak|1,5 kg, bez nadzienia. Musi się swobodnie obracać.|180|90|whole2|kurczak w całości kurczę kura|74|Zostaw miejsce na swobodny obrót.|Sprawdź pierś, udo i miejsce przy skrzydle.|80|Gdy zostanie 45 minut, polej kurczaka sokiem z pieczenia.
wing|wing|Skrzydełka|Z kurczaka, jedna warstwa|180|45|wing:2|skrzydełko kurczak skrzydła|74|Zwykle 45–50 min.
nuggets|nuggets|Nuggetsy|Domowe, małe kawałki w panierce|200|10|nuggets|nuggets kurczak kąski|74|Zwykle 10–15 min.|||W połowie obróć kawałki.
turkey|breast|Pierś indyka|1 kg, bez farszu, na warzywach|170|60|turk:1|indyk indyka filet|74|Użyj naczynia z pokrywką.||60
loin|loin|Schab • 1 kg|W całości, pod przykryciem|180|60|loin:2|schabowy wieprzowina pieczeń|70|Dodaj pół szklanki soku jabłkowego. Przykryj.|Gdy osiągnie 70°C, odczekaj 15 min przed krojeniem.|50
bigloin|loin|Schab • 1,5 kg|W całości, pod przykryciem|180|90|loin:2|schabowy wieprzowina pieczeń|70|Dodaj pół szklanki soku jabłkowego. Przykryj.|Gdy osiągnie 70°C, odczekaj 15 min przed krojeniem.|75
chop|chops|Kotlety schabowe|Bez panierki, po 250 g z kością, na podpieczonych ziemniakach|180|20|chops:1|schab kotlet wieprzowina plaster plastry|70|Bez panierki. Ziemniaki wcześniej podpieczone.|Po wyjęciu odczekaj 3 min.| |Gdy zostanie 10 minut, obróć kotlety.
minced|patties|Kotlety mielone|Małe, wieprzowe, w jednej warstwie|180|30|minced|kotleciki mielone kotlet mielony wieprzowe pieczone|71|Sprawdź najgrubszy kotlet.
neck|neck|Karkówka|1 kg w grubych plastrach, z warzywami|180|90|neck|karczek wieprzowina kark|70|Dodaj szklankę wody. Przykryj. Wstaw do zimnego pieca.|Sprawdź też miękkość. Zwykle 90–120 min. Przed krojeniem odczekaj 3 min.||Obróć w trakcie. Pilnuj, by płyn nie wysechł.
ribs|ribs|Żeberka do zrumienienia|Już uduszone do miękkości|160|15|ribs2:1|żeberko wieprzowina|74|Tylko do zrumienienia. Zwykle 15–20 min.|||Co 5 min posmaruj gorącym sosem.
tenderloin|tenderloin|Polędwiczka wieprzowa|Środkowa część, 350 g, już obsmażona z każdej strony|180|12|porkPL:1|wieprzowina polędwica|70|Czas dla obsmażonego środkowego kawałka.|Po upieczeniu odczekaj 5 min przed krojeniem.
ham|loin|Szynka wieprzowa|1,5 kg w całości z cebulą|170|90|hampl:1|pieczeń wieprzowina szynki|70|W naczyniu żaroodpornym.|Po upieczeniu odczekaj co najmniej 3 min.|75
saus|saus|Kiełbaski|Surowe, wieprzowe|170|20|saus|kiełbasa kiełbaski biała wieprzowina|71|Zwykle 20–25 min.|||Obróć kilka razy w trakcie.
balls|balls|Pulpety wołowe|Małe, po ok. 30 g, z serem|180|15|meatballs:1|wołowina kulki klopsy klopsiki mielone|71|Zwykle 15–20 min.|Zmierz w mięsie obok sera.
loafmeat|meatLoaf|Pieczeń mielona|500 g wołowiny w keksówce|170|40|loaf:1|mielone wołowina klops rzymska|71|Zwykle 40–45 min.|Odczekaj 5 min przed krojeniem.
beef|sauce|Gulasz wołowy|850 g mięsa w lekko wrzącym sosie|140|180|beef2|wołowina duszona wołowy|74|Gulasz ma się gotować. Przykryj go.|Po 150 min odkryj na ostatnie 30 min. Sprawdź miękkość.
`);
add('cake',`
cookie|cookie|Pierniczki|Grubość 3–5 mm, ułóż z odstępami|160|8|ginger|pierniki piernik gwiazdki ciasteczka świąteczne||Jedna warstwa z odstępami. Obracanie talerza jest normalne.|Sprawdź, czy ciastka są dopieczone i mają złote brzegi.|8
ginger|ginger|Duży piernik|Orkiszowy, forma 25 × 11 cm|160|50|piernik|pierniki pierniczek świąteczny||Zwykle 50–60 min.
babka|babka|Babka|W tortownicy|170|30|am|baba babka wielkanocna||Zwykle 30–45 min.
sponge|sponge|Biszkopt|Tortownica 26 cm|160|40|am|tort biszkoptowy||Zwykle 40–45 min. Sprawdź środek.
pie|pie|Szarlotka|3 jabłka pod cienkim ciastem|180|20|piep|jabłecznik z jabłkami||Zwykle 20–30 min.|Sprawdź, czy ciasto się zrumieniło i dopiekło.
cheese|cheese|Mały sernik|300 g serka, forma 20 cm|160|30|cheese|sernik serowy|71|Tylko niski sernik.|Środek ma być ścięty.
yeast|yeast|Ciasto drożdżowe|Wyrośnięty placek z kruszonką|180|30|yeast|drożdżówka drożdżowiec placek z kruszonką drożdżowy||Zwykle 30–40 min.|Wbij patyczek w środek. Nie powinno być na nim surowego ciasta.
carrotcake|carrotcake|Ciasto marchewkowe|Z rodzynkami, wysoka forma 20 × 20 cm|140|60|carrotcake|marchewkowiec ciasto z marchewką||Około 60 min.|Wbij patyczek w środek. Nie powinno być na nim surowego ciasta.
muffin|muffin|Babeczki|Małe muffinki z owocami|180|20|muff|muffiny muffins babeczka||Zwykle 20–25 min.
nuts|nutCake|Ciasto orzechowe|W tortownicy|170|30|am|orzechowiec orzechy||Zwykle 30–35 min.
tart|tart|Tarta owocowa|Tortownica 28 cm|150|35|am|tarta owoce||Zwykle 35–45 min. Sprawdź spód.|Sprawdź, czy spód jest dopieczony.
cherry|cherry|Ciasto z wiśniami|W formie szklanej do pieczenia|170|35|am|wiśnie wiśniowe||Zwykle 35–45 min.
brown|brownie|Brownie|Czekoladowe, forma 20 × 20 cm|160|30|brown3|brownies czekolada orzechy||Zwykle 30–35 min.|Wilgotny środek, bez surowego ciasta.
lemon|lemon|Ciasto cytrynowe|Podłużna forma na 900 g|160|45|lemon|cytrynowiec cytrynowa||Zwykle 45–50 min.
banana|banana|Chlebek bananowy|Podłużna forma na 900 g|140|70|banana|banany ciasto bananowe||Zwykle 70–75 min.
biscuit|biscuit|Kruche ciastka|Z żurawiną, grubość 1 cm|160|12|biscuit2|ciasteczka żurawinowe||Zwykle 12–15 min.|Jasnozłote brzegi wystarczą.
oats|biscuit|Ciastka owsiane|Małe, spłaszczone|160|10|oats|ciasteczka płatki owsiane||Zwykle 10–15 min.|Wyjmij, gdy są złociste.
cinn|bun|Cynamonki|Wyrośnięte, w formie|180|30|cinn|ślimaczki drożdżówki bułki drożdżowe||Zwykle 30–35 min.|Sprawdź też ciasto między bułeczkami.||Zerknij po 20 min, czy wierzch się nie przypala.
meringue|meringue|Małe bezy|Drobne beziki|100|60|meringue|beza beziki||Zwykle 60–75 min.|Suche bezy łatwo odchodzą od podłoża.
turnover|turnover|Rożki z jabłkami|Ciasto francuskie z duszonymi jabłkami|200|20|turnover|ciastka francuskie jabłka rożek rożki jabłkowe||Zwykle 20–25 min.|Ciasto powinno się zrumienić. Odczekaj 10 minut. Nadzienie jest gorące.
apple|apple|Pieczone jabłka|Bez gniazd nasiennych|180|20|apple|jabłko jabłka owoce||Natnij skórkę dookoła.|Sprawdź miękkość.
crumble|apple|Jabłka z kruszonką|Poduszone jabłka pod kruszonką|180|20|crumble|crumble||Mała porcja.|Sprawdź, czy kruszonka jest złocista i upieczona.
`);
add('fish',`
fish|salmon|Łosoś|Filet, około 2–3 cm grubości|160|10|fish|łososiowy łososia filet|63|Zwykle 10–15 min.
cod|cod|Dorsz|Filet 175 g z kruszonką|180|10|cod:1|dorsza dorsz filet|63|Zwykle 10–15 min.
carp|carp|Karp|Dzwonka, w jednej warstwie|180|20|carp|karpia karp wigilijny|63|Zwykle 20–25 min.|||Obróć w trakcie.
trout|trout|Pstrąg|W całości, skóra nacięta|180|15|trout|pstrąga ryba w całości|63|Zwykle 15–20 min.
sticks|fingers|Paluszki rybne|Domowe, w panierce, ułożone obok siebie|180|15|fish2:1|paluszki dorsz|63|Ułóż w jednej warstwie.|||Obróć w połowie.
`);
add('veg',`
potato|potato|Ziemniaki|Surowe łódeczki, jedna warstwa|180|35|potato|kartofle ziemniaczki ziemniak pieczone talarki||Ułóż pojedynczo. Zwykle 35–40 min.
jacket|jacket|Ziemniaki w mundurkach|Małe, w całości, natłuszczone|180|50|jacket|ziemniak w skórce całe ziemniaki pieczone kartofle mundurkach||Zwykle 50–60 min.
chips|fries|Frytki domowe|Grube, ze świeżych ziemniaków|180|45|chips|fryty ziemniaki||Zwykle 45–50 min.|||Kilka razy obróć.
sweet|potato|Bataty|Łódeczki|180|40|sweet|słodkie ziemniaki||Zwykle 40–45 min.
carrot|carrot|Marchewka|Podgotowana przez 5 minut|180|30|roastcarrots|marchew marchewki||Zwykle 30–40 min.
broc|broccoli|Brokuł|Luźno rozłożone różyczki|160|25|broc|brokuły||Rozłóż luźno.|||Obróć w połowie.
sprouts|sprouts|Brukselka|Małe główki, lekko natłuszczone|180|15|sprouts|brukselki kapustka brukselska||Zwykle 15–20 min.|||W połowie obróć brukselki.
cauli|cauli|Kalafior|Luźno rozłożone różyczki|180|25|cauli2|kalafiora||Rozłóż luźno.|||Obróć w połowie.
pumpkin|pumpkin|Dynia|Piżmowa, małe kostki|180|25|pumpkin|dynię||Zwykle 25–30 min.
pumpkin2|pumpkin|Dynia w kawałkach|Piżmowa, grube łódeczki|180|35|pumpkin|dynię||Zwykle 35–45 min.
zucchini|zucchini|Cukinia|W kawałkach|180|15|zucchini|cukinię kabaczek||Zwykle 15–20 min.|||Obróć w połowie.
pepper|pepper|Papryka|Połówki, skórką do góry|200|30|pepper2|paprykę||Zwykle 30–35 min.|Skórka powinna się pomarszczyć.
beet|beet|Buraki|Ugotowane, w grubych cząstkach|180|25|beet|buraczki burak
asparagus|asparagus|Szparagi|Świeże, pojedyncza warstwa|180|12|asparagus|szparag
tomato|tomato|Pomidory|Połówki, bez nadzienia|140|60|tomato|pomidor
mush|mush|Pieczarki z serem|Podpieczone, z gotowym farszem|200|8|mush|grzyby pieczarka|74|Tylko do zapieczenia.|Sprawdź też, czy ser się roztopił.|8
aub|aub|Bakłażan|Nacięte połówki, bez farszu|200|30|aub|bakłażany
`);
add('meal',`
thin|pizza|Pizza domowa|Cienka, 25 cm, gotowe dodatki. Na zimnej formie może piec się dłużej.|220|8|pizza|pizza świeża||Przy zimnej formie pieczenie może potrwać dłużej.|Sprawdź, czy spód jest dopieczony. Trzymaj do zrumienienia.|8
openroll|openroll|Zapiekanki z pieczarkami|Krótka bagietka z podsmażonymi pieczarkami i serem|180|10|openroll|zapiekanka na bagietce bułce pieczywo ser||Sprawdź, czy ser się roztopił.
golabki|golabki|Gołąbki|W obgotowanej kapuście, z ugotowanym ryżem i usmażonym mięsem|200|30|golas|gołąbek kapusta|74|Podlej rosołem. Piecz pod przykryciem.
pasta|lasagne|Zapiekanka z makaronu|Ugotowany makaron z sosem i serem|180|15|casserole|makaronowa spaghetti|74|Zwykle 15–20 min.
lasagna|lasagne|Lasagne domowa|Ze świeżym makaronem i ugotowanym sosem|180|25|lasagna|lazania zapiekanka lasagna|74|Zwykle 25–30 min.
gratin|gratin|Zapiekanka ziemniaczana|Cienkie plastry w gorącej śmietance z mlekiem|140|60|gratin|ziemniaki gratin|74|Zwykle 60–75 min.|Sprawdź też, czy ziemniaki są miękkie.
quiche|quiche|Tarta bez spodu|Masa jajeczna z obgotowanymi warzywami|160|25|quiche|quiche omlet jajka zapiekanka|71|Zwykle 25–30 min.|Sprawdź, czy jajka się ścięły.
toast|toast|Tosty z serem|Podwójne, z szynką|170|20|toast|kanapki zapiekane grzanki tosty||Z gotową szynką.|Sprawdź, czy są gorące i złociste.
waf|waf|Kiełbaski w cieście|Małe, wieprzowe w cieście francuskim|180|25|waf|kiełbasa parówki rogaliki|71|Ułóż z odstępami.|Sprawdź temperaturę kiełbaski i dopieczenie ciasta.
`);
add('bun',`
bread|loaf|Chleb pszenny|Wyrośnięty, forma na 900 g|200|30|bread|bochenek chlebek biały||Zwykle 30–35 min.|Złoty, dopieczony spód wydaje głuchy dźwięk przy stuknięciu.
whiteRoll|whiteRoll|Bułki pszenne|Wyrośnięte, po ok. 100 g|210|25|whiteRoll|białe bułki pszenne bułka kajzerki bułeczki||Zwykle 25–30 min.|Sprawdź, czy są rumiane i dopieczone od spodu.
rolls|rolls|Bułki razowe|Małe, wyrośnięte|180|15|rolls|bułeczki bułka domowe drożdżowe||Zostaw odstępy.|Sprawdź, czy się zrumieniły i są dopieczone.
garlic|garlic|Bagietka czosnkowa|Kromki z masłem czosnkowym, grubość 2 cm|180|8|garlic|bagietki pieczywo czosnkowe grzanki z czosnkiem bułka||Zwykle 8–12 min.|Sprawdź, czy brzegi są złociste i chrupiące.
scones|rolls|Kruche bułeczki|Małe, na proszku do pieczenia|200|12|scones|scones bułki||Zwykle 12–15 min.|Sprawdź, czy są złociste i dopieczone.
flaky|twists|Paluchy serowe|Z ciasta francuskiego|180|20|flaky|ciasto francuskie paluszki||Zwykle 20–25 min.|Ciasto powinno urosnąć i się zrumienić.
`);
function item(id,cat,pic,name,detail,mode,t,m,kw='',note=''){
 foods[id]={cat,id,pic,name,detail,mode,t,m,first:m,kw,note,ref:cat==='def'?'deff':'am',safety:cat==='warm'&&id!=='micro'?74:0};
}
for(const [id,pic,name] of [['pizza','pizza','Pizza mrożona'],['fries','fries','Frytki mrożone'],['lasagne','lasagne','Lasagne mrożona'],['fingers','fingers','Paluszki rybne mrożone'],['baguette','baguette','Bagietka mrożona'],['froll','rolls','Bułki do odpiekania'],['fchick','nuggets','Nuggetsy mrożone'],['fveg','veggies','Warzywa mrożone'],['ffish','cod','Filet rybny mrożony'],['other','iceBag','Inna mrożonka']])
 item(id,'frozen',pic,name,'Ustawienia z opakowania','fan',0,0,'mrożonki mrożone');
item('dinner','warm','meal','Obiad na talerzu','Jedna porcja, już ugotowana','micro',700,60,'mięso kurczak schab ziemniaki podgrzać odgrzać','Rozłóż równomiernie. Przykryj luźno.');
item('soup','warm','soup','Zupa','Miseczka z lodówki','micro',450,60,'rosół pomidorowa','Zamieszaj przed grzaniem. Uważaj na parę.');
item('sauce','warm','sauce','Sos lub gulasz','Miseczka, gotowa potrawa','micro',700,60,'mięso','Przykryj luźno. Mieszaj pomiędzy cyklami.');
item('vegheat','warm','veg','Warzywa','Porcja ugotowanych warzyw','micro',700,60,'marchewka','Przykryj luźno. Przemieszaj po grzaniu.');
item('potheat','warm','boiled','Ziemniaki','Jedna porcja ugotowanych ziemniaków','micro',700,60,'ziemniaki kartofle ugotowane');
item('chopheat','warm','chops','Kotlet','Jeden usmażony kotlet z lodówki','micro',700,60,'kotlet schabowy mielony usmażony');
// Short first checks for a small portion from the fridge, never a doneness guarantee.
item('pierogi','warm','pierogi','Pierogi','Ugotowane, ułożone obok siebie','micro',700,60,'pierogi ruskie z mięsem z serem pierożki');
item('pastawarm','warm','fusilli','Makaron z sosem','Mała porcja ugotowanego makaronu','micro',700,60,'spaghetti makaron z sosem kluski');
item('bigos','warm','bigos','Bigos','Mała porcja ugotowanego bigosu','micro',700,60,'bigos kapusta z mięsem');
item('crepe','warm','crepe','Naleśnik','Jeden usmażony, bez nadzienia','micro',700,30,'naleśniki naleśnika');
item('rice','warm','rice','Ryż','Mała porcja ugotowanego ryżu','micro',700,60,'ryż biały ugotowany ryżu');
item('cabbage','warm','golabki','Gołąbek w sosie','Jeden ugotowany gołąbek z lodówki','micro',700,60,'gołąbki z sosem gołąbków');
item('slices','warm','slices','Pieczeń w sosie','Cienkie plastry pieczeni, obok siebie w sosie','micro',700,60,'mięso pieczone schab szynka plastry pieczeni');
foods.rice.ref='rice';foods.cabbage.ref='cabbage';foods.slices.ref='slices';
item('reheat','warm','book','Inna potrawa','Gotowe danie z lodówki','micro',700,0,'podgrzewanie własne inna potrawa inne danie własny czas moc');
foods.pierogi.ref='pierogi';
foods.crepe.ref='crepe';
foods.pastawarm.ref=foods.bigos.ref='warm';
item('micro','warm','micro','Mikrofalówka','Wybierz moc i czas','micro',0,0,'waty czas mikrofale mikrofala');
item('defmeat','def','loin','Mięso','Od 200 g do 1 kg','def',1,0,'schab wołowina');
item('defbird','def','whole','Drób','200–1000 g','def',1,0,'kurczak indyk');
item('defveg','def','veg','Warzywa','100 do 500 g','def',2,0,'brokuły');
item('defbread','def','bread','Pieczywo','Mała porcja, na czas','def',3,0,'bułka bułki chleb','Zdejmij woreczek i klipsy.');
item('deftime','def','book','Inna potrawa','Rozmrażanie na czas','def',3,0,'potrawa danie czas');
for(const id of ['fan','lower','topfan','grill']) item(id,'own',id,modes[id][0],({fan:'Temperatura i czas',lower:'Do mocniejszego pieczenia spodu',topfan:'Do rumienienia z nawiewem',grill:'Opiekanie od góry, poziom 1–3'})[id],id,0,0,'ręcznie samodzielnie własny przepis stopnie czas');
const programs=['Świeże warzywa','Ziemniaki obrane / ugotowane','Pieczone ziemniaki','Kawałki kurczaka lub ryby','Ciasto','Szarlotka','Tarta wytrawna (quiche)','Napój lub zupa','Obiad na talerzu','Sos lub gulasz','Mrożona pizza','Mrożone frytki','Mrożona lasagne'];
// A combined program is only for a recipe that also specifies microwave power.
const combinations=['fan','lower','grill','topfan'];
const ovenNames={fan:'Termoobieg',lower:'Dół z nawiewem',topfan:'Grill z nawiewem',grill:'Grill',static:'Góra–dół',micro:'Mikrofale'};
const comboId=base=>'k'+base;
for(const base of combinations){
 const id=comboId(base);
 item(id,'own',base,ovenNames[base]+' z mikrofalami','Tylko do przepisu z mocą w watach',base,0,0,'kombi mikrofale '+ovenNames[base]);
 foods[id].combined=true;
}
for(const [id,pic,title] of [['timedMeat','loin','Mięso'],['timedVeg','veg','Warzywa']]){
 item(id,'def',pic,title,'Na czas, bez ważenia','def',3,0);
}
foods.baguette.kw+=' zapiekanka na bagietce';
foods.deftime.detail='Na czas, bez ważenia';
foods.defbread.detail='Kromka chleba lub mała bułka';
foods.defmeat.detail='200–1000 g';
foods.defveg.detail='100–500 g';
foods.fan.detail='Temperatura i czas';

item('timedFish','def','salmon','Ryba','Rozmrażanie na czas','def',3,0,'ryby łosoś dorsz');
item('timedBird','def','whole','Drób','Rozmrażanie na czas','def',3,0,'kurczak indyk udka skrzydełka');
