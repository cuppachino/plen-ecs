export interface Serialize {
  serialize(): string;
}

export interface SerializeStatic {
  new (...args: any[]): Serialize;
  serialize(): string;
}
