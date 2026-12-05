import { describe, expect, test } from "bun:test";
import { mapParser, parseArrayOf, parseAs, parseProperty } from "parse";

const isString = (value: unknown): value is string => typeof value === "string";
const parseString = parseAs(isString);

describe("parseAs", () => {
  test("returns a value that passes its validator", () => {
    expect(parseString("hello")).toBe("hello");
  });

  test("throws when a value fails its validator", () => {
    expect(() => parseString(42)).toThrow("Invalid data");
  });
});

describe("mapParser", () => {
  test("transforms a parsed value and composes with array parsing", () => {
    const parseStringLength = mapParser(parseString, (value) => value.length);

    expect(parseArrayOf(parseStringLength)(["hi", "hello"])).toEqual([2, 5]);
    expect(() => parseStringLength(42)).toThrow("Invalid data");
  });
});

describe("parseArrayOf", () => {
  const parseStringArray = parseArrayOf(parseString);

  test("returns an array when every item passes its parser", () => {
    expect(parseStringArray(["hello", "world"])).toEqual(["hello", "world"]);
  });

  test("throws when the value is not an array", () => {
    expect(() => parseStringArray("hello")).toThrow("Invalid array data");
  });

  test("throws when an item fails its parser", () => {
    expect(() => parseStringArray(["hello", 42])).toThrow("Invalid array data");
  });
});

describe("parseProperty", () => {
  const parseValues = parseProperty("values", parseArrayOf(parseString));

  test("parses a property using its composed parser", () => {
    expect(parseValues({ values: ["hello"] })).toEqual(["hello"]);
  });

  test("throws when the value is not an object", () => {
    expect(() => parseValues(null)).toThrow('Invalid property "values"');
  });

  test("throws when the property is missing or invalid", () => {
    expect(() => parseValues({})).toThrow('Invalid property "values"');
    expect(() => parseValues({ values: [1] })).toThrow(
      'Invalid property "values"',
    );
  });
});
