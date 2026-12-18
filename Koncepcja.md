# Kampus półprzewodników w dolinie Boise

## Założenia

- Wzorem perspektywy i proporcji jest dostarczone zdjęcie lotnicze. Widok biegnie od arterii i tramwaju na południu przez działający kampus do rozbudowy od strony północno-wschodniej.
- W dziennym ujęciu światło pada z południowego zachodu, przy lekkim zachmurzeniu i delikatnej mgiełce w oddali.
- W projekcie koncepcyjnym przeszklona wieża ma 200 m. Budowa zajmuje około 56 ha. Rozmiar działki określa obrys modelu.
- Wariant domyślny przedstawia zaawansowane prace. Brakuje części elewacji i pokrycia dachu. Ukończoną bryłę można obejrzeć z identycznego punktu.

## PROMPT

```text
Oblique aerial architectural photograph, Phase One IQ4 150MP, rectilinear
35 mm full-frame equivalent lens, stabilized aerial platform high above a dry
Idaho valley, 35-degree downward viewing angle. Compose an entire speculative
semiconductor campus with the main arterial road and two parallel tram tracks
across the foreground. Preserve the broad spacing of the supplied aerial
reference. On the left place a modern research center with two curved terraced
laboratory wings, a glass-vaulted atrium, rooftop planting and a pedestrian
bridge. Behind it place maintenance yards, two warehouse halls and dark water
retention basins. In the center place a 200 m glass office tower beside the
first fabrication building and a much larger 372 by 172 m operating fab with
three service wings, elevated utility bridges, roof-mounted air-handling units,
exhaust stacks, pipe runs and cooling equipment. On the right, show a separate
56-hectare active construction site with a 300 by 384 m hall nearing enclosure.
Keep a legible area of red oxide primed steel framing and exposed concrete
decks on its southeast corner. Show four cranes around the main hall and two
near the unfinished utility plant. Include a worked earth perimeter, excavators,
tire tracks, temporary offices, aggregate piles and palletized cladding.
Materials include light grey insulated metal panels with fine horizontal joints,
faint runoff staining, silver-blue low-E glazing, narrow mullions and subtle
differences in panel bowing. Afternoon sun from the southwest, consistent
shadows, partly cloudy HDR sky, restrained warm highlights, volumetric
atmosphere, faint distant foothills. Include tram passengers, construction
workers in high-visibility clothing, long articulated trams, parked cars and
delivery trucks at believable scale. No branding on the new buildings.
Ultra-photorealistic architectural photography, 8K resolution, shot on Phase
One IQ4 150MP with tilt-shift lens, ray-traced global illumination, physically
accurate glass reflections and refractions, PBR materials, ultra-sharp detail,
natural color grading, high dynamic range, award-winning architectural visualization.
```

## NEGATIVE PROMPT

```text
cartoon, CGI look, plastic materials, oversaturated, distorted geometry,
bent vertical lines, warped windows, inconsistent floor heights, floating
objects, melted details, blurry, noise, watermark, text, logos, fisheye
distortion, impossible architecture, duplicated buildings, deformed people,
low resolution, cloned vehicles, identical facades, empty construction site,
unconnected roadways, intersecting cranes, arbitrary changes in scale
```

## Ustawienia

Wariant fotograficzny zakłada poziomy kadr 16:9. Dla szerszej panoramy można przyciąć kadr do proporcji 21:9. W ujęciu wieży sprawdzi się format pionowy 9:16. Przy użyciu generatora o mniejszej rozdzielczości można powiększyć wynik do 8K i sprawdzić podziały elewacji.

Powyższy prompt opisuje zamierzony styl zdjęcia. Dołączony obraz PNG i aplikacja korzystają z renderera czasu rzeczywistego Three.js. PNG powstaje w pełnej rozdzielczości z szesnastu fragmentów, bez powiększania zrzutu ekranu. Renderowanie WebGL wykorzystuje mapy cieni i odbić oraz cieniowanie w przestrzeni ekranu. W scenie zachowano oznaczenia istniejących wcześniej budynków.

## Warianty

1. **Montaż elewacji**. Niższe ujęcie od południowego wschodu pokazuje pracę żurawi i stalowe wiązary przy ukończonej części hali. Wybierz [Plac budowy → Montaż](http://localhost:5173/#budowa/1).
2. **Centrum badań po zmroku**. Przełącz [ujęcie atrium](http://localhost:5173/#badania/1) na tryb nocny, aby obejrzeć podświetlone wnętrza i zadaszenie nad wejściem.
