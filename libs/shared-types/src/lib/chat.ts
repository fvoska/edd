export interface ChatSource {
  documentId: string;
  title: string;
  pageNumber?: number;
  section?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  sources?: ChatSource[];
}

export interface FactorContext {
  values: Record<string, number | boolean>;
  enabled: Record<string, boolean>;
  edd: string | null;
}

export interface ChatRequest {
  message: string;
  factorContext: FactorContext;
  conversationHistory: ChatMessage[];
}
