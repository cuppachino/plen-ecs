import { Archetype } from "./archetype";
import {
  __component_ident,
  AnyComponent,
  AnyComponentInstance,
  Component,
  ComponentIdent,
} from "./component";
import { ComponentStorage } from "./component_storage";
import { Entity, EntityAllocator } from "./entity";

const __world_ident: unique symbol = Symbol("world_ident");

/**
 * Stores and exposes operations on entities, components, and resources.
 *
 * Each `Entity` has a set of unqiue components, based on their type. Entity
 * components can be created, updated, removed, and queried using a given `World`.
 */
export class World {
  /** @internal */
  readonly [__world_ident] = true;
  private entityAllocator = new EntityAllocator();
  private componentStorages = new Map<
    ComponentIdent,
    ComponentStorage<AnyComponent>
  >();
  private archetypes: Archetype[] = [];
  private alive = new Set<Entity>();

  private updateArchetypes(entity: Entity) {
    for (const archetype of this.archetypes) {
      archetype.updateEntity(entity, this.hasComponent.bind(this));
    }
  }

  /**
   * Spawns a new entity with the specified components.
   * @param components - Map of component type to component data
   */
  public spawn(...components: AnyComponentInstance[]): Entity {
    const entity = this.entityAllocator.create();
    this.alive.add(entity);

    // Move component data to respective storages
    for (const component of components) {
      const storage = this.getOrCreateComponentStorage(
        component[__component_ident]
      );
      storage.set(entity, component);
    }

    this.updateArchetypes(entity);

    return entity;
  }

  /**
   * Removes an entity from the world.
   *
   * @param entity - The entity to remove
   * @returns True if the entity was removed, false if it wasn't found
   */
  public despawn(entity: Entity): boolean {
    if (!this.alive.has(entity)) {
      return false;
    }
    // Remove from alive set and all component storages
    this.alive.delete(entity);
    for (const storage of this.componentStorages.values()) {
      storage.delete(entity);
    }
    for (const archetype of this.archetypes) {
      archetype.delete(entity);
    }
    // Remove from entity allocator so the ID can be reused
    this.entityAllocator.destroy(entity);

    return true;
  }

  /**
   * Insert a bundle of components into an entity.
   * @param entity - The entity to insert components into
   * @param bundle - The components to insert
   */
  public insert(entity: Entity, ...bundle: AnyComponent[]) {
    if (!this.alive.has(entity)) {
      throw new Error("Entity does not exist in the world");
    }
    for (const component of bundle) {
      const storage = this.getOrCreateComponentStorage(component);
      storage.set(entity, component);
    }

    this.updateArchetypes(entity);
  }

  /**
   * Get a component from an entity.
   * @param entity - The entity to get the component from
   * @param component - The component type to retrieve
   * @return The component data, or undefined if not found
   */
  getComponent<T>(
    entity: Entity,
    component: Component<string, T, unknown[]>
  ): T | undefined {
    if (!this.alive.has(entity)) {
      throw new Error("Entity does not exist in the world");
    }
    const componentType = component[__component_ident];
    return this.componentStorages.get(componentType)?.get(entity) as
      | T
      | undefined;
  }

  /**
   * Get multiple components from an entity.
   * @param entity - The entity to get components from
   * @param components - The component types to retrieve
   * @return An array of component data, or undefined if not all components are found.
   */
  getComponents<T extends [AnyComponent, ...AnyComponent[]]>(
    entity: Entity,
    ...bundle: T
  ): MapComponentsToInstances<T> | undefined {
    if (!this.alive.has(entity)) {
      throw new Error("Entity does not exist in the world");
    }

    // Only return if all components are found
    const results: MapComponentsToInstances<T> = [] as any;
    for (const component of bundle) {
      const componentType = component[__component_ident];
      const storage = this.componentStorages.get(componentType);
      if (!storage) {
        return undefined;
      }
      const value = storage.get(entity) as AnyComponentInstance | undefined;
      if (value === undefined) {
        return undefined;
      }
      results.push(value);
    }

    return results;
  }

  hasComponent(entity: Entity, component: AnyComponent): boolean;
  hasComponent(entity: Entity, componentIdent: ComponentIdent): boolean;
  hasComponent(
    entity: Entity,
    component: AnyComponent | ComponentIdent
  ): boolean {
    if (typeof component === "object") {
      component = component[__component_ident] as ComponentIdent;
    }
    const storage = this.componentStorages.get(component);
    if (!storage) {
      return false;
    }
    return storage.has(entity);
  }

  getOrCreateComponentStorage<T extends AnyComponent>(
    component: T
  ): ComponentStorage<T>;
  getOrCreateComponentStorage<T extends AnyComponent>(
    componentIdent: ComponentIdent
  ): ComponentStorage<T>;
  getOrCreateComponentStorage<T extends AnyComponent>(
    component: ComponentIdent | T
  ): ComponentStorage<T> {
    let componentIdent: ComponentIdent;
    if (typeof component === "object") {
      componentIdent = component[__component_ident] as ComponentIdent;
    } else {
      componentIdent = component as ComponentIdent;
    }

    let storage = this.componentStorages.get(componentIdent) as
      | ComponentStorage<T>
      | undefined;
    if (!storage) {
      storage = new ComponentStorage<T>(componentIdent);
      this.componentStorages.set(componentIdent, storage);
    }

    return storage;
  }
}

type MapComponentToInstance<T extends AnyComponent | typeof Entity> =
  T extends AnyComponent
    ? ReturnType<T["create"]>
    : T extends typeof Entity
      ? Entity
      : never;

type MapComponentsToInstances<
  T extends readonly (AnyComponent | typeof Entity)[],
> = {
  [I in keyof T]: MapComponentToInstance<T[I]>;
};
