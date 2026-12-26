export type FinishMode = "glass" | "velvet" | "metallic";
export type StackSize = "compact" | "classic" | "bridal";
export type ViewAngle = "front" | "top" | "detail";

export interface BanglePreset {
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
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  pearlColor: string;
  defaultFinish: FinishMode;
  defaultPearls: boolean;
}

export const BANGLES_MODEL_URL = "/models/iona_bangles_stack.glb";

export const BANGLE_PRESETS: readonly BanglePreset[] = [
  {
    id: "bangles-plum",
    labelEn: "Plum Bridal Pearl",
    labelBn: "ব্রাইডাল প্লাম চুড়ি",
    subEn: "Deep plum glass churi paired with gold bezel-set pearls and antique spacers.",
    subBn: "গোল্ড বেজেল পার্ল ও অ্যান্টিক স্পেসারসহ ডিপ প্লাম ব্রাইডাল কাচের চুড়ি।",
    priceEn: "৳790",
    priceBn: "৳৭৯০",
    href: "/products/stone-studded-bridal-kanch-churi",
    swatchPrimary: "#4E1226",
    swatchAccent: "#F2E5CA",
    primaryColor: "#4A0D22",
    secondaryColor: "#631830",
    accentColor: "#CFA148",
    pearlColor: "#FCF6EA",
    defaultFinish: "glass",
    defaultPearls: true,
  },
  {
    id: "bangles-crimson",
    labelEn: "Crimson Resham",
    labelBn: "রেশমি লাল চুড়ি",
    subEn: "Classic festive ruby glass interleaved with woven gold resham silk bands.",
    subBn: "উৎসবের লাল কাচের চুড়ি ও সোনালি রেশমি সুতার ঐতিহ্যবাহী সেট।",
    priceEn: "৳480",
    priceBn: "৳৪৮০",
    href: "/products/resham-silk-glass-bangle-set",
    swatchPrimary: "#7A0D1C",
    swatchAccent: "#D6A74E",
    primaryColor: "#780918",
    secondaryColor: "#A87C2A",
    accentColor: "#D4AA50",
    pearlColor: "#F6E2B8",
    defaultFinish: "glass",
    defaultPearls: false,
  },
  {
    id: "bangles-emerald",
    labelEn: "Emerald Velvet",
    labelBn: "মখমল পান্না চুড়ি",
    subEn: "Soft matte emerald velvet finish framed by brushed antique brass rings.",
    subBn: "ব্রাশড অ্যান্টিক ব্রাস রিংসহ পান্না সবুজ মখমল ম্যাট চুড়ির সেট।",
    priceEn: "৳550",
    priceBn: "৳৫৫০",
    href: "/products/velvet-matte-festive-churi-set",
    swatchPrimary: "#0A3F2F",
    swatchAccent: "#C9A55A",
    primaryColor: "#093E2E",
    secondaryColor: "#0E523D",
    accentColor: "#CCA048",
    pearlColor: "#EFE0B8",
    defaultFinish: "velvet",
    defaultPearls: false,
  },
  {
    id: "bangles-gold",
    labelEn: "Antique Gold Kundan",
    labelBn: "অ্যান্টিক গোল্ড কুন্দন",
    subEn: "Warm champagne metallic bangles crowned with delicate kundan stones and pearls.",
    subBn: "কুন্দন পাথর ও মুক্তার কারুকাজে উষ্ণ সোনালি ব্রাইডাল চুড়ির সেট।",
    priceEn: "৳850",
    priceBn: "৳৮৫০",
    href: "/products/stone-studded-bridal-kanch-churi",
    swatchPrimary: "#A87D2E",
    swatchAccent: "#FAF0D6",
    primaryColor: "#B68830",
    secondaryColor: "#CFA95A",
    accentColor: "#DFBA62",
    pearlColor: "#FFF9EE",
    defaultFinish: "metallic",
    defaultPearls: true,
  },
] as const;

export const FINISH_MODES: ReadonlyArray<{ id: FinishMode; labelEn: string; labelBn: string }> = [
  { id: "glass", labelEn: "Glass", labelBn: "কাচ" },
  { id: "velvet", labelEn: "Velvet", labelBn: "মখমল" },
  { id: "metallic", labelEn: "Gold", labelBn: "গোল্ড" },
];

export const STACK_SIZES: ReadonlyArray<{ id: StackSize; labelEn: string; labelBn: string }> = [
  { id: "compact", labelEn: "11", labelBn: "১১" },
  { id: "classic", labelEn: "17", labelBn: "১৭" },
  { id: "bridal", labelEn: "21", labelBn: "২১" },
];

export const VIEW_ANGLES: ReadonlyArray<{ id: ViewAngle; labelEn: string; labelBn: string }> = [
  { id: "front", labelEn: "Front", labelBn: "সামনে" },
  { id: "top", labelEn: "Top", labelBn: "উপর" },
  { id: "detail", labelEn: "Detail", labelBn: "ক্লোজ" },
];
