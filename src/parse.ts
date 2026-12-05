export type Parser<T> = (value: unknown) => T;
export type Validator<T> = (value: unknown) => value is T;

export function parseAs<T>(isT: Validator<T>): Parser<T> {
  return (value) => {
    if (!isT(value)) {
      throw new Error("Invalid data");
    }

    return value;
  };
}

export function mapParser<T, U>(
  parseValue: Parser<T>,
  map: (value: T) => U,
): Parser<U> {
  return (value) => map(parseValue(value));
}

export function parseArrayOf<T>(parseT: Parser<T>): Parser<T[]> {
  return (value) => {
    if (!Array.isArray(value)) {
      throw new Error("Invalid array data");
    }

    try {
      return value.map(parseT);
    } catch {
      throw new Error("Invalid array data");
    }
  };
}

export function parseProperty<T>(
  property: string,
  parseValue: Parser<T>,
): Parser<T> {
  return (value) => {
    if (typeof value !== "object" || value === null || !(property in value)) {
      throw new Error(`Invalid property "${property}"`);
    }

    try {
      return parseValue(Reflect.get(value, property));
    } catch {
      throw new Error(`Invalid property "${property}"`);
    }
  };
}
