import { models } from "ollama";

export default interface Model {
  name: string;
  completion: boolean;
  embedding: boolean;
  toolCalling: boolean;
  thinking: boolean;
}

interface ModelProvider {
  models: Model[];
}

export class OllamaProvider implements ModelProvider {
  private constructor(public models: Model[]) {}

  static async create(): Promise<OllamaProvider> {
    const loadedModels = await models();
    return new OllamaProvider(loadedModels);
  }
}
