import { __component_ident, AnyComponent, ComponentIdent } from "./component";
import { Entity } from "./entity";

const __archetype_hash = Symbol.for("archetype_hash");

/**
 * Represents a unique combination of component types (an archetype).
 *
 * @public
 */
export class Archetype {
  /** @internal Unique hash representing this archetype's component combination */
  readonly [__archetype_hash]: string;
  readonly componentTypes: Set<ComponentIdent>;
  readonly entities = new Set<Entity>();

  constructor(components: readonly AnyComponent[]) {
    const component_idents = components
      .map((component) => component[__component_ident] as ComponentIdent)
      .sort();
    this[__archetype_hash] = component_idents.join("&");
    this.componentTypes = new Set(component_idents);
  }

  isValid(
    entity: Entity,
    hasComponent: (entity: Entity, component: ComponentIdent) => boolean
  ): boolean {
    for (const componentIdent of this.componentTypes) {
      if (!hasComponent(entity, componentIdent)) {
        return false;
      }
    }
    return true;
  }

  updateEntity(
    entity: Entity,
    hasComponent: (entity: Entity, component: ComponentIdent) => boolean
  ) {
    const isValid = this.isValid(entity, hasComponent);
    const isPresent = this.entities.has(entity);
    if (isValid && !isPresent) this.entities.add(entity);
    else if (!isValid && isPresent) this.entities.delete(entity);
  }

  delete(entity: Entity) {
    this.entities.delete(entity);
  }

  hasComponent(component: AnyComponent): boolean {
    return this.componentTypes.has(component[__component_ident]);
  }

  equals(other: Archetype): boolean {
    return this[__archetype_hash] === other[__archetype_hash];
  }
}
