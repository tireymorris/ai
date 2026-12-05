import { join } from "node:path";

export async function loadOllamaApiUrl(
  directory = process.cwd(),
  environment: Record<string, string | undefined> = Bun.env,
): Promise<string> {
  const envValue = environment.OLLAMA_API_URL?.trim();
  if (envValue) {
    return envValue;
  }

  const [localEnv, defaultEnv] = await Promise.all([
    readEnvFile(join(directory, ".env")),
    readEnvFile(join(directory, ".env.default")),
  ]);

  const value =
    parseEnvValue(localEnv, "OLLAMA_API_URL") ??
    parseEnvValue(defaultEnv, "OLLAMA_API_URL");

  if (!value) {
    throw new Error("OLLAMA_API_URL is missing from .env and .env.default");
  }

  return value;
}

async function readEnvFile(path: string): Promise<string> {
  const file = Bun.file(path);
  return (await file.exists()) ? file.text() : "";
}

function parseEnvValue(contents: string, key: string): string | undefined {
  for (const line of contents.split(/\r?\n/)) {
    const match = /^(?:export\s+)?([A-Za-z_][A-Za-z\d_]*)\s*=\s*(.*)$/.exec(
      line.trim(),
    );
    if (match?.[1] !== key) {
      continue;
    }

    const rawValue = match[2]?.trim() ?? "";
    const quote = rawValue[0];
    if ((quote === "\"" || quote === "'") && rawValue.endsWith(quote)) {
      return rawValue.slice(1, -1);
    }

    return rawValue.replace(/\s+#.*$/, "").trim();
  }

  return undefined;
}

export const OLLAMA_API_URL = await loadOllamaApiUrl();
