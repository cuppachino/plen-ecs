type Optional<T> = T | undefined;

export default class DependencyGraph<K, V> {
  private nodes: Map<K, Optional<V>> = new Map();
  private edges: Map<K, Set<K>> = new Map();
  private inDegree: Map<K, number> = new Map();

  /**
   * Add a node to the graph with optional data
   * If the node already exists, updates its data
   */
  addNode(id: K, data?: Optional<V>): void {
    if (!this.nodes.has(id)) {
      // Initialize node structures if they don't exist
      this.edges.set(id, new Set());
      this.inDegree.set(id, 0);
    }
    this.nodes.set(id, data);
  }

  /**
   * Get node data by id
   */
  getNode(id: K): Optional<V> {
    return this.nodes.get(id);
  }

  /**
   * Check if a node exists
   */
  hasNode(id: K): boolean {
    return this.nodes.has(id);
  }

  /**
   * Ensure a node exists in the graph structures
   * If it doesn't exist, create it with undefined data
   */
  private ensureNode(id: K): void {
    if (!this.nodes.has(id)) {
      this.nodes.set(id, undefined);
      this.edges.set(id, new Set());
      this.inDegree.set(id, 0);
    }
  }

  /**
   * Get all edges from a specific node
   */
  getEdges(id: K) {
    return this.edges.get(id);
  }

  /**
   * Add a directed edge from 'from' node to 'to' node
   * This means 'from' depends on 'to' (or 'to' must execute before 'from')
   * Automatically creates nodes with undefined data if they don't exist
   */
  addEdge(from: K, to: K): void {
    // Ensure both nodes exist
    this.ensureNode(from);
    this.ensureNode(to);

    // Add the edge if it doesn't already exist
    if (!this.edges.get(from)!.has(to)) {
      this.edges.get(from)!.add(to);
      this.inDegree.set(to, this.inDegree.get(to)! + 1);
    }
  }

  /**
   * Remove an edge between two nodes
   */
  removeEdge(from: K, to: K): void {
    if (this.edges.has(from) && this.edges.get(from)!.has(to)) {
      this.edges.get(from)!.delete(to);
      this.inDegree.set(to, this.inDegree.get(to)! - 1);
    }
  }

  /**
   * Remove a node and all its edges
   */
  removeNode(id: K): void {
    if (!this.nodes.has(id)) return;

    // Remove all edges pointing to this node
    for (const [nodeId, edges] of this.edges) {
      if (edges.has(id)) {
        edges.delete(id);
      }
    }

    // Remove all edges from this node
    const outgoingEdges = this.edges.get(id);
    if (outgoingEdges) {
      for (const targetId of outgoingEdges) {
        this.inDegree.set(targetId, this.inDegree.get(targetId)! - 1);
      }
    }

    // Remove the node itself
    this.nodes.delete(id);
    this.edges.delete(id);
    this.inDegree.delete(id);
  }

  compile(): { id: K; data: Optional<V> }[] {
    if (this.nodes.size === 0) return [];

    const result: { id: K; data: Optional<V> }[] = [];
    const workingInDegree = new Map(this.inDegree); // copy
    const queue: K[] = [];

    // Start with nodes that have no incoming edges
    for (const [id, degree] of workingInDegree) {
      if (degree === 0) queue.push(id);
    }

    while (queue.length > 0) {
      const id = queue.shift()!;
      result.push({ id, data: this.nodes.get(id) });

      for (const neighbor of this.edges.get(id)!) {
        workingInDegree.set(neighbor, workingInDegree.get(neighbor)! - 1);
        if (workingInDegree.get(neighbor) === 0) {
          queue.push(neighbor);
        }
      }
    }

    if (result.length !== this.nodes.size) {
      const remaining = [...this.nodes.keys()].filter(
        (id) => !result.find((n) => n.id === id)
      );
      throw new Error(
        `Circular dependency detected involving nodes: ${remaining.join(", ")}`
      );
    }

    return result;
  }

  entries() {
    return this.nodes.entries();
  }

  keys() {
    return this.nodes.keys();
  }

  values() {
    return this.nodes.values();
  }

  /**
   * Check if the graph has cycles.
   * This is done by attempting to compile the graph.
   * If it throws an error, it indicates a cycle exists, this catches the error and returns true.
   *
   * @returns {boolean} `true` if the graph has cycles, `false` otherwise.
   */
  hasCycle(): boolean {
    try {
      this.compile();
      return false;
    } catch {
      return true;
    }
  }

  /**
   * Clear the graph
   */
  clear(): void {
    this.nodes.clear();
    this.edges.clear();
    this.inDegree.clear();
  }

  /**
   * Get the number of nodes in the graph
   */
  get size(): number {
    return this.nodes.size;
  }
}
