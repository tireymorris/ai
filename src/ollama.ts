import type Model from "model";
import { getOllamaApiUrl } from "env";
import { get } from "fetch";
import parse from "parse";

export async function fetchOllamaModels(): Promise<Model[]> {
  return get(
    `${getOllamaApiUrl()}/tags`,
    parse.property("models", parse.arrayOf(parseOllamaModel)),
    "Ollama request",
  );
}

const parseOllamaModel = parse.map(
  parse.object({
    name: parse.string(),
    capabilities: parse.arrayOf(parse.string()),
  }),
  ({ name, capabilities }): Model => ({
    name,
    completion: capabilities.includes("completion"),
    embedding: capabilities.includes("embedding"),
    thinking: capabilities.includes("thinking"),
    toolCalling: capabilities.includes("tools"),
  }),
);
