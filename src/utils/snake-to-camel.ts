
/**
 * Checks if the input is a plain JavaScript object (not Date, RegExp, etc.).
 */
function isPlainObject(obj: unknown): obj is Record<string, unknown> {
  return obj !== null && typeof obj === 'object' && Object.getPrototypeOf(obj) === Object.prototype;
}

/**
 * Converts snake_case keys to camelCase in an object or array, preserving non-plain objects (e.g., Date).
 * @param obj Input value of any type
 * @returns Transformed value with camelCase keys
 */
function snakeToCamel<T>(obj: T): T {
  // Handle arrays
  if (Array.isArray(obj)) {
    return obj.map((item) => snakeToCamel(item)) as T;
  }

  // Handle plain objects
  if (isPlainObject(obj)) {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => {
        const camelKey = key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());
        return [camelKey, snakeToCamel(value)];
      })
    ) as T;
  }

  // Return non-plain objects and primitives unchanged
  return obj;
}

export { snakeToCamel };
