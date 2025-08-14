# Spa Bokningssystem

Ett modernt och professionellt bokningssystem för spa-behandlingar, utvecklat med React och TypeScript. Systemet erbjuder en elegant användarupplevelse med video-bakgrund, responsiv design och avancerad bokningshantering.

## 🚀 Funktioner

### 🎬 Landing Page

- **Video-bakgrund** med spa.mp4 för en immersiv upplevelse
- **Transparent navbar** som blir mer synlig vid scrollning
- **Datumväljare** med förvalt dag (dagens datum)
- **Modern design** med glassmorfism-effekter

### 📅 Kalenderfunktioner

- **Interaktiv kalender** med visuell representation av tillgängliga dagar
- **Automatisk helgdagshantering** via Svenska Dagar API
- **Måndagar stängda** - automatiskt markerade som otillgängliga
- **Färgkodning**: Grön (öppen), Röd (stängd), Grå (fullbokad)
- **Sidebar-layout** med bokningsdetaljer

### 🕐 Tidsbokning

- **Tre tidsperioder per dag:**
  - Förmiddag (09:00-12:00)
  - Eftermiddag (13:00-16:00)
  - Kväll (17:00-20:00)
- **Två spa-paket:**
  - Varm spa-paket (120 min, 899 kr inkl. moms)
  - Kall spa-paket (90 min, 699 kr inkl. moms)

### 💳 Betalningssystem

- **Två betalningsmetoder:**
  - Betalning på plats (kräver personnummer) → Status: Väntar på betalning
  - Kreditkort (kortnummer, kortinnehavare, utgångsdatum, CVV) → Status: Betald
- **Visning i UI:** Betalsätt och Status visas inne i detaljer (Status direkt under Betalsätt)
- **Moms-hantering** (25% moms inkluderad i priset)
- **Validering** av alla betalningsuppgifter

### 📋 Bokningshantering

- **Steg-för-steg bokningsprocess**
- **Avancerad validering** av kunduppgifter
- **Bokningsöversikt** med moms-beräkningar
- **Bokningsnummer** (t.ex. SPA-250813-AB12) visas i detaljer och på fakturan
- **QR-kod** genereras och visas i detalj och på fakturan
- **Avbokningsfunktion** (endast om > 48h kvar, annars döljs knappen)
- **Anpassade notifikationer** istället för browser-alerts

### 💾 Datapersistens

- **LocalStorage** för att spara bokningar lokalt
- **Utkast** sparas automatiskt:
  - `draft_selection` (datum, tidslucka, paket)
  - `draft_form` (kund- och betalningsfält + metod)
- **Ingen backend krävs** - allt fungerar i webbläsaren
- **Automatisk synkronisering** mellan sessioner

## 🛠️ Teknisk Stack

- **React 18** - Moderna React-hooks och funktionella komponenter
- **TypeScript** - Typesäker utveckling
- **CSS3** - Modern styling med flexbox, grid och glassmorfism
- **HTML5 Video** - Video-bakgrund för landing page
- **SVG Icons** - Skalabara ikoner för professionell design
- **Responsive Design** - Fungerar på alla enheter

## 📦 Installation

1. **Klona projektet:**

```bash
git clone [repository-url]
cd spa-booking-app
```

2. **Installera beroenden:**

```bash
npm install
```

3. **Starta utvecklingsservern:**

```bash
npm start
```

4. **Öppna webbläsaren:**

```
http://localhost:3000
```

## 🎞️ Förhandsvisning (GIF)

![Förhandsvisning](public/videos/spa.gif)

## 🏗️ Projektstruktur

```
src/
├── components/                # Delbara komponenter
│   ├── BookingForm.tsx        # Bokningsformulär
│   ├── BookingForm.css        # Stilar för bokningsformulär
│   ├── BookingList.tsx        # Lista över bokningar
│   ├── BookingList.module.css # Modul-stilar för bokningslista
│   ├── Notification.tsx       # Notifikationer
│   ├── Notification.module.css# Modul-stilar för notifikationer
│   ├── SpaCalendar.tsx        # Kalenderkomponent
│   ├── SpaCalendar.css        # Stilar för kalender
│   ├── TimeSlotSelector.tsx   # Tids- och paketval
│   ├── TimeSlotSelector.css   # Stilar för tids-/paketval
│   └── Icon.tsx               # SVG-ikonkomponent
├── pages/                     # Sidkomponenter (routing via vy-state)
│   ├── LandingPage.tsx
│   ├── BookingSelectionPage.tsx
│   ├── BookingFormPage.tsx
│   └── BookingsListPage.tsx
├── services/                  # Affärslogik och dataåtkomst
│   ├── bookingService.ts
│   ├── bookingService.test.ts
│   └── holidayService.ts
├── constants/                 # Konstanter (t.ex. STORAGE_KEYS)
│   └── index.ts
├── data/                      # Statisk data
│   └── spaData.ts
├── hooks/                     # Custom hooks
│   └── useHolidays.ts
├── i18n/                      # Texter (svenska)
│   └── sv.ts
├── styles/                    # Globala stilar och variabler
│   ├── variables.css
│   ├── base.css
│   └── utilities.css
├── utils/                     # Hjälpfunktioner
│   ├── clientId.ts
│   ├── dateUtils.ts
│   └── priceUtils.ts
├── types/                     # TypeScript-typer
│   └── index.ts
├── App.tsx                    # Huvudkomponent
├── App.css                    # Globala app-stilar
├── index.tsx                  # Entrypoint
└── index.css                  # Globala CSS-importer

public/
├── icons/                     # SVG-ikoner
├── images/                    # Logotyper/bilder
└── videos/                    # Video-bakgrund (spa.mp4)
```

## 🎯 Användning

### 1. Landing Page

- **Välj datum** i datumväljaren (förvalt: dagens datum)
- **Klicka "Boka"** för att gå till bokningssidan

### 2. Kalender och tidsval

- **Välj datum** från kalendern
- **Sidebar** visar detaljer för vald dag
- **"Ändra sökning"** för att välja nytt datum

### 3. Paketval

- **Välj tidsperiod** (FM, EM, kväll)
- **Välj spa-paket** (varm eller kall)
- **Bokningsbox** visas med pris och villkor

### 4. Bokningsformulär

- **Kontaktuppgifter** (namn, e-post, telefon)
- **Betalningsmetod** (på plats eller kreditkort)
- **Betalningsuppgifter** (personnummer eller kortuppgifter)
- **Moms-beräkning** visas i sidebar

### 5. Bekräftelse

- **Granska bokningsöversikten**
- **Klicka "Bekräfta bokning"**
- **Anpassad notifikation** bekräftar bokningen

## 🔧 Utveckling

### Starta utvecklingsläge

```bash
npm start
```

### Bygg för produktion

```bash
npm run build
```

### Kör tester

```bash
npm test
```

### Tester (översikt)

- `src/services/holidayService.test.ts`: testar `getSwedishHolidays`, `getSwedishHolidaysForMonth`, samt hjälpfunktioner (`isHoliday`, `isMonday`, `isSpaOpen`) med mockad `fetch`.
- `src/hooks/useHolidays.test.tsx`: testar hooken `useHolidays` för både lyckade och misslyckade hämtningar.
- `src/services/bookingService.test.ts` + `src/services/bookingService.more.test.ts`: täcker bokningslogik (förhindrar dubbletter, tillgänglighet, 48h-regeln, måndagar/helgdagar).
- `src/utils/dateUtils.test.ts`: testar `formatDateLocal` och `parseLocalDateString`.
- `src/App.test.tsx`: säkerställer att navigationsknapparna renderas.

### Lint-kontroll

```bash
npm run lint
```

## 🧪 Demodata

- Tre demobokningar genereras automatiskt om `localStorage['bookings']` saknas eller är tom:
  - Igår: Förmiddag (FM), paket varm, kortbetalning (Betald)
  - Imorgon: Eftermiddag (EM), paket kall, betalning på plats (Väntar på betalning)
  - Om en vecka: Kväll, paket varm, kortbetalning (Betald)

- För att återskapa demodata:
  1. Öppna webbläsaren → DevTools → Console
  2. Kör:

  ```js
  localStorage.removeItem('bookings');
  ```

  3. Ladda om sidan

- Implementering: Funktionen `seedDemoBookings()` i `src/services/bookingService.ts` körs en gång vid appstart om inga bokningar finns.

## 📱 Responsive Design

Applikationen är fullt responsiv och fungerar på:

- **Desktop** - Full funktionalitet med sidebar-layout och 3-kolumners rutnät för bokningskort
- **Tablet** - Optimerad layout för touch
- **Mobile** - Stackad layout med touch-vänlig design

## 🌐 API-integration

### Svenska helgdagar

- **API**: https://api.dryg.net/dagar/v2.1
- **Automatisk hämtning** av helgdagar för aktuellt år (och månad vid behov)
- **Felhantering** för API-fel
- **Tester** med mockad `fetch` för deterministiska resultat

## 💾 Datastruktur

### Bokningsdata

```typescript
interface Booking {
  id: string;
  bookingNumber: string;
  date: string;
  timeSlot: 'FM' | 'EM' | 'kväll';
  packageType: 'varm' | 'kall';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  paymentMethod: 'onsite' | 'creditcard';
  createdAt: string;
}
```

### Spa-paket

```typescript
interface SpaPackage {
  type: 'varm' | 'kall';
  name: string;
  duration: number; // minuter
  price: number; // inklusive moms
}
```

### Tidsperioder

```typescript
interface TimeSlot {
  id: 'FM' | 'EM' | 'kväll';
  label: string;
  startTime: string;
  endTime: string;
}
```

## 🎨 Design-system

### Färger

- **Primär**: #192A51 (mörkblå) - Professionell och elegant
- **Sekundär**: #10b981 (grön) - Framgång och natur
- **Accent**: #f59e0b (orange) - Varningar och highlights
- **Neutral**: #6b7280 (grå) - Text och kanter
- **Bakgrund**: #f8fafc (ljusgrå) - Ren och modern

### Typografi

- **Rubriker**: Inter, sans-serif, fet
- **Brödtext**: Inter, sans-serif, normal
- **Knappar**: Inter, sans-serif, medium, uppercase

### Effekter

- **Glassmorfism**: backdrop-filter: blur()
- **Skuggor**: Subtila skuggor för djup
- **Transitioner**: Smooth övergångar (0.3s ease)
- **Hover-effekter**: Interaktiva element

## 💰 Pris- och moms-system

### Moms-beräkning

- **25% moms** inkluderad i alla priser
- **Automatisk beräkning** av moms-belopp
- **Tydlig visning** av pris med och utan moms

### Prisstruktur

- **Varm spa-paket**: 899 kr (inkl. moms)
- **Kall spa-paket**: 699 kr (inkl. moms)
- **Moms-belopp**: Visas separat i bokningsöversikt

## 🔒 Säkerhet och validering

### Client-side validering

- **E-post**: Regex-validering
- **Telefon**: Svenskt format
- **Personnummer**: 10-12 siffror
- **Kreditkort**: 16 siffror, CVV 3-4 siffror
- **Utgångsdatum**: MM/ÅÅ format

### Dataskydd

- **Ingen känslig data** skickas till externa servrar
- **LocalStorage** för lokal datalagring
- **Input-sanitering** för att förhindra XSS

## 🐛 Felsökning

### Vanliga problem

1. **Video-bakgrund laddar inte**
   - Kontrollera att spa.mp4 finns i assets/
   - Kontrollera webbläsarens video-stöd

2. **Kalendern laddar inte**
   - Kontrollera internetanslutning
   - Kontrollera API-tillgänglighet

3. **Bokningar sparas inte**
   - Kontrollera LocalStorage-stöd
   - Rensa webbläsarens cache

4. **Responsive design fungerar inte**
   - Kontrollera CSS-media queries
   - Testa på olika enheter

## 📈 Framtida utveckling

### Planerade funktioner

- [ ] Användarautentisering
- [ ] Stripe/PayPal-integration
- [ ] E-postnotifieringar
- [ ] Admin-dashboard
- [ ] Recensioner och betyg
- [ ] Loyalty-program

### Tekniska förbättringar

- [ ] Backend-integration
- [ ] Databas-implementering
- [ ] Real-time updates
- [ ] PWA-funktionalitet
- [ ] Offline-stöd

## 📄 Licens

Detta projekt är licensierat under MIT-licensen.

## 🤝 Bidrag

1. Forka projektet
2. Skapa en feature branch
3. Committa dina ändringar
4. Pusha till branchen
5. Öppna en Pull Request

## 📞 Support

För frågor eller support, kontakta utvecklingsteamet.

---

**Utvecklat med ❤️ för professionella spa-upplevelser**
