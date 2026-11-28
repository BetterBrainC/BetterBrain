/**
 * Reads past PostgREST's silent 1,000-row cap.
 *
 * Supabase answers every select with at most `max-rows` (1,000) rows and says
 * nothing when it truncates. Even `.limit(5000)` or `.range(0, 4999)` comes back
 * with 1,000. Anything that must see the whole set (lists, tallies, stats,
 * exports) pages through it with `.range()` until it gets a short page.
 *
 * Every builder passed here MUST have a deterministic `.order()` that ends on a
 * unique column (usually `id`). Without one, Postgres may return pages in a
 * different order each time, so rows get duplicated or skipped across pages.
 */

/** PostgREST's default `max-rows`. A page this size means "there may be more". */
export const PAGE_SIZE = 1000;

/** Ids per `.in()` request. A longer list overflows the request URL. */
export const IN_CHUNK = 100;

type PageResult = { data: unknown; error: { code?: string; message: string } | null };

/** Result shaped like a supabase-js response, so call sites keep `const { data } = …`. */
export type FetchAllResult<T> = { data: T[]; error: PageResult["error"] };

/** A `.range()` past the last row returns PGRST103 (HTTP 416). That is an empty page, not a failure. */
function isRangeNotSatisfiable(error: PageResult["error"]): boolean {
  return error?.code === "PGRST103";
}

/**
 * Fetch every row of a query, one `PAGE_SIZE` window at a time.
 *
 * @param page builds the query for one window: `(from, to) => sb.from(…).select(…).order(…).order("id").range(from, to)`
 * @param maxRows optional safety cap, for a list that should stay bounded on purpose
 */
export async function fetchAll<T>(
  page: (from: number, to: number) => PromiseLike<PageResult>,
  maxRows = Number.POSITIVE_INFINITY,
): Promise<FetchAllResult<T>> {
  const out: T[] = [];
  for (let from = 0; from < maxRows; from += PAGE_SIZE) {
    const to = Math.min(from + PAGE_SIZE, maxRows) - 1;
    const { data, error } = await page(from, to);
    if (error) {
      if (isRangeNotSatisfiable(error)) break;
      return { data: out, error };
    }
    const batch = (Array.isArray(data) ? data : []) as T[];
    out.push(...batch);
    if (batch.length < to - from + 1) break;
  }
  return { data: out, error: null };
}

/**
 * `fetchAll` for a query filtered by a possibly long id list. The ids are split
 * into `IN_CHUNK`-sized groups, and each group is paged on its own.
 *
 * @param page builds one window for one group: `(ids, from, to) => sb.from(…).in("patient_id", ids).order("id").range(from, to)`
 */
export async function fetchAllIn<T>(
  ids: readonly string[],
  page: (ids: string[], from: number, to: number) => PromiseLike<PageResult>,
): Promise<FetchAllResult<T>> {
  const unique = [...new Set(ids)];
  const out: T[] = [];
  for (let i = 0; i < unique.length; i += IN_CHUNK) {
    const chunk = unique.slice(i, i + IN_CHUNK);
    const { data, error } = await fetchAll<T>((from, to) => page(chunk, from, to));
    out.push(...data);
    if (error) return { data: out, error };
  }
  return { data: out, error: null };
}
