"use client";

import { useActionState, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, UploadCloud, X } from "lucide-react";
import {
  NeuButton,
  NeuCard,
  NeuField,
  NeuPageHeader,
  NeuSelect,
  NeuTextarea,
} from "@/components/ui/neumorphic";
import { MAINTENANCE_CATEGORIES } from "./maintenance.schema";
import { submitMaintenanceRequest } from "./services/submitMaintenanceRequest";

type SubmitState = {
  success: boolean;
  message?: string;
  errors?: Record<string, string>;
};

const initialState: SubmitState = { success: false };

export const SubmitRequestSection = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const presetCategory = searchParams.get("category") ?? "";

  const [state, formAction, pending] = useActionState(
    submitMaintenanceRequest,
    initialState,
  );
  const [files, setFiles] = useState<File[]>([]);

  const removeFile = (idx: number) =>
    setFiles((prev) => prev.filter((_, i) => i !== idx));

  if (state.success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <NeuCard className="text-center">
          <div className="w-16 h-16 rounded-full bg-green-100 text-green-600 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold">Request submitted</h2>
          <p className="text-sm text-gray-500 mt-2">
            Our team will reach out shortly.
          </p>
          <NeuButton
            className="mt-6"
            variant="primary"
            onClick={() => router.push("/reservation/manage")}
          >
            Back to reservation
          </NeuButton>
        </NeuCard>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <button
        type="button"
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-foreground mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <NeuPageHeader title="Describe the issue" />

      {state.message && !state.success && (
        <div className="mb-6 rounded-2xl bg-red-50 border border-red-200 px-5 py-4 text-sm text-red-700">
          {state.message}
        </div>
      )}

      <NeuCard>
        <form action={formAction} className="space-y-5">
          <NeuField label="Category" error={state.errors?.category}>
            <NeuSelect name="category" defaultValue={presetCategory} required>
              <option value="">Pick a category…</option>
              {MAINTENANCE_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </NeuSelect>
          </NeuField>

          <NeuField label="Description" error={state.errors?.description}>
            <NeuTextarea
              name="description"
              placeholder="What's happening? Where in the unit?"
              rows={6}
            />
          </NeuField>

          <NeuField label="Photos (optional)">
            <label className="flex items-center gap-3 h-12 px-5 rounded-2xl bg-[--layout] shadow-[inset_6px_6px_14px_rgba(163,177,198,0.35),inset_-6px_-6px_14px_rgba(255,255,255,0.9)] cursor-pointer text-sm text-gray-500 hover:text-foreground">
              <UploadCloud className="w-4 h-4" />
              <span>
                {files.length > 0
                  ? `${files.length} file${files.length > 1 ? "s" : ""} attached`
                  : "Tap to attach images"}
              </span>
              <input
                name="images"
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) =>
                  setFiles((prev) => [...prev, ...Array.from(e.target.files ?? [])])
                }
              />
            </label>
            {files.length > 0 && (
              <ul className="mt-3 space-y-2">
                {files.map((file, idx) => (
                  <li
                    key={`${file.name}-${idx}`}
                    className="flex items-center justify-between text-xs bg-white/50 rounded-xl px-3 py-2"
                  >
                    <span className="truncate">{file.name}</span>
                    <button
                      type="button"
                      onClick={() => removeFile(idx)}
                      className="p-1 rounded-full hover:bg-red-100 hover:text-red-600 transition"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </NeuField>

          <NeuButton
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            disabled={pending}
          >
            {pending ? "Submitting…" : "Submit request"}
          </NeuButton>
        </form>
      </NeuCard>
    </div>
  );
};
