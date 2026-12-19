import test from "node:test";
import assert from "node:assert/strict";
import { loadCatalog } from "../src/lib/load-catalog.js";

test("catalog filters can access every page in order", async t => {
  const { signal } = new AbortController();
  let page = 0;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    page++;
    assert.equal(url, "/api/projects?limit=100&page=" + page);
    assert.equal(options.signal, signal);
    return Response.json({ projects: [{ id: page }], totalPages: 2 });
  });
  assert.deepEqual(await loadCatalog("projects", signal), [{ id: 1 }, { id: 2 }]);
});

test("a failed page does not silently produce partial search results", async t => {
  t.mock.method(globalThis, "fetch", async url => url.endsWith("page=1")
    ? Response.json({ services: [{ id: 1 }], totalPages: 2 })
    : new Response(null, { status: 503 }));
  await assert.rejects(loadCatalog("services"), /Catalog request failed/);
});
