import { expect, spyOn, test } from "bun:test";
import { get, post } from "fetch";
import parse from "parse";

test("get parses a successful JSON response", async () => {
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(42),
  );

  try {
    const result = await get("https://example.test", parse.number());
    expect(result).toBe(42);
    expect(fetchSpy).toHaveBeenCalledWith("https://example.test");
  } finally {
    fetchSpy.mockRestore();
  }
});

test("post sends JSON and parses the response", async () => {
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(42),
  );
  const body = { prompt: "hello" };

  try {
    const result = await post(
      "https://example.test",
      body,
      parse.number(),
    );

    expect(result).toBe(42);
    expect(fetchSpy).toHaveBeenCalledWith("https://example.test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } finally {
    fetchSpy.mockRestore();
  }
});

test("get reports unsuccessful HTTP responses", async () => {
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(null, { status: 503 }),
  );

  try {
    let caughtError: unknown;
    try {
      await get(
        "https://example.test",
        parse.number(),
        "Example API",
      );
    } catch (error) {
      caughtError = error;
    }

    expect(caughtError).toBeInstanceOf(Error);
    if (!(caughtError instanceof Error)) {
      throw new Error("Expected get to reject");
    }
    expect(caughtError.message).toBe("Example API failed: 503");
  } finally {
    fetchSpy.mockRestore();
  }
});
