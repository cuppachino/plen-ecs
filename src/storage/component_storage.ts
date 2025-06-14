import type { Component } from "../component";
import type { Entity } from "../entity";

const __component_storage: unique symbol = Symbol("component_storage");

// Stores one component type globally for all entities
export class ComponentStorage<T extends Component> {
  /**
   * @internal
   * The component type identifier this storage manages
   */
  readonly [__component_storage]: string;

  private data = new Map<Entity, T>();

  constructor(component_ident: T["ident"]) {
    this[__component_storage] = component_ident;
  }

  set(entity: Entity, value: T) {
    this.data.set(entity, value);
  }

  get(entity: Entity): T | undefined {
    return this.data.get(entity);
  }

  has(entity: Entity): boolean {
    return this.data.has(entity);
  }

  delete(entity: Entity) {
    this.data.delete(entity);
  }

  entries(): IterableIterator<[Entity, T]> {
    return this.data.entries();
  }
}
