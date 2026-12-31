export function escapeRegex(value = "") {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function sanitizeString(value) {
  if (typeof value !== "string") return value;
  return value.replace(/[<>]/g, "").trim();
}

export function stripMongoOperators(obj) {
  if (obj === null || typeof obj !== "object") return obj;
  if (Array.isArray(obj)) {
    return obj.map((item) => stripMongoOperators(item));
  }
  const clean = {};
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith("$") || key.includes(".")) continue;
    clean[key] = stripMongoOperators(val);
  }
  return clean;
}
