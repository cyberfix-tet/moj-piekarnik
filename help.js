'use strict';
const trouble={
 spin:['Talerz się kręci','Obracanie jest normalne także przy pieczeniu. Nie blokuj talerza. Do pierniczków wybierz słoneczko, potem wiatraczek w kółku i 160°C.','fan','Widać moc w watach lub znak mikrofal? Przerwij pieczenie kwadratem.','food:cookie','Pokaż pierniczki'],
 hard:['Mięso jest twarde','Chudy schab i pierś łatwo wysuszyć. Użyj termoobiegu i sprawdź środek termometrem.','therm','Karkówka lub gulasz mogą potrzebować dłuższego duszenia z płynem pod przykryciem. Sprawdź rodzaj mięsa.','cat:meat','Wybierz mięso'],
 stop:['Jak przerwać grzanie?','Krótko dotknij kwadratu pod kluczykiem na piecu. Sprawdź, czy grzanie ustało.','stop','Telefon nie steruje piecem. Nie przytrzymuj kwadratu, bo możesz włączyć blokadę.'],
 lock:['Blokada • świeci kluczyk','Przytrzymaj kwadrat pod kluczykiem przez 3 sekundy. Puść po długim sygnale.','stop','Sprawdź, czy zniknął znak blokady. Tak samo włącza się blokadę w stanie gotowości.'],
 heat:['Piec nie grzeje','Przerwij pracę kwadratem. Sprawdź, czy drzwi się domykają i czy nie świeci kluczyk.','stop','Jeśli przy właściwym trybie nadal nie grzeje, nie używaj urządzenia. Skontaktuj się z serwisem Amica.','info:lock','Sprawdź blokadę'],
 symbols:['Jaki to znak?','Do zwykłego pieczenia wybierz słoneczko nad AUTO, a potem wiatraczek w kółku bez dodatkowych kresek.','sun','Ukośne fale u góry to mikrofale. Pionowe fale w kółku na dole to nagrzewanie.','keys','Sprawdź przyciski'],
 empty:['Widzę fale lub waty','Chcesz piec? Nie uruchamiaj mikrofal. Dotknij kwadratu. Wybierz słoneczko nad AUTO.','stop','Przy mikrofalach i trybie łączonym wyjmij metal. Nigdy nie uruchamiaj pustej mikrofalówki.','info:symbols','Znaki na ekranie'],
 heatup:['Jak nagrzać piec?','Ustaw termoobieg bez mikrofal, temperaturę i czas. Zostaw sam talerz na rolkach.','hot','Dotknij kółka obok AUTO, potem trójkąta. Wstaw potrawę po 3 sygnałach.','food:fan','Ustaw termoobieg'],
 time:['Miga 00:00','Ustaw godzinę plusem lub minusem. Potwierdź zegarem.','time','Aby zmienić ustawioną godzinę, przytrzymaj zegar 3 sekundy w trybie gotowości.'],
 short:['Mniej niż 10 minut','Przy pieczeniu ustaw 10 minut. Obserwuj czas na piecu. Zatrzymaj wcześniej kwadratem.','stop','Po 10 minutach grzanie się skończy. Jeśli nie znasz czasu, zostań przy piecu i pilnuj potrawy.','food:fan','Ustaw ręcznie'],
 cookware:['Jakie naczynie?','Do pieczenia wybierz naczynie do piekarnika odporne na daną temperaturę. Do grilla co najmniej 300°C.','dish','Do mikrofal tylko naczynia do mikrofal, bez metalu. Stojak z zestawu tylko do samego grilla. Talerz i rolki zostają na miejscu.'],
 probe:['Jak zmierzyć środek?','Wyjmij danie w rękawicach. Wbij czysty termometr do żywności w najgrubsze miejsce, omijaj kość.','therm','Sprawdź kilka miejsc. Przy całym kurczaku sprawdź pierś, wnętrze uda i miejsce przy skrzydle. Wyjmij termometr przed dalszym grzaniem.'],
 autoWeight:['Nie znam wagi do AUTO','Nie uruchamiaj programu AUTO. Zważ jedzenie bez naczynia.','dish','Nie masz wagi? Wybierz ustawienia dla swojej potrawy lub z opakowania.','home','Wybierz danie'],
 weight:['Nie znam wagi do rozmrażania','Zważ jedzenie bez naczynia albo rozmrażaj w lodówce.','def','Jeśli producent podaje czas do tego trybu, możesz wybrać D03. Po mikrofalach od razu ugotuj lub upiecz surową żywność.','food:deftime','Znam czas'],
 combo:['Słoneczko z falami','To pieczenie razem z mikrofalami. Użyj tylko ze sprawdzonymi ustawieniami trybu łączonego.','combo','Potrzebujesz naczynia do mikrofal i do piekarnika. Bez metalu. Do zwykłego pieczenia wybierz samo słoneczko.','cat:own','Zwykłe pieczenie'],
 top:['Gdzie jest góra–dół?','Instrukcja tego modelu nie wymienia zwykłego trybu góra–dół.','fan','Sprawdź temperaturę podaną dla termoobiegu. Dodatkowa kreska pod wiatraczkiem oznacza grzanie od spodu z nawiewem.','cat:own','Wybierz tryb'],
 sound:['Nie słyszę głosu','Włącz głośność multimediów. W telefonie ustaw polski głos do odczytywania tekstu.','sound','Do pracy bez internetu może być potrzebne pobranie głosu w ustawieniach telefonu.'],
 clean:['Jak wyczyścić?','Odłącz zasilanie i zaczekaj, aż urządzenie ostygnie. Użyj miękkiej, wilgotnej ściereczki.','dish','Usuń resztki ze środka i uszczelek. Nie używaj ostrych skrobaków ani myjki parowej.'],
 smoke:['Dym lub ogień','Nie otwieraj drzwiczek. Wyłącz urządzenie lub odłącz zasilanie, jeśli jest to bezpieczne.','alert','W razie zagrożenia odejdź i dzwoń pod numer 112. Nie używaj pieca do czasu sprawdzenia.'],
 install:['Ikona na telefonie','Na Androidzie otwórz w Chrome. Dotknij trzech kropek i wybierz „Dodaj do ekranu głównego” lub „Zainstaluj aplikację”.','home','Na iPhonie otwórz w Safari, wybierz „Udostępnij” i „Do ekranu początkowego”. Otwórz ikonę raz z internetem.']
};
const keyinfo=[
 'Cztery ukośne fale służą do ustawiania mikrofal. Jedzenie musi być w środku przed uruchomieniem.',
 'Samo słoneczko wybiera grzanie bez mikrofal. Zmieniaj znak plusem albo minusem.',
 trouble.combo[1],
 'Wybierz D01 dla mięsa, D02 dla warzyw lub D03 na czas.',
 'Wybór jednego z 13 programów. Część używa mikrofal.',
 'Pionowe fale w kółku służą do nagrzewania. '+trouble.heatup[1],
 'Po wybraniu trybu ustawia długość pracy. Gdy widać godzinę, przytrzymaj zegar 3 sekundy, żeby ją zmienić.',
 'Po wyborze trybu pozwala ustawić temperaturę, poziom grilla, moc lub wagę. Zmieniaj plusem albo minusem.',
 'Uruchamia ustawiony program. Użyj dopiero po sprawdzeniu trybu. Nie naciskaj dla próby.',
 'Zmniejsza wartość lub zmienia wybrany tryb.',
 'Zwiększa wartość lub zmienia wybrany tryb.',
 'Krótko dotknij, aby przerwać. Aby zdjąć blokadę, przytrzymaj przez 3 sekundy.'
];
