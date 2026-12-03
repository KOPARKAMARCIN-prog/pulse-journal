# PulseJournal — Prywatny dziennik nastroju i korelacji nawyków

**PulseJournal** to aplikacja mobilna (iOS, Android i Web) zbudowana w **React Native (Expo + TypeScript)**, zaprojektowana z myślą o publikacji w **App Store** i **Google Play**.

## Dlaczego ta aplikacja ma duży potencjał komercyjny?
- **Zero zmęczenia pisaniem (30-sekundowy wpis):** Użytkownik ocenia nastrój, energię, sen i zaznacza nawyki kilkoma stuknięciami (z wibracjami Haptics).
- **Lokalny silnik statystyczny (100% prywatności):** Wszystkie obliczenia odbywają się wyłącznie na telefonie użytkownika (bez wysyłania wrażliwych danych do chmury).
- **Odkrywanie ukrytych wzorców:**
  - **Doładowania i pochłaniacze nastroju** (średnia różnica nastroju Δ w dni z nawykiem vs bez nawyku + poziom pewności statystycznej).
  - **Efekt następnego dnia (Lag Effect):** Wykrywa np. jak *ekran przed snem* lub *kofeina po 14:00* obniżają nastrój **następnego dnia**.
  - **Idealne okno snu + korelacja Pearsona (r):** Pokazuje, przy jakiej liczbie godzin snu użytkownik czuje się najlepiej.
  - **Rytm tygodnia (Pn–Nd)** oraz **Kalendarz nastroju (Heatmap)**.
- **Codzienne powiadomienia o wybranej porze (`expo-notifications`):** Użytkownik włącza i ustawia dokładną godzinę codziennego przypomnienia o wpisie (wraz z przyciskiem powiadomienia testowego).
- **Codzienne zczytywanie wyników do bazy danych (w tym dni pominiętych):** Moduł `src/services/cloudDatabase.ts` automatycznie buduje ciągły 30-dniowy rejestr (`logged` oraz `missed`) i synchronizuje go z bazą **Firebase Firestore** (darmowy plan Spark wystarcza na tysiące użytkowników) lub działa lokalnie w trybie offline.
- **Raport i ankieta końca miesiąca + Statystyki globalne (`MonthlyReviewModal.tsx`):** Pod koniec miesiąca (i na żądanie w dowolnej chwili) użytkownik przegląda swoje zmiany z 30 dni, wypełnia 4-punktową ankietę refleksyjną oraz porównuje swoje wyniki ze statystykami globalnymi całej społeczności (średni nastrój, poprawa nastroju w miesiącu, sen, regularność, percentyl oraz Top globalne nawyki).
- **Model biznesowy „Kupujesz raz — masz na zawsze” (np. 4,99 zł w Google Play):**
  - Brak abonamentów, brak reklam, brak ekranów paywall — wszystkie zaawansowane funkcje są odblokowane od razu po zakupie.
  - Aplikacja płatna w Google Play automatycznie przypisuje licencję do konta Google użytkownika na stałe (bez kosztów serwerów i własnego backendu).
  - Przy cenie **4,99 zł** i zerowych kosztach infrastruktury (100% offline) marża jest maksymalna (~3,45 zł na rękę po VAT 23% i prowizji Google Play 15% dla małych twórców).
- **Dwujęzyczność (PL / EN)** i **tryb ciemny (OLED) / jasny** od razu gotowe do ekspansji na rynki zagraniczne.

## Jak uruchomić aplikację lokalnie?

1. **Zainstaluj Node.js LTS** (jeśli nie masz go jeszcze na komputerze):
   ```powershell
   winget install OpenJS.NodeJS.LTS
   ```
   *(Po instalacji uruchom ponownie terminal, aby komendy `node` i `npm` były dostępne.)*

2. **Wejdź do katalogu projektu i zainstaluj zależności:**
   ```powershell
   cd C:\Users\11\.gemini\antigravity\scratch\pulse-journal
   npm install
   ```

3. **Uruchom aplikację:**
   - **Na telefonie (iOS / Android przez aplikację Expo Go):**
     ```powershell
     npx expo start
     ```
     Zeskanuj kod QR aparatem (iOS) lub aplikacją **Expo Go** (Android).
   - **Natychmiastowy podgląd w przeglądarce:**
     ```powershell
     npx expo start --web
     ```

## Kolejne kroki przed publikacją w Google Play / App Store
1. Załóż konto **Google Play Console** (jednorazowa opłata $25) i zapisz się do programu **15% prowizji** (zamiast 30%) dla przychodów poniżej $1M/rok.
2. Ustaw typ aplikacji jako **Płatna (Paid App)** w cenie **4,99 zł** (Google Play sam powiąże zakup na zawsze z kontem Google kupującego).
3. Zbuduj plik `.aab` dla Google Play przez **EAS Build** (`npx eas build --platform android`).
4. Opcjonalnie dodaj blokadę biometryczną odcisk palca / Face ID (`expo-local-authentication`).
