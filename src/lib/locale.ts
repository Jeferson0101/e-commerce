export type Locale = "pt-BR" | "en";

export const locales: Locale[] = ["pt-BR", "en"];
export const defaultLocale: Locale = "pt-BR";

export type LocalizedString = {
  "pt-BR": string;
  en?: string;
};

export function getLocalizedText(
  value: unknown,
  locale: Locale,
  fallbackLocale: Locale = "pt-BR",
): string {
  if (typeof value === "string") return value;
  if (value && typeof value === "object") {
    const record = value as Record<string, string>;
    return (
      record[locale] ??
      record[fallbackLocale] ??
      Object.values(record)[0] ??
      ""
    );
  }
  return "";
}

export function formatCurrency(
  amount: number | string,
  currency = "BRL",
  locale: Locale = "pt-BR",
): string {
  const value = typeof amount === "string" ? Number(amount) : amount;
  return new Intl.NumberFormat(locale === "pt-BR" ? "pt-BR" : "en-US", {
    style: "currency",
    currency,
  }).format(value);
}
