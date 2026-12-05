import { expect, test } from "bun:test";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadOllamaApiUrl } from "env";

async function withEnvFiles(
  defaultContents: string,
  localContents: string | undefined,
  run: (directory: string) => Promise<void>,
) {
  const directory = await mkdtemp(join(tmpdir(), "ollama-env-test-"));
  try {
    await writeFile(join(directory, ".env.default"), defaultContents);
    if (localContents !== undefined) {
      await writeFile(join(directory, ".env"), localContents);
    }
    await run(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test("uses OLLAMA_API_URL from local .env over .env.default", async () => {
  await withEnvFiles(
    "OLLAMA_API_URL=http://default.test/api\n",
    'OLLAMA_API_URL="http://local.test/api"\n',
    async (directory) => {
      expect(await loadOllamaApiUrl(directory, {})).toBe(
        "http://local.test/api",
      );
    },
  );
});

test("uses the .env.default value when local .env is absent", async () => {
  await withEnvFiles(
    "OLLAMA_API_URL=http://default.test/api\n",
    undefined,
    async (directory) => {
      expect(await loadOllamaApiUrl(directory, {})).toBe(
        "http://default.test/api",
      );
    },
  );
});

test("uses an explicitly provided environment variable before env files", async () => {
  await withEnvFiles(
    "OLLAMA_API_URL=http://default.test/api\n",
    "OLLAMA_API_URL=http://local.test/api\n",
    async (directory) => {
      expect(
        await loadOllamaApiUrl(directory, {
          OLLAMA_API_URL: "http://shell.test/api",
        }),
      ).toBe("http://shell.test/api");
    },
  );
});
