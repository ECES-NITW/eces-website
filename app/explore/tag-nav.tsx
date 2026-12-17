import { EXPLORE_TAGS, tagHref } from "./tags";

export function TagNav({ activeSlug }: { activeSlug: string }) {
  return (
    <nav aria-label="Filter articles by topic" className="flex w-full flex-wrap justify-center gap-2">
      {EXPLORE_TAGS.map(tag => (
        <a
          key={tag.slug}
          href={tagHref(tag.slug)}
          aria-current={activeSlug === tag.slug ? "page" : undefined}
          className={`inline-flex min-h-11 items-center rounded-full border px-4 py-2 text-sm font-medium transition-colors ${activeSlug === tag.slug ? "border-[#90e2ff] bg-[#90e2ff] text-[#030812]" : "border-[#84c2f850] bg-[#071429] text-[#eef8ff] hover:border-[#90e2ff]"}`}
        >{tag.label}</a>
      ))}
    </nav>
  );
}
