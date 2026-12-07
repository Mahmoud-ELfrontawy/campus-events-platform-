import i18n from "../i18n";

export function localDateString(date = new Date()): string {
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 10);
}

export function formatDate(value: string, options: Intl.DateTimeFormatOptions = { dateStyle: "medium" }): string {
  if (!value) return "—";
  const date = new Date(`${value.slice(0, 10)}T12:00:00`);
  const locale = i18n.resolvedLanguage?.startsWith("ar") ? "ar-EG" : "en-US";
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString(locale, options);
}

export function formatDateTime(value: string): string {
  const date = new Date(value);
  const locale = i18n.resolvedLanguage?.startsWith("ar") ? "ar-EG" : "en-US";
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleString(locale, { dateStyle: "medium", timeStyle: "short" });
}
