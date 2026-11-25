export const QATAR_MUNICIPALITIES = [
  "Doha",
  "Al Rayyan",
  "Al Wakrah",
  "Al Daayen",
  "Al Khor",
  "Umm Salal",
  "Al Shahaniya",
  "Al Shamal",
] as const;

export type QatarMunicipality = (typeof QATAR_MUNICIPALITIES)[number];

const municipalityAliases = new Map<string, QatarMunicipality>([
  ["doha", "Doha"],
  ["ad dawhah", "Doha"],
  ["ad-dawhah", "Doha"],
  ["ad dawha", "Doha"],
  ["ad-dawha", "Doha"],
  ["ad-doha", "Doha"],
  ["doha municipality", "Doha"],
  ["al rayyan", "Al Rayyan"],
  ["ar rayyan", "Al Rayyan"],
  ["ar-rayyan", "Al Rayyan"],
  ["al-rayyan", "Al Rayyan"],
  ["rayyan", "Al Rayyan"],
  ["al rayyan municipality", "Al Rayyan"],
  ["al wakrah", "Al Wakrah"],
  ["al-wakrah", "Al Wakrah"],
  ["al wakra", "Al Wakrah"],
  ["al-wakra", "Al Wakrah"],
  ["wakrah", "Al Wakrah"],
  ["wakra", "Al Wakrah"],
  ["al wakrah municipality", "Al Wakrah"],
  ["al daayen", "Al Daayen"],
  ["al-daayen", "Al Daayen"],
  ["al dayyen", "Al Daayen"],
  ["al-dayyen", "Al Daayen"],
  ["az za'ayin", "Al Daayen"],
  ["lusail", "Al Daayen"],
  ["al daayen / lusail", "Al Daayen"],
  ["al daayen municipality", "Al Daayen"],
  ["al khor", "Al Khor"],
  ["al-khor", "Al Khor"],
  ["al khawr", "Al Khor"],
  ["al-khawr", "Al Khor"],
  ["khor", "Al Khor"],
  ["al khor and al thakhira", "Al Khor"],
  ["al khor municipality", "Al Khor"],
  ["umm salal", "Umm Salal"],
  ["umm-salal", "Umm Salal"],
  ["um salal", "Umm Salal"],
  ["um-salal", "Umm Salal"],
  ["umm salal municipality", "Umm Salal"],
  ["al shahaniya", "Al Shahaniya"],
  ["al-shahaniya", "Al Shahaniya"],
  ["ash shahaniyah", "Al Shahaniya"],
  ["ash-shahaniyah", "Al Shahaniya"],
  ["shahaniya", "Al Shahaniya"],
  ["al shahaniya municipality", "Al Shahaniya"],
  ["al shamal", "Al Shamal"],
  ["al-shamal", "Al Shamal"],
  ["madinat ash shamal", "Al Shamal"],
  ["madinat al shamal", "Al Shamal"],
  ["shamal", "Al Shamal"],
  ["al shamal municipality", "Al Shamal"],
]);

export const normalizeQatarMunicipality = (value?: string | null): QatarMunicipality | null => {
  if (!value || typeof value !== "string") return null;
  const cleaned = value.trim().toLowerCase();
  if (municipalityAliases.has(cleaned)) {
    return municipalityAliases.get(cleaned)!;
  }
  for (const [alias, canonical] of municipalityAliases.entries()) {
    if (cleaned.includes(alias) || alias.includes(cleaned)) {
      return canonical;
    }
  }
  return null;
};

export const isQatarCountry = (countryCode?: string | null, countryName?: string | null): boolean => {
  const code = (countryCode || "").trim().toUpperCase();
  const name = (countryName || "").trim().toLowerCase();

  if (code === "QA" || code === "QAT") return true;
  if (name === "qatar" || name === "state of qatar" || name === "dawlat qatar") return true;
  return false;
};
