// A business and the names engines use for it and its competitors, read from the database.
// Aliases are matched whole-word in engine answers (see mentionService.js).
import { db } from '../db.js';

const asList = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

export async function trackedBrands(brandId) {
  const brand = await db().brand.findUnique({ where: { id: brandId }, include: { competitors: true } });
  if (!brand) return null;
  return [
    { id: brand.id, name: brand.shortName, isBrand: true, aliases: [...new Set([brand.name, brand.shortName, ...asList(brand.aliases)])] },
    ...brand.competitors.map((c) => ({ id: c.id, name: c.name, isBrand: false, aliases: [...new Set([c.name, ...asList(c.aliases)])] })),
  ];
}

// "South Mediterranean University" -> "SMU"; short names stay as they are.
export function shortNameFor(name) {
  if (name.length <= 18) return name;
  const letters = name.split(/\s+/).filter((w) => w.length > 2 || /^[A-Z]/.test(w)).map((w) => w[0].toUpperCase()).join('');
  return letters.length >= 2 ? letters.slice(0, 6) : name.slice(0, 18);
}

export function verifyRecord(brand) {
  return { type: 'TXT', host: brand.domain, altHost: `_geo-manager.${brand.domain}`, value: `geo-manager-verify=${brand.verifyToken}` };
}
