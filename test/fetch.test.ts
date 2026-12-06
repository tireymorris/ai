import { expect, spyOn, test } from "bun:test";
import { get, post } from "fetch";
import parse from "parse";

test("get applies the supplied parser to the response", async () => {
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(21),
  );

  try {
    const result = await get(
      "https://example.test",
      parse.map(parse.number(), (value) => value * 2),
    );

    expect(result).toBe(42);
  } finally {
    fetchSpy.mockRestore();
  }
});

test("get requests the provided URL", async () => {
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(42),
  );

  try {
    await get("https://example.test", parse.number());

    expect(fetchSpy).toHaveBeenCalledWith("https://example.test");
  } finally {
    fetchSpy.mockRestore();
  }
});

test("post sends a JSON request body", async () => {
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(42),
  );
  const body = { prompt: "hello" };

  try {
    await post("https://example.test", body, parse.number());

    expect(fetchSpy).toHaveBeenCalledWith("https://example.test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } finally {
    fetchSpy.mockRestore();
  }
});

test("post applies the supplied parser to the response", async () => {
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json(21),
  );

  try {
    const result = await post(
      "https://example.test",
      { prompt: "hello" },
      parse.map(parse.number(), (value) => value * 2),
    );

    expect(result).toBe(42);
  } finally {
    fetchSpy.mockRestore();
  }
});

test("post rejects a body that cannot be serialized as JSON", () => {
  expect(() => post("https://example.test", undefined, parse.number())).toThrow(
    "POST body must be JSON serializable",
  );
});

test("get reports unsuccessful HTTP responses", async () => {
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(null, { status: 503 }),
  );

  try {
    const error = await get(
      "https://example.test",
      parse.number(),
      "Example API",
    ).catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(Error);
    if (!(error instanceof Error)) {
      throw new Error("Expected get to reject");
    }
    expect(error.message).toContain("Example API failed: 503");
  } finally {
    fetchSpy.mockRestore();
  }
});

test("post reports unsuccessful HTTP responses", async () => {
  const fetchSpy = spyOn(globalThis, "fetch").mockResolvedValue(
    new Response(null, { status: 503 }),
  );

  try {
    const error = await post(
      "https://example.test",
      { prompt: "hello" },
      parse.number(),
      "Example API",
    ).catch((reason: unknown) => reason);

    expect(error).toBeInstanceOf(Error);
    if (!(error instanceof Error)) {
      throw new Error("Expected post to reject");
    }
    expect(error.message).toContain("Example API failed: 503");
  } finally {
    fetchSpy.mockRestore();
  }
});
