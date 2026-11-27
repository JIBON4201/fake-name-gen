export const SUPPORTED_COUNTRIES = [
  "United States",
  "United Kingdom",
  "Canada",
  "Australia",
  "Bangladesh",
  "India",
  "Germany",
  "France",
  "Italy",
  "Spain",
  "Japan",
  "South Korea",
  "Brazil",
  "Mexico",
  "Netherlands",
  "Sweden",
  "Norway",
  "Denmark",
  "Ireland",
  "New Zealand",
  "Pakistan",
  "Philippines",
  "Indonesia",
  "Nigeria",
  "South Africa",
] as const;

export type SupportedCountry = (typeof SUPPORTED_COUNTRIES)[number];

export const GENDERS = ["any", "male", "female"] as const;

export type Gender = (typeof GENDERS)[number];

export const MIN_QUANTITY = 1;
export const MAX_QUANTITY = 50;
