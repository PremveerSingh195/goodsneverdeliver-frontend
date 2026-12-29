import Link from "next/link";
import { PackageX } from "lucide-react";
import { ROUTES } from "@/constants";
import { EmptyState } from "@/components/common/empty-state";
import { Button } from "@/components/ui/button";

export default function ProductNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-20">
      <EmptyState
        icon={PackageX}
        title="Product not found"
        description="The item you are looking for may have been archived or moved to a new collection."
        actionLabel="Browse Full Catalog"
        actionHref={ROUTES.products}
      />
      <div className="mt-4 text-center">
        <Button variant="ghost" asChild>
          <Link href={ROUTES.home}>Return Home</Link>
        </Button>
      </div>
    </div>
  );
}
