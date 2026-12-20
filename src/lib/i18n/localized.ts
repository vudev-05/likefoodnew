/**
 * LIKEFOOD - Vietnamese Specialty Marketplace
 * Small helpers for picking the localized value of DB content.
 */

/**
 * Returns the English value when language is "en" and it is non-empty,
 * otherwise the Vietnamese value.
 */
export function pickLang<T extends string | null | undefined>(
  vi: T,
  en: string | null | undefined,
  language: string
): T | string {
  if (language === "en" && typeof en === "string" && en.trim() !== "") {
    return en;
  }
  return vi;
}

/**
 * Pick a localized field from an object that has `field` and `fieldEn` columns,
 * e.g. pickField(product, "name", language) -> product.nameEn | product.name
 */
export function pickField(
  obj: Record<string, unknown> | null | undefined,
  field: string,
  language: string
): string {
  if (!obj) return "";
  const vi = obj[field];
  const en = obj[`${field}En`];
  if (language === "en" && typeof en === "string" && en.trim() !== "") {
    return en;
  }
  return typeof vi === "string" ? vi : vi == null ? "" : String(vi);
}

/** Locale string for Intl formatting. */
export function localeOf(language: string): string {
  return language === "en" ? "en-US" : "vi-VN";
}
