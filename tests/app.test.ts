import { test } from "vitest";
import { App } from "../src/app/App";
import { once } from "../src/app/conditions";
import { displayPlan } from "./utils";

test("app should batch schedules", () => {
  const app = new App()
    .schedule("startup", {
      condition: once(),
    })
    .schedule("other", {
      condition: once(),
    })
    .schedule("update", {
      after: "startup",
    })
    .schedule("duringUpdate", {
      after: "startup",
    })
    .schedule("postUpdate", {
      after: "update",
    })
    .schedule("preStartup", {
      condition: once(),
      before: ["other"],
    });
  const plan = app.compile();
  displayPlan(plan);
});
