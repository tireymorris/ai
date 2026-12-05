import { expect, spyOn, test } from "bun:test";
import { models } from "ollama";
import { tagsResponse } from "./fixtures/ollama";

test("can list models", async () => {
  const previousApiUrl = process.env.OLLAMA_API_URL;
  process.env.OLLAMA_API_URL = "http://ollama.test/api";
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(tagsResponse),
  );

  try {
    expect(await models()).toEqual([
      { name: "qwen3:0.6b", thinking: true, toolCalling: true },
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
