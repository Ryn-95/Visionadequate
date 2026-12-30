import Link from "next/link";
import { groupPath, groups } from "@/data/rentals";

export function RentalLinks() {
  return (
    <nav aria-label="Location par catégorie" className="flex flex-wrap gap-2">
      {groups.map(group => (
        <Link key={group.key} href={groupPath(group)} prefetch={false}
          className="inline-flex items-center gap-2 rounded-full border border-black/25 px-4 py-2.5 text-xs font-semibold hover:bg-[#111] hover:text-white transition-colors">
          {group.label}<span aria-hidden="true">↗</span>
        </Link>
      ))}
    </nav>
  );
}
