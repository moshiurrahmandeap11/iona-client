export interface ChatProductCard {
  product_id: string;
  name: string;
  name_bn: string;
  slug: string;
  price: number;
  price_display?: string;
  rating_avg?: number;
}

export interface ChatCardsPayload {
  products?: ChatProductCard[];
  order?: Record<string, unknown>;
  action?: Record<string, unknown>;
}

export interface LocalChatMessage {
  id: string;
  serverMessageId?: string;
  role: "user" | "assistant";
  content: string;
  cards?: ChatCardsPayload;
  feedback?: "up" | "down" | null;
  isStreaming?: boolean;
  error?: boolean;
}
