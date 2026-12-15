// Room palettes for the 3D office. three.js cannot read CSS variables, so each palette lists its
// material colours and lights here; the matching UI colours live in tokens.css under
// [data-palette="<id>"]. Keep the two in step when adding a palette. `mushroom` is the lacquer of
// the mid-century lamps (lib/officeFurniture.js); the design classics keep their own materials.

export const DEFAULT_PALETTE = 'night';

export const PALETTES = {
  sidi: {
    id: 'sidi',
    label: 'Sidi Bou Said',
    background: '#e6eff7',
    lights: { sky: '#f6faff', ground: '#9a8f80', hemi: 1.15, sun: '#fff6e6', sunIntensity: 2.6, lamp: '#fff0d8', lampIntensity: 5, exposure: 1.02 },
    accent: '#1f4fb5',
    materials: {
      floor: '#d99c79', wall: '#f7f5f0', brick: '#f3f0e9', mortar: '#e2ddd2', oak: '#c9a47a', oakDark: '#9c7a52',
      beam: '#f4f1ea', steel: '#1f4fb5', black: '#14233f', frame: '#1f4fb5', cream: '#fbf8f1', lampGlow: '#fff2dc', lampIntensity: 0.45,
      terracotta: '#c65a3a', sage: '#7f9c86', leaf: '#3f7a3a', pot: '#f4f1ea', booth: '#1f4fb5', glass: '#cfe3fb',
      mushroom: '#c8452f', rug: '#2c5fc8', paper: '#ffffff', sign: '#f7f5f0', signText: '#1f4fb5',
      skyTop: '#3d93e0', skyBottom: '#cfe8fb', cloud: 'rgba(255,255,255,0.9)',
      pegboard: '#f1ede4', pegCards: ['#1f4fb5', '#c65a3a', '#7aa6e8', '#14233f'],
    },
  },
  night: {
    id: 'night',
    label: 'Night shift',
    background: '#0a111c',
    lights: { sky: '#6a83b8', ground: '#1b2230', hemi: 1.6, sun: '#a9c0ff', sunIntensity: 2.0, lamp: '#ffb86b', lampIntensity: 16, exposure: 1.2 },
    accent: '#2bd9c5',
    materials: {
      floor: '#2e3542', wall: '#2a3446', brick: '#3a4559', mortar: '#1d2430', oak: '#6b4a32', oakDark: '#3e2b1e',
      beam: '#121822', steel: '#5b6370', black: '#0b0e13', frame: '#0b0e13', cream: '#fff1d6', lampGlow: '#ffb86b', lampIntensity: 1.4,
      terracotta: '#2f4a73', sage: '#3f6b5a', leaf: '#35694f', pot: '#38404d', booth: '#14405f', glass: '#2bd9c5',
      mushroom: '#ff8a65', rug: '#1d3049', paper: '#e9eef2', sign: '#071019', signText: '#2bd9c5',
      skyTop: '#060c1c', skyBottom: '#1c3358', cloud: 'rgba(160,190,255,0.18)',
      pegboard: '#2a2f3a', pegCards: ['#2bd9c5', '#ff8a65', '#ffb86b', '#5b7bb5'],
    },
  },
  nordic: {
    id: 'nordic',
    label: 'Nordic studio',
    background: '#e4e7e3',
    lights: { sky: '#f4f7f6', ground: '#8e938e', hemi: 1.1, sun: '#fffaf2', sunIntensity: 2.4, lamp: '#fff3e2', lampIntensity: 6, exposure: 1.0 },
    accent: '#1f7a4d',
    materials: {
      floor: '#d8c8aa', wall: '#eef0ec', brick: '#e9e7e2', mortar: '#d3d0c9', oak: '#e0cfae', oakDark: '#b49d79',
      beam: '#e8e5de', steel: '#26292c', black: '#161718', frame: '#161718', cream: '#f6f6f3', lampGlow: '#fff6e8', lampIntensity: 0.55,
      terracotta: '#8f9893', sage: '#7f9c86', leaf: '#3c7a52', pot: '#f1f0ec', booth: '#1f7a4d', glass: '#d6ebe2',
      mushroom: '#1f7a4d', rug: '#c9cfc8', paper: '#ffffff', sign: '#161718', signText: '#ffffff',
      skyTop: '#7cc0ea', skyBottom: '#d9eef7', cloud: 'rgba(255,255,255,0.85)',
      pegboard: '#ece9e2', pegCards: ['#1f7a4d', '#26292c', '#c9cfc8', '#7f9c86'],
    },
  },
  warm: {
    id: 'warm',
    label: 'Warm loft',
    background: '#e9dfcf',
    lights: { sky: '#fff3df', ground: '#7a6a55', hemi: 1.1, sun: '#fff1d6', sunIntensity: 2.4, lamp: '#ffd9a0', lampIntensity: 6, exposure: 1.05 },
    accent: '#f5b52e',
    materials: {
      floor: '#cdbfa9', wall: '#efe6d6', brick: '#a5553a', mortar: '#d8c6ad', oak: '#c99a62', oakDark: '#8f6237',
      beam: '#6f4a2b', steel: '#8d9399', black: '#1d2023', frame: '#1d2023', cream: '#f4ead2', lampGlow: '#ffe6b0', lampIntensity: 0.55,
      terracotta: '#c8553d', sage: '#6f8f5a', leaf: '#3f7a3a', pot: '#d9cbb3', booth: '#2f6b55', glass: '#bfe3f2',
      mushroom: '#b8322a', rug: '#2e4a5c', paper: '#fffdf6', sign: '#122a22', signText: '#f5b52e',
      skyTop: '#7cc0ea', skyBottom: '#d9eef7', cloud: 'rgba(255,255,255,0.85)',
      pegboard: '#e9dcc4', pegCards: ['#c8553d', '#2f6b55', '#f5b52e', '#2e4a5c'],
    },
  },
};

// A palette by id, or the default (Night shift) when the id is unknown.
export function paletteById(id) {
  return PALETTES[id] || PALETTES[DEFAULT_PALETTE];
}
