import type { CatalogData } from "@/types/catalog";

const NOW = "2026-12-01T10:00:00.000Z";

export const DEFAULT_CATALOG: CatalogData = {
  version: 1,
  updatedAt: NOW,
  settings: {
    heroPayoff: "Il Tempo, secondo PICA",
    heroSubtitle:
      "Ci sono oggetti che misurano il tempo.\nE altri che finiscono per raccontarlo.\n\nPICA nasce dalla visione di Angelo Pica e dalla sua passione per una delle forme più affascinanti dell’orologeria classica: l’orologio rettangolare.\n\nUna geometria essenziale, reinterpretata attraverso una sensibilità italiana fatta di proporzioni, equilibrio e discrezione.\n\nOrologi pensati non per seguire il tempo, ma per attraversarlo.",
    whatsappNumber: "+39 388 7976779",
    phone: "+39 085 9118587",
    email: "info@angelopica.com",
    instagramUrl: "",
  },
  watches: [
    {
      id: "pica-smeraldo-imperiale",
      modelName: "PICA Tank Classique",
      dialName: "Smeraldo Imperiale",
      description:
        "Quadrante verde smeraldo profondo con numeri romani dorati applicati, incorniciato nella cassa rettangolare PICA finitura oro lucido e cinturino nero stampa alligatore.",
      price: "€ 490",
      status: "Disponibile",
      accentColor: "#1E8E5A",
      imageUrl: "/demo/smeraldo.webp",
      featuredInHero: true,
      visible: true,
      order: 0,
      specs: {
        cassa: "Rettangolare Tank — Finitura Oro Lucido",
        quadrante: "Smeraldo Profondo, Indici Romani Oro",
        cinturino: "Pelle Nera Stampa Alligatore",
        movimento: "Quarzo Giapponese di Precisione",
      },
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "pica-zaffiro-reale",
      modelName: "PICA Tank Classique",
      dialName: "Zaffiro Reale",
      description:
        "Blu regale laccato con cornice interna chiara a contrasto e lancette dorate affilate. Un'interpretazione luminosa e rigorosa dell'eleganza rettangolare.",
      price: "€ 490",
      status: "Disponibile",
      accentColor: "#235EE0",
      imageUrl: "/demo/zaffiro.webp",
      featuredInHero: true,
      visible: true,
      order: 1,
      specs: {
        cassa: "Rettangolare Tank — Finitura Oro Lucido",
        quadrante: "Blu Zaffiro Laccato, Indici Romani Oro",
        cinturino: "Pelle Nera Stampa Alligatore",
        movimento: "Quarzo Giapponese di Precisione",
      },
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "pica-re-di-denari",
      modelName: "PICA Atelier Partenope",
      dialName: "Re di Denari",
      description:
        "Edizione artistica dedicata alla tradizione iconografica italiana: quadrante smaltato avorio con illustrazione del Re di Denari e firma PICA a ore sei.",
      price: "€ 560",
      status: "Edizione Limitata",
      accentColor: "#D4AF6A",
      imageUrl: "/demo/re-di-denari.webp",
      featuredInHero: true,
      visible: true,
      order: 2,
      specs: {
        cassa: "Rettangolare Tank — Finitura Oro Lucido",
        quadrante: "Smalto Avorio Illustrato — Serie Numerata",
        cinturino: "Pelle Nera Stampa Alligatore",
        movimento: "Quarzo Giapponese di Precisione",
      },
      createdAt: NOW,
      updatedAt: NOW,
    },
    {
      id: "pica-ossidiana-signature",
      modelName: "PICA Tank Noir",
      dialName: "Ossidiana Signature",
      description:
        "Quadrante nero ossidiana spazzolato soleil con indici a bastone sfaccettati ed emblema geometrico PICA in oro satinato al centro. Essenzialità assoluta.",
      price: "",
      status: "Su Richiesta",
      accentColor: "#C9A55A",
      imageUrl: "/demo/ossidiana.webp",
      featuredInHero: true,
      visible: true,
      order: 3,
      specs: {
        cassa: "Rettangolare Tank — Finitura Oro Lucido",
        quadrante: "Nero Ossidiana Soleil — Emblema PICA Oro",
        cinturino: "Pelle Nera Stampa Alligatore",
        movimento: "Quarzo Giapponese di Precisione",
      },
      createdAt: NOW,
      updatedAt: NOW,
    },
  ],
};
