"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

const QUICK_SEARCH_TERMS = [
  "Headphones",
  "Software",
  "E-Book",
  "Gift Card",
  "Keyboard",
  "Espresso",
] as const;

/**
 * Accessible header search dialog navigating to filtered catalog results.
 */
export function HeaderSearch() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  function navigateToSearch(term: string) {
    const trimmed = term.trim();
    setOpen(false);
    setQuery("");
    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/products");
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigateToSearch(query);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Search products"
        >
          <Search className="size-4.5" aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Search the catalog</DialogTitle>
          <DialogDescription>
            Find curated objects by name, material, or category.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex items-center gap-2 pt-2">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search electronics, software, books, home..."
              className="pl-9"
              autoFocus
              aria-label="Search products input"
            />
          </div>
          <Button type="submit">
            Search
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </form>

        <div className="space-y-2 pt-2">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Popular searches
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_SEARCH_TERMS.map((term) => (
              <Button
                key={term}
                type="button"
                variant="outline"
                size="sm"
                onClick={() => navigateToSearch(term)}
              >
                {term}
              </Button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
