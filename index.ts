import { OllamaProvider } from "model";

const provider = await OllamaProvider.create();
console.log(provider.models);
