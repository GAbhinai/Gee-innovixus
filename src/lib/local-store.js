import {
  starterProjects,
  starterServices,
  starterResearch,
  starterLearningOfferings,
  starterTestimonials,
  starterGalleryImages,
} from "../data/catalog-data.js";

function cloneItems(items) {
  return items.map((item) => structuredClone(item));
}

if (!global.__geeLocalStore) {
  global.__geeLocalStore = {
    projects: cloneItems(starterProjects),
    services: cloneItems(starterServices),
    research: cloneItems(starterResearch),
    learningOfferings: cloneItems(starterLearningOfferings),
    testimonials: cloneItems(starterTestimonials),
    gallery: cloneItems(starterGalleryImages),
    inquiries: [],
  };
}

export const localStore = global.__geeLocalStore;

function getNestedValue(obj, path) {
  return path.split(".").reduce((acc, part) => (acc ? acc[part] : undefined), obj);
}

export function sortAndPaginate(items, { sortBy = "createdAt", sortOrder = "desc", page = 1, limit = 12 }) {
  const direction = sortOrder === "asc" ? 1 : -1;
  const sorted = [...items].sort((a, b) => {
    const valA = getNestedValue(a, sortBy);
    const valB = getNestedValue(b, sortBy);
    if (typeof valA === "number" && typeof valB === "number") {
      return (valA - valB) * direction;
    }
    return String(valA ?? "").localeCompare(String(valB ?? "")) * direction;
  });

  const total = sorted.length;
  const start = (page - 1) * limit;
  const paginated = sorted.slice(start, start + limit);
  const totalPages = Math.ceil(total / limit);

  return {
    items: paginated,
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
}
