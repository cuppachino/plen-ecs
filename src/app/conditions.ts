import type { ScheduleCondition } from "../schedule";

export function once(): ScheduleCondition {
  let called = false;
  return () => {
    if (called) {
      return false;
    }
    called = true;
    return true;
  };
}
