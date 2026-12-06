import { fetchOllamaModels } from "ollama";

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
    const models = await fetchOllamaModels();
    return new OllamaProvider(models);
  }
}
