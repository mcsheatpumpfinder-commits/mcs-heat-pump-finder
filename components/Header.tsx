"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteName } from "@/lib/site";
import { Logo } from "./Logo";

const links = [
  { href: "/grant-checker", label: "Grant Checker" },
  { href: "/calculator", label: "Cost Calculator" },
  { href: "/featured-placement", label: "Featured Placement" },
  { href: "/areas", label: "Browse areas" },
];

export function Header() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <Logo />
          <span className="truncate font-serif text-lg leading-none text-ink sm:text-xl">
            {siteName}
          </span>
        </Link>
        <nav aria-label="Primary" className="flex max-w-full items-center gap-1 overflow-x-auto">
          {links.map((link) => {
            const active =
              link.href === "/areas"
                ? pathname === "/areas" || pathname.startsWith("/areas/")
                : pathname === link.href;
            const featured = link.href === "/featured-placement";
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full bg-moss-deep px-3 text-sm font-semibold text-white"
                    : featured
                      ? "inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-sm font-semibold text-gold hover:bg-gold-soft"
                      : "inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full px-3 text-sm font-semibold text-moss-deep hover:bg-moss-soft"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
