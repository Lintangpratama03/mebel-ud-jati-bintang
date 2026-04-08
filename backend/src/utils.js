export function slugify(value = "") {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function ok(res, data, message = "OK") {
  res.json({ message, data });
}

export function fail(res, status, message) {
  res.status(status).json({ message });
}
