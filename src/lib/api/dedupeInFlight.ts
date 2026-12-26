const inFlight = new Map<string, Promise<unknown>>();

export const dedupeInFlight = <T>(key: string, request: () => Promise<T>): Promise<T> => {
  const pending = inFlight.get(key);
  if (pending) return pending as Promise<T>;

  const promise = request().finally(() => inFlight.delete(key));
  inFlight.set(key, promise);
  return promise;
};
