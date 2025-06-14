export type ScheduleError = ScheduleNotFoundError;

export class ScheduleNotFoundError extends Error {
  constructor(scheduleLabel: string) {
    super(`Schedule "${scheduleLabel}" not found in the graph.`);
    this.name = "ScheduleNotFoundError";
  }
}
