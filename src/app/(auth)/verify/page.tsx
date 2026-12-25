import { Suspense } from "react";
import { Verify } from "@/modules/auth/Verify";

export const metadata = { title: "Enter your code" };

export default function VerifyPage({ searchParams }: PageProps<"/verify">) {
  return (
    <Suspense fallback={<div className="flex-1" />}>
      <Verify searchParams={searchParams} />
    </Suspense>
  );
}
