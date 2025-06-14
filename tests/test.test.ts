import { Component, deriveComponent } from "../src/component";

@deriveComponent("CanMove")
class Moveable extends Component {}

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

import { test, expect } from "vitest";

test("Component registration and serialization", () => {
  const moveable = new Moveable();
  const position = new Position(10, 20);

  expect(Moveable.ident).toBe("CanMove");
  expect(moveable.ident).toBe("CanMove");
  expect(Position.ident).toBe("Position");
  expect(position.ident).toBe("Position");

  expect(Moveable.serialize()).toBe("CanMove");
  expect(moveable.serialize()).toBe("CanMove");

  expect(Position.serialize()).toBe("Position");
  expect(position.serialize()).toBe("Position(10,20)");
});
