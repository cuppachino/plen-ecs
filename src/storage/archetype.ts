import type { ComponentConstructor } from "../component";
import type { Entity } from "../entity";
import { Query } from "../query";

const __archetype_hash = Symbol.for("archetype_hash");

/**
 * Represents a unique combination of component types (an archetype).
 *
 * @public
 */
export class Archetype {
  /** @internal Unique hash representing this archetype's component combination */
  readonly [__archetype_hash]: string;
  readonly entities = new Set<Entity>();

  constructor(protected query: Query) {
    this[__archetype_hash] = query.serialize();
  }

  get id(): string {
    return this[__archetype_hash];
  }

  isValid(hasComponent: (component: ComponentConstructor) => boolean): boolean {
    return this.query.matchesComponentSet(hasComponent);
  }

  updateEntity(
    entity: Entity,
    hasComponent: (component: ComponentConstructor) => boolean
  ) {
    const isValid = this.isValid(hasComponent);
    const isPresent = this.entities.has(entity);
    if (isValid && !isPresent) this.entities.add(entity);
    else if (!isValid && isPresent) this.entities.delete(entity);
  }

  removedComponentFromEntity(entity: Entity, component: ComponentConstructor) {
    if (this.query.usesComponent(component)) {
      this.delete(entity);
    }
  }

  delete(entity: Entity) {
    this.entities.delete(entity);
  }

  hashEq(other: Archetype): boolean {
    return this[__archetype_hash] === other[__archetype_hash];
  }

  display(): string {
    return `Archetype(\n  ${this.query.serialize()}\n)`;
  }
}

export class QueryArchetype extends Archetype {
  constructor(query: Query<any, any>) {
    super(query.data);
  }
}
