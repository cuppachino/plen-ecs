import { expect, test } from "vitest";
import { chain, system } from "../src/system";
import { Component, deriveComponent } from "../src/component";
import { Entity } from "../src/entity";
import { World } from "../src/world";
import { App, once, PhantomAppData } from "../src/app";
import { query, Query } from "../src/query";
import { With } from "../src/query/filter/with";
import { Without } from "../src/query/filter/without";
import { displayPlan } from "./utils";

@deriveComponent(/* can provide unique ident to avoid name clashes here */)
class Name extends Component {
  constructor(public name: string) {
    super();
  }

  serialize(): string {
    return `Name(${this.name})`;
  }
}

@deriveComponent()
class Moveable extends Component {}

@deriveComponent()
class Mesh extends Component {}

@deriveComponent()
class Velocity extends Component {}

@deriveComponent()
class Position extends Component {
  constructor(
    public x: number,
    public y: number
  ) {
    super();
  }

  serialize(): string {
    return `Position(${this.x},${this.y})`;
  }
}

const move = system(
  "move",
  new Query([Entity, Position], [With(Moveable)]),
  query([Entity], [Without(Moveable)])
)((q1, q2) => {
  for (const [entity, position] of q1) {
    position.x += 1;
    position.y += 1;
  }
  for (const [entity] of q2) {
  }
});

const setup = system(
  "setup",
  World
)((world) => {
  const e0 = world.spawn(new Position(-10, 0));
  const e1 = world.spawn(new Position(0, 0), new Moveable());

  const [ePosition] = world.getComponents(e1, Position)!;

  expect(ePosition.x).toBe(0);
  expect(ePosition.y).toBe(0);
});

const collectInput = system("collectInput")(() => {
  // console.log("Collecting input...");
});

test("main", () => {
  const app = new App()
    .schedule("startup", {
      condition: once(),
    })
    .schedule("update", {
      after: "startup",
    })
    .schedule("other", {
      after: "startup",
    })
    .schedule("postUpdate", {
      after: "update",
    })
    .addSystems("startup", setup)
    .addSystems(
      "update",
      system(
        "doSomething",
        World
      )((world) => {
        world.spawn(new Name("Dummy Entity"));
      }),
      chain(collectInput, move).after("doSomething")
    )
    .addSystems(
      "update",
      system(
        "doSomethingElse",
        World
      )((world) => {
        world.spawn(new Name("Other Dummy Entity"));
      })
    )
    .addSystems(
      "postUpdate",
      system(
        "count dummies",
        query([Entity], [With(Name)])
      )((query) => {
        const count = query.length;
      })
    )
    .addSystems(
      "other",
      system(
        "inlined system",
        query([Entity, Position], [])
      )((query) => {
        for (const [entity, position] of query) {
          console.log(
            `Entity ${entity.serialize()} is at ${position.serialize()}`
          );
        }
      })
    );

  const plan = app.compile();
  displayPlan(plan);

  const runs = 5;
  const time = performance.now();
  for (let i = 0; i < runs; i++) {
    app.run(plan);
  }
  const elapsed = performance.now() - time;
  const avg = elapsed / runs;
  console.log(
    `Average execution time: ${avg.toFixed(2)} ms over ${runs} runs. ${elapsed.toFixed(2)} ms total with IO.`
  );

  expect(true).toBe(true);
});
