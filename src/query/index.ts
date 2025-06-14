import { Archetype } from "../storage/archetype";
import { ComponentConstructor } from "../component";
import { Entity } from "../entity";
import { Serialize, SerializeStatic } from "../serialize";
import { QueryFilter } from "./filter";
import WorldQuery from "./WorldQuery";

export type QueryData = (ComponentConstructor | typeof Entity) &
  SerializeStatic;

export class Query<
    const D extends readonly [QueryData, ...(readonly QueryData[])] = readonly [
      QueryData,
      ...(readonly QueryData[]),
    ],
    const F extends
      readonly QueryFilter<string>[] = readonly QueryFilter<string>[],
  >
  extends WorldQuery
  implements Serialize
{
  constructor(
    public readonly data: D,
    public readonly filters: F
  ) {
    super();
  }

  usesComponent(component: ComponentConstructor): boolean {
    return (
      this.data.some((d) => d === component) ||
      this.filters.some((f) => f.usesComponent(component))
    );
  }

  matchesComponentSet(
    hasComponent: (component: ComponentConstructor) => boolean
  ) {
    for (const data of this.data) {
      if (data === Entity) {
        continue;
      } else if (!hasComponent(data as ComponentConstructor)) {
        return false;
      }
    }

    for (const filter of this.filters) {
      filter;
      if (!filter.matchesComponentSet(hasComponent)) {
        return false;
      }
    }

    return true;
  }

  serialize(): string {
    const serializedData = this.data.map((d) => d.serialize()).join(",");
    const serializedFilter = this.filters.map((f) => f.serialize()).join(",");

    return `Query([${serializedData}]${serializedFilter ? `, ${serializedFilter}]` : " )"}`;
  }

  register(archetypes: Map<string, Archetype>): Archetype {
    const archetype = new Archetype(this);
    if (!archetypes.has(archetype.id)) {
      archetypes.set(archetype.id, archetype);
    }
    return archetypes.get(archetype.id)!;
  }
}

export function query<
  const D extends readonly [QueryData, ...(readonly QueryData[])],
  const F extends readonly QueryFilter<string>[],
>(data: D, filters: F): Query<D, F> {
  return new Query(data, filters);
}
