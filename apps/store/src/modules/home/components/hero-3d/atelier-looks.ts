export type AtelierCategory = "sharee" | "bangles" | "borka";

export interface AtelierLook {
  id: string;
  category: AtelierCategory;
  labelEn: string;
  labelBn: string;
  subEn: string;
  subBn: string;
  priceEn: string;
  priceBn: string;
  href: string;
  image: string;
  swatchPrimary: string;
  swatchAccent: string;
  /** Subtle WebGL shader shimmer accent matching garment/zari */
  glowColor: string;
  /** Target zoom & normalized UV focus (x: 0..1 left-right, y: 0..1 bottom-top) */
  focusX: number;
  focusY: number;
  zoom: number;
}

export const ATELIER_CATEGORIES: ReadonlyArray<{
  id: AtelierCategory;
  labelEn: string;
  labelBn: string;
}> = [
  { id: "sharee", labelEn: "Sharee", labelBn: "শাড়ি" },
  { id: "bangles", labelEn: "Bangles", labelBn: "চুড়ি" },
  { id: "borka", labelEn: "Borka", labelBn: "বোরকা" },
];

export const ATELIER_LOOKS: readonly AtelierLook[] = [
  // Sharee looks (default active: Royal Plum Katan)
  {
    id: "sharee-plum",
    category: "sharee",
    labelEn: "Royal Plum Katan",
    labelBn: "রয়্যাল প্লাম কাতান",
    subEn: "Katan silk sharee with antique gold zari & pearl churi",
    subBn: "অ্যান্টিক গোল্ড জরি পাড়ের কাতান শাড়ি ও ম্যাচিং চুড়ি",
    priceEn: "৳3,650",
    priceBn: "৳৩,৬৫০",
    href: "/products/royal-plum-katan-silk-sharee",
    image: "/images/atelier/sharee-plum.jpg",
    swatchPrimary: "#5B2333",
    swatchAccent: "#D5AA52",
    glowColor: "#C89B4E",
    focusX: 0.66,
    focusY: 0.5,
    zoom: 1.0,
  },
  {
    id: "sharee-emerald",
    category: "sharee",
    labelEn: "Emerald Banarasi",
    labelBn: "পান্না বেনারসি",
    subEn: "Rich emerald silk sharee woven with golden zari motifs",
    subBn: "অ্যান্টিক গোল্ড জরি মোটিফে পান্না সবুজ বেনারসি শাড়ি",
    priceEn: "৳3,250",
    priceBn: "৳৩,২৫০",
    href: "/products/emerald-banarasi-silk-sharee",
    image: "/images/atelier/sharee-emerald.jpg",
    swatchPrimary: "#114D3B",
    swatchAccent: "#D1B062",
    glowColor: "#C4A352",
    focusX: 0.66,
    focusY: 0.5,
    zoom: 1.0,
  },
  {
    id: "sharee-ivory",
    category: "sharee",
    labelEn: "Ivory Gold Tissue",
    labelBn: "আইভরি গোল্ড টিস্যু",
    subEn: "Champagne gold tissue silk with luminous festive sheen",
    subBn: "হালকা ঝলমলে শ্যাম্পেইন-গোল্ড টিস্যু সিল্ক শাড়ি",
    priceEn: "৳2,850",
    priceBn: "৳২,৮৫০",
    href: "/products/ivory-gold-tissue-silk-sharee",
    image: "/images/atelier/sharee-ivory.jpg",
    swatchPrimary: "#C9A663",
    swatchAccent: "#F4E8CE",
    glowColor: "#E8C980",
    focusX: 0.66,
    focusY: 0.5,
    zoom: 1.0,
  },

  // Bangles looks (smoothly zooms toward her wrists!)
  {
    id: "bangles-plum",
    category: "bangles",
    labelEn: "Plum Bridal Pearl",
    labelBn: "ব্রাইডাল প্লাম চুড়ি",
    subEn: "12-piece stone & pearl studded deep plum glass bangles",
    subBn: "পার্ল ও পাথর খচিত ১২ পিস ডিপ প্লাম ব্রাইডাল চুড়ি",
    priceEn: "৳790",
    priceBn: "৳৭৯০",
    href: "/products/stone-studded-bridal-kanch-churi",
    image: "/images/atelier/sharee-plum.jpg",
    swatchPrimary: "#5B2333",
    swatchAccent: "#F2E5CA",
    glowColor: "#DFBE76",
    focusX: 0.635,
    focusY: 0.31,
    zoom: 1.72,
  },
  {
    id: "bangles-crimson",
    category: "bangles",
    labelEn: "Crimson Resham",
    labelBn: "রেশমি লাল চুড়ি",
    subEn: "24-piece crimson glass & antique gold resham silk stack",
    subBn: "২৪ পিস লাল কাচ ও অ্যান্টিক গোল্ড রেশমি সুতার চুড়ি",
    priceEn: "৳480",
    priceBn: "৳৪৮০",
    href: "/products/resham-silk-glass-bangle-set",
    image: "/images/atelier/bangles-crimson.jpg",
    swatchPrimary: "#8E1D2D",
    swatchAccent: "#D6A74E",
    glowColor: "#E2B256",
    focusX: 0.635,
    focusY: 0.31,
    zoom: 1.72,
  },
  {
    id: "bangles-emerald",
    category: "bangles",
    labelEn: "Emerald Velvet",
    labelBn: "মখমল পান্না চুড়ি",
    subEn: "Matte emerald velvet glass bangles with brass spacers",
    subBn: "ব্রাস স্পেসারসহ পান্না সবুজ মখমল ম্যাট কাচের চুড়ি",
    priceEn: "৳550",
    priceBn: "৳৫৫০",
    href: "/products/velvet-matte-festive-churi-set",
    image: "/images/atelier/sharee-emerald.jpg",
    swatchPrimary: "#0F4E3B",
    swatchAccent: "#C9A55A",
    glowColor: "#CEAC62",
    focusX: 0.635,
    focusY: 0.31,
    zoom: 1.72,
  },

  // Borka looks (same woman smoothly transitions into modest abayas!)
  {
    id: "borka-black",
    category: "borka",
    labelEn: "Dubai Cherry Classic",
    labelBn: "দুবাই চেরি আবায়া",
    subEn: "Flowing black Dubai cherry abaya with deep plum piping",
    subBn: "ডিপ প্লাম পাইপিংসহ আরামদায়ক কালো দুবাই চেরি আবায়া",
    priceEn: "৳2,150",
    priceBn: "৳২,১৫০",
    href: "/products/dubai-cherry-classic-abaya",
    image: "/images/atelier/borka-black.jpg",
    swatchPrimary: "#1D1B1D",
    swatchAccent: "#6B2639",
    glowColor: "#9D4A61",
    focusX: 0.66,
    focusY: 0.52,
    zoom: 1.0,
  },
  {
    id: "borka-cocoa",
    category: "borka",
    labelEn: "Nida Pleated Borka",
    labelBn: "নিদা প্লিটেড বোরকা",
    subEn: "Warm cocoa-taupe Korean Nida umbrella pleated borka",
    subBn: "ম্যাট ব্রাস বোতামসহ কোকো-টোপ নিদা প্লিটেড বোরকা",
    priceEn: "৳2,450",
    priceBn: "৳২,৪৫০",
    href: "/products/nida-umbrella-pleated-borka",
    image: "/images/atelier/borka-cocoa.jpg",
    swatchPrimary: "#8B7366",
    swatchAccent: "#C9A154",
    glowColor: "#C8AA80",
    focusX: 0.66,
    focusY: 0.52,
    zoom: 1.0,
  },
  {
    id: "borka-plum",
    category: "borka",
    labelEn: "Plum Kaftan Set",
    labelBn: "প্লাম কাফতান সেট",
    subEn: "Embroidered deep plum kaftan abaya for festive gatherings",
    subBn: "অ্যান্টিক গোল্ড এমব্রয়ডারিসহ ডিপ প্লাম কাফতান আবায়া",
    priceEn: "৳2,650",
    priceBn: "৳২,৬৫০",
    href: "/products/kaftan-embroidered-modest-set",
    image: "/images/atelier/borka-plum.jpg",
    swatchPrimary: "#5B2333",
    swatchAccent: "#D1AE63",
    glowColor: "#D6AE5E",
    focusX: 0.66,
    focusY: 0.52,
    zoom: 1.0,
  },
] as const;
