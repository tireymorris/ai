import { expect, spyOn, test } from "bun:test";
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

test("fetchOllamaModels maps Ollama tag responses to app models", async () => {
  const ollamaApi = mockOllamaApi();

  try {
    expect(await fetchOllamaModels()).toEqual([
      { name: "qwen3:0.6b", thinking: true, toolCalling: true },
    ]);
  } finally {
    ollamaApi.restore();
  }
});

test("fetchOllamaModels marks tool support without thinking support", async () => {
  const ollamaApi = mockOllamaApi({
    models: [{ name: "test-model", capabilities: ["tools"] }],
  });

  try {
    expect(await fetchOllamaModels()).toEqual([
      { name: "test-model", thinking: false, toolCalling: true },
    ]);
  } finally {
    ollamaApi.restore();
  }
});

test("fetchOllamaModels marks thinking support without tool support", async () => {
  const ollamaApi = mockOllamaApi({
    models: [{ name: "test-model", capabilities: ["thinking"] }],
  });

  try {
    expect(await fetchOllamaModels()).toEqual([
      { name: "test-model", thinking: true, toolCalling: false },
    ]);
  } finally {
    ollamaApi.restore();
  }
});

test("fetchOllamaModels requests the tags endpoint using the configured API URL", async () => {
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
