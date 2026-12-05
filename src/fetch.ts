import type { Parser } from "parse";

export async function fetchAndParse<T>(
  input: Request | URL | string,
  parseValue: Parser<T>,
  requestLabel = "Request",
): Promise<T> {
  const response = await fetch(input);

  if (!response.ok) {
    throw new Error(`${requestLabel} failed: ${response.status}`);
  }

  const body: unknown = await response.json();
  return parseValue(body);
}
