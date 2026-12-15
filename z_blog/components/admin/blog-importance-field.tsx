import { maxBlogImportance } from "@/lib/blog-importance";

export function BlogImportanceField({ value, className }: { value?: number; className: string }) {
  return (
    <label className="space-y-2">
      <span>重要程度</span>
      <input type="number" name="importance" defaultValue={value ?? 0} min={0} max={maxBlogImportance}
        step={1} className={className} />
    </label>
  );
}
