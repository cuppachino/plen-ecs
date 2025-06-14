import type { System, SystemArgCollector, SystemIdent, SystemParam } from ".";
import {
  IntoSystemScheduleConfig,
  SystemScheduleConfig,
} from "./SystemScheduleConfig";

export default class ChainSystemScheduleConfig<
  T extends
    readonly IntoSystemScheduleConfig[] = readonly IntoSystemScheduleConfig[],
> {
  constructor(public configs: T) {}

  flatten(previous?: { id: SystemIdent }) {
    // basically, we just need to add ith system to the after of the i+1th system
    const flattened = [];

    const stack = [...this.configs].reverse();
    while (stack.length > 0) {
      const current = stack.pop()!;
      if (current instanceof ChainSystemScheduleConfig) {
        // If it's a chain, we need to flatten it first
        for (const item of current.flatten(previous)) {
          stack.push(item);
        }
      } else {
        // if there's a previous system, we need to add it to the after of the current system
        if (previous) {
          const config = current.after(previous.id);
          flattened.push(config);
        } else {
          flattened.push(current);
        }
      }
    }

    return flattened satisfies (System | SystemScheduleConfig)[];
  }

  get id(): string {
    return this.configs.map((c) => c.id).join("%");
  }

  setCollectors(collectors: readonly SystemArgCollector<SystemParam>[]): void {
    for (const config of this.configs) {
      config.setCollectors(collectors);
    }
  }

  before(...labels: (System | System["id"])[]) {
    this.configs.forEach((config) => {
      if (config instanceof SystemScheduleConfig) {
        config.before(...labels);
      } else if (config instanceof ChainSystemScheduleConfig) {
        config.before(...labels);
      }
    });
    return this;
  }

  after(...labels: (System | System["id"])[]) {
    this.configs.forEach((config) => {
      if (config instanceof SystemScheduleConfig) {
        config.after(...labels);
      } else if (config instanceof ChainSystemScheduleConfig) {
        config.after(...labels);
      }
    });
    return this;
  }
}

/** Schedule a linear ordering of systems.
 *
 * @remarks
 * Other systems may be scheduled between systems in the chain. This is a convenience
 * function to avoid calling `before` and `after` on each system in the chain, not an exclusive ordering.
 */
export const chain = <T extends readonly IntoSystemScheduleConfig[]>(
  ...systems: T
) => new ChainSystemScheduleConfig<T>(systems);
