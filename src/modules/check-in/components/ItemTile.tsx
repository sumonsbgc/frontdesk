"use client";

import { cn } from "@/lib/utils";
import { KEY_BASE, KEY_PRESSED, KEY_RAISED, TileFace } from "@/modules/catalog/components/TileFace";
import { RadioMark } from "./fields";

type ItemTileProps = {
  name: string;
  image: string | undefined;
  text: string;
  selected: boolean;
  disabled: boolean;
  onToggle: () => void;
  className?: string;
};

export function ItemTile({ name, image, text, selected, disabled, onToggle, className }: ItemTileProps) {
  return (
    <li className={cn("h-full", className)}>
      <button
        type="button"
        aria-pressed={selected}
        disabled={disabled}
        onClick={onToggle}
        className={cn(
          KEY_BASE,
          selected ? KEY_PRESSED : KEY_RAISED,
          "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-default",
        )}
      >
        <TileFace
          image={image ?? null}
          name={name}
          status={{ text, tone: "label" }}
          corner={
            <span className="absolute top-3.5 right-3.5">
              <RadioMark selected={selected} />
            </span>
          }
        />
      </button>
    </li>
  );
}
