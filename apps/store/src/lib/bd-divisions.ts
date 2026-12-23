export interface DivisionOption {
  en: string;
  bn: string;
  districts: string[];
}

export const BD_DIVISIONS: DivisionOption[] = [
  {
    en: "Mymensingh",
    bn: "ময়মনসিংহ",
    districts: ["Netrokona", "Mymensingh", "Jamalpur", "Sherpur"],
  },
  {
    en: "Dhaka",
    bn: "ঢাকা",
    districts: [
      "Dhaka",
      "Gazipur",
      "Narayanganj",
      "Tangail",
      "Narsingdi",
      "Kishoreganj",
      "Manikganj",
      "Munshiganj",
      "Faridpur",
      "Gopalganj",
      "Madaripur",
      "Rajbari",
      "Shariatpur",
    ],
  },
  {
    en: "Chattogram",
    bn: "চট্টগ্রাম",
    districts: [
      "Chattogram",
      "Cox's Bazar",
      "Cumilla",
      "Brahmanbaria",
      "Chandpur",
      "Feni",
      "Lakshmipur",
      "Noakhali",
      "Bandarban",
      "Khagrachhari",
      "Rangamati",
    ],
  },
  {
    en: "Rajshahi",
    bn: "রাজশাহী",
    districts: [
      "Rajshahi",
      "Bogura",
      "Pabna",
      "Sirajganj",
      "Naogaon",
      "Natore",
      "Chapainawabganj",
      "Joypurhat",
    ],
  },
  {
    en: "Khulna",
    bn: "খুলনা",
    districts: [
      "Khulna",
      "Jashore",
      "Kushtia",
      "Satkhira",
      "Bagerhat",
      "Chuadanga",
      "Jhenaidah",
      "Magura",
      "Meherpur",
      "Narail",
    ],
  },
  {
    en: "Sylhet",
    bn: "সিলেট",
    districts: ["Sylhet", "Moulvibazar", "Habiganj", "Sunamganj"],
  },
  {
    en: "Rangpur",
    bn: "রংপুর",
    districts: [
      "Rangpur",
      "Dinajpur",
      "Gaibandha",
      "Kurigram",
      "Lalmonirhat",
      "Nilphamari",
      "Panchagarh",
      "Thakurgaon",
    ],
  },
  {
    en: "Barishal",
    bn: "বরিশাল",
    districts: ["Barishal", "Bhola", "Barguna", "Jhalokati", "Patuakhali", "Pirojpur"],
  },
];

export const ALL_BD_DISTRICTS: string[] = Array.from(
  new Set(BD_DIVISIONS.flatMap((d) => d.districts)),
);

export function findDivisionByDistrict(district: string): string | undefined {
  const normalized = district.trim().toLowerCase();
  return BD_DIVISIONS.find((d) =>
    d.districts.some((dist) => dist.toLowerCase() === normalized),
  )?.en;
}
