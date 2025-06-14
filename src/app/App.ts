import type { ComponentConstructor } from "../component";
import { Entity } from "../entity";
import { Query } from "../query";
import { Schedule, type ScheduleOptions } from "../schedule";
import DependencyGraph from "../schedule/DependencyGraph";
import { ScheduleNotFoundError } from "../schedule/error";
import { SystemDependencyGraph } from "../schedule/SystemDependencyGraph";
import {
  IntoSystemScheduleConfig,
  ScheduleConfig,
  type SystemArgCollector,
  type SystemArgFromParam,
  type SystemArgsFromParams,
  type SystemParam,
} from "../system";
import ChainSystemScheduleConfig from "../system/ChainSystemScheduleConfig";
import type { ExcludeWithErrorMessage } from "../util.types";
import { World } from "../world";
import { CompilationOptions } from "./CompilationOptions";
import handleIssue from "./error";

export interface PhantomAppData<Schedules extends string = never> {
  schedules: Schedules;
}

export type AppPlan<T extends PhantomAppData<string>> = Schedule<
  T["schedules"]
>[];

/**
 * The primary API for writing user applications. It automates the setup
 * of a standard lifecycle and provides interface glue for plugins.
 */
export class App<T extends PhantomAppData<string> = PhantomAppData> {
  private world: World;
  schedules: DependencyGraph<T["schedules"], SystemDependencyGraph> =
    new DependencyGraph();

  constructor() {
    this.world = new World();
  }

  /** Compile system schedule order */
  compile(
    {
      nonexistentSystemOrderings = "warn",
    }: CompilationOptions = CompilationOptions.default()
  ): AppPlan<T> {
    const plan = [];

    const schedules = this.schedules.compile();
    for (const schedule of schedules) {
      if (!schedule.data) {
        throw new ScheduleNotFoundError(schedule.id);
      }

      const compiledSystems = [];
      for (const { id, data: system } of schedule.data.compile()) {
        if (system === undefined) {
          handleIssue(
            `System "${id}" was used to order a system, but is never added to the App in schedule "${schedule.id}"`,
            nonexistentSystemOrderings
          );
          continue;
        }

        compiledSystems.push(system);
      }

      const compiledSchedule = new Schedule(
        schedule.id,
        compiledSystems,
        schedule.data.condition
      ) satisfies AppPlan<T>[number];

      plan.push(compiledSchedule);
    }

    return plan;
  }

  /** Run a compiled app plan */
  run(plan: AppPlan<T>) {
    for (const schedule of plan) {
      if (schedule.condition(this.world)) {
        schedule.run(this.world);
      }
    }
  }

  /** Create a new schedule with optional ordering constraints */
  schedule<const Label extends string>(
    label: ExcludeWithErrorMessage<
      Label,
      T["schedules"],
      "Redefining a schedule label that already exists"
    >,
    options?: ScheduleOptions<Label, T["schedules"]>
  ): App<PhantomAppData<T["schedules"] | Label>> {
    if (this.schedules.hasNode(label)) {
      throw new Error(`Schedule "${label}" already exists.`);
    }

    this.schedules.addNode(
      label,
      new SystemDependencyGraph("", options?.condition)
    );
    if (options) {
      if ("before" in options) {
        if (Array.isArray(options.before)) {
          for (const before of options.before) {
            this.schedules.addEdge(label, before);
          }
        } else {
          this.schedules.addEdge(label, options.before);
        }
      }
      if ("after" in options) {
        if (Array.isArray(options.after)) {
          for (const after of options.after) {
            this.schedules.addEdge(after, label);
          }
        } else {
          this.schedules.addEdge(options.after, label);
        }
      }
    }

    return this as any;
  }

  addSystems(
    schedule: T["schedules"],
    ...systems: [IntoSystemScheduleConfig, ...IntoSystemScheduleConfig[]]
  ) {
    const graph = this.schedules.getNode(schedule);
    if (!graph) {
      throw new Error(
        `Schedule "${schedule}" not found in the graph. Schedules must be created when building the App.`
      );
    }

    for (const system of systems) {
      let params: readonly SystemParam[];

      if (system instanceof ChainSystemScheduleConfig) {
        const config = system.flatten();
        for (const subConfig of config) {
          this.addSystems(schedule, subConfig);
        }
        // Skip further processing for chain configs
        continue;
      } else if (system instanceof ScheduleConfig) {
        params = system.data.params;

        // Register the system
        graph.addNode(system.data.id, system.data);

        // Link dependencies
        for (const before of system.beforeLabels) {
          graph.addEdge(system.data.id, before);
        }
        for (const after of system.afterLabels) {
          graph.addEdge(after, system.data.id);
        }
      } else {
        // Grab params
        params = system.params;

        // Register the system
        graph.addNode(system.id, system);
      }

      // Prepare system param query archetypes
      const collectors: SystemArgCollector<SystemParam>[] = [];
      for (const param of params) {
        // If the param is the world, we can just pass it directly
        if (param === World) {
          collectors.push((world: World) => world);
        }
        // If the param is a query, we need to register it with the world archetypes
        if (param instanceof Query) {
          const archetype = param.register(this.world.archetypes);

          // We create a collector that returns the query data
          collectors.push((world: World) => {
            const collection = [];

            for (const entity of archetype.entities) {
              const components = param.data.map((data) => {
                if (data === Entity) {
                  return entity;
                }
                return world.getComponent<ComponentConstructor>(
                  entity,
                  data as ComponentConstructor
                )!; // Might want to check this for errors
              });

              collection.push(components);
            }

            return collection as typeof collection extends (
              | ComponentConstructor
              | Entity
            )[][]
              ? SystemArgFromParam<SystemParam>
              : `Invalid query data type for collector`;
          });
        }
      }

      // Add the collectors to the system
      system.setCollectors(collectors);
    }

    return this;
  }
}
