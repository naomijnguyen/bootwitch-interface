/**
 * Keyword search behind the terminal's `search` command. Kept free of browser
 * APIs so it runs unchanged in Node tests. The backend repo
 * (cloudflare-worker-assistant) keeps its own copy for retrieval; the two
 * copies are maintained separately.
 *
 * This is plain weighted substring counting, not semantic search: fast,
 * deterministic, and easy to reason about for a small fixed document set.
 */

// The minimal document shape the scorer needs. PortfolioDocument satisfies it.
export type SearchableDocument = {
  title: string;
  summary: string;
  tags: string[];
  categoryId: string;
  content: string;
};

// Lets each caller decide how category IDs map to searchable text. The UI uses
// display names; tests just pass the ID through.
export type SearchCategoryLookup = {
  getCategoryName: (categoryId: string) => string;
  getCategorySlug: (categoryId: string) => string;
};

// Words too common to signal intent. "project" and "shows" are here because
// almost every portfolio question contains them. "project" is still detected
// separately in scoreSearchDocument (see `wantsProject`).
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

/**
 * Lowercase, split on anything that isn't a-z/0-9, and drop single characters
 * and stopwords. An empty result means "nothing worth searching for".
 */
export function tokenizeSearchQuery(query: string) {
  return query
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1 && !stopwords.has(token));
}

/**
 * Relevance score for one document; 0 means no match.
 *
 * For each query token, count its occurrences in each field and weight them:
 *   title x8, tags x7, category x5, summary x4, body x1 (capped at 5 hits)
 * Short, curated fields count most. Body hits are capped so a long document
 * can't win just by repeating a word.
 *
 * Note: occurrences are substring matches, so "search" also matches "research".
 */
export function scoreSearchDocument(
  document: SearchableDocument,
  query: string,
  categories: SearchCategoryLookup,
) {
  const originalQuery = query.toLowerCase();
  // "project"/"repo"/etc. are stripped as stopwords (or too generic to score), but
  // they still signal intent. Use them to boost project documents instead.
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

  // `text.split(token).length - 1` counts non-overlapping occurrences of token in text.
  return tokens.reduce((sum, token) => {
    const titleHits = title.split(token).length - 1;
    const tagHits = tags.split(token).length - 1;
    const categoryHits = category.split(token).length - 1;
    const summaryHits = summary.split(token).length - 1;
    const contentHits = content.split(token).length - 1;
    return sum + titleHits * 8 + tagHits * 7 + categoryHits * 5 + summaryHits * 4 + Math.min(contentHits, 5);
  // Starting value: the +12 project boost. A stopword-only query already
  // returned 0 above, but if any token survives, project documents get the
  // boost even when that token matches nothing (e.g. "project xyz" lists all projects).
  }, wantsProject && document.categoryId === "projects" ? 12 : 0);
}
