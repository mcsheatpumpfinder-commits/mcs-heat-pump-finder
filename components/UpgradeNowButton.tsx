import { featuredCheckoutUrl } from "@/lib/site";

export function UpgradeNowButton({ className }: { className?: string }) {
  return (
    <a
      href={featuredCheckoutUrl}
      target="_blank"
      rel="noopener noreferrer"
      className={
        className ??
        "inline-flex min-h-12 items-center justify-center rounded-full bg-gold px-6 text-sm font-semibold text-white hover:bg-moss-deep"
      }
    >
      Upgrade Now (£39/month)
    </a>
  );
}
