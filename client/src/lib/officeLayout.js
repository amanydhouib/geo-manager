// Where everything sits in the 3D office, and where the camera goes for each station.
// Units are metres. The room spans x -7..8, z -5..6; the floor is y = 0.
// Each station is one module: an object in the room you fly to, plus the panel it opens.

export const HOME_VIEW = { position: [8.2, 4.6, 9.2], target: [-0.9, 1.2, -1.2] };
export const INTRO_VIEW = { position: [12.5, 7.5, 15], target: [-0.9, 1.2, -1.2] };

export const STATIONS = [
  {
    id: 'briefing',
    label: 'Table',
    title: 'Weekly briefing',
    place: 'the briefing table',
    hotspot: [0, 1.25, 0.3],
    view: { position: [2.9, 4.0, 4.3], target: [0, 0.95, 0.2] },
  },
  {
    id: 'actions',
    label: 'Whiteboard',
    title: 'Action plan',
    place: 'the whiteboard',
    hotspot: [4.6, 2.5, -2.6],
    view: { position: [2.9, 1.9, 0.6], target: [4.6, 1.65, -2.6] },
  },
  {
    id: 'visibility',
    label: 'TV',
    title: 'Visibility',
    place: 'the TV',
    hotspot: [-1.8, 3.25, -4.9],
    view: { position: [-1.8, 2.4, -1.4], target: [-1.8, 2.4, -4.95] },
  },
  {
    id: 'sources',
    label: 'Pegboard',
    title: 'Sources',
    place: 'the pegboard',
    hotspot: [2.2, 3.0, -4.9],
    view: { position: [2.2, 2.1, -1.8], target: [2.2, 2.1, -4.95] },
  },
  {
    id: 'progress',
    label: 'Calendar',
    title: 'Progress',
    place: 'the calendar',
    hotspot: [-4.6, 3.05, -4.9],
    view: { position: [-4.6, 2.25, -2.2], target: [-4.6, 2.25, -4.95] },
  },
  {
    id: 'prompts',
    label: 'Phone booth',
    title: 'Ask the engines',
    place: 'the phone booth',
    hotspot: [-5.7, 2.75, -3.6],
    view: { position: [-2.5, 1.9, -2.2], target: [-5.8, 1.3, -3.6] },
  },
  {
    id: 'competitors',
    label: 'Lounge',
    title: 'Competitors',
    place: 'the lounge',
    hotspot: [-6.4, 3.1, 2.4],
    view: { position: [-2.9, 2.2, 2.6], target: [-6.9, 1.9, 2.4] },
  },
];

// One station by id ("briefing", "actions"...).
export function stationById(id) {
  return STATIONS.find((s) => s.id === id);
}

// A station asked for in the address (?station=prompts), e.g. from the public website's folders.
export function requestedStation() {
  const id = new URLSearchParams(window.location.search).get('station');
  return id && STATIONS.some((s) => s.id === id) ? id : null;
}
