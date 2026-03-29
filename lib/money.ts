/**
 * Orqa - Professional Edition
 * Orqa is an open-source, multi-page budgeting web app built with Next.js, PostgreSQL, and Prisma.
 * Version: 1.0.0
 * Kenneth D'silva (Modracx), Copyright (c) March 2026
 * Licensed under the MIT License – https://opensource.org/licenses/MIT
 */
export function formatCurrency(
  value: number,
  currency = "USD",
  locale = "en-US",
) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(value);
}

export function toNumber(value: string | number) {
  return Number(value);
}
