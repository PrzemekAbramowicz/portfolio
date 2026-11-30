# Abramowicz.dev

Jednostronicowa witryna usługowa Przemysława Abramowicza. React i Vite generują statyczny HTML strony głównej oraz techniczną stronę błędu 404. Skrypty w przeglądarce obsługują menu mobilne, filtry realizacji i wysyłkę formularza. ScrollTrigger uruchamia pokaz dwóch wyróżnionych projektów na szerokich ekranach oraz wejścia pozostałych kart, z uwzględnieniem preferencji ograniczonego ruchu. Sora i DM Sans są serwowane z plików projektu, a licencje znajdują się w `public/fonts`.

## Dodawanie projektów

Dane kart znajdują się w `src/components/Portfolio/projects.js`.
Dodaj obraz do `public/img`, a następnie dopisz jeden obiekt do tablicy `projects`:

```js
{
    id: 'unikalny-identyfikator',
    name: 'Nazwa projektu',
    category: 'personal', // 'personal' = moje projekty, 'client' = projekty klientów
    imgSrc: 'img/nazwa-obrazu.png',
    github: 'https://github.com/uzytkownik/repo', // opcjonalnie
    live: 'https://example.com', // opcjonalnie
},
```

Projekt automatycznie pojawi się w swojej kategorii oraz w filtrze „Wszystkie”.
Kolejność obiektów określa kolejność kart. Pole `id` musi być unikalne.
Ścieżkę obrazka podawaj bez początkowego ukośnika; komponent uwzględnia adres bazowy aplikacji.

Kafelek kieruje bezpośrednio do adresu `live` albo do `github`, gdy podajesz tylko adres repozytorium. Tekst alternatywny zdjęcia uzupełnij w `src/content/projects.js`. Pole `category: 'client'` oznacza w interfejsie projekt komercyjny. Dla istniejących projektów w `src/content/projectImages.json` są zapisane warianty WebP. Nowa karta bez wpisu w tym pliku wyświetli obraz z `imgSrc` i opcjonalnie użyje `imgSrc2x`.

## Formularz kontaktowy na Hostido

Formularz korzysta z endpointu `https://abramowicz.dev/contact.php`. Hostido wysyła wiadomości z `kontakt@abramowicz.dev` na tę samą skrzynkę przez SMTP. Odpowiedź na wiadomość otwiera adres podany przez odwiedzającego.

1. W DirectAdmin utwórz katalog `domains/abramowicz.dev/portfolio-contact` obok `public_html`. Wgraj do niego `composer.json` i `composer.lock` z `server/hostido`, a następnie uruchom w tym katalogu `composer install --no-dev --prefer-dist`. Możesz też uruchomić Composer lokalnie i wgrać gotowy katalog `vendor` do `portfolio-contact`.
2. W tym samym prywatnym katalogu utwórz plik `smtp-password` z hasłem skrzynki `kontakt@abramowicz.dev` w jednej linii. Ustaw uprawnienia pliku na `600`. Kod używa `host822958.hostido.net.pl`, portu `587` oraz STARTTLS.
3. Uruchom `npm run build:hostido`. Przygotuj całą zawartość `dist`, łącznie z ukrytym `.htaccess`, w wersji do wgrania do `domains/abramowicz.dev/public_html`. Zachowaj kopię dotychczasowego wydania. Podmień HTML, zasoby i `contact.php` razem.
4. Wyślij wiadomość testową przez formularz na domenie i sprawdź odbiór na `kontakt@abramowicz.dev` oraz adres do odpowiedzi. Przekierowania i kopie poczty konfiguruje się osobno na serwerze poczty.

Po wyczerpaniu 5 prób z jednego adresu IP w 15 minut lub 60 prób w ciągu 24 godzin formularz zwraca komunikat o limicie. PHP zapisuje liczniki w prywatnym katalogu `portfolio-contact`.

Formularz zachowuje wpisane dane po błędzie i czyści je po potwierdzeniu przyjęcia wiadomości.

## Przekierowanie z GitHub Pages

Workflow `Deploy GitHub Pages redirect` publikuje katalog `github-pages` i kieruje użytkowników z `https://przemekabramowicz.github.io/portfolio/` na `https://abramowicz.dev/`. W ustawieniach repozytorium wybierz **Settings → Pages → Build and deployment → Source → GitHub Actions**. Publikacja uruchamia się po pushu do `main` lub ręcznie w zakładce **Actions**. Domenę `abramowicz.dev` nadal obsługuje Hostido.

## Uruchomienie i kompilacja

Użyj Node.js 22 i `npm ci`. Polecenie `npm run dev` uruchamia serwer Vite wraz z renderowaniem treści podstron. `npm run lint` sprawdza źródła JavaScript i JSX.

| Polecenie | Docelowy adres bazowy | Obsługa formularza |
| --- | --- | --- |
| `npm run build:hostido` | `/` | PHP 8.1+ i PHPMailer z prywatnego katalogu `portfolio-contact` |
| `npm run build` | `/` | `/contact.php` na domenie albo przez lokalny serwer Vite |
| `npm run build:pages` (kompilacja pomocnicza) | `/portfolio/` | Endpoint Hostido na `abramowicz.dev` |

Kompilacja generuje katalog `dist` z `index.html`, metadanymi i mapą zawierającą adres strony głównej. Apache na Hostido musi odczytywać `.htaccess` i obsługiwać `mod_rewrite`. Dawne adresy przekierowują kodem 301 do sekcji `#skills`, `#portfolio`, `#formularz` lub `#informacja-o-danych`. Przy wdrożeniu publikuj zawartość gotowego `dist`, łącznie z `.htaccess`. Nieznane adresy są obsługiwane przez `404.html`.

Lokalne `npm run dev` i `npm run preview` z kompilacją pod `/` przekazują wysyłkę formularza do Hostido. Wiadomości z tych podglądów trafiają na skrzynkę `kontakt@abramowicz.dev`. Vite przyjmuje żądania z własnego adresu lokalnego, a Hostido wykonuje walidację i ogranicza liczbę prób. Przed publikacją potwierdź, że sekcja informacji o danych przy formularzu opisuje przechowywanie korespondencji, ewentualne logi serwera i faktycznie używanych dostawców.

## Rozbudowa treści i analityka

Usługi są w `src/content/services.js`, a FAQ i kroki współpracy w `src/content/site.js`. Odnośniki przy usługach przewijają stronę do formularza wyceny.

GA4 i Matomo nie są ładowane w obecnej wersji. Integrację można zarejestrować po uruchomieniu skryptu strony przez `window.abramowiczAnalytics.register({ track, consent })`. `consent(true)` to miejsce na załadowanie biblioteki po zgodzie, a `consent(false)` na zatrzymanie pomiaru, usunięcie opcjonalnych identyfikatorów i anulowanie oczekujących zdarzeń. Funkcja `track({ name, page, label })` otrzymuje jedynie nazwę zdarzenia, ścieżkę strony i opcjonalną stałą etykietę. Nie włączaj automatycznego zbierania danych formularzy ani pełnych adresów z parametrami. Przed aktywacją uzupełnij politykę o dane wybranego narzędzia, zakres pomiaru i okres przechowywania. Ustawienia analityki pojawią się po zarejestrowaniu integracji i są dostępne ze stopki.

Zdarzenia obejmują `cta_click`, `phone_click`, `email_click`, `form_start`, `form_submit_success`, `service_select` i `project_outbound`.
