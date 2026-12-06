import { expect, spyOn, test } from "bun:test";
import { OllamaProvider } from "model";
import { tagsResponse } from "./fixtures/ollama";

test("creates a provider with its models loaded", async () => {
  const previousApiUrl = process.env.OLLAMA_API_URL;
  process.env.OLLAMA_API_URL = "http://ollama.test/api";
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(tagsResponse),
  );

  try {
    const provider = await OllamaProvider.create();

    expect(provider.models.map((model) => model.name)).toEqual([
      "gemma3:270m",
      "embeddinggemma:latest",
      "qwen3.8:27b-mlx",
    ]);
    expect(fetchSpy).toHaveBeenCalledWith("http://ollama.test/api/tags");
  } finally {
    fetchSpy.mockRestore();
    if (previousApiUrl === undefined) {
      delete process.env.OLLAMA_API_URL;
    } else {
      process.env.OLLAMA_API_URL = previousApiUrl;
    }
  }
});
