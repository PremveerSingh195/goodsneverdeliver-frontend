import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ROUTES } from "@/constants";
import { Logo } from "@/components/common/logo";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-secondary/35 px-4 py-8 sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Logo />
        <Link
          href={ROUTES.home}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" aria-hidden="true" />
          Back to store
        </Link>
      </div>

      <main className="mx-auto my-10 w-full max-w-md">{children}</main>

      <p className="text-center text-xs text-muted-foreground">
        Protected by Better Auth session encryption.
      </p>
    </div>
  );
}
