import { System, type SystemArgCollector, type SystemParam } from ".";
import type ChainSystemScheduleConfig from "./ChainSystemScheduleConfig";

export type IntoSystemScheduleConfig =
  | System
  | SystemScheduleConfig
  | ChainSystemScheduleConfig;

export class SystemScheduleConfig<T extends System = System> {
  beforeLabels: string[] = [];
  afterLabels: string[] = [];

  constructor(public data: T) {}

  before(...labels: (System | System["id"])[]): this {
    for (const label of labels) {
      if (label instanceof System) {
        this.beforeLabels.push(label.id);
      } else {
        this.beforeLabels.push(label);
      }
    }

    return this;
  }

  after(...labels: (System | System["id"])[]): this {
    for (const label of labels) {
      if (label instanceof System) {
        this.afterLabels.push(label.id);
      } else {
        this.afterLabels.push(label);
      }
    }
    return this;
  }

  setCollectors(collectors: readonly SystemArgCollector<SystemParam>[]): void {
    this.data.setCollectors(collectors);
  }

  get id(): string {
    return this.data.id;
  }
}
