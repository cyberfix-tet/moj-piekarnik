'use strict';
const trouble={
 spin:['Talerz się kręci','Obracanie jest normalne także przy pieczeniu. Nie blokuj talerza. Do pierniczków wybierz słoneczko, potem wiatraczek w kółku i 160°C.','fan','Moc w watach lub trzy fale oznaczają mikrofale. Zatrzymaj piec kwadratem i wybierz od nowa.','food:cookie','Pokaż pierniczki'],
 hard:['Mięso jest twarde','Chudy schab i pierś łatwo wysuszyć. Użyj termoobiegu i sprawdź środek termometrem.','therm','Karkówka lub gulasz mogą potrzebować dłuższego duszenia z płynem pod przykryciem. Sprawdź rodzaj mięsa.','cat:meat','Wybierz mięso'],
 stop:['Jak wyłączyć piec?','Krótko dotknij kwadratu pod kluczykiem na piecu. Sprawdź, czy grzanie ustało.','stop','Telefon nie steruje piecem. Nie przytrzymuj kwadratu, bo możesz włączyć blokadę.'],
 lock:['Świeci kluczyk','Przytrzymaj kwadrat przez 3 sekundy, aż usłyszysz długi sygnał.','stop','Sprawdź, czy zniknął znak blokady. Tak samo włącza się blokadę w stanie gotowości.'],
 heat:['Piec nie grzeje','Przerwij pracę kwadratem. Sprawdź, czy drzwi się domykają i czy nie świeci kluczyk.','stop','Jeśli przy właściwym trybie nadal nie grzeje, nie używaj urządzenia. Skontaktuj się z serwisem Amica.','info:lock','Sprawdź blokadę'],
 symbols:['Jaki to znak?','Do zwykłego pieczenia wybierz słoneczko nad AUTO, a potem wiatraczek w kółku bez dodatkowych kresek.','sun','Trzy fale lub moc w watach oznaczają mikrofale.','keys','Sprawdź przyciski'],
 empty:['Widzę fale lub waty','Chcesz piec? Nie uruchamiaj mikrofal. Dotknij kwadratu. Wybierz słoneczko nad AUTO.','stop','Przy mikrofalach i trybie łączonym wyjmij metal. Nigdy nie uruchamiaj pustej mikrofalówki.','info:symbols','Znaki na ekranie'],
 heatup:['Jak nagrzać?','Wybierz termoobieg, stopnie i czas. Dotknij kółka obok AUTO, potem trójkąta.','hot','Zostaw tylko talerz na rolkach. Wstaw potrawę po 3 sygnałach. Jeśli widzisz waty lub mikrofale, przerwij.','food:fan','Ustaw termoobieg'],
 time:['Miga 00:00','Ustaw godzinę plusem lub minusem. Potwierdź zegarem.','time','Aby zmienić ustawioną godzinę, przytrzymaj zegar 3 sekundy w trybie gotowości.'],
 short:['Mniej niż 10 minut','Przy pieczeniu ustaw 10 minut. Obserwuj czas na piecu. Zatrzymaj wcześniej kwadratem.','stop','Instrukcja nie opisuje pieczenia bez końca. Jeśli nie znasz czasu, zostań przy piecu i pilnuj potrawy.','food:fan','Ustaw ręcznie'],
 cookware:['Jakie naczynie?','Do pieczenia wybierz naczynie do piekarnika odporne na daną temperaturę. Do grilla co najmniej 300°C.','dish','Do mikrofal tylko naczynia do mikrofal, bez metalu. Stojak z zestawu tylko do samego grilla. Talerz i rolki zostają na miejscu.'],
 probe:['Jak zmierzyć środek?','Wyjmij danie w rękawicach. Wbij czysty termometr do żywności w najgrubsze miejsce, omijaj kość.','therm','Sprawdź kilka miejsc. Przy całym kurczaku pierś oraz wnętrze uda i okolicy skrzydła. Wyjmij termometr przed dalszym grzaniem.'],
 weight:['Nie znam wagi','Nie zgaduj. Zważ samą żywność bez naczynia albo rozmrażaj ją w lodówce.','def','Jeśli producent podaje czas do tego trybu, możesz wybrać D03. Po mikrofalach od razu ugotuj lub upiecz surową żywność.','food:deftime','Znam czas'],
 combo:['Słoneczko z falami','To grzanie razem z mikrofalami. Użyj tylko ze sprawdzonymi ustawieniami trybu łączonego.','combo','Potrzebujesz naczynia do mikrofal i do piekarnika. Bez metalu. Do zwykłego pieczenia wybierz samo słoneczko.','cat:own','Zwykłe pieczenie'],
 top:['Gdzie jest góra–dół?','Instrukcja tego modelu nie wymienia zwykłego trybu góra–dół.','fan','Sprawdź temperaturę podaną dla termoobiegu. Dodatkowa kreska pod wiatraczkiem oznacza grzanie od spodu z nawiewem.','cat:own','Wybierz tryb'],
 sound:['Nie słyszę głosu','Włącz głośność multimediów. W telefonie ustaw polski głos do odczytywania tekstu.','sound','Do pracy bez internetu może być potrzebne pobranie głosu w ustawieniach telefonu.'],
 clean:['Jak wyczyścić?','Odłącz zasilanie i zaczekaj, aż urządzenie ostygnie. Użyj miękkiej, wilgotnej ściereczki.','dish','Usuń resztki ze środka i uszczelek. Nie używaj ostrych skrobaków ani myjki parowej.'],
 smoke:['Dym lub ogień','Nie otwieraj drzwiczek. Wyłącz urządzenie lub odłącz zasilanie, jeśli jest to bezpieczne.','alert','W razie zagrożenia odejdź i dzwoń pod numer 112. Nie używaj pieca do czasu sprawdzenia.'],
 install:['Ikona na telefonie','Na Androidzie otwórz w Chrome. Dotknij trzech kropek i wybierz „Dodaj do ekranu głównego” lub „Zainstaluj aplikację”.','home','Na iPhonie otwórz w Safari, wybierz „Udostępnij” i „Do ekranu początkowego”. Otwórz ikonę raz z internetem.']
};
const keyinfo=[
 'Trzy fale włączają ustawianie mikrofal. Jedzenie musi być w środku przed uruchomieniem.',
 'Samo słoneczko wybiera grzanie bez mikrofal. Zmieniaj znak plusem albo minusem.',
 trouble.combo[1],
 'Wybierz D01 dla mięsa, D02 dla warzyw lub D03 na czas.',
 'Wybór jednego z 13 programów. Część używa mikrofal.',
 trouble.heatup[1],
 'Po wybraniu trybu ustawia długość pracy. W spoczynku przytrzymaj 3 sekundy, żeby zmienić godzinę.',
 'Po wyborze trybu pozwala ustawić temperaturę, poziom grilla, moc lub wagę. Zmieniaj plusem albo minusem.',
 'Uruchamia ustawiony program. Użyj dopiero po sprawdzeniu trybu. Nie naciskaj dla próby.',
 'Zmniejsza wartość lub zmienia wybrany tryb.',
 'Zwiększa wartość lub zmienia wybrany tryb.',
 trouble.stop[1]+' '+trouble.lock[1]
];
