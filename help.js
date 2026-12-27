'use strict';
const trouble={
 spin:['Talerz się kręci','Talerz może się obracać także przy pieczeniu.','fan','Nie blokuj go. Jedzenie połóż w naczyniu na talerzu.'],
 hard:['Mięso jest twarde','Pierś i schab łatwo wysuszyć. Wybierz ustawienia dla swojej porcji.','dish','Karkówka lub gulasz mogą potrzebować dłuższego duszenia z płynem pod przykryciem. Sprawdź rodzaj mięsa.','cat:meat','Wybierz mięso'],
 stop:['Jak zatrzymać grzanie?','Dotknij krótko przycisku pod kluczykiem.','stop','Dym? Zostaw drzwi zamknięte. Jeśli nie ma dymu i piec nadal grzeje, otwórz drzwi.'],
 lock:['Świeci kluczyk na wyświetlaczu','Przytrzymaj przycisk pod kluczykiem przez 3 sekundy.','stop','Puść po długim sygnale. Sprawdź, czy kluczyk zgasł.'],
 heat:['Piec nie grzeje','Przerwij program przyciskiem pod kluczykiem. Sprawdź drzwi i blokadę.','stop','Jeśli nadal nie grzeje, nie używaj pieca. Skontaktuj się z serwisem Amica.','info:lock','Sprawdź blokadę'],
 symbols:['Jaki to znak?','Do zwykłego pieczenia wybierz słoneczko nad AUTO, a potem wiatraczek w kółku bez dodatkowych kresek.','sun','Ukośne fale u góry to mikrofale. Pionowe fale w kółku na dole to nagrzewanie.','keys','Sprawdź przyciski'],
 empty:['Widzę liczbę z literą W','To moc mikrofal. Do zwykłego pieczenia nie włączaj tego trybu.','stop','Dotknij krótko przycisku pod kluczykiem.','food:fan','Ustaw pieczenie'],
 heatup:['Jak nagrzać piec?','Wybierz termoobieg bez mikrofal. Ustaw temperaturę i czas. Zostaw tylko talerz na rolkach.','hot','Dotknij kółka obok AUTO, potem trójkąta. Wstaw potrawę po 3 sygnałach.','food:fan','Ustaw termoobieg'],
 time:['Miga 00:00','Ustaw godzinę plusem lub minusem. Potwierdź zegarem.','time','Aby zmienić ustawioną godzinę, przytrzymaj zegar 3 sekundy w trybie gotowości.'],
 short:['Mniej niż 10 minut','Przy pieczeniu najkrótszy czas to 10 minut.','stop','Podaj czas z przepisu. Pokażę, kiedy zatrzymać piec.','food:fan','Ustaw czas'],
 cookware:['Jakie naczynie?','Do pieczenia wybierz naczynie do piekarnika odporne na daną temperaturę. Do grilla co najmniej 300°C.','dish','Do mikrofal bez metalu. Z grzaniem użyj szkła do obu trybów. Stojak tylko do samego grilla. Nie kładź jedzenia wprost na talerzu obrotowym.'],
 probe:['Jak zmierzyć środek?','Wyjmij danie w rękawicach. Wbij czysty termometr do żywności w najgrubsze miejsce, omijaj kość.','therm','Sprawdź kilka miejsc. Przy całym kurczaku sprawdź pierś, wnętrze uda i miejsce przy skrzydle. Wyjmij termometr przed dalszym grzaniem.'],
 combo:['Pieczenie z mikrofalami','Piec grzeje i jednocześnie używa mikrofal.','combo','Tylko do przepisu, który podaje też moc mikrofal. Bez metalu.','recipe:combo','Wybierz rodzaj grzania'],
 top:['Góra–dół w przepisie','Ten piec nie ma grzania góra–dół.','static','Jeśli przepis podaje temperaturę dla termoobiegu, użyj jej bez zmian.','recipe:static','Przelicz na termoobieg'],
 sound:['Nie słyszę głosu','Włącz głośność multimediów. W telefonie ustaw polski głos do odczytywania tekstu.','sound','Do pracy bez internetu może być potrzebne pobranie głosu w ustawieniach telefonu.'],
 clean:['Jak wyczyścić?','Odłącz zasilanie i zaczekaj, aż urządzenie ostygnie. Użyj miękkiej, wilgotnej ściereczki.','dish','Usuń resztki ze środka i uszczelek. Nie używaj ostrych skrobaków ani myjki parowej.'],
 smoke:['Dym lub ogień','Nie otwieraj drzwiczek. Wyłącz urządzenie lub odłącz zasilanie, jeśli jest to bezpieczne.','alert','W razie zagrożenia odejdź i dzwoń pod numer 112. Nie używaj pieca do czasu sprawdzenia.'],
 install:['Ikona na telefonie','Na Androidzie otwórz w Chrome. Dotknij trzech kropek i wybierz „Dodaj do ekranu głównego” lub „Zainstaluj aplikację”.','home','Na iPhonie otwórz w Safari, wybierz „Udostępnij” i „Do ekranu początkowego”. Otwórz ikonę raz z internetem.']
};
const keyinfo=[
 'Ten przycisk włącza ustawienia mikrofalówki. Przed grzaniem włóż jedzenie. Bez metalu.',
 'Samo słoneczko wybiera grzanie bez mikrofal. Naciskaj plus, aż zobaczysz właściwy znak.',
 trouble.combo[1],
 'Wybierz D01 dla mięsa, D02 dla warzyw lub D03 na czas.',
 'Piec ma 13 programów AUTO. Potrzebna jest waga jedzenia bez naczynia.',
 'Pionowe fale w kółku służą do nagrzewania. '+trouble.heatup[1],
 'Po wybraniu trybu ustawia długość pracy. Gdy widać godzinę, przytrzymaj zegar 3 sekundy, żeby ją zmienić.',
 'Po wyborze trybu pozwala ustawić temperaturę, poziom grilla, moc lub wagę. Zmieniaj plusem albo minusem.',
 'Uruchamia ustawiony program. Użyj dopiero po sprawdzeniu trybu. Nie naciskaj dla próby.',
 'Zmniejsza wartość lub zmienia wybrany tryb.',
 'Zwiększa wartość lub zmienia wybrany tryb.',
 'Krótko dotknij, aby przerwać. Aby zdjąć blokadę, przytrzymaj przez 3 sekundy.'
];
trouble.autoWeight=['Jak działa AUTO?','Piec pyta o gramy jedzenia bez naczynia.','scale','Dla całej paczki odczytaj masę netto. Nie znasz wagi? Wybierz danie poza AUTO.','bake','Wybierz danie bez AUTO'];
trouble.riceThaw=['Mrożony ryż','Rozmroź ugotowany ryż w lodówce.','def','Potem od razu podgrzej go w całości do 74°C. Odgrzej tylko raz.'];
trouble.weight=['Rozmrażanie bez ważenia','Masz podany czas? Użyj programu D03.','def','Jeśli nie znasz czasu, rozmroź w lodówce.','food:deftime','Ustaw czas'];
trouble.heatup[3]='Dotknij kółka z falami, potem trójkąta. Wstaw potrawę po trzech sygnałach.';
trouble.stalled=['Czas nie maleje','Po wstawieniu potrawy zamknij drzwi. Przy nagrzewaniu czas może stać.','start','Po przerwie dotknij trójkąta tylko wtedy, gdy nadal widać właściwy program i pozostały czas. Przy samej godzinie nie naciskaj.'];
trouble.grams=['Nie włączaj AUTO','Brak litery „g”? Nie naciskaj trójkąta.','stop','Dotknij krótko przycisku pod kluczykiem. Wróć do menu i wybierz danie.','home','Wróć do menu'];
trouble.noTime=['Nie ma takiego czasu','Nie uruchamiaj pieca. Przerwij przyciskiem pod kluczykiem.','stop','Dla gotowego dania wybierz krótszy czas i sprawdź środek. Przy rozmrażaniu możesz użyć lodówki.','home','Wróć do menu'];
trouble.noPower=['Nie widzę mocy','Nie naciskaj trójkąta. Przerwij przyciskiem pod kluczykiem.','stop','Gdy wróci godzina, dotknij fal i od razu strzałek. Ustaw moc, zanim przejdziesz do czasu.'];
trouble.noWeight=['Nie włączaj programu','Nie zgaduj wagi. Dotknij przycisku pod kluczykiem.','stop','Gdy wróci godzina, wybierz danie bez ważenia.','home','Wróć do menu'];
trouble.unsafe=['Czego nie podgrzewać?','Bez całych jajek, wody z olejem, zamkniętych słoików i butelek z wąską szyjką.','alert','Nie podgrzewaj jedzenia ani mleka dla niemowląt. Nigdy nie uruchamiaj samych mikrofal na pusto.'];
