export const tagsResponse = {
  models: [
    {
      name: "gemma3:270m",
      model: "gemma3:270m",
      modified_at: "2026-12-05T22:04:34.726607796-06:00",
      size: 291554930,
      digest:
        "e7d36fb2c3b3293cfe56d55889867a064b3a2b22e98335f2e6e8a387e081d6be",
      details: {
        parent_model:
          "/Users/ollama/.ollama/models/blobs/sha256-735af2139dc652bf01112746474883d79a52fa1c19038265d363e3d42556f7a2",
        format: "gguf",
        family: "gemma3",
        families: ["gemma3"],
        parameter_size: "268.10M",
        quantization_level: "Q8_0",
        context_length: 32768,
        embedding_length: 640,
      },
      capabilities: ["completion"],
    },
    {
      name: "embeddinggemma:latest",
      model: "embeddinggemma:latest",
      modified_at: "2026-12-05T22:01:52.187008179-06:00",
      size: 621875917,
      digest:
        "85462619ee721b466c5927d109d4cb765861907d5417b9109caebc4e614679f1",
      details: {
        parent_model: "embeddinggemma:300m-bf16",
        format: "gguf",
        family: "gemma3",
        families: ["gemma3"],
        parameter_size: "307.58M",
        quantization_level: "BF16",
        context_length: 2048,
        embedding_length: 768,
      },
      capabilities: ["embedding"],
    },
    {
      name: "qwen3.8:27b-mlx",
      model: "qwen3.8:27b-mlx",
      modified_at: "2026-08-21T15:01:11.684481757-05:00",
      size: 18174721847,
      digest:
        "5642e97495e1a088883805981563dcdc4a040c2f53388b7a41d1f24d3622cf7e",
      details: {
        parent_model: "",
        format: "safetensors",
        family: "",
        families: null,
        parameter_size: "",
        quantization_level: "nvfp4",
      },
      capabilities: ["completion", "vision", "tools", "thinking"],
    },
  ],
};

export const chatResponse = {
  model: "qwen3:0.6b",
  created_at: "2026-12-06T08:30:20.042442851Z",
  message: {
    role: "assistant",
    content: "Hello! How can I assist you today? 😊",
    thinking:
      "Okay, the user just said \"Hello!\" to me, so I should respond politely. Let me check if there's anything else they need help with. They might be testing me, or they just want a friendly greeting. I should acknowledge their hello and ask if there's anything specific they need. Keep it simple and open-ended.\n",
  },
  done: true,
  done_reason: "stop",
  total_duration: 2050147215,
  load_duration: 849700,
  prompt_eval_count: 12,
  prompt_eval_cached_count: 11,
  prompt_eval_duration: 24442000,
  eval_count: 83,
  eval_duration: 2011520000,
};
