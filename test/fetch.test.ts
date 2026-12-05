import { expect, spyOn, test } from "bun:test";
import { fetchAndParse } from "fetch";
import { parseAs } from "parse";

const isNumber = (value: unknown): value is number => typeof value === "number";

test("fetchAndParse parses a successful JSON response", async () => {
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(42),
  );

  try {
    const parseAnswer = parseAs(isNumber);
    const result = await fetchAndParse("https://example.test", parseAnswer);
    expect(result).toBe(42);
  } finally {
    fetchSpy.mockRestore();
  }
});

test("fetchAndParse reports unsuccessful HTTP responses", async () => {
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(null, { status: 503 }),
  );

  try {
    let caughtError: unknown;
    try {
      await fetchAndParse(
        "https://example.test",
        parseAs(isNumber),
        "Example API",
      );
    } catch (error) {
      caughtError = error;
    }

    expect(caughtError).toBeInstanceOf(Error);
    if (!(caughtError instanceof Error)) {
      throw new Error("Expected fetchAndParse to reject");
    }
    expect(caughtError.message).toBe("Example API failed: 503");
  } finally {
    fetchSpy.mockRestore();
  }
});
