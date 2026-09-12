export type SearchableDocument = {
  title: string;
  summary: string;
  tags: string[];
  categoryId: string;
  content: string;
};

export type SearchCategoryLookup = {
  getCategoryName: (categoryId: string) => string;
  getCategorySlug: (categoryId: string) => string;
};

const stopwords = new Set([
  "a",
  "an",
  "and",
  "about",
  "for",
  "in",
  "is",
  "it",
  "of",
  "on",
  "or",
  "project",
  "shows",
  "the",
  "to",
  "what",
  "which",
  "with",
]);

export function tokenizeSearchQuery(query: string) {
  return query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1 && !stopwords.has(token));
}

export function scoreSearchDocument(
  document: SearchableDocument,
  query: string,
  categories: SearchCategoryLookup,
) {
  const originalQuery = query.toLowerCase();
  const wantsProject = /\b(project|repo|artifact|portfolio)\b/.test(originalQuery);
  const tokens = tokenizeSearchQuery(query);

  if (tokens.length === 0) return 0;

  const title = document.title.toLowerCase();
  const summary = document.summary.toLowerCase();
  const tags = document.tags.join(" ").toLowerCase();
  const category = `${categories.getCategoryName(document.categoryId)} ${categories.getCategorySlug(
    document.categoryId,
  )}`.toLowerCase();
  const content = document.content.toLowerCase();

  return tokens.reduce((sum, token) => {
    const titleHits = title.split(token).length - 1;
    const tagHits = tags.split(token).length - 1;
    const categoryHits = category.split(token).length - 1;
    const summaryHits = summary.split(token).length - 1;
    const contentHits = content.split(token).length - 1;
    return sum + titleHits * 8 + tagHits * 7 + categoryHits * 5 + summaryHits * 4 + Math.min(contentHits, 5);
  }, wantsProject && document.categoryId === "projects" ? 12 : 0);
}
