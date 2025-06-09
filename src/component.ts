export const __component_ident: unique symbol = Symbol.for("component_ident");
declare const __component_type: unique symbol;

export type ComponentIdent = string;

export type ComponentInstance<Ident extends ComponentIdent, T> = T & {
  readonly [__component_ident]: Ident;
  readonly [__component_type]?: Component<Ident, T>;
};

export interface Component<
  Ident extends ComponentIdent,
  T,
  Args extends unknown[] = [],
> {
  readonly [__component_ident]: Ident;
  create: (...args: Args) => ComponentInstance<Ident, T>;
}

export type AnyComponent = Component<unknown & ComponentIdent, unknown, any[]>;
export type AnyComponentInstance = ComponentInstance<
  unknown & ComponentIdent,
  Record<PropertyKey, unknown>
>;

type Template<T, Args extends unknown[]> = T | ((...args: Args) => T);

/**
 * @param ident The identifier for the component, which should be unique within the World.
 * @param template The template for the component, which can be either a static object or a function that returns an object.
 * @returns A component struct that can be used to create instances of the component.
 */
export function component<
  Ident extends ComponentIdent,
  T extends Record<PropertyKey, unknown>,
  Args extends unknown[] = [],
>(ident: Ident, template: Template<T, Args>): Component<Ident, T, Args> {
  if (typeof template === "function") {
    return {
      [__component_ident]: ident,
      create: (...args) => {
        const instance = template(...args);
        return Object.assign(
          {
            [__component_ident]: ident,
          },
          instance
        );
      },
    };
  } else {
    return {
      [__component_ident]: ident,
      create: () => {
        return Object.assign(
          {
            [__component_ident]: ident,
          },
          template
        );
      },
    };
  }
}

/**
 * Checks if two component instances are the same type by comparing their identifiers.
 * This shouldn't be used to verify the shape of the components.
 */
export function component_ident_eq<
  Lstr extends ComponentIdent,
  Lhs,
  Rstr extends ComponentIdent,
  Rhs,
>(
  lhs: ComponentInstance<Lstr, Lhs>,
  rhs: ComponentInstance<Rstr, Rhs>
): lhs is ComponentInstance<Lstr, Lhs> & ComponentInstance<Rstr, Rhs> {
  return (lhs as any)[__component_ident] === (rhs as any)[__component_ident];
}
