# CityQuest

CityQuest to mobilna gra eksploracyjna po Gdańsku. Gracz odkrywa punkty historyczne i turystyczne, korzysta z komunikacji miejskiej i zdobywa XP.

## Uruchomienie

```sh
npm install
npm start
```

Uruchomienie natywne wymaga urządzenia lub emulatora Expo. Lokalizacja wymaga zgody użytkownika. Postęp gry i XP są zapisywane lokalnie w SQLite. Bez internetu mapa pokazuje uproszczony, lokalny widok questów; kafelki ulic OpenStreetMap i dane ZTM wymagają połączenia z siecią.

Testy i kontrola typów:

```sh
npm test
npx tsc --noEmit
```

Samodzielny instalator Android APK (wymaga zalogowania do Expo i powiązania projektu z EAS):

```sh
npx eas-cli login
npx eas-cli init
npx eas-cli build -p android --profile preview
```

Profil `preview` w `eas.json` ma ustawione `buildType: apk`. Projekt musi być wcześniej powiązany z kontem EAS. W tym repozytorium nie wygenerowano jeszcze gotowego pliku APK.

## Architektura

- `src/domain/` — encje, kontrakty repozytoriów i czyste reguły domenowe.
- `src/use-cases/` — przypadki użycia zależne od kontraktów domeny.
- `src/infrastructure/` — SQLite, lokalizacja Expo oraz integracje CKAN/ZTM.
- `src/store/` — stan gry w Zustand z optymistycznym odkryciem i rollbackiem.
- `app/` — widoki i nawigacja Expo Router.

Questy startowe są przykładowymi punktami w Gdańsku i są inicjalizowane w lokalnej bazie przy pierwszym uruchomieniu. Odkrycie jest możliwe tylko w promieniu 25 m.

## Dane zewnętrzne

- Odjazdy na żywo: [API CKAN2 ZTM](https://ckan2.multimediagdansk.pl/departures?stopId=2072).
- Komunikaty o bieżącej sytuacji komunikacyjnej: [zasób CKAN](https://ckan.multimediagdansk.pl/dataset/tristar/resource/e8506a0a-9887-4468-9eba-d11e483cea63), pobierany w wersji 2 z `files.cloudgdansk.pl`.
- Mapy: Leaflet i kafelki OpenStreetMap.

Dane ZTM z zasobu komunikatów są publikowane na licencji Creative Commons Attribution (CC BY). Dane kartograficzne wymagają atrybucji OpenStreetMap, która jest wyświetlana na mapie.
