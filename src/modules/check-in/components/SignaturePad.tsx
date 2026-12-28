"use client";

import { useEffect, useRef, useState } from "react";
import { Eraser } from "lucide-react";
import { cn } from "@/lib/utils";

const OUTPUT_WIDTH = 600;
const OUTPUT_HEIGHT = 200;
const MIN_POINTS = 8;

type SignaturePadProps = {
  value: string | null;
  onChange: (signature: string | null) => void;
  invalid?: boolean;
  disabled?: boolean;
};

export function SignaturePad({ value, onChange, invalid, disabled }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const points = useRef(0);
  const [hasInk, setHasInk] = useState(Boolean(value));
  const saved = useRef(value);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const context = canvas.getContext("2d");
      if (!context) return;
      context.scale(ratio, ratio);
      context.lineCap = "round";
      context.lineJoin = "round";
      context.lineWidth = 2.4;
      context.strokeStyle = "#171725";

      if (saved.current) {
        const image = new window.Image();
        image.onload = () => context.drawImage(image, 0, 0, width, height);
        image.src = saved.current;
      }
    };

    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const position = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const start = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drawing.current = true;
    const { x, y } = position(event);
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(x + 0.1, y + 0.1);
    context.stroke();
  };

  const move = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current) return;
    const context = event.currentTarget.getContext("2d");
    if (!context) return;
    const { x, y } = position(event);
    context.lineTo(x, y);
    context.stroke();
    points.current += 1;
  };

  const end = () => {
    if (!drawing.current) return;
    drawing.current = false;
    const canvas = canvasRef.current;
    if (!canvas || points.current < MIN_POINTS) return;
    setHasInk(true);
    saved.current = exportSignature(canvas);
    onChange(saved.current);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    context.save();
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.restore();
    points.current = 0;
    saved.current = null;
    setHasInk(false);
    onChange(null);
  };

  return (
    <div className="flex flex-col gap-2">
      <div
        className={cn(
          "relative overflow-hidden rounded-[24px] shadow-well bg-[repeating-linear-gradient(0deg,transparent,transparent_47px,rgb(23_23_37/0.06)_47px,rgb(23_23_37/0.06)_48px),var(--color-console)]",
          invalid && !hasInk ? "ring-2 ring-brand" : null,
        )}
      >
        <canvas
          ref={canvasRef}
          aria-label="Signature pad. Draw your signature with your finger or mouse."
          role="img"
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerLeave={end}
          onPointerCancel={end}
          className={cn("block h-[190px] w-full touch-none bg-transparent sm:h-[210px]", disabled ? "cursor-default" : "cursor-crosshair")}
        />
        {hasInk ? null : (
          <span className="pointer-events-none absolute inset-x-0 bottom-[34%] text-center text-[14px] text-mist">Draw your signature here</span>
        )}
        <span aria-hidden className="pointer-events-none absolute inset-x-6 bottom-10 border-b border-ink/25" />
      </div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={clear}
          disabled={disabled || !hasInk}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-semibold text-brand hover:bg-white/60 disabled:cursor-default disabled:text-mist disabled:hover:bg-transparent"
        >
          <Eraser className="size-4" aria-hidden />
          Clear and sign again
        </button>
      </div>
    </div>
  );
}

function exportSignature(canvas: HTMLCanvasElement): string {
  const scale = Math.min(OUTPUT_WIDTH / canvas.width, OUTPUT_HEIGHT / canvas.height, 1);
  const output = document.createElement("canvas");
  output.width = Math.max(1, Math.round(canvas.width * scale));
  output.height = Math.max(1, Math.round(canvas.height * scale));
  const context = output.getContext("2d");
  if (!context) return canvas.toDataURL("image/png");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, output.width, output.height);
  context.drawImage(canvas, 0, 0, output.width, output.height);
  return output.toDataURL("image/png");
}
