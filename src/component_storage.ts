import { __component_ident, AnyComponent } from "./component";
import { Entity } from "./entity";

const __component_storage = Symbol.for("component_storage");

type InstanceType<T extends AnyComponent> = T extends {
  create: (...args: any[]) => infer R;
}
  ? R
  : never;

// Stores one component type globally for all entities
export class ComponentStorage<
  T extends AnyComponent,
  I extends InstanceType<T> = InstanceType<T>,
> {
  /**
   * @internal
   * The component type identifier this storage manages
   */
  readonly [__component_storage]: string;

  private data = new Map<Entity, I>();

  constructor(component_ident: T[typeof __component_ident]) {
    this[__component_storage] = component_ident;
  }

  set(entity: Entity, value: I) {
    this.data.set(entity, value);
  }

  get(entity: Entity): I | undefined {
    return this.data.get(entity);
  }

  has(entity: Entity): boolean {
    return this.data.has(entity);
  }

  delete(entity: Entity) {
    this.data.delete(entity);
  }

  entries(): IterableIterator<[Entity, I]> {
    return this.data.entries();
  }
}
