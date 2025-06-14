import type { ErrorMode } from "./error";

export class CompilationOptions {
  nonexistentSystemOrderings: ErrorMode = "warn";

  static default(): CompilationOptions {
    return new CompilationOptions();
  }

  constructor(options?: Partial<CompilationOptions>) {
    if (options) {
      Object.assign(this, options);
    }
  }
}
