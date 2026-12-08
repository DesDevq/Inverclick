const API_URL: string = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

export interface RagSource {
  title: string;
  source: string;
  page: number | null;
  chunk_index: number;
  score: number;
}

export interface RagChatResponse {
  answer: string;
  sources: RagSource[];
}

export async function sendMessage(message: string): Promise<RagChatResponse> {
  const response = await fetch(`${API_URL}/rag/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: message }),
  });

  if (!response.ok) {
    throw new Error(`Error ${response.status} al consultar el asistente`);
  }

  return (await response.json()) as RagChatResponse;
}