export function getOllamaApiUrl(): string {
  const ollamaApiUrl = process.env.OLLAMA_API_URL;
  if (!ollamaApiUrl) {
    throw new Error("OLLAMA_API_URL is not set; copy .env.default to .env");
  }

  return ollamaApiUrl;
}
