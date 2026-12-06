import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { NewCafeForm } from "@/components/admin/new-cafe-form";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Add a cafe",
  robots: { index: false },
};

export default function AdminPage() {
  // Local-only tool: writes use the Supabase secret key from .env.local.
  if (process.env.NODE_ENV !== "development") notFound();

  return (
    <main className="mx-auto w-full max-w-2xl p-4 md:p-8">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="font-heading text-xl font-semibold">Add a cafe</h1>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          Back to cafes
        </Link>
      </div>
      <NewCafeForm />
    </main>
  );
}
