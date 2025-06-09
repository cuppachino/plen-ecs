import { Query } from ".";
import { Component } from "./component";
import { Entity } from "./entity";

const __system_ident: unique symbol = Symbol("system_ident");

/**
 * Union of valid system parameter types
 *
 * @public
 */
export type SystemParam = Query<any, any>;

/** A system function that can be registered in a `World`
 *
 * @public
 */
export interface System<Ident extends string, Params extends readonly any[]> {
  params: Params;
  run: (...args: SystemArgsFromParams<Params>) => void;
  [__system_ident]: Ident;
}

/**
 * Creates a `System` with the given identifier and parameters.
 *
 * @param ident - The unique identifier for the system.
 * @param params - The parameters that define the system's queries.
 * @returns A function that takes a run function to execute the system logic.
 *
 * @public
 */
export const system = <
  const Ident extends string,
  const Params extends SystemParam[],
>(
  ident: Ident,
  ...params: Params
) => {
  return (
    run: (...args: SystemArgsFromParams<Params>) => void
  ): System<Ident, Params> => ({
    params,
    run,
    [__system_ident]: ident,
  });
};

/** @internal */
type SystemArgsFromParams<Params extends readonly SystemParam[]> = {
  [I in keyof Params]: Params[I] extends Query<infer Data, infer Filters>
    ? NotReadonly<{
        [J in keyof Data]: Data[J] extends Component<any, infer T, any[]>
          ? ReturnType<Data[J]["create"]>
          : Data[J] extends typeof Entity
            ? Entity
            : never;
      }>[]
    : never;
};

/** @internal */
type NotReadonly<T> = T extends readonly [...infer U extends readonly any[]]
  ? U
  : T;
