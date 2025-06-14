import { Archetype } from "./storage/archetype";
import { Component, ComponentConstructor } from "./component";
import { ComponentStorage } from "./storage/component_storage";
import { Entity, EntityAllocator } from "./entity";

/** Stores and exposes operations on entities, components, and resources. */
export class World {
  /** @internal */
  private entityAllocator = new EntityAllocator();
  private componentStorages = new Map<
    Component["ident"],
    ComponentStorage<Component>
  >();
  archetypes = new Map<string, Archetype>();
  private alive = new Set<Entity>();

  private updateArchetypes(entity: Entity) {
    for (const archetype of this.archetypes.values()) {
      const hasComponent = this.hasComponent.bind(this, entity) as (
        component: ComponentConstructor | string
      ) => boolean; // cast because bind lost overload info (rip)
      archetype.updateEntity(entity, hasComponent);
    }
  }

  /**
   * Spawns a new entity with the specified components.
   * @param components - Map of component type to component data
   */
  public spawn(...components: Component[]): Entity {
    const entity = this.entityAllocator.create();
    this.alive.add(entity);

    // Move component data to respective storages
    for (const component of components) {
      const storage = this.getOrCreateComponentStorage(component);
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
    // Remove from alive set
    this.alive.delete(entity);
    // Remove from all component storages
    for (const storage of this.componentStorages.values()) {
      storage.delete(entity);
    }
    // Remove from all archetypes
    for (const archetype of this.archetypes.values()) {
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
  public insert(entity: Entity, ...bundle: Component[]) {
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
   * Remove a bundle of components from an entity.
   * @param entity - The entity to remove components from
   * @param bundle - The components to remove
   */
  public remove(entity: Entity, ...bundle: ComponentConstructor[]) {
    if (!this.alive.has(entity)) {
      console.warn(
        `Entity ${entity.id} does not exist in the world, cannot remove components`
      );
      return;
    }
    for (const component of bundle) {
      const storage = this.componentStorages.get(component.ident);
      if (storage) {
        storage.delete(entity);
      }
      // Remove from archetypes if the component is used in any
      for (const archetype of this.archetypes.values()) {
        archetype.removedComponentFromEntity(entity, component);
      }
    }
  }

  /**
   * Get a component from an entity.
   * @param entity - The entity to get the component from
   * @param component - The component type to retrieve
   * @return The component data, or undefined if not found
   */
  getComponent<T>(
    entity: Entity,
    component: ComponentConstructor
  ): T | undefined {
    if (!this.alive.has(entity)) {
      throw new Error("Entity does not exist in the world");
    }
    const componentType = component.ident;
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
  getComponents<T extends [ComponentConstructor, ...ComponentConstructor[]]>(
    entity: Entity,
    ...bundle: T
  ): MapComponentsToInstances<T> | undefined {
    if (!this.alive.has(entity)) {
      throw new Error("Entity does not exist in the world");
    }

    // Only return if all components are found
    const results: MapComponentsToInstances<T> = [] as any;
    for (const component of bundle) {
      const storage = this.componentStorages.get(component.ident);
      if (!storage) {
        return undefined;
      }
      const value = storage.get(entity) as Component | undefined;
      if (value === undefined) {
        return undefined;
      }
      results.push(value);
    }

    return results;
  }

  hasComponent(
    entity: Entity,
    component: Component | ComponentConstructor
  ): boolean;
  hasComponent(entity: Entity, componentIdent: string): boolean;
  hasComponent(
    entity: Entity,
    component: Component | ComponentConstructor | string
  ): boolean {
    if (typeof component !== "string") {
      component = component.ident;
    }
    const storage = this.componentStorages.get(component);
    if (!storage) {
      return false;
    }
    return storage.has(entity);
  }

  getOrCreateComponentStorage<T extends Component | ComponentConstructor>(
    component: T
  ): ComponentStorage<T>;
  getOrCreateComponentStorage<T extends Component | ComponentConstructor>(
    componentIdent: T["ident"]
  ): ComponentStorage<T>;
  getOrCreateComponentStorage<T extends Component | ComponentConstructor>(
    component: T | T["ident"]
  ): ComponentStorage<T> {
    if (typeof component !== "string") {
      component = component.ident;
    }

    let storage = this.componentStorages.get(component) as
      | ComponentStorage<T>
      | undefined;
    if (!storage) {
      storage = new ComponentStorage<T>(component);
      this.componentStorages.set(component, storage);
    }

    return storage;
  }
}

type MapComponentToInstance<T extends ComponentConstructor | typeof Entity> =
  T extends ComponentConstructor
    ? InstanceType<T>
    : T extends typeof Entity
      ? Entity
      : never;

type MapComponentsToInstances<
  T extends readonly (ComponentConstructor | typeof Entity)[],
> = {
  [I in keyof T]: MapComponentToInstance<T[I]>;
};
