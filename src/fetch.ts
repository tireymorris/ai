import type { Parser } from "parse";

export function get<T>(
  input: Request | URL | string,
  parseValue: Parser<T>,
  requestLabel = "Request",
): Promise<T> {
  return fetchAndParse(input, parseValue, requestLabel);
}

export function post<T>(
  input: Request | URL | string,
  body: unknown,
  parseValue: Parser<T>,
  requestLabel = "Request",
): Promise<T> {
  const jsonBody = JSON.stringify(body);
  if (jsonBody === undefined) {
    throw new Error("POST body must be JSON serializable");
  }

  return fetchAndParse(input, parseValue, requestLabel, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: jsonBody,
  });
}

async function fetchAndParse<T>(
  input: Request | URL | string,
  parseValue: Parser<T>,
  requestLabel: string,
  init?: RequestInit,
): Promise<T> {
  const response =
    init === undefined
      ? await globalThis.fetch(input)
      : await globalThis.fetch(input, init);

  if (!response.ok) {
    throw new Error(
      `${requestLabel} failed: ${response.status}: ${await response.text()}`,
    );
  }

  const body: unknown = await response.json();
  return parseValue(body);
}
