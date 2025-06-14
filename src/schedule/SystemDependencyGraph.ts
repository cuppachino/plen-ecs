import DependencyGraph from "./DependencyGraph";
import type { SystemIdent, System } from "../system";
import type { ScheduleCondition } from ".";

export class SystemDependencyGraph extends DependencyGraph<
  SystemIdent,
  System
> {
  constructor(
    public readonly scheduleLabel: string,
    public condition?: ScheduleCondition
  ) {
    super();
  }
}
