import { expect, spyOn, test } from "bun:test";
import { models } from "ollama";
import { tagsResponse } from "./fixtures/ollama";

function mockOllamaApi() {
  const previousApiUrl = process.env.OLLAMA_API_URL;
  process.env.OLLAMA_API_URL = "http://ollama.test/api";
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(tagsResponse),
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

test("maps Ollama tag responses to app models", async () => {
  const ollamaApi = mockOllamaApi();

  try {
    expect(await models()).toEqual([
      { name: "qwen3:0.6b", thinking: true, toolCalling: true },
    ]);
  } finally {
    ollamaApi.restore();
  }
});

test("requests the tags endpoint using the configured API URL", async () => {
  const ollamaApi = mockOllamaApi();

  try {
    await models();
    expect(ollamaApi.fetchSpy).toHaveBeenCalledWith(
      "http://ollama.test/api/tags",
    );
  } finally {
    ollamaApi.restore();
  }
});
