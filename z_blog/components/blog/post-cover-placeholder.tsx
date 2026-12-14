import { cn } from "@/lib/utils";

export function PostCoverPlaceholder({ className }: { className?: string }) {
  return (
    <div className={cn("grid place-items-center bg-[var(--bg-soft)] text-sm text-[var(--text-soft)]", className)}>
      暂无图片
    </div>
  );
}
