import { deriveFilter, QueryFilter } from ".";
import type { ComponentConstructor } from "../../component";
import type { SerializeStatic } from "../../serialize";
import type { Assert } from "../../util.types";

/**
 * Filter that select entities with all specified components.
 *
 * This can be used in a `Query` to collect entities that have a specific set of components whose
 * actual values are not important.
 *
 * This is the opposite of `Without`, which selects entities that do not have certain components.
 */
@deriveFilter("With")
export class WithFilter extends QueryFilter<"With"> {
  constructor(public readonly components: readonly ComponentConstructor[]) {
    super();
  }

  serialize(): string {
    return `With(${this.components.map((c) => c.name).join(", ")})`;
  }

  matchesComponentSet(
    hasComponent: (component: ComponentConstructor) => boolean
  ): boolean {
    return this.components.every(hasComponent);
  }

  usesComponent(component: ComponentConstructor): boolean {
    return this.components.includes(component);
  }
}

/**
 * Filter that select entities with all specified components.
 *
 * This can be used in a `Query` to collect entities that have a specific set of components whose
 * actual values are not important.
 *
 * This is the opposite of `Without`, which selects entities that do not have certain components.
 */
export const With = (
  ...components: readonly ComponentConstructor[]
): WithFilter => new WithFilter(components);

// Will type error if `WithFilter` does not have both a static and instance `serialize` method.
type _AssertWithFilterImplSerializeStatic = Assert<
  typeof WithFilter extends SerializeStatic ? true : false
>;
