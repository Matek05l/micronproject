# Micron | Kampus technologiczny 3D

Autorska wizualizacja koncepcyjna. Rozmieszczenie obiektów, rozwiązania architektoniczne, uproszczony znak graficzny i linia T1 powstały na potrzeby tej makiety. Model przedstawia zewnętrzną zabudowę fikcyjnego kampusu. Na potrzeby projektu przyjąłem, że jedna jednostka Three.js odpowiada jednemu metrowi.

## Rozbudowa i widoki

Układ nawiązuje do przesłanego zdjęcia lotniczego. Działający zakład i nowa budowa są częścią tej samej sceny. Wielkości poniżej opisują wirtualne obiekty i powierzchnie. Nie określają stanu inwestycji w Boise.

| Skrót | Miejsce i widok |
| --- | --- |
| 1 | [Laboratorium](http://localhost:5173/#laboratorium) z poprzedniego etapu |
| 2 | [Wieża z poziomu ulicy](http://localhost:5173/#wieza/1) |
| 3 | [Fabryka I](http://localhost:5173/#fab1) z dokami i instalacjami |
| 4 | [Przystanek tramwajowy](http://localhost:5173/#tramwaj) |
| 5 | [Fabryka II](http://localhost:5173/#fab2) z halą 372 × 172 m, trzema skrzydłami i pięcioma łącznikami |
| 6 | [Centrum badań](http://localhost:5173/#badania) z dwoma skrzydłami, szklanym atrium, tarasami, pawilonem i kładką nad ulicą |
| 7 | [Plac budowy](http://localhost:5173/#budowa) o powierzchni 55,9 ha z sześcioma żurawiami i halą 300 × 384 m |
| 8 | [Logistyka](http://localhost:5173/#logistyka) z dwiema halami, biurami i trzema zbiornikami retencyjnymi |

W panelu **Plac budowy** wybierz [Montaż](http://localhost:5173/#budowa/1). Przyciski **W budowie** i **Zamknięta hala** zmieniają geometrię południowo-wschodniego narożnika i usuwają cztery żurawie obsługujące główną halę. Prace przy budynku technicznym na północy trwają w obu wariantach. Widok możesz zmieniać również podczas porównania.

Ikona aparatu zapisuje bieżące ujęcie do pliku PNG bez interfejsu. Aplikacja przelicza obraz w 16 częściach z marginesami dla cieniowania. Na ekranach poziomych rozdzielczość wynosi 7680 × 4320 px, a na pionowych 4320 × 7680 px. Aparat centruje wybrany obiekt i dostosowuje kadr do tych proporcji. Na wolniejszym sprzęcie zapis może zająć chwilę. Anulowanie przywraca poprzedni widok. Gotowa panorama to [Micron-kampus-8K.png](./Micron-kampus-8K.png).

W [Koncepcja.md](./Koncepcja.md) znajdują się założenia i opis ujęcia przygotowane według przekazanego SKILL.md. Właściwa wizualizacja oraz panorama są renderowane z geometrii Three.js w WebGL. Efekty oświetlenia obejmują cienie kierunkowe i kontaktowe, atmosferę i mapę odbić otoczenia.

## Wieża i fabryka

- **Biurowiec** ma 200 m wysokości. Podstawa z przeszklonym lobby i salami konferencyjnymi zajmuje pierwsze 16 m. Wyżej są 44 piętra po 4 m i przeszklona korona o wysokości 8 m. W panelu obiektu wybierz **Z ulicy** lub **Taras**, aby zmienić perspektywę.
- **Fabryka** łączy czteropoziomową halę, skrzydło testowe, zaplecze techniczne i wodne, magazyn oraz strefę dostaw. Wybierz **Instalacje**, aby zobaczyć zakład od strony zaplecza, lub **Dostawy**, żeby obejrzeć doki.
- Osobne ujęcia pokazują wejście do laboratorium i peron przystanku.

Układ funkcjonalny fabryki czerpie z [dokumentacji projektu Micron ID1 opublikowanej przez NIST](https://www.nist.gov/system/files/documents/2024/07/10/2024-07-10%20Micron%20ID%20Draft%20EA-508C.pdf) i [materiałów Micron o zakładzie w Idaho](https://www.micron.com/us-expansion/idaho). Kolory elewacji nawiązują do [wstępnej wizualizacji przedstawionej przez IDACORP](https://s26.q4cdn.com/720254477/files/doc_presentations/IDACORP-Investor-Outreach-Late-Spring-2024.pdf#page=13). Wymiary hali i rozmieszczenie obiektów dostosowałem do tej sceny. Wieża, linia tramwajowa i krajobraz są elementami autorskiej koncepcji.

## Uruchamianie

Kliknij dwukrotnie **Uruchom.cmd**. Serwer udostępnia aplikację tylko na tym komputerze pod adresem [http://localhost:5173/](http://localhost:5173/). Jeśli serwer już działa, plik otworzy istniejącą stronę. Po samodzielnym uruchomieniu serwera pozostaw jego okno otwarte na czas zwiedzania i zamknij je po zakończeniu.

Aplikacja wymaga przeglądarki obsługującej WebGL 2 i środowiska Node.js. Skrypt szuka najpierw lokalnej kopii Node.js z Codex, a następnie polecenia `node` w PATH. Ręczne uruchomienie z folderu projektu jest możliwe poleceniem `node server.cjs`. Biblioteki i czcionki są dołączone do projektu. Do oglądania kampusu nie potrzeba internetu ani instalacji pakietów npm.

## Sterowanie

| Czynność | Mysz lub klawiatura |
| --- | --- |
| Obroty i nachylenie | Przeciągnij lewym przyciskiem |
| Przesuwanie | Przeciągnij prawym przyciskiem |
| Przybliżanie i oddalanie | Kółko myszy lub klawisze + i − |
| Zbliżenie na obiekt | Kliknij obiekt, jego etykietę lub klawisz od 1 do 8 |
| Przejście między obiektami | Strzałki w panelu lub klawisze ← i → |
| Powrót do całego kampusu | Ikona domu, R lub Esc |
| Północ u góry | Kliknij kompas |

Na ekranie dotykowym przeciągaj jednym palcem, aby obracać, albo dwoma, aby przesuwać i zmieniać skalę. Dolny pasek steruje autoobrotem, etykietami i widokiem z góry. W górnym prawym rogu zmienisz porę dnia i włączysz pełny ekran.

Dwa tramwaje zatrzymują się na przystanku, otwierają drzwi i odjeżdżają w przeciwnych kierunkach. Przy włączonym systemowym ograniczeniu ruchu tramwaj pozostaje przy peronie, a przejścia kamery są natychmiastowe.

## Organizacja projektu

- `index.html`, `style.css` i `main.js` zawierają interfejs, sterowanie, kamerę i przebieg animacji.
- `office.js`, `lab.js`, `fab.js`, `transit.js`, `land.js` oraz `garden.js` tworzą geometrię poszczególnych części kampusu.
- `megafab.js`, `construction.js`, `logistics.js`, `research.js` i `district.js` odpowiadają za drugą fabrykę, etapy budowy, magazyny, nowe centrum badań i sieć ulic.
- `kit.js` i `light.js` odpowiadają za materiały, grupowanie powtarzalnych elementów, oświetlenie i cienie.
- `assets` zawiera znak, czcionki Inter i panoramę HDR. `vendor` zawiera lokalną kopię Three.js r186 z modułami OrbitControls i HDRLoader. Licencje znajdują się w `assets/Inter-LICENSE.txt` i `vendor/LICENSE`.
- `tests/start.png` oraz `tests/night.png` przedstawiają ujęcie dzienne i nocne. Pozostałe zrzuty ilustrują testy sterowania i kadrowania. Polecenie `node tests/check.cjs all angles` uruchamia test przy działającym serwerze i dostępnym Playwright z Edge.

Odbicia na szkle wykorzystują mapę otoczenia tworzoną podczas uruchamiania sceny. Dzięki temu przy obracaniu modelu odświeża się perspektywa odbić. Poruszające się tramwaje nie są aktualizowane w odbiciach. Źródłem nieba jest panorama [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) z Poly Haven na licencji CC0. Autorami są Greg Zaal i Jarod Guest.

## Materiały techniczne wykorzystane przez MCP Three.js

- [Three.js Instancing](https://threejsresources.com/guides/instancing)
- [Three.js Shadows](https://threejsresources.com/guides/shadows)
- [Three.js Post-Processing](https://threejsresources.com/guides/post-processing)
- [Environment Maps](https://threejsresources.com/guides/environment-maps)
- [Fresnel Shader and Glass Materials](https://threejsresources.com/guides/fresnel-glass-shader)
