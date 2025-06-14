import type { Display } from "./serialize";

const __entity_ident = Symbol("entity_ident");

/**
 * Represents a unique entity in the ECS (Entity Component System).
 *
 * An `Entity` is a lightweight identifier that consists of an ID and generation number.
 * The generation number helps detect stale entity references after an entity has been destroyed.
 *
 * @remarks
 * This constructor should not be used directly by application code. Instead, use a spawn command
 * or the `EntityAllocator.create()` method to properly create entities.
 *
 * @example
 * ```typescript
 * // Don't do this - Entity constructor should not be used directly
 * const entity = new Entity(1, 0);         // ❌ Not recommended
 *
 * // Instead, use proper entity creation methods
 * const entity = entityAllocator.create(); // ✅ Recommended
 * const entity = commands.spawn();         // ✅ Recommended
 * ```
 *
 * @public
 */
export class Entity implements Display {
  /** @internal */
  [__entity_ident] = true;

  /**
   * Creates a new Entity instance.
   *
   * @param id - The unique identifier for this entity
   * @param generation - The generation number used for entity lifecycle tracking
   *
   * @internal
   */
  constructor(
    /** The unique identifier for this entity */
    public id: number,
    /** The generation number used to detect stale entity references */
    public generation: number
  ) {}

  static serialize(): string {
    return `Entity`;
  }

  serialize(): string {
    return `Entity@${this.id}v${this.generation}`;
  }
}

/**
 * Manages the allocation and deallocation of entities in the ECS system.
 *
 * The `EntityAllocator` handles entity ID reuse and generation tracking to ensure
 * that destroyed entities cannot be accidentally referenced. It maintains a pool
 * of free entity IDs and increments generation numbers when reusing IDs.
 *
 * @remarks
 * This is a lower-level API. Most developers should use spawn commands instead
 * of directly interacting with the allocator.
 *
 * @example
 * ```typescript
 * const allocator = new EntityAllocator();
 *
 * // Create entities
 * const entity1 = allocator.create();
 * const entity2 = allocator.create();
 *
 * // Destroy an entity
 * allocator.destroy(entity1);
 *
 * // The ID will be reused with a new generation
 * const entity3 = allocator.create(); // Reuses entity1's ID with incremented generation
 * ```
 *
 * @public
 */
export class EntityAllocator {
  /** Tracks the current generation number for each entity ID */
  private generations: number[] = [];

  /** Pool of free entity IDs available for reuse */
  private free: number[] = [];

  /**
   * Creates a new entity with a unique ID and generation number.
   *
   * If there are free entity IDs available from previously destroyed entities,
   * one will be reused with an incremented generation number. Otherwise,
   * a new ID will be allocated.
   *
   * @returns A new Entity instance with a unique ID and generation
   *
   * @example
   * ```typescript
   * const allocator = new EntityAllocator();
   * const entity = allocator.create();
   * console.log(entity.id, entity.generation); // e.g., 0, 0
   * ```
   */
  create(): Entity {
    if (this.free.length > 0) {
      const id = this.free.pop()!;
      const gen = ++this.generations[id];
      return new Entity(id, gen);
    } else {
      const id = this.generations.length;
      this.generations.push(0);
      return new Entity(id, 0);
    }
  }

  /**
   * Destroys an entity and makes its ID available for reuse.
   *
   * The entity is only destroyed if its generation matches the current generation
   * stored in the allocator. This prevents destruction of stale entity references.
   *
   * @param entity - The entity to destroy
   *
   * @remarks
   * After an entity is destroyed, its ID becomes available for reuse by future
   * calls to `create()`. The generation number will be incremented when the ID
   * is reused to prevent stale references.
   *
   * @example
   * ```typescript
   * const allocator = new EntityAllocator();
   * const entity = allocator.create();
   *
   * // Destroy the entity
   * allocator.destroy(entity);
   *
   * // The entity ID is now available for reuse
   * const newEntity = allocator.create(); // May reuse the same ID with new generation
   * ```
   */
  destroy(entity: Entity) {
    if (this.generations[entity.id] === entity.generation) {
      this.free.push(entity.id);
    }
  }
}

export const isEntity = (value: any): value is Entity => {
  return (
    value &&
    typeof value["id"] === "number" &&
    typeof value["generation"] === "number" &&
    value[__entity_ident] === true
  );
};
