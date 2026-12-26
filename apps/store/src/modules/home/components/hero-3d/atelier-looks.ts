export type GlbCategory = "sharee" | "bangles" | "borka";
export type ViewAngle = "front" | "side" | "back";

export interface GlbPreset {
  id: string;
  category: GlbCategory;
  labelEn: string;
  labelBn: string;
  subEn: string;
  subBn: string;
  priceEn: string;
  priceBn: string;
  href: string;
  swatchPrimary: string;
  swatchAccent: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  trimColor: string;
  primaryRoughness: number;
  primaryMetalness: number;
  glassOpacity: number;
  showPearls: boolean;
}

export const GLB_CATEGORIES: ReadonlyArray<{
  id: GlbCategory;
  labelEn: string;
  labelBn: string;
  modelUrl: string;
}> = [
  {
    id: "sharee",
    labelEn: "Sharee",
    labelBn: "শাড়ি",
    modelUrl: "/models/iona_woman_sharee.glb",
  },
  {
    id: "bangles",
    labelEn: "Bangles",
    labelBn: "চুড়ি",
    modelUrl: "/models/iona_bangles_stack.glb",
  },
  {
    id: "borka",
    labelEn: "Borka",
    labelBn: "বোরকা",
    modelUrl: "/models/iona_woman_borka.glb",
  },
];

export const GLB_PRESETS: readonly GlbPreset[] = [
  // Sharee collection
  {
    id: "sharee-plum",
    category: "sharee",
    labelEn: "Royal Plum Katan",
    labelBn: "রয়্যাল প্লাম কাতান",
    subEn: "Hand-finished silk Katan with antique gold zari border and pallu.",
    subBn: "অ্যান্টিক গোল্ড জরি পাড় ও আঁচলসহ খাঁটি রয়্যাল প্লাম কাতান শাড়ি।",
    priceEn: "৳3,650",
    priceBn: "৳৩,৬৫০",
    href: "/products/royal-plum-katan-silk-sharee",
    swatchPrimary: "#6B1D36",
    swatchAccent: "#D4A84E",
    primaryColor: "#75203C",
    secondaryColor: "#541328",
    accentColor: "#D2A74E",
    trimColor: "#D8B15E",
    primaryRoughness: 0.34,
    primaryMetalness: 0.16,
    glassOpacity: 1,
    showPearls: true,
  },
  {
    id: "sharee-emerald",
    category: "sharee",
    labelEn: "Emerald Banarasi",
    labelBn: "পান্না বেনারসি",
    subEn: "Deep emerald Banarasi silk woven with classic gold buti motifs.",
    subBn: "সোনালি বুটি ও জরি পাড়ে বোনা পান্না সবুজ বেনারসি সিল্ক শাড়ি।",
    priceEn: "৳3,250",
    priceBn: "৳৩,২৫০",
    href: "/products/emerald-banarasi-silk-sharee",
    swatchPrimary: "#11503D",
    swatchAccent: "#CFA85A",
    primaryColor: "#145D47",
    secondaryColor: "#0A3A2B",
    accentColor: "#CFA85A",
    trimColor: "#D6B266",
    primaryRoughness: 0.32,
    primaryMetalness: 0.18,
    glassOpacity: 1,
    showPearls: true,
  },
  {
    id: "sharee-ivory",
    category: "sharee",
    labelEn: "Ivory Gold Tissue",
    labelBn: "আইভরি গোল্ড টিস্যু",
    subEn: "Luminous champagne tissue silk crafted for serene festive occasions.",
    subBn: "উৎসবের দিনের জন্য হালকা সোনালি ঝিলিকের আইভরি টিস্যু সিল্ক শাড়ি।",
    priceEn: "৳2,850",
    priceBn: "৳২,৮৫০",
    href: "/products/ivory-gold-tissue-silk-sharee",
    swatchPrimary: "#C7A462",
    swatchAccent: "#F2E2BF",
    primaryColor: "#D3B474",
    secondaryColor: "#B38E49",
    accentColor: "#E8C97E",
    trimColor: "#F0D493",
    primaryRoughness: 0.24,
    primaryMetalness: 0.42,
    glassOpacity: 1,
    showPearls: true,
  },

  // Bangles collection
  {
    id: "bangles-plum",
    category: "bangles",
    labelEn: "Plum Bridal Pearl",
    labelBn: "ব্রাইডাল প্লাম চুড়ি",
    subEn: "Deep plum glass bangles accented with pearl crowns and brass spacers.",
    subBn: "মুক্তার ক্রাউন ও ব্রাস স্পেসারসহ ব্রাইডাল প্লাম কাচের চুড়ির সেট।",
    priceEn: "৳790",
    priceBn: "৳৭৯০",
    href: "/products/stone-studded-bridal-kanch-churi",
    swatchPrimary: "#5B2333",
    swatchAccent: "#F2E5CA",
    primaryColor: "#5E162B",
    secondaryColor: "#78203B",
    accentColor: "#CEA14A",
    trimColor: "#FCF4E5",
    primaryRoughness: 0.08,
    primaryMetalness: 0.16,
    glassOpacity: 0.88,
    showPearls: true,
  },
  {
    id: "bangles-crimson",
    category: "bangles",
    labelEn: "Crimson Resham",
    labelBn: "রেশমি লাল চুড়ি",
    subEn: "Translucent ruby glass interleaved with woven gold resham silk.",
    subBn: "লাল কাচের চুড়ি ও অ্যান্টিক গোল্ড রেশমি সুতার উৎসব সেট।",
    priceEn: "৳480",
    priceBn: "৳৪৮০",
    href: "/products/resham-silk-glass-bangle-set",
    swatchPrimary: "#8E1D2D",
    swatchAccent: "#D6A74E",
    primaryColor: "#8A0E1E",
    secondaryColor: "#B88B34",
    accentColor: "#D6AB52",
    trimColor: "#F5DEB0",
    primaryRoughness: 0.10,
    primaryMetalness: 0.22,
    glassOpacity: 0.86,
    showPearls: false,
  },
  {
    id: "bangles-emerald",
    category: "bangles",
    labelEn: "Emerald Velvet",
    labelBn: "মখমল পান্না চুড়ি",
    subEn: "Soft matte emerald bangles balanced with fine antique gold rings.",
    subBn: "অ্যান্টিক গোল্ড রিংসহ পান্না সবুজ মখমল ম্যাট চুড়ির সেট।",
    priceEn: "৳550",
    priceBn: "৳৫৫০",
    href: "/products/velvet-matte-festive-churi-set",
    swatchPrimary: "#0F4E3B",
    swatchAccent: "#C9A55A",
    primaryColor: "#0E4C39",
    secondaryColor: "#145D47",
    accentColor: "#CC9F48",
    trimColor: "#E8D299",
    primaryRoughness: 0.86,
    primaryMetalness: 0.03,
    glassOpacity: 1.0,
    showPearls: false,
  },

  // Borka collection
  {
    id: "borka-black",
    category: "borka",
    labelEn: "Dubai Cherry Classic",
    labelBn: "দুবাই চেরি আবায়া",
    subEn: "Breathable black Dubai cherry abaya with plum piping and hijab.",
    subBn: "হিজাব ও প্লাম পাইপিংসহ আরামদায়ক কালো দুবাই চেরি আবায়া।",
    priceEn: "৳2,150",
    priceBn: "৳২,১৫০",
    href: "/products/dubai-cherry-classic-abaya",
    swatchPrimary: "#232024",
    swatchAccent: "#72273D",
    primaryColor: "#242024",
    secondaryColor: "#2C272C",
    accentColor: "#78283E",
    trimColor: "#C89B48",
    primaryRoughness: 0.62,
    primaryMetalness: 0.05,
    glassOpacity: 1,
    showPearls: true,
  },
  {
    id: "borka-cocoa",
    category: "borka",
    labelEn: "Nida Pleated Borka",
    labelBn: "নিদা প্লিটেড বোরকা",
    subEn: "Graceful umbrella-pleated cocoa Nida borka with brass buttons.",
    subBn: "ব্রাস বোতাম ও ঘেরসহ কোকো রঙের নিদা প্লিটেড বোরকা।",
    priceEn: "৳2,450",
    priceBn: "৳২,৪৫০",
    href: "/products/nida-umbrella-pleated-borka",
    swatchPrimary: "#8B7365",
    swatchAccent: "#C8A152",
    primaryColor: "#8A7162",
    secondaryColor: "#7C6355",
    accentColor: "#C49D4E",
    trimColor: "#D8B364",
    primaryRoughness: 0.56,
    primaryMetalness: 0.06,
    glassOpacity: 1,
    showPearls: true,
  },
  {
    id: "borka-plum",
    category: "borka",
    labelEn: "Plum Kaftan Set",
    labelBn: "প্লাম কাফতান সেট",
    subEn: "Deep plum kaftan silhouette finished with antique gold cuff trim.",
    subBn: "অ্যান্টিক গোল্ড কাফ ট্রিমসহ ডিপ প্লাম কাফতান আবায়া সেট।",
    priceEn: "৳2,650",
    priceBn: "৳২,৬৫০",
    href: "/products/kaftan-embroidered-modest-set",
    swatchPrimary: "#5B2333",
    swatchAccent: "#D4AE5E",
    primaryColor: "#5E1F31",
    secondaryColor: "#4F1929",
    accentColor: "#D5AE5D",
    trimColor: "#E0BC6C",
    primaryRoughness: 0.44,
    primaryMetalness: 0.12,
    glassOpacity: 1,
    showPearls: true,
  },
] as const;
