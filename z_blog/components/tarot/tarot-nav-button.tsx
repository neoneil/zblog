import { BookOpen, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { ButtonLink } from "@/components/ui/button";

export function TarotNavButton({ href, kind, current, children }: {
  href: string;
  kind: "catalog" | "reading";
  current?: boolean;
  children: ReactNode;
}) {
  const Icon = kind === "catalog" ? BookOpen : Sparkles;

  return (
    <ButtonLink
      href={href}
      variant="hero"
      size="md"
      aria-current={current ? "page" : undefined}
      className="min-w-32 gap-2 border border-[#ffe0a0] bg-[#edc56e] text-[#2e1c09] shadow-md hover:bg-[#ffda8b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#edc56e] aria-[current=page]:ring-2 aria-[current=page]:ring-[#ad7830]"
    >
      <Icon size={17} aria-hidden />
      {children}
    </ButtonLink>
  );
}
