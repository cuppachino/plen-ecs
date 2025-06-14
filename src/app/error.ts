export type ErrorMode = "warn" | "silent" | "throw";

export default function handleIssue(message: string, errorMode: ErrorMode) {
  switch (errorMode) {
    case "warn":
      console.warn(`[plen warn]: ${message}`);
      break;
    case "silent":
      break;
    case "throw":
    default:
      throw new Error(`[plen error]: ${message}`);
  }
}
