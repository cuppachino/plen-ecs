import { deriveFilter, QueryFilter } from ".";
import type { ComponentConstructor } from "../../component";
import type { SerializeStatic } from "../../serialize";
import type { Assert } from "../../util.types";

/**
 * Filter that select entities without any of the specified components.
 *
 * This is the negation of `With`.
 */
@deriveFilter("Without")
export class WithoutFilter extends QueryFilter<"Without"> {
  constructor(public readonly components: readonly ComponentConstructor[]) {
    super();
  }

  serialize(): string {
    return `Without(${this.components.map((c) => c.name).join(", ")})`;
  }

  matchesComponentSet(
    hasComponent: (component: ComponentConstructor) => boolean
  ): boolean {
    return !this.components.some(hasComponent);
  }

  usesComponent(component: ComponentConstructor): boolean {
    return this.components.includes(component);
  }
}

/**
 * Filter that select entities without any of the specified components.
 *
 * This is the negation of `With`.
 */
export const Without = (
  ...components: readonly ComponentConstructor[]
): WithoutFilter => new WithoutFilter(components);

// Will type error if `WithoutFilter` does not have both a static and instance `serialize` method.
type _AssertWithoutFilterImplSerializeStatic = Assert<
  typeof WithoutFilter extends SerializeStatic ? true : false
>;
