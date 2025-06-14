import type { Component, ComponentConstructor } from "../component";
import type { Entity } from "../entity";

export default abstract class WorldQuery {
  abstract matchesComponentSet(
    hasComponent: (component: ComponentConstructor) => boolean
  ): boolean;

  abstract usesComponent(component: ComponentConstructor): boolean;
}
