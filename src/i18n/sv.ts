export const sv = {
    common: {
        boka: 'Boka',
        klar: 'Klar',
        fortsätt: 'Fortsätt',
        ändraDatum: 'Ändra datum',
        valdDatum: 'Valt datum',
    },
    landing: {
        titel: 'Spa Haven',
        undertitel: 'Boka din spa-upplevelse enkelt och snabbt',
        väljDatum: 'Välj datum:',
        väljDatumHeader: 'Välj datum',
    },
    calendar: {
        mån: 'Mån', tis: 'Tis', ons: 'Ons', tor: 'Tor', fre: 'Fre', lör: 'Lör', sön: 'Sön',
        rödDagStängd: 'Röd dag – Stängd',
        måndagStängd: 'Måndag – Stängd',
        stängd: 'Stängd',
        ledig: 'Ledig',
        full: 'Full',
        begränsad: 'Begr',
    },
    bookings: {
        listaTitel: 'Mina bokningar',
        avbryt: 'Avbryt bokning',
        avbokningsbar: 'Avbokningsbar',
        kanEjAvbokas: 'Kan ej avbokas',
        förbi: 'Förbi',
        regler48h: 'Du kan avbryta bokningen fram till 48 timmar före',
        låstMindre48: 'Kan ej avbokas (mindre än 48 timmar kvar)'
    },
    form: {
        slutför: 'Slutför din bokning',
        fyllUppgifter: 'Fyll i dina uppgifter för att bekräfta bokningen',
        kontaktuppgifter: 'Kontaktuppgifter',
        betalningsmetod: 'Betalningsmetod',
        betalningPlats: 'Betalning på plats',
        kreditkort: 'Kreditkort',
        bekräfta: 'Bekräfta bokning',
        datum: 'Datum:',
        tid: 'Tid:',
        paket: 'Paket:',
        moms: 'Moms (25%):',
        prisInklMoms: 'Pris (inkl. moms):',
        namn: 'Namn *',
        epost: 'E-post *',
        telefon: 'Telefon *',
        personnummer: 'Personnummer *',
        kortnummer: 'Kortnummer *',
        kortinnehavare: 'Kortinnehavare *',
        utgångsdatum: 'Utgångsdatum *',
        cvv: 'CVV *',
    },
    labels: {
        typ: 'Typ:',
        spaBehandling: 'Spa-behandling',
        väljTidsperiod: 'Välj tidsperiod',
        dagensPris: 'Dagens pris:',
        för2Vuxna: 'för 2 vuxna',
        tillgängligaPaket: 'Tillgängliga paket:',
        väljSpaPaket: 'Välj ett spa-paket',
        friAvbokningFramTill: 'Fri avbokning fram till',
        bokad: 'Bokad',
    },
    errors: {
        tidFörbi: 'Denna tid är förbi. Välj en annan tid.',
        redanBokad: 'Tiden är redan bokad för detta paket. Välj en annan tid eller paket.',
        namnKrav: 'Vänligen ange ditt namn',
        epostOgiltig: 'Vänligen ange en giltig e-postadress',
        telefonOgiltig: 'Vänligen ange ett giltigt telefonnummer',
        personnummerOgiltigt: 'Vänligen ange ett giltigt personnummer (10-12 siffror)',
        kortnummerOgiltigt: 'Vänligen ange ett giltigt kortnummer (16 siffror)',
        kortinnehavareKrav: 'Vänligen ange kortinnehavarens namn',
        utgångsdatumKrav: 'Vänligen ange utgångsdatum',
        cvvOgiltigt: 'Vänligen ange ett giltigt CVV (3-4 siffror)'
    },
    nav: {
        hem: 'HEM',
        bokningar: 'BOKNINGAR'
    }
} as const;


