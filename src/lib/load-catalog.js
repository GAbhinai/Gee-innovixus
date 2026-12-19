// The project and service filters operate on the full public catalog.
export async function loadCatalog(kind, signal) {
  const items = [];
  let page = 1;
  let totalPages;
  do {
    const response = await fetch(`/api/${kind}?limit=100&page=${page}`, {
      cache: "no-store",
      signal,
    });
    if (!response.ok) throw new Error("Catalog request failed.");
    const data = await response.json();
    if (!Array.isArray(data[kind])) throw new Error("Invalid catalog response.");
    items.push(...data[kind]);
    totalPages = data.totalPages;
    page++;
  } while (page <= totalPages);
  return items;
}
