// Small, framework-free helpers shared by every module.

export const $ = (id) => document.getElementById(id);

/** Persian/Arabic-Indic digits -> Latin, so typed numbers parse whatever keyboard was used. */
export const latinDigits = (s) =>
  String(s == null ? "" : s)
    .replace(/[۰-۹]/g, (d) => d.charCodeAt(0) - 0x06f0)
    .replace(/[٠-٩]/g, (d) => d.charCodeAt(0) - 0x0660);

/** Create an element with an optional class and text (textContent, so no HTML injection). */
export function el(tag, cls, text) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text != null) node.textContent = text;
  return node;
}

/** Round to an integer and clamp to 0..max. Non-numbers become 0. */
export const num = (v, max) => Math.min(max, Math.max(0, Math.round(Number(v)) || 0));

/** Coerce to string and cut to max characters. */
export const str = (v, max) => String(v == null ? "" : v).slice(0, max);

const pad = (n) => String(n).padStart(2, "0");

/** Date -> "YYYY-MM-DD" in local time. */
export const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** "YYYY-MM-DD" -> Date at local midnight. */
export const parse = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const isValidDate = (s) =>
  typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s) && iso(parse(s)) === s;

/** Date that is n days after the ISO date string s. */
export const addDays = (s, n) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return d;
};

/** Whole days from ISO date a to ISO date b (negative if b is earlier). */
export const dayDiff = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);

/** Offer a text blob as a file download. */
export function download(name, text, type) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = el("a");
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
