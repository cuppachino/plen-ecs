import { App, PhantomAppData } from "../src/app";
import chalk from "chalk";

export function displayPlan<T extends PhantomAppData<string>>(
  flatPlan: ReturnType<App<T>["compile"]>
) {
  let label = "";
  for (const [i, schedule] of flatPlan.entries()) {
    if (schedule.scheduleLabel !== label) {
      label = schedule.scheduleLabel;
      const text = chalk.bgBlack.gray(
        `${chalk.bgGray(` ${i} `)} Schedule ${chalk.black.bold.bgWhite(` ${label} `)}`
      );
      console.log(text);
    }
    for (const system of schedule.systems) {
      // console.log(`  · ${system.id}`);

      console.log(
        `      ${chalk.italic.dim("System")} ${chalk.white(system.id)}`
      );
    }
  }
}
