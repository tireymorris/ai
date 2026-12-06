import type Model from "model";
import { getOllamaApiUrl } from "env";
import { get, post } from "fetch";
import parse from "parse";

export async function models(): Promise<Model[]> {
  return get(
    `${getOllamaApiUrl()}/tags`,
    parse.property("models", parse.arrayOf(parseOllamaModel)),
    "Ollama request",
  );
}

export async function chat(
  model: Model,
  message: string,
  previousMessages: string[] = [],
) {
  if (!model.completion) throw new Error("Model does not support completion");

  const messages = [...previousMessages, message].map((content) => ({
    role: "user",
    content,
  }));

  const response = await post(
    `${getOllamaApiUrl()}/chat`,
    { model: model.name, messages, stream: false },
    parse.object({
      message: parse.object({ role: parse.string(), content: parse.string() }),
    }),
  );

  return response;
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
