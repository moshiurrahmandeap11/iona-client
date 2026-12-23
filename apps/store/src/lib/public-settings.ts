"use client";

import { getPublicSettings } from "@iona/api-client";
import { useQuery } from "@tanstack/react-query";

export const PUBLIC_SETTINGS_QUERY_KEY = ["settings", "public"] as const;

export interface StorePublicConfig {
  storeName: string;
  storeNameBn: string;
  phone: string;
  email: string;
  address: string;
  social: {
    facebook: string;
    instagram: string;
    whatsapp: string;
    youtube: string;
  };
  bkashEnabled: boolean;
  bkashNumber: string;
  bkashAccountType: string;
  bkashInstructionsBn: string;
  bkashInstructionsEn: string;
  codEnabled: boolean;
  codRequireAdvance: boolean;
  chatbotEnabled: boolean;
}

const DEFAULT_CONFIG: StorePublicConfig = {
  storeName: "Iona",
  storeNameBn: "আয়না",
  phone: "01700000000",
  email: "support@iona.bd",
  address: "নেত্রকোনা সদর, নেত্রকোনা, বাংলাদেশ",
  social: {
    facebook: "",
    instagram: "",
    whatsapp: "",
    youtube: "",
  },
  bkashEnabled: true,
  bkashNumber: "01700000000",
  bkashAccountType: "personal",
  bkashInstructionsBn:
    "উপরের বিকাশ পার্সোনাল নম্বরে Send Money করে আপনার সেন্ডার নম্বর এবং Transaction ID (TrxID) প্রদান করুন।",
  bkashInstructionsEn:
    "Send Money to the bKash Personal number above and provide your sender number and Transaction ID (TrxID).",
  codEnabled: true,
  codRequireAdvance: true,
  chatbotEnabled: true,
};

function readString(map: Record<string, unknown>, key: string, fallback: string): string {
  const val = map[key];
  return typeof val === "string" && val.trim().length > 0 ? val : fallback;
}

function readBool(map: Record<string, unknown>, key: string, fallback: boolean): boolean {
  const val = map[key];
  return typeof val === "boolean" ? val : fallback;
}

export function normalizePublicSettings(raw?: Record<string, unknown>): StorePublicConfig {
  if (!raw) return DEFAULT_CONFIG;
  const socialRaw =
    raw["store.social"] && typeof raw["store.social"] === "object"
      ? (raw["store.social"] as Record<string, unknown>)
      : {};

  return {
    storeName: readString(raw, "store.name", DEFAULT_CONFIG.storeName),
    storeNameBn: readString(raw, "store.name_bn", DEFAULT_CONFIG.storeNameBn),
    phone: readString(raw, "store.phone", DEFAULT_CONFIG.phone),
    email: readString(raw, "store.email", DEFAULT_CONFIG.email),
    address: readString(raw, "store.address", DEFAULT_CONFIG.address),
    social: {
      facebook: typeof socialRaw.facebook === "string" ? socialRaw.facebook : "",
      instagram: typeof socialRaw.instagram === "string" ? socialRaw.instagram : "",
      whatsapp: typeof socialRaw.whatsapp === "string" ? socialRaw.whatsapp : "",
      youtube: typeof socialRaw.youtube === "string" ? socialRaw.youtube : "",
    },
    bkashEnabled: readBool(raw, "payment.bkash.enabled", DEFAULT_CONFIG.bkashEnabled),
    bkashNumber: readString(raw, "payment.bkash.number", DEFAULT_CONFIG.bkashNumber),
    bkashAccountType: readString(
      raw,
      "payment.bkash.account_type",
      DEFAULT_CONFIG.bkashAccountType,
    ),
    bkashInstructionsBn: readString(
      raw,
      "payment.bkash.instructions_bn",
      DEFAULT_CONFIG.bkashInstructionsBn,
    ),
    bkashInstructionsEn: readString(
      raw,
      "payment.bkash.instructions_en",
      DEFAULT_CONFIG.bkashInstructionsEn,
    ),
    codEnabled: readBool(raw, "payment.cod.enabled", DEFAULT_CONFIG.codEnabled),
    codRequireAdvance: readBool(
      raw,
      "payment.cod.require_delivery_advance",
      DEFAULT_CONFIG.codRequireAdvance,
    ),
    chatbotEnabled: readBool(raw, "chatbot.customer.enabled", DEFAULT_CONFIG.chatbotEnabled),
  };
}

export function usePublicSettings() {
  return useQuery({
    queryKey: PUBLIC_SETTINGS_QUERY_KEY,
    queryFn: async () => {
      const { data } = await getPublicSettings({ throwOnError: true });
      return normalizePublicSettings(data.settings);
    },
    staleTime: 5 * 60_000,
    placeholderData: DEFAULT_CONFIG,
  });
}
