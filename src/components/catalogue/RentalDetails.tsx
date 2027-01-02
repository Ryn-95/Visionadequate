"use client";

import { Plus } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

export function RentalDetails({ title, children, id }: { title: string; children: ReactNode; id?: string }) {
  const ref = useRef<HTMLDetailsElement>(null);

  // Lors d’une navigation Next depuis une autre page, l’ancre est interne
  // au volet replié. Le navigateur ne le révèle que sur navigation native.
  useEffect(() => {
    const panel = ref.current;
    if (id && panel && !panel.open && location.hash === "#" + id) {
      panel.open = true;
      panel.scrollIntoView();
    }
  }, [id]);

  return (
    <details ref={ref} className="group scroll-mt-28 border-b border-[#111]/30">
      <summary className="flex items-center justify-between gap-4 py-5 cursor-pointer list-none text-sm md:text-base font-semibold hover:text-neutral-600 [&::-webkit-details-marker]:hidden">
        {title}
        <Plus aria-hidden="true" size={20} strokeWidth={1.5} className="shrink-0 group-open:rotate-45 motion-safe:transition-transform" />
      </summary>
      <div id={id} className="pb-7 text-sm text-[#444] leading-relaxed">{children}</div>
    </details>
  );
}
