import { FilterIdent } from "./config";

import { Entity, EntityAllocator } from "./entity";
import {
  __component_ident,
  AnyComponent,
  Component,
  component,
  component_ident_eq,
  ComponentInstance,
} from "./component";
import { Archetype } from "./archetype";
import { ComponentStorage } from "./component_storage";
import { World } from "./world";

const __filter_ident: unique symbol = Symbol("component_ident");

type A = typeof A;
const A = component("A", { a: 1 });

type B = typeof B;
const B = component("B", (a: number) => ({ a }));

export type QueryData = AnyComponent | typeof Entity;

export interface QueryFilter<F extends FilterIdent> {
  component: AnyComponent;
  [__filter_ident]: F;
}

export interface Query<
  Data extends readonly QueryData[],
  Filters extends readonly QueryFilter<any>[] = [],
> {
  data: Data;
  filters: Filters;
}
export function Query<
  const D extends readonly [QueryData, ...(readonly QueryData[])],
  const F extends readonly QueryFilter<any>[],
>(data: D, filters: F): Query<D, F> {
  return {
    data,
    filters,
  };
}

export interface With<T extends AnyComponent> extends QueryFilter<"With"> {}
export const With = <T extends AnyComponent>(component: T): With<T> => {
  return {
    component,
    [__filter_ident]: "With",
  };
};

export interface Without<T extends AnyComponent>
  extends QueryFilter<"Without"> {}
export const Without = <T extends AnyComponent>(component: T): Without<T> => {
  return {
    component,
    [__filter_ident]: "Without",
  };
};
