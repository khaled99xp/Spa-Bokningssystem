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
  - Betalning på plats (kräver personnummer)
  - Kreditkort (kortnummer, kortinnehavare, utgångsdatum, CVV)
- **Moms-hantering** (25% moms inkluderad i priset)
- **Validering** av alla betalningsuppgifter

### 📋 Bokningshantering
- **Steg-för-steg bokningsprocess**
- **Avancerad validering** av kunduppgifter
- **Bokningsöversikt** med moms-beräkningar
- **Avbokningsfunktion** (48 timmar innan bokning)
- **Anpassade notifikationer** istället för browser-alerts

### 💾 Datapersistens
- **LocalStorage** för att spara bokningar lokalt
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

## 🏗️ Projektstruktur

```
src/
├── components/          # React-komponenter
│   ├── LandingPage.tsx      # Landing page med video-bakgrund
│   ├── SpaCalendar.tsx      # Huvudkalender
│   ├── TimeSlotSelector.tsx # Tids- och paketval
│   ├── BookingForm.tsx      # Bokningsformulär med betalning
│   ├── BookingList.tsx      # Lista över bokningar
│   ├── Notification.tsx     # Anpassade notifikationer
│   ├── Icon.tsx            # SVG-ikonkomponent
│   └── *.css               # Komponent-specifika stilar
├── services/           # API-tjänster
│   ├── holidayService.ts    # Svenska helgdagar API
│   └── bookingService.ts    # Bokningshantering
├── data/              # Statisk data
│   └── spaData.ts          # Spa-paket och tider
├── types/             # TypeScript-definitioner
│   └── index.ts            # Interface-definitioner
├── utils/             # Hjälpfunktioner
│   └── priceUtils.ts       # Pris- och moms-beräkningar
├── assets/            # Statiska resurser
│   ├── spa.mp4             # Video-bakgrund
│   └── icons/              # SVG-ikoner
├── App.tsx            # Huvudkomponent
├── App.css            # Huvudstilar
└── index.tsx          # Applikationsstartpunkt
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

### Lint-kontroll
```bash
npm run lint
```

## 📱 Responsive Design

Applikationen är fullt responsiv och fungerar på:
- **Desktop** - Full funktionalitet med sidebar-layout
- **Tablet** - Optimerad layout för touch
- **Mobile** - Stackad layout med touch-vänlig design

## 🌐 API-integration

### Svenska helgdagar
- **API**: https://sholiday.faboul.se/dagar/v2.1
- **Automatisk hämtning** av helgdagar för aktuellt år
- **Caching** för bättre prestanda
- **Felhantering** för API-fel

## 💾 Datastruktur

### Bokningsdata
```typescript
interface Booking {
  id: string;
  date: string;
  timeSlot: 'FM' | 'EM' | 'kväll';
  packageType: 'varm' | 'kall';
  customerName: string;
  customerEmail: string;
  customerPhone: string;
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
