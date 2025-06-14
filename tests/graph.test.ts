import { expect, test } from "vitest";
import DependencyGraph from "../src/schedule/DependencyGraph";

test("graph order 1", () => {
  const graph = new DependencyGraph<string, number>();

  graph.addNode("A", 1);
  graph.addNode("B", 2);
  graph.addNode("C");
  graph.addNode("D");

  graph.addEdge("A", "B");
  graph.addEdge("B", "C");
  graph.addEdge("A", "C");
  graph.addEdge("A", "D");

  const plan = planIds(graph.compile());
  expect(plan).toEqual(["A", "B", "D", "C"]);
});

test("graph order 2", () => {
  const graph = new DependencyGraph<number | string, number>();

  graph.addNode(0);
  graph.addNode(1);
  graph.addNode(2);
  graph.addNode("parallel");
  graph.addNode("0-parallel");

  graph.addEdge(0, 1);
  graph.addEdge(1, 2);
  graph.addEdge("0-parallel", 1);

  const plan = planIds(graph.compile());
  expect(plan).toEqual([0, "parallel", "0-parallel", 1, 2]);
});

function planIds<K, V>(plan: ReturnType<DependencyGraph<K, V>["compile"]>) {
  return plan.map(({ id }) => id);
}
