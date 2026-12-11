import Link from "next/link";
import type { Post } from "@/lib/posts";

/** A short list of guides with descriptive anchors, used on hub pages (state, city, claims). */
export default function GuideList({ title, guides, className = "mt-8" }: { title: string; guides: Post[]; className?: string }) {
  if (guides.length === 0) return null;
  return (
    <section className={className}>
      <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      <ul className="mt-3 space-y-2">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link href={`/blog/${g.slug}`} className="text-sm font-medium text-forest underline underline-offset-2 hover:text-brand-800">{g.title}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
