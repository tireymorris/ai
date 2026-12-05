import { expect, test } from "bun:test";
import { getOllamaApiUrl } from "env";

test("returns the configured Ollama API URL", () => {
  const previousApiUrl = process.env.OLLAMA_API_URL;
  process.env.OLLAMA_API_URL = "http://ollama.test/api";

  try {
    expect(getOllamaApiUrl()).toBe("http://ollama.test/api");
  } finally {
    if (previousApiUrl === undefined) {
      delete process.env.OLLAMA_API_URL;
    } else {
      process.env.OLLAMA_API_URL = previousApiUrl;
    }
  }
});

test("explains how to set a missing Ollama API URL", () => {
  const previousApiUrl = process.env.OLLAMA_API_URL;
  delete process.env.OLLAMA_API_URL;

  try {
    expect(() => getOllamaApiUrl()).toThrow(
      "OLLAMA_API_URL is not set; copy .env.default to .env",
    );
  } finally {
    if (previousApiUrl !== undefined) {
      process.env.OLLAMA_API_URL = previousApiUrl;
    }
  }
});
