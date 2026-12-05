import { expect, test } from "bun:test";
import { models } from "../src/ollama.ts";

test("can list models", async () => {
  expect(await models()).toEqual([
    { name: "qwen3:0.6b", thinking: true, toolCalling: true },
  ]);
});
