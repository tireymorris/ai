import { toUserMessage, type Message } from "model";
import { chat, models as ollamaModels } from "ollama";

let models, chatModel;

try {
  models = await ollamaModels();

  chatModel = models.find((model) => model.completion);
  if (!chatModel) {
    console.error("No chat model found");
    process.exit(1);
  }
} catch {
  console.error("Couldn't reach Ollama");
  process.exit(1);
}

const messages: Message[] = [];

while (true) {
  const question = prompt("> ");

  if (!question?.length) {
    console.log();
    continue;
  }

  const userMessage = toUserMessage(question);
  const reply = await chat(chatModel, userMessage, messages);
  const replyMessage = reply.message;

  console.log(replyMessage.content);
  messages.push(userMessage, replyMessage as Message); // TODO parser shortcoming, needs union type?
}
