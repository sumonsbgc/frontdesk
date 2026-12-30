"use client";

import { useEffect, useSyncExternalStore } from "react";

let running = 0;
const listeners = new Set<() => void>();

function announce() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function begin(): () => void {
  running += 1;
  announce();
  return () => {
    running -= 1;
    announce();
  };
}

export function useCartActivity(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => running > 0,
    () => false,
  );
}

export function useCartActivityWhile(pending: boolean): void {
  useEffect(() => (pending ? begin() : undefined), [pending]);
}
