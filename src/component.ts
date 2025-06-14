import { Serialize } from "./serialize";

// derive Component decorator
const COMPONENT_REGISTRY = new WeakMap<Function, string>();
const getComponentIdent = (constructor: Function): string => {
  const ident = COMPONENT_REGISTRY.get(constructor);
  if (!ident) {
    throw new Error(
      `Component ${constructor.name} not registered. Did you forget to use @deriveComponent()?`
    );
  }
  return ident;
};

// helper types
export type ComponentConstructor = (new (...args: any[]) => Component) &
  Component;
type ComponentInit = <C extends ComponentConstructor>(constructor: C) => C;

// Overloads
export function deriveComponent(ident: string): ComponentInit;
export function deriveComponent(): ComponentInit;
// Impl
export function deriveComponent<T extends string>(ident?: T) {
  return function <C extends ComponentConstructor>(constructor: C) {
    const actualIdent = ident ?? constructor.name;

    if (COMPONENT_REGISTRY.has(constructor)) {
      throw new Error(
        `Component ${constructor.name} is already registered with ident "${COMPONENT_REGISTRY.get(constructor)}"`
      );
    }
    COMPONENT_REGISTRY.set(constructor, actualIdent);

    return constructor;
  };
}

// Base class for components
export abstract class Component implements Serialize {
  static get ident(): string {
    return getComponentIdent(this);
  }

  get ident(): string {
    return getComponentIdent(this.constructor);
  }

  /** Unique component identifier */
  static serialize(): string {
    return this.ident;
  }

  /** Instance data. Defaults to the component's ident */
  serialize(): string {
    return this.ident;
  }
}
