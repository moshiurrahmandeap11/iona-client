export type WeaveType = 0 | 1 | 2 | 3; // 0: Jamdani, 1: Muslin, 2: Katan, 3: Tissue

export interface HeroAtelierPreset {
  id: string;
  labelEn: string;
  labelBn: string;
  subEn: string;
  subBn: string;
  priceEn: string;
  priceBn: string;
  href: string;
  swatchPrimary: string;
  swatchAccent: string;
  swatchSilk: string;
  /** Weave shader motif: 0 Jamdani, 1 Muslin, 2 Katan, 3 Tissue */
  weaveType: WeaveType;
  /** Sharee silk shader colors */
  silkBase: string;
  silkShadow: string;
  silkSheen: string;
  zariColor: string;
  /** Bangle stack colors & physical properties */
  glassColor: string;
  glassRoughness: number;
  glassMetalness: number;
  glassOpacity: number;
  accentColor: string;
  accentSheenColor: string;
  accentSheen: number;
  accentRoughness: number;
  accentMetalness: number;
  accentEnvIntensity: number;
  accentMode: "resham" | "velvet" | "pearl" | "gold";
  spacerColor: string;
  pearlTint: string;
  stoneTint: string;
  showPearls: boolean;
}

export const HERO_ATELIER_PRESETS: readonly HeroAtelierPreset[] = [
  {
    id: "plum-bridal",
    labelEn: "Plum Bridal Pearl",
    labelBn: "ব্রাইডাল প্লাম সেট",
    subEn: "Kanch Churi & Katan Drape",
    subBn: "পাথর খচিত চুড়ি ও কাতান পাড়",
    priceEn: "৳790",
    priceBn: "৳৭৯০",
    href: "/products/stone-studded-bridal-kanch-churi",
    swatchPrimary: "#5B2333",
    swatchAccent: "#D8BE83",
    swatchSilk: "#722238",
    weaveType: 2,
    silkBase: "#7A2039",
    silkShadow: "#3B0B19",
    silkSheen: "#C5637C",
    zariColor: "#D5AA52",
    glassColor: "#4F1124",
    glassRoughness: 0.08,
    glassMetalness: 0.14,
    glassOpacity: 0.92,
    accentColor: "#63182E",
    accentSheenColor: "#B34B67",
    accentSheen: 0.55,
    accentRoughness: 0.24,
    accentMetalness: 0.18,
    accentEnvIntensity: 0.85,
    accentMode: "pearl",
    spacerColor: "#C89B42",
    pearlTint: "#FAF3E6",
    stoneTint: "#F4D493",
    showPearls: true,
  },
  {
    id: "crimson-resham",
    labelEn: "Crimson Resham",
    labelBn: "রেশমি লাল চুড়ি",
    subEn: "Resham Churi & Jamdani",
    subBn: "রেশমি সুতার চুড়ি ও জামদানি",
    priceEn: "৳480",
    priceBn: "৳৪৮০",
    href: "/products/resham-silk-glass-bangle-set",
    swatchPrimary: "#8E1D2D",
    swatchAccent: "#C79A40",
    swatchSilk: "#9C2434",
    weaveType: 0,
    silkBase: "#9B1D2C",
    silkShadow: "#4E0B14",
    silkSheen: "#DF6F68",
    zariColor: "#DAB052",
    glassColor: "#750817",
    glassRoughness: 0.07,
    glassMetalness: 0.24,
    glassOpacity: 0.94,
    accentColor: "#B2822E",
    accentSheenColor: "#E8C572",
    accentSheen: 0.72,
    accentRoughness: 0.34,
    accentMetalness: 0.62,
    accentEnvIntensity: 0.95,
    accentMode: "resham",
    spacerColor: "#CFA144",
    pearlTint: "#F8ECDA",
    stoneTint: "#FFDCA0",
    showPearls: false,
  },
  {
    id: "emerald-velvet",
    labelEn: "Emerald Velvet",
    labelBn: "মখমল পান্না চুড়ি",
    subEn: "Matte Churi & Muslin",
    subBn: "ভেলভেট ম্যাট ও মসলিন পাড়",
    priceEn: "৳550",
    priceBn: "৳৫৫০",
    href: "/products/velvet-matte-festive-churi-set",
    swatchPrimary: "#0E4B39",
    swatchAccent: "#C4A055",
    swatchSilk: "#135D47",
    weaveType: 1,
    silkBase: "#14634C",
    silkShadow: "#083024",
    silkSheen: "#46A686",
    zariColor: "#D1B062",
    glassColor: "#0C4836",
    glassRoughness: 0.84,
    glassMetalness: 0.02,
    glassOpacity: 1.0,
    accentColor: "#0B4231",
    accentSheenColor: "#2C8568",
    accentSheen: 0.42,
    accentRoughness: 0.92,
    accentMetalness: 0.02,
    accentEnvIntensity: 0.35,
    accentMode: "velvet",
    spacerColor: "#C89D45",
    pearlTint: "#F2EDE0",
    stoneTint: "#E5D39F",
    showPearls: false,
  },
  {
    id: "ivory-gold",
    labelEn: "Ivory Gold Tissue",
    labelBn: "সোনালি টিস্যু সেট",
    subEn: "Antique Gold & Tissue",
    subBn: "অ্যান্টিক গোল্ড ও টিস্যু শাড়ি",
    priceEn: "৳2,850",
    priceBn: "৳২,৮৫০",
    href: "/products/ivory-gold-tissue-silk-sharee",
    swatchPrimary: "#B68834",
    swatchAccent: "#EFE5D1",
    swatchSilk: "#CEAC6C",
    weaveType: 3,
    silkBase: "#B88D43",
    silkShadow: "#6F4E1E",
    silkSheen: "#F7DFAC",
    zariColor: "#EAD08C",
    glassColor: "#A87B28",
    glassRoughness: 0.14,
    glassMetalness: 0.55,
    glassOpacity: 0.96,
    accentColor: "#C49E52",
    accentSheenColor: "#FFF0CB",
    accentSheen: 0.65,
    accentRoughness: 0.28,
    accentMetalness: 0.68,
    accentEnvIntensity: 1.05,
    accentMode: "gold",
    spacerColor: "#D4A84B",
    pearlTint: "#FCF8F0",
    stoneTint: "#F7E0AC",
    showPearls: true,
  },
] as const;
