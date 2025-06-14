import type { ComponentConstructor } from "../component";
import type { Entity } from "../entity";
import type { Query } from "../query";
import type { World } from "../world";
import { SystemScheduleConfig } from "./SystemScheduleConfig";

export { chain } from "./ChainSystemScheduleConfig";
export {
  SystemScheduleConfig as ScheduleConfig,
  IntoSystemScheduleConfig,
} from "./SystemScheduleConfig";

/**
 * Union of valid system parameter types
 *
 * @public
 */
export type SystemParam = Query | typeof World;

/**
 * An app unique identifier for a system.
 */
export type SystemIdent = string;

/**
 * Creates a `System` with the given identifier and parameters.
 *
 * @param id - The unique identifier for the system.
 * @param params - The parameters that define the system's queries.
 * @returns A function that takes a run function to execute the system logic.
 *
 * @public
 */
export const system = <
  const Ident extends SystemIdent,
  const Params extends SystemParam[],
>(
  id: Ident,
  ...params: Params
) => {
  return (
    run: (...args: SystemArgsFromParams<Params>) => void
  ): System<Ident, Params> => new System(id, params, run);
};

/** A system function that can be registered in a `World`
 *
 * @public
 */
export class System<
  const Ident extends SystemIdent = SystemIdent,
  const Params extends readonly SystemParam[] = any,
> implements System<Ident, Params>
{
  readonly params: Params;
  readonly run: (...args: SystemArgsFromParams<Params>) => void;
  readonly id: Ident;
  collectors: readonly SystemArgCollector<SystemParam>[] = [];

  constructor(
    id: Ident,
    params: Params,
    run: (...args: SystemArgsFromParams<Params>) => void
  ) {
    this.params = params;
    this.run = run;
    this.id = id;
  }

  before(
    ...labels: (SystemIdent | System)[]
  ): SystemScheduleConfig<System<Ident, Params>> {
    return new SystemScheduleConfig(this).before(...labels);
  }

  after(
    ...labels: (SystemIdent | System)[]
  ): SystemScheduleConfig<System<Ident, Params>> {
    return new SystemScheduleConfig(this).after(...labels);
  }

  setCollectors(collectors: readonly SystemArgCollector<SystemParam>[]): void {
    if (collectors.length !== this.params.length) {
      throw new Error(
        `Expected ${this.params.length} collectors, but got ${collectors.length}.`
      );
    }
    this.collectors = collectors;
  }
}

/** @internal */
export type SystemArgCollector<Param extends SystemParam> = (
  world: World
) => SystemArgFromParam<Param>;

/** @internal */
export type SystemArgFromParam<Param extends SystemParam> =
  Param extends typeof World
    ? InstanceType<typeof World>
    : Param extends Query<infer Data, infer _>
      ? NotReadonly<{
          [J in keyof Data]: Data[J] extends ComponentConstructor
            ? InstanceType<Data[J]>
            : Data[J] extends typeof Entity
              ? Entity
              : never;
        }>[]
      : never;

/** @internal */
export type SystemArgsFromParams<Params extends readonly SystemParam[]> = {
  [I in keyof Params]: Params[I] extends Query<infer Data, infer _>
    ? NotReadonly<{
        [J in keyof Data]: Data[J] extends ComponentConstructor
          ? InstanceType<Data[J]>
          : Data[J] extends typeof Entity
            ? Entity
            : never;
      }>[]
    : Params[I] extends typeof World
      ? InstanceType<typeof World>
      : never;
};

/** @internal */
type NotReadonly<T> = T extends readonly [...infer U extends readonly any[]]
  ? U
  : T;
