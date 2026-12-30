"use client";

import { useLayoutEffect, type RefObject } from "react";

const PAGE_PARTS = "header, main, footer";

const canLock = (element: Element): element is HTMLElement =>
  element instanceof HTMLElement && !element.inert && (element.parentElement !== document.body || element.matches(PAGE_PARTS));

function elementsAround(screen: HTMLElement): HTMLElement[] {
  const around: HTMLElement[] = [];
  for (let current = screen; current !== document.body && current.parentElement; current = current.parentElement) {
    for (const sibling of current.parentElement.children) {
      if (sibling !== current && canLock(sibling)) around.push(sibling);
    }
  }
  return around;
}

export function useLockedPage(screen: RefObject<HTMLElement | null>) {
  useLayoutEffect(() => {
    if (!screen.current) return;
    const focusedBefore = document.activeElement;
    const locked = elementsAround(screen.current);
    const root = document.documentElement;
    const overflowBefore = root.style.overflow;

    locked.forEach((element) => {
      element.inert = true;
    });
    root.style.overflow = "hidden";
    screen.current.focus({ preventScroll: true });

    return () => {
      locked.forEach((element) => {
        element.inert = false;
      });
      root.style.overflow = overflowBefore;
      if (focusedBefore instanceof HTMLElement && focusedBefore.isConnected) focusedBefore.focus({ preventScroll: true });
    };
  }, [screen]);
}
