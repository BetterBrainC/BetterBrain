import { describe, expect, it } from "vitest";
import { fetchAll, fetchAllIn, IN_CHUNK, PAGE_SIZE } from "./fetch-all";

/** A fake table behind a PostgREST-like endpoint that caps every response at PAGE_SIZE rows. */
function fakeTable(total: number) {
  const all = Array.from({ length: total }, (_, i) => ({ id: i }));
  const calls: [number, number][] = [];
  const page = async (from: number, to: number) => {
    calls.push([from, to]);
    if (from >= total && total > 0) return { data: null, error: { code: "PGRST103", message: "416" } };
    return { data: all.slice(from, Math.min(to + 1, from + PAGE_SIZE)), error: null };
  };
  return { page, calls };
}

describe("fetchAll", () => {
  it("returns every row past the 1,000-row cap", async () => {
    const t = fakeTable(2500);
    const { data, error } = await fetchAll<{ id: number }>(t.page);
    expect(error).toBeNull();
    expect(data).toHaveLength(2500);
    expect(new Set(data.map((r) => r.id)).size).toBe(2500);
    expect(t.calls).toEqual([[0, 999], [1000, 1999], [2000, 2999]]);
  });

  it("treats a page past the end (PGRST103) as the end, not an error", async () => {
    const t = fakeTable(2000);
    const { data, error } = await fetchAll<{ id: number }>(t.page);
    expect(error).toBeNull();
    expect(data).toHaveLength(2000);
  });

  it("stops at one request for a small table", async () => {
    const t = fakeTable(3);
    const { data } = await fetchAll<{ id: number }>(t.page);
    expect(data).toHaveLength(3);
    expect(t.calls).toHaveLength(1);
  });

  it("honours a maxRows cap", async () => {
    const t = fakeTable(5000);
    const { data } = await fetchAll<{ id: number }>(t.page, 1500);
    expect(data).toHaveLength(1500);
    expect(t.calls).toEqual([[0, 999], [1000, 1499]]);
  });

  it("returns the error and the rows read before it", async () => {
    let n = 0;
    const { data, error } = await fetchAll<number>(async () => {
      n += 1;
      return n === 1
        ? { data: Array(PAGE_SIZE).fill(1), error: null }
        : { data: null, error: { message: "boom" } };
    });
    expect(data).toHaveLength(PAGE_SIZE);
    expect(error?.message).toBe("boom");
  });
});

describe("fetchAllIn", () => {
  it("splits a long id list into chunks and de-duplicates ids", async () => {
    const ids = Array.from({ length: IN_CHUNK * 2 + 5 }, (_, i) => `p${i}`);
    const seen: number[] = [];
    const { data } = await fetchAllIn<string>([...ids, ...ids], async (chunk) => {
      seen.push(chunk.length);
      return { data: chunk, error: null };
    });
    expect(seen).toEqual([IN_CHUNK, IN_CHUNK, 5]);
    expect(data).toEqual(ids);
  });

  it("makes no request for an empty list", async () => {
    let called = false;
    const { data } = await fetchAllIn<string>([], async () => {
      called = true;
      return { data: [], error: null };
    });
    expect(called).toBe(false);
    expect(data).toEqual([]);
  });
});
