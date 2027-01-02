import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { groupPath, groups } from "@/data/rentals";

export function RentalLinks() {
  return (
    <nav aria-label="Location par catégorie" className="grid gap-x-8 sm:grid-cols-2">
      {groups.map(group => (
        <Link key={group.key} href={groupPath(group)} prefetch={false}
          className="flex items-center justify-between gap-2 min-h-11 hover:underline underline-offset-4">
          {group.label}<ArrowUpRight aria-hidden="true" size={15} strokeWidth={1.5} />
        </Link>
      ))}
    </nav>
  );
}
