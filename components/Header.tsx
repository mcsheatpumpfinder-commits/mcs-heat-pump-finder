import Link from "next/link";
import { Logo } from "./Logo";
import { siteName } from "@/lib/site";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <Logo />
          <span className="truncate font-serif text-lg leading-none text-ink sm:text-xl">
            {siteName}
          </span>
        </Link>
        <nav aria-label="Primary">
          <Link
            href="/#areas"
            className="inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-sm font-semibold text-moss-deep hover:bg-moss-soft"
          >
            Browse areas
          </Link>
        </nav>
      </div>
    </header>
  );
}
