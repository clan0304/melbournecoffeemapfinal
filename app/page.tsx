import Link from "next/link";
import { Coffee, Plus } from "lucide-react";

import { CafeExplorer } from "@/components/cafe/cafe-explorer";
import { buttonVariants } from "@/components/ui/button";
import { getCafes } from "@/lib/cafes";

export default async function Home() {
  const { cafes, error } = await getCafes();

  return (
    <main className="flex min-h-dvh flex-col">
      <header className="flex items-center gap-2 border-b px-4 py-3">
        <Coffee className="size-5" />
        <h1 className="font-heading text-lg font-semibold">
          Melbourne Cafe Map
        </h1>
        <span className="ml-auto text-sm text-muted-foreground">
          {cafes.length} {cafes.length === 1 ? "cafe" : "cafes"}
        </span>
        {process.env.NODE_ENV === "development" && (
          <Link
            href="/admin"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <Plus data-icon="inline-start" />
            Add cafe
          </Link>
        )}
      </header>
      {error && (
        <p className="border-b bg-destructive/10 px-4 py-2 text-sm text-destructive">
          Could not load cafes: {error}
        </p>
      )}
      <CafeExplorer cafes={cafes} />
    </main>
  );
}
