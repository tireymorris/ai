import { describe, expect, spyOn, test } from "bun:test";
import { fetchOllamaModels } from "ollama";
import { tagsResponse } from "./fixtures/ollama";

function mockOllamaApi(response: unknown = tagsResponse) {
  const previousApiUrl = process.env.OLLAMA_API_URL;
  process.env.OLLAMA_API_URL = "http://ollama.test/api";
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(response),
  );

  return {
    fetchSpy,
    restore() {
      fetchSpy.mockRestore();
      if (previousApiUrl === undefined) {
        delete process.env.OLLAMA_API_URL;
      } else {
        process.env.OLLAMA_API_URL = previousApiUrl;
      }
    },
  };
}

describe("fetchOllamaModels", () => {
  test("maps Ollama tag responses to app models", async () => {
    const ollamaApi = mockOllamaApi();

    try {
      expect(await fetchOllamaModels()).toEqual([
        {
          name: "gemma3:270m",
          completion: true,
          embedding: false,
          thinking: false,
          toolCalling: false,
        },
        {
          name: "embeddinggemma:latest",
          completion: false,
          embedding: true,
          thinking: false,
          toolCalling: false,
        },
        {
          name: "qwen3.8:27b-mlx",
          completion: true,
          embedding: false,
          thinking: true,
          toolCalling: true,
        },
      ]);
    } finally {
      ollamaApi.restore();
    }
  });

  test("marks tool support without thinking support", async () => {
    const ollamaApi = mockOllamaApi({
      models: [{ name: "test-model", capabilities: ["tools"] }],
    });

    try {
      expect(await fetchOllamaModels()).toEqual([
        {
          name: "test-model",
          completion: false,
          embedding: false,
          thinking: false,
          toolCalling: true,
        },
      ]);
    } finally {
      ollamaApi.restore();
    }
  });

  test("marks thinking support without tool support", async () => {
    const ollamaApi = mockOllamaApi({
      models: [{ name: "test-model", capabilities: ["thinking"] }],
    });

    try {
      expect(await fetchOllamaModels()).toEqual([
        {
          name: "test-model",
          completion: false,
          embedding: false,
          thinking: true,
          toolCalling: false,
        },
      ]);
    } finally {
      ollamaApi.restore();
    }
  });

  test("requests the tags endpoint using the configured API URL", async () => {
    const ollamaApi = mockOllamaApi();

    try {
      await fetchOllamaModels();
      expect(ollamaApi.fetchSpy).toHaveBeenCalledWith(
        "http://ollama.test/api/tags",
      );
    } finally {
      ollamaApi.restore();
    }
  });
});
