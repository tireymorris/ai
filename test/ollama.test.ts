import { describe, expect, spyOn, test } from "bun:test";
import { chat, models } from "ollama";
import { toAssistantMessage, toUserMessage, type Model } from "model";
import { chatResponse, tagsResponse } from "./fixtures/ollama";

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

describe("chat", () => {
  const chatModel: Model = {
    name: "qwen3:0.6b",
    completion: true,
    embedding: false,
    thinking: true,
    toolCalling: true,
  };

  test("sends a non-streaming chat request and returns its parsed reply", async () => {
    const ollamaApi = mockOllamaApi(chatResponse);

    try {
      const result = await chat(chatModel, toUserMessage("Hello!"), [
        toAssistantMessage("Hi there"),
      ]);

      expect(ollamaApi.fetchSpy).toHaveBeenCalledWith(
        "http://ollama.test/api/chat",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model: "qwen3:0.6b",
            messages: [
              { role: "assistant", content: "Hi there" },
              { role: "user", content: "Hello!" },
            ],
            stream: false,
          }),
        },
      );
      expect(result).toEqual({
        message: {
          role: "assistant",
          content: "Hello! How can I assist you today? 😊",
        },
      });
    } finally {
      ollamaApi.restore();
    }
  });

  test("rejects models that do not support completion", () => {
    const ollamaApi = mockOllamaApi(chatResponse);

    try {
      expect(
        chat({ ...chatModel, completion: false }, toUserMessage("Hello!")),
      ).rejects.toThrow("Model does not support completion");
      expect(ollamaApi.fetchSpy).not.toHaveBeenCalled();
    } finally {
      ollamaApi.restore();
    }
  });
});

describe("models", () => {
  test("maps Ollama tag responses to app models", async () => {
    const ollamaApi = mockOllamaApi();

    try {
      expect(await models()).toEqual([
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
      expect(await models()).toEqual([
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
      expect(await models()).toEqual([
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
      await models();
      expect(ollamaApi.fetchSpy).toHaveBeenCalledWith(
        "http://ollama.test/api/tags",
      );
    } finally {
      ollamaApi.restore();
    }
  });
});
