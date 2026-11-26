// Tracked brands and the names engines use for them. Moves to the database with the Brand model.
// Aliases are matched whole-word and case-insensitively in engine answers.

const TRACKED = {
  smu: [
    { id: 'smu', name: 'SMU', isBrand: true, aliases: ['South Mediterranean University', 'Mediterranean School of Business', 'Mediterranean Institute of Technology', 'SMU', 'MSB', 'MedTech'] },
    { id: 'esprit', name: 'ESPRIT', isBrand: false, aliases: ['ESPRIT'] },
    { id: 'dauphine', name: 'Paris-Dauphine Tunis', isBrand: false, aliases: ['Paris-Dauphine Tunis', 'Dauphine Tunis', 'Paris Dauphine', 'Dauphine'] },
    { id: 'centrale', name: 'Université Centrale', isBrand: false, aliases: ['Université Centrale', 'Universite Centrale'] },
    { id: 'tbs', name: 'Tunis Business School', isBrand: false, aliases: ['Tunis Business School', 'TBS'] },
    { id: 'ihec', name: 'IHEC Carthage', isBrand: false, aliases: ['IHEC Carthage', 'IHEC'] },
  ],
};

export function trackedBrands(brandId) {
  return TRACKED[brandId] || null;
}
