export interface Model {
  name: string;
  completion: boolean;
  embedding: boolean;
  toolCalling: boolean;
  thinking: boolean;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export const toUserMessage = (content: string): Message => {
  return { role: "user", content };
};

export const toAssistantMessage = (content: string): Message => {
  return { role: "assistant", content };
};
