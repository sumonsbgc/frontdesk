"use client";

import { useRef, useState, useTransition } from "react";
import { Camera, Send, X } from "lucide-react";
import { Button } from "@/components/frontdesk/Button";
import { FormNotice } from "@/components/frontdesk/FormNotice";
import { TextField } from "@/components/frontdesk/TextField";
import { runAction } from "@/lib/api/errors/runAction";
import { cn } from "@/lib/utils";
import { sendMaintenanceAction } from "../actions/maintenance.actions";
import type { MaintenanceType } from "../types";

const MAX_PHOTOS = 4;
const MAX_PHOTOS_BYTES = 10_485_760;

const totalBytes = (photos: File[]) => photos.reduce((total, photo) => total + photo.size, 0);

export function MaintenanceForm({ code, types }: { code: string; types: MaintenanceType[] }) {
  const form = useRef<HTMLFormElement>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [photos, setPhotos] = useState<File[]>([]);
  const [notice, setNotice] = useState<{ tone: "error" | "info"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const toggle = (value: string) => setPicked((current) => (current.includes(value) ? current.filter((item) => item !== value) : [...current, value]));

  const addPhotos = (files: FileList | null) => {
    if (!files) return;
    setPhotos((current) => [...current, ...Array.from(files)].slice(0, MAX_PHOTOS));
  };

  const submit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (totalBytes(photos) > MAX_PHOTOS_BYTES) {
      setNotice({ tone: "error", text: "Your photos can be up to 10 MB in total. Remove one or choose smaller photos." });
      return;
    }
    const data = new FormData(event.currentTarget);
    data.delete("photos");
    picked.forEach((type) => data.append("types", type));
    photos.forEach((photo) => data.append("photos", photo, photo.name));

    startTransition(async () => {
      const result = await runAction(() => sendMaintenanceAction(code, data));
      if (!result.ok) {
        setNotice({ tone: "error", text: result.message });
        return;
      }
      form.current?.reset();
      setPicked([]);
      setPhotos([]);
      setNotice({ tone: "info", text: result.data.message });
    });
  };

  return (
    <form ref={form} onSubmit={submit} className="flex flex-col gap-5 rounded-[28px] neu-card p-5 sm:p-6" noValidate>
      <div>
        <h2 className="text-[17px] font-bold text-ink">Report a problem</h2>
        <p className="text-[14px] text-console-label">Tell us what needs fixing in your unit. Our maintenance team gets it straight away.</p>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-semibold text-ink">What is it about?</legend>
        <div className="flex flex-wrap gap-2">
          {types.map((type) => {
            const on = picked.includes(type.value);
            return (
              <button
                key={type.value}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(type.value)}
                className={cn(
                  "cursor-pointer rounded-full px-4 py-2 text-[14px] font-semibold transition-[box-shadow]",
                  on ? "bg-console text-ink shadow-key-pressed ring-2 ring-brand/70" : "key-surface text-ink shadow-key-sm hover:shadow-key",
                )}
              >
                {type.label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <TextField name="title" label="In a few words" placeholder="The fridge is not cooling" maxLength={120} required />

      <div className="flex flex-col gap-1.5">
        <label htmlFor="description" className="text-[13px] font-semibold text-ink">
          Details
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          maxLength={2000}
          required
          placeholder="When it started, where in the unit, anything you already tried."
          className="w-full rounded-2xl neu-well px-4 py-3 text-base text-ink outline-none placeholder:text-mist focus:ring-2 focus:ring-brand/40"
        />
      </div>

      <TextField name="room_number" label="Room or unit number (optional)" maxLength={40} />

      <div className="flex flex-col gap-2">
        <p className="text-[13px] font-semibold text-ink">Photos (optional, up to {MAX_PHOTOS})</p>
        <div className="flex flex-wrap gap-2">
          {photos.map((photo, at) => (
            <span key={`${photo.name}-${at}`} className="inline-flex max-w-full items-center gap-2 rounded-full neu-well py-1.5 pr-1.5 pl-3 text-[13px] text-ink">
              <span className="truncate">{photo.name}</span>
              <button
                type="button"
                onClick={() => setPhotos((current) => current.filter((_, index) => index !== at))}
                className="flex size-6 cursor-pointer items-center justify-center rounded-full hover:bg-white/60"
                aria-label={`Remove ${photo.name}`}
              >
                <X className="size-3.5" aria-hidden />
              </button>
            </span>
          ))}
          {photos.length < MAX_PHOTOS ? (
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full key-surface px-4 py-2 text-[14px] font-semibold text-ink shadow-key-sm hover:shadow-key">
              <Camera className="size-4" aria-hidden />
              Add photo
              <input type="file" name="photos" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" multiple className="sr-only" onChange={(event) => addPhotos(event.target.files)} />
            </label>
          ) : null}
        </div>
      </div>

      {notice ? <FormNotice tone={notice.tone}>{notice.text}</FormNotice> : null}

      <div>
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          <Send aria-hidden />
          {pending ? "Sending…" : "Send request"}
        </Button>
      </div>
    </form>
  );
}
