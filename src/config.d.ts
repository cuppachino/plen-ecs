export interface ExtendFilterIdent {}

export type FilterIdent = "With" | "Without" | keyof ExtendFilterIdent;
