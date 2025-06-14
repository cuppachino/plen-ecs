import type { SerializeStatic } from "../../serialize";
import WorldQuery from "../WorldQuery";

const FILTER_REGISTRY = new WeakMap<Function, string>();
const getFilterIdent = (constructor: Function): string => {
  const ident = FILTER_REGISTRY.get(constructor);
  if (!ident) {
    throw new Error(
      `Filter ${constructor.name} not registered. Did you forget to use @deriveFilter()?`
    );
  }
  return ident;
};

// helper types
export type FilterConstructor = (new (...args: any[]) => QueryFilter) &
  SerializeStatic;
type FilterInit = <F extends FilterConstructor>(constructor: F) => F;

// Overloads
export function deriveFilter(ident: string): FilterInit;
export function deriveFilter(): FilterInit;
// Impl
export function deriveFilter<T extends string>(ident?: T) {
  return function <F extends FilterConstructor>(constructor: F) {
    const actualIdent = ident ?? constructor.name;

    if (FILTER_REGISTRY.has(constructor)) {
      throw new Error(
        `Filter ${constructor.name} is already registered with ident "${FILTER_REGISTRY.get(constructor)}"`
      );
    }
    FILTER_REGISTRY.set(constructor, actualIdent);

    return constructor;
  };
}

// Filter brand symbol for opt-in QoL typings.
declare const __FILTER_BRAND: unique symbol;
type FilterBrand<Name extends string = string> = {
  readonly [__FILTER_BRAND]?: Name;
} & WorldQuery;

// Base class for filters
export abstract class QueryFilter<Name extends string = string>
  extends WorldQuery
  implements FilterBrand<Name>
{
  /** Unique filter identifier */
  static get ident(): string {
    return getFilterIdent(this);
  }

  /** Unique filter identifier */
  get ident(): string {
    return getFilterIdent(this.constructor);
  }

  /**
   * Serialize the filter to a string representation.
   *
   * By default, this returns the filter's unique filter identifier.
   * This can be overridden in subclasses to provide custom serialization logic.
   */
  static serialize(): string {
    return this.ident;
  }

  /** Serialize the filter to a string representation. */
  abstract serialize(): string;
}
