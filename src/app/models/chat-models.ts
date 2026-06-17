export interface HistoryItem {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  message: string;
  history: HistoryItem[];
  products: object[];
}

export interface ProductCard {
  id: number;
  name: string;
  imageUrl: string;
  price: number;
}

export interface ChatResponse {
  reply: string;
  products: ProductCard[];
}
