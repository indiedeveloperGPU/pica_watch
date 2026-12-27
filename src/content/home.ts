export const HERO_CONTENT = {
  eyebrow: "Maison PICA · Alta Orologeria",
  detailsCta: "Dettagli & Concierge",
  exploreCta: "Esplora la Collezione",
  vaultBadge: "Dial Vault",
  emptyVaultText: "Nessun orologio in vetrina",
} as const;

export const MAISON_CONTENT = {
  eyebrow: "L'Essenza della Maison",
  title: "Rigore geometrico, luce sul polso.",
  storyCtaLabel: "La storia di Angelo Pica",
  storyCtaHref: "/chi-siamo",
  pillars: [
    {
      iconKey: "form" as const,
      roman: "I",
      eyebrow: "LA FORMA",
      title: "Una geometria che appartiene alla storia.",
      body: "Il rettangolo è una delle espressioni più iconiche dell’orologeria classica. PICA ne reinterpreta le proporzioni con uno sguardo contemporaneo, italiano, essenziale.",
    },
    {
      iconKey: "movement" as const,
      roman: "II",
      eyebrow: "IL MOVIMENTO",
      title: "La precisione, nascosta.",
      body: "Nel cuore di ogni PICA, un movimento al quarzo: affidabile, preciso, discreto. Una scelta tecnica al servizio di ciò che conta davvero: il tempo.",
    },
    {
      iconKey: "material" as const,
      roman: "III",
      eyebrow: "LA MATERIA",
      title: "Pelle, acciaio, proporzione.",
      body: "Acciaio inossidabile e pelle selezionata definiscono ogni PICA. Materie scelte per accompagnare il tempo e valorizzare una forma costruita sull’equilibrio dei dettagli.",
    },
  ],
} as const;

export const ELEGANCE_CONTENT = {
  eyebrow: "UN’IDEA DI ELEGANZA",
  title: "L’eleganza non ha bisogno di farsi notare.",
  paragraphs: [
    "Per PICA, un orologio non è soltanto uno strumento che misura il tempo. È un oggetto personale, capace di raccontare un gusto, un carattere, un modo di essere.",
    "Da questa idea nasce una ricerca fatta di proporzioni, geometrie essenziali e dettagli misurati. Nessun eccesso, nessun elemento superfluo: soltanto ciò che serve a dare forma a un’eleganza discreta e riconoscibile.",
  ],
  closingLine:
    "Una visione che guarda alla grande tradizione dell’orologio rettangolare e la interpreta con sensibilità contemporanea.",
  ctaLabel: "Scopri la filosofia PICA",
  ctaHref: "/chi-siamo",
  image: {
    src: "/editorial/eleganza.webp",
    alt: "Orologi rettangolari PICA al polso — Un'idea di eleganza",
    width: 683,
    height: 683,
  },
} as const;

export const CRAFT_DETAILS_CONTENT = {
  eyebrow: "L’ARTE DEL DETTAGLIO",
  title: "“Quattro elementi. Un unico equilibrio”",
  items: [
    {
      roman: "01",
      eyebrow: "LA GEOMETRIA",
      title: "L’equilibrio delle proporzioni",
      body: "La forma rettangolare definisce l’identità di PICA. Linee nette disegnano una silhouette essenziale, ispirata alla tradizione dell’orologeria classica",
      image: "/editorial/dettaglio-geometria.webp",
      alt: "PICA quadrante nero — La Geometria",
      accent: "#D4AF6A",
    },
    {
      roman: "02",
      eyebrow: "IL CINTURINO",
      title: "Il contatto con la materia",
      body: "La pelle avvolge il polso con naturalezza e completa le geometrie della cassa. Morbida al tatto, è scelta per unire comfort, carattere ed eleganza.",
      image: "/editorial/dettaglio-cinturino.webp",
      alt: "PICA quadrante smeraldo — Il Cinturino",
      accent: "#1E8E5A",
    },
    {
      roman: "03",
      eyebrow: "LA CASSA",
      title: "La forza delle linee",
      body: "Realizzata in acciaio inossidabile, custodisce il movimento e definisce il profilo dell’orologio. Superfici, spigoli e proporzioni dialogano in un equilibrio essenziale.",
      image: "/editorial/dettaglio-cassa.webp",
      alt: "PICA quadrante rubino — La Cassa",
      accent: "#A82B3E",
    },
    {
      roman: "04",
      eyebrow: "IL MOVIMENTO",
      title: "La precisione, al cuore",
      body: "Un movimento al quarzo anima ogni PICA. Affidabile e preciso, è stato scelto per accompagnare con discrezione il ritmo di ogni giorno.",
      image: "/editorial/dettaglio-movimento.webp",
      alt: "PICA quadrante zaffiro — Il Movimento",
      accent: "#235EE0",
    },
  ],
} as const;

export const COLLECTION_BANNER_CONTENT = {
  title: "Collezione Quadranti",
  description:
    "Una sola geometria rettangolare, declinata in quadranti dal carattere irripetibile. Esplora tutti i modelli della Maison nella galleria dedicata.",
  ctaLabel: "Scopri tutta la Collezione",
  badgeDesktop: "PICA · Galleria Completa",
  badgeMobile: "PICA · Galleria",
  viewAllLabel: "Vedi tutti i modelli",
  href: "/collezione",
  image: {
    src: "/editorial/collezione-banner.webp",
    alt: "Collezione PICA — Cinque segnatempo rettangolari con quadranti nero, rubino, avorio, smeraldo e zaffiro",
    width: 1024,
    height: 425,
  },
} as const;

export const SPECIAL_EDITION_CONTENT = {
  eyebrow: "SPECIAL EDITION",
  title: "QUANDO IL QUADRANTE DIVENTA ARTE",
  paragraphs: [
    "Oltre le interpretazioni più classiche, PICA esplora un linguaggio più libero e contemporaneo.",
    "Le Special Edition nascono per trasformare il quadrante in una vera superficie espressiva, dove colori, segni e composizioni diventano protagonisti.",
    "Sono orologi pensati per chi cerca qualcosa di meno convenzionale: non semplicemente una variante, ma un modo diverso di interpretare la stessa eleganza.",
  ],
  coupletTop: "La geometria rimane.",
  coupletBottom: "Il linguaggio cambia.",
  closingLine: "Arte da indossare. Tempo da vivere.",
  ctaLabel: "Scopri le Special Edition",
  ctaHref: "/collezione",
  ctaTargetSection: "special-edition",
  leftImage: {
    src: "/editorial/special-sinistra.webp",
    alt: "PICA Special Edition — Quadrante Re di Denari",
    width: 480,
    height: 640,
  },
  rightImage: {
    src: "/editorial/special-destra.webp",
    alt: "PICA Special Edition — Quadrante Re di Cuori",
    width: 480,
    height: 555,
  },
} as const;
