import type { System } from "../system";
import { Pretty } from "../util.types";
import type { World } from "../world";

/**
 * A condition that determines whether a schedule should execute
 * its systems.
 */
export type ScheduleCondition = (world: World) => boolean;

const trueIdentity = () => true;

/**
 * Represents a schedule of ordered systems that can be executed
 * when a condition is met.
 */
export class Schedule<const Label extends string = string> {
  readonly condition: ScheduleCondition;

  constructor(
    readonly scheduleLabel: Label,
    readonly systems: System[],
    condition?: ScheduleCondition | undefined
  ) {
    this.condition = condition ?? trueIdentity;
  }

  run(world: World) {
    for (const system of this.systems) {
      const args = system.collectors.map((c) => c(world));
      system.run(...args);
    }
  }
}

type RelativeSchedule<Label extends string, Schedules> =
  | Exclude<Schedules, Label>
  | Exclude<Schedules, Label>[];

type OptionalScheduleOptions<Label extends string, Schedules> = {
  condition: ScheduleCondition;
};

export type ScheduleOptions<Label extends string, Schedules> = Pretty<
  | ((
      | {
          before: RelativeSchedule<Label, Schedules>;
        }
      | {
          after: RelativeSchedule<Label, Schedules>;
        }
      | {
          before: RelativeSchedule<Label, Schedules>;
          after: RelativeSchedule<Label, Schedules>;
        }
    ) &
      Partial<OptionalScheduleOptions<Label, Schedules>>)
  | OptionalScheduleOptions<Label, Schedules>
>;
