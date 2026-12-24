# Score Match Polska Liga · v91 ELITE EDITION

Wersja do odbioru na gałęzi `feature/v91-elite-edition`. Bazą jest v90.1 (`d3e800b`). Publikacja wymaga oddzielnej zgody właściciela. Push na main wdraża kod na Hostido.

## Jak sprawdzić wydanie

1. **Arena.** Po zalogowaniu zawodnika sprawdź pozycję, rangę i następny mecz. Przed publikacją terminarza zobaczysz stan oczekiwania. Gdy do zapisanego terminu bieżącego tygodnia zostaje mniej niż doba, Arena przy odświeżeniu pokazuje przypomnienie. Nie uruchamia zadań na serwerze.
2. **Kariera.** Zmień zakres formy i rywala. Dotknij tytułu wykresu, by odczytać wartości. Pozycje są rekonstrukcją z obecnych wyników i kar, nie zapisem stanu z danego dnia. Wykresy i odznaki sportowe pomijają walkowery. Oficjalna tabela pozostaje źródłem punktów. Odznaki nie dopisują XP. Dominator wymaga dwóch wygranych 2:0 z tym samym rywalem, zgodnie z limitem dwóch goli na spotkanie.
3. **Mecze.** Otwórz Centrum meczu w terminarzu. Uczestnik może przejść do zgłoszenia i istniejącego formularza VAR. Wynik oczekujący pozostaje poza kartą publiczną i plakatem. W Arenie i Magazynie widać do sześciu wyników według kolejki. Każdy komunikat pochodzi z bieżącego rekordu meczu, więc korekta lub wycofanie aktualizuje go przy następnym odświeżeniu.
4. **Studio.** Wybierz szablon, motyw i rozmiar, sprawdź podpis i pobierz PNG. Administrator wybiera również zawodnika i ligę. Fragment tabeli obejmuje sześć miejsc wokół wybranego zawodnika. Mistrzostwo, awans, spadek i zawodnik kolejki są ręcznymi szablonami do sprawdzenia przez organizatora. Nie zmieniają tabel ani nagród. Udostępnianie wymaga obsługi plików przez system telefonu.
5. **Alerty.** Wybierz kategorie i godziny ciszy w czasie lokalnym urządzenia. Te ustawienia dotyczą jednej instalacji. Wpisy w centrum pozostają dostępne. Wymagane HTTPS i zgoda przeglądarki dla powiadomień systemowych.
6. **Panel → Przegląd.** Kontrole są diagnostyczne. Raport tworzy szkic ostatniej kolejki z wynikami w wybranej lidze. Sprawdź tekst i świadomie zatwierdź wydanie. Zamknięcie odrzuca szkic. Dotyczy także szkiców Gazety z Vanessy. Wyłączona integracja AI zostawia dostęp do analiz lokalnych.
7. **Dziennik.** Zalogowany administrator filtruje wpisy i eksportuje CSV. Nowe API GET z akcją `elite_audit` zwraca maksymalnie 500 ostatnich wpisów z końcowych 512 KiB pliku `data/.smpl-elite.log`. Dziennik obejmuje zapisy administracyjne, wybrane pola wyników i kont oraz zmiany konfiguracji. Nie odtwarza wstecz operacji. Dotychczasowy audit.log i historia pozostają na serwerze.

## Testy i wydanie

- Użyj odrębnego katalogu z fikcyjnymi danymi. `npm test` wymaga Node 22+ i PHP z mbstring. Testy API tworzą kopie samego kodu i tymczasowe bazy na loopback. `npm run verify` i `npm run build:zip` używają PowerShell. Na Linuksie dostępne są też bezpośrednio skrypty przez pwsh.
- Test UI wymaga playwright-core i Chromium. Uruchom `CHROME_PATH=/usr/bin/chromium node tests/preview.cjs`. Żądania są przechwytywane lokalnie, a zrzuty trafiają do katalogu tymczasowego. Tryb demonstracyjny nie weryfikuje prawdziwego dostarczania Push ani połączeń z Gemini.
- Przed wydaniem sprawdź na fizycznym iPhonie i Androidzie instalację PWA, aktualizację z v90.1, odczyt offline, Web Push, udostępnianie i komfort obsługi klawiatury. Zmierz wydajność na reprezentatywnej instancji testowej oraz sprawdź równoległą moderację na kopii testowej. Zweryfikuj kopię zapasową i próbę odtworzenia poza produkcją.
- Nie wykonuj migracji produkcyjnej. Automatyczne ponawianie dawnego rozliczenia S55 przy odczycie usunięto. Porównaj liczbę i identyfikatory kont, statystyki, gabloty, sezon i datę przed odbiorem. Zachowaj katalog data na serwerze. W razie problemu z kodem przywróć poprzednią wersję plików aplikacji bez dotykania danych. Sprawdź odświeżenie cache PWA oraz logi PHP. Wszelkie wdrożenia i powroty na main wymagają zgody właściciela.
