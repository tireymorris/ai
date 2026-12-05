import type Model from "model";
import { getOllamaApiUrl } from "env";
import { fetchAndParse } from "fetch";
import { mapParser, parseArrayOf, parseAs, parseProperty } from "parse";

export async function models(): Promise<Model[]> {
  return fetchAndParse(
    `${getOllamaApiUrl()}/tags`,
    parseProperty("models", parseArrayOf(parseOllamaModel)),
    "Ollama request",
  );
}

interface OllamaModel {
  name: string;
  capabilities: string[];
}

const parseOllamaModel = mapParser(
  parseAs(isOllamaModel),
  ({ name, capabilities }): Model => ({
    name,
    thinking: capabilities.includes("thinking"),
    toolCalling: capabilities.includes("tools"),
  }),
);

function isOllamaModel(value: unknown): value is OllamaModel {
  return (
    typeof value === "object" &&
    value !== null &&
    "name" in value &&
    typeof value.name === "string" &&
    "capabilities" in value &&
    Array.isArray(value.capabilities) &&
    value.capabilities.every((capability) => typeof capability === "string")
  );
}
