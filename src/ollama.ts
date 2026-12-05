import type Model from "model";
import { parseArrayOf, parseAs, parseProperty } from "parse";

const OLLAMA_URL = "http://localhost:11434/api";

export async function models(): Promise<Model[]> {
  const response = await fetch(`${OLLAMA_URL}/tags`);

  if (!response.ok) {
    throw new Error(`Ollama request failed: ${response.status}`);
  }

  const body: unknown = await response.json();

  const ollamaModels = parseModels(body);

  return ollamaModels.map((ollamaModel) => {
    const { name, capabilities } = ollamaModel;
    return {
      name,
      thinking: capabilities.includes("thinking"),
      toolCalling: capabilities.includes("tools"),
    };
  });
}

interface OllamaModel {
  name: string;
  capabilities: Array<string>;
}

function isOllamaModel(value: unknown): value is OllamaModel {
  return (
    !!value &&
    typeof value === "object" &&
    value.hasOwnProperty("name") &&
    value.hasOwnProperty("capabilities")
  );
}

const parseModels = parseProperty(
  "models",
  parseArrayOf(parseAs(isOllamaModel)),
);
