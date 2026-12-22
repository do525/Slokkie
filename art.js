'use strict';
const paths = {
  infinity:'<path d="M12 12C9 7 7 7 6 7a5 5 0 0 0 0 10c2 0 4-2 6-5s4-5 6-5a5 5 0 0 1 0 10c-2 0-4-2-6-5Z"/>',
  sound:'<path d="M11 4 5 9H2v6h3l6 5V4Zm4 5a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  muted:'<path d="M11 4 5 9H2v6h3l6 5V4Zm5 5 6 6m0-6-6 6"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.8 2.8 0 0 1 5.5.4c0 2.5-2.8 2.2-2.8 4.1M12 17v.1"/>',
  plus:'<path d="M12 4v16M4 12h16"/>',
  join:'<path d="M14 4h5q2 0 2 2v12q0 2-2 2h-5M3 12h12m-5-5 5 5-5 5"/>',
  arrow:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  left:'<path d="m15 6-6 6 6 6"/>',
  right:'<path d="m9 6 6 6-6 6"/>',
  phone:'<rect x="5.5" y="2" width="13" height="20" rx="3"/><path d="M11 18.5h2"/>',
  people:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-1a7 5 0 0 1 14 0v1M16 5q6 3.5 0 6.5m2 3q4 1 4 5"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  bolt:'<path fill="currentColor" stroke="none" d="M11 1H22L14 10h6L5 24l4-10H3Z"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5a2 2 0 0 0-2-2H5Q3 3 3 5v8q0 2 2 2"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  trophy:'<path d="M6 3h12v5c0 10-12 10-12 0V3ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 4v4m-5 1h10"/>',
  out:'<path d="M10 4H5q-2 0-2 2v12q0 2 2 2h5m-1-8h12m-5-5 5 5-5 5"/>',
  shuffle:'<path d="M2 6h2c7 0 8 12 14 12h4m-3 3 3-3-3-3M2 18h2q3 0 5-3m6-7q1-2 3-2h4m-3-3 3 3-3 3"/>',
  up:'<path d="M12 20V4m-7 7 7-7 7 7"/>',
  down:'<path d="M12 4v16m-7-7 7 7 7-7"/>',
  heart:'<path d="M12 21 3 12C-2 4 7 1 12 7c5-6 14-3 9 5Z"/>',
  more:'<path d="M5 12h.1m6.9 0h.1m6.9 0h.1" stroke-width="4"/>',
  next:'<path d="m7 17 10-10H8m9 0v9"/>'
};
function icon(key, size = 22) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${paths[key]}</svg>`;
}
