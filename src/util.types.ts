export type Assert<T extends true> = T;

export type Pretty<T> = { [K in keyof T]: T[K] } & {};

/**
 * Extracts all required properties in a type. Keeps required `undefined` properties.
 *
 * @example
 * ```ts
 * type ab = ExtractRequired<{
 *  a: string
 *  b: undefined
 *  c?: boolean
 * }> // { a: string; b: undefined; }
 * ```
 */
export type ExtractRequired<T> = {
  [K in keyof T as T[K] extends Required<T>[K] ? K : never]: T[K];
};

/**
 * Extracts all optional properties in a type. Discards required `undefined` properties.
 *
 * @example
 * ```ts
 * type c = ExtractOptional<{
 *  a: string
 *  b: undefined
 *  c?: boolean
 * }> // { c?: boolean; }
 * ```
 */
export type ExtractOptional<T> = {
  [K in keyof T as T[K] extends Required<T>[K] ? never : K]: T[K];
};

export type ExcludeWithErrorMessage<T, U, Message extends string> = T extends U
  ? string & {
      [K in Message]: never;
    }
  : T;
