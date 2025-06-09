import { expect, test } from "vitest";
import { system } from "./system";
import { component } from "./component";
import { Query, With, Without } from ".";
import { displayEntity, Entity } from "./entity";
import { World } from "./world";

const Moveable = component("Moveable", {});
const Position = component("Position", (x: number, y: number) => ({
  x,
  y,
}));

const move = system(
  "move",
  Query([Entity, Position], [With(Moveable)]),
  Query([Entity, Position], [Without(Moveable)])
)((q1, q2) => {
  for (const [entity, position] of q1) {
    position.x += 1;
    position.y += 1;
    console.log(
      `Moved ${displayEntity(entity)} to position (${position.x}, ${position.y})`
    );
  }
  for (const [entity, position] of q2) {
    console.log(
      `Entity ${displayEntity(entity)} is not moveable, position remains (${position.x}, ${position.y})`
    );
  }
});

test("main", () => {
  const world = new World();

  // world.addSystems(move);

  const newPos = Position.create(10, 20);

  const e0 = world.spawn(Position.create(-10, 0));
  const e1 = world.spawn(Position.create(0, 0), Moveable.create());

  const [ePosition] = world.getComponents(e0, Position)!;

  expect(ePosition.x).toBe(-10);
  expect(ePosition.y).toBe(0);

  console.log(
    `Entity ${displayEntity(e0)} has position (${ePosition.x}, ${ePosition.y})`
  );

  move.run(
    [[e1, ...world.getComponents(e1, Position)!]],
    [[e0, ...world.getComponents(e0, Position)!]]
  );

  expect(true).toBe(true);
});
