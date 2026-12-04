import aliases from '../content/term-aliases.json';
const redirects: Record<string, string> = aliases;
export const canonicalTermSlug = (slug: string) => Object.hasOwn(redirects, slug) ? redirects[slug] : slug;
export const termPath = (slug: string) => `/term/${encodeURIComponent(canonicalTermSlug(slug))}`;
export function canonicalTerms<T extends { slug: string }>(terms: T[], currentSlug?: string): T[] {
  const seen = new Set(currentSlug ? [canonicalTermSlug(currentSlug)] : []);
  return terms.flatMap(term => {
    const slug = canonicalTermSlug(term.slug);
    if (seen.has(slug)) return [];
    seen.add(slug);
    return [{ ...term, slug }];
  });
}
