export function isFrameworkError(error: unknown): boolean {
  return typeof (error as { digest?: unknown } | null | undefined)?.digest === "string";
}
