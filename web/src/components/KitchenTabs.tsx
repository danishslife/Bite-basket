import Link from "next/link";

export type KitchenTab = "posted" | "saved";

type KitchenTabsProps = {
  postedHref: string;
  savedHref: string;
  tab: KitchenTab;
  postedCount: number;
  savedCount: number;
};

export function KitchenTabs({
  postedHref,
  savedHref,
  tab,
  postedCount,
  savedCount,
}: KitchenTabsProps) {
  return (
    <nav
      className="mx-auto flex max-w-[1300px] gap-2 px-5"
      aria-label="Kitchen sections"
    >
      <TabLink
        href={postedHref}
        active={tab === "posted"}
        label={`Posted (${postedCount})`}
      />
      <TabLink
        href={savedHref}
        active={tab === "saved"}
        label={`Saved (${savedCount})`}
      />
    </nav>
  );
}

function TabLink({
  href,
  active,
  label,
}: {
  href: string;
  active: boolean;
  label: string;
}) {
  return (
    <Link
      href={href}
      className={`border-b-4 px-4 py-4 text-sm font-semibold ${
        active
          ? "border-secondary text-primary"
          : "border-transparent text-neutral-500 hover:text-primary"
      }`}
      aria-current={active ? "page" : undefined}
    >
      {label}
    </Link>
  );
}
