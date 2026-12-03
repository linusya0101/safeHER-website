// map setup
const AMHERST_CENTER = [42.3756, -72.5196];
const START_ZOOM = 16;

const map = L.map('map', {
  zoomControl: false, // added back bottom right
}).setView(AMHERST_CENTER, START_ZOOM);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

L.control.zoom({ position: 'bottomright' }).addTo(map);

// osm blocks map tiles when the page is opened as a file (no referer)
if (location.protocol === 'file:') {
  const note = document.createElement('div');
  note.className = 'file-warning';
  note.textContent = 'The map can\'t load when index.html is opened as a file. Open it with Live Server in VS Code instead (right-click index.html → "Open with Live Server").';
  document.body.append(note);
}

// sample places until data.js has `locations` (needs name, category, lat, lng)
const SAMPLE_LOCATIONS = [
  { id: 1, name: 'Amherst Town Common', category: 'park',    lat: 42.3735, lng: -72.5190 },
  { id: 2, name: 'Jones Library',       category: 'library', lat: 42.3760, lng: -72.5212 },
  { id: 3, name: 'Amherst Town Hall',   category: 'civic',   lat: 42.3753, lng: -72.5190 },
  { id: 4, name: 'Amherst Police Department', category: 'police', lat: 42.3755, lng: -72.5173 },
];

const places =
  typeof locations !== 'undefined' && Array.isArray(locations) && locations.length
    ? locations
    : SAMPLE_LOCATIONS;

// popup text uses textContent so names/reviews can't inject html
function buildPopup(loc) {
  const box = document.createElement('div');

  const name = document.createElement('strong');
  name.className = 'popup-name';
  name.textContent = loc.name;

  const category = document.createElement('span');
  category.className = 'popup-category';
  category.textContent = loc.category;

  box.append(name, category);
  return box;
}

// keep markers for filtering later
const markers = places.map((loc) => {
  const marker = L.marker([loc.lat, loc.lng], { title: loc.name, alt: loc.name })
    .addTo(map)
    .bindPopup(buildPopup(loc), {
      maxWidth: Math.min(280, window.innerWidth - 60),
      autoPanPadding: [20, 20],
    });
  marker.location = loc;
  return marker;
});

// find me button (only works on https or localhost)
const LocateControl = L.Control.extend({
  options: { position: 'bottomright' },
  onAdd() {
    const bar = L.DomUtil.create('div', 'leaflet-bar');
    const btn = L.DomUtil.create('button', 'locate-btn', bar);
    btn.type = 'button';
    btn.title = 'Show my location';
    btn.setAttribute('aria-label', 'Show my location');
    btn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>';

    L.DomEvent.disableClickPropagation(bar);
    L.DomEvent.on(btn, 'click', () => map.locate({ setView: true, maxZoom: 17 }));
    return bar;
  },
});
new LocateControl().addTo(map);

let youAreHere = null;
map.on('locationfound', (e) => {
  if (youAreHere) youAreHere.remove();
  youAreHere = L.circleMarker(e.latlng, {
    radius: 8,
    color: '#fff',
    weight: 3,
    fillColor: '#2a7de1',
    fillOpacity: 1,
  }).addTo(map);
});
map.on('locationerror', () => {
  alert("Couldn't get your location. Check that location access is allowed for this site.");
});
