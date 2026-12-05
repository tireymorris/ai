import { expect, test } from "bun:test";
import { OllamaProvider } from "../src/ollama.ts";

test("creates an OllamaProvider", () => {
  expect(new OllamaProvider()).toBeInstanceOf(OllamaProvider);
});
