# ai

A provider-generic AI client written in TypeScript on Bun. Ollama is the first provider, not the purpose of the project: everything outside a provider's own file speaks the app's vocabulary, never a provider's.

## Commands

```bash
bun install            # also points git at .githooks via the prepare script
cp .env.default .env   # required: OLLAMA_API_URL has no fallback
bun run index.ts       # list the models the provider exposes
bun run checks         # types, format, tests (what the pre-commit hook and CI run)
bun run format         # prettier --write
```

`bun run checks` must pass before every commit. The pre-commit hook enforces it locally and CI runs the same three checks on every push and pull request.

## Approach

**Translate at the edge, once.** A provider's response is converted to the app's types in that provider's file and nowhere else. `Model` describes what the app cares about (`name`, `completion`, `embedding`, `toolCalling`, `thinking`), not what any provider returns. A new provider answers the same questions in its own way; the app does not learn each provider's shape.

**Parse, don't cast.** Every external value starts as `unknown` and earns its type by passing through a `Parser<T>`. Do not use `as` or a type annotation to assert the shape of fetched data. `get` and `post` require a parser, so there is no path to an unvalidated response.

**No half-built objects.** Providers have a private constructor and an async `static create()` that loads what they need first. Missing configuration throws immediately with a message that says how to fix it.

**Zero runtime dependencies.** This is a hard rule, not a preference. Never add a package to `dependencies`; build what is needed in `src/`, the way `parse.ts` and `fetch.ts` were. Development tooling (types, formatter, test runner) is the only thing that may be installed.

**Self-contained files.** Each file owns one concern and can be read and tested on its own. A file knows as little as possible about the others.

**Test first.** All behaviour is written test-driven; see Testing.

## Structure

```
index.ts          entry point; wiring only
src/model.ts      Model, ModelProvider, and every provider class
src/ollama.ts     Ollama fetch functions and the mapping to Model
src/parse.ts      parser combinators for runtime validation
src/fetch.ts      get/post helpers that check status and parse the body
src/env.ts        required environment variables
test/             one test file per source module
test/fixtures/    recorded provider responses
```

- **`src/model.ts`** holds the generic types and all provider classes (`OllamaProvider` and any future ones). This is deliberate: the file is the registry of providers. Do not move provider classes into their provider files.
- **`src/<provider>.ts`** holds that provider's fetch functions and its parsers that map responses to app types. Provider-specific field names and endpoints stay inside this file.
- **`parse`, `fetch`, `env`** are self-contained utilities with no knowledge of models or providers. They must not import from `model` or from any provider file. The only link between them is `fetch` using the `Parser` type from `parse`.

## Adding a provider

This also applies to new functionality on an existing provider. Work test-first, and start against the real API:

- Write the first tests so they call the provider's API live. This shows what the API actually returns before any assumption about its shape is written down.
- Once the behaviour works, capture a real response into `test/fixtures/<provider>.ts` and switch the tests to a mocked `fetch` that returns it.
- Committed tests never need the network. Fixtures are captured responses, never hand-written ones.

1. Add its configuration to `.env.default` and a getter in `src/env.ts` that throws when the variable is unset.
2. Create `src/<provider>.ts` with fetch functions that return app types, built from `get`/`post` and `parse`.
3. Add the provider class to `src/model.ts`, implementing `ModelProvider` with a private constructor and `static async create()`.
4. Replace the live calls in `test/<provider>.test.ts` with the captured fixture in `test/fixtures/<provider>.ts`.

## Conventions

- **Imports:** modules in `src/` are imported by bare name (`import parse from "parse"`, `import type Model from "model"`), resolved by the `paths` entry in `tsconfig.json`. Use `import type` for type-only imports; `verbatimModuleSyntax` requires it.
- **Types:** `strict` and `noUncheckedIndexedAccess` are on. Keep `unknown` at boundaries and narrow it with a parser.
- **Parsers:** build them by composing `parse.object`, `parse.arrayOf`, `parse.property` and `parse.map`. Add a new combinator to `src/parse.ts` when one is missing instead of validating inline.
- **Errors:** throw `Error` with a message that names what failed. Pass a request label to `get`/`post` so HTTP failures say which provider they came from.
- **Formatting:** Prettier with its defaults; there is no config file.

## Testing

TDD is how code gets written here, not something added afterwards.

1. Write one failing test that states the next piece of behaviour.
2. Run it and watch it fail for the expected reason.
3. Write the least code that makes it pass.
4. Refactor with the tests green, then repeat.

No production code is written without a failing test that demands it, and a bug fix starts with a test that reproduces the bug. Each commit is one such slice with its test.

- Tests use `bun:test`, one file per source module, with tests named as behaviour sentences.
- Fake the network at the boundary with `spyOn(globalThis, "fetch")` and a fixture captured from a live call (see Adding a provider). Do not mock internal modules.
- Tests that touch `fetch` or `process.env` restore both in a `finally` block.

## Commits

One short, lowercase, imperative sentence describing a single slice, with no body, prefix or trailers (for example `add get and post fetch helpers`).
