type Refusal = { code: string; message: string };

let refusal: Refusal | null = null;
const listeners = new Set<() => void>();

function update(next: Refusal | null): void {
  refusal = next;
  listeners.forEach((listener) => listener());
}

export const rememberRefusal = (code: string, message: string): void => update({ code, message });
export const clearRefusal = (): void => update(null);
export const refusalFor = (code: string): string | null => (refusal?.code === code ? refusal.message : null);

export function onRefusalChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
