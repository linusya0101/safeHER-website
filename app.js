// SafeHer — map setup (Person 1)

// ---------- 1. The map, centered on Downtown Amherst ----------
const AMHERST_CENTER = [42.3756, -72.5196]; // Town Common area
const START_ZOOM = 16;                       // a few blocks across on a phone

const map = L.map('map', {
  zoomControl: false, // re-added at the bottom right, where a thumb can reach it
}).setView(AMHERST_CENTER, START_ZOOM);

L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

L.control.zoom({ position: 'bottomright' }).addTo(map);

// ---------- 2. Locations ----------
// Uses Lina's `locations` array from data.js once it exists.
// Until then these placeholders (approximate coordinates) keep the map testable.
// Each location needs at least: name, category, lat, lng.
const SAMPLE_LOCATIONS = [
  { id: 1, name: 'Amherst Town Common', category: 'park',    lat: 42.3735, lng: -72.5190 },
  { id: 2, name: 'Jones Library',       category: 'library', lat: 42.3760, lng: -72.5212 },
  { id: 3, name: 'Amherst Town Hall',   category: 'civic',   lat: 42.3753, lng: -72.5190 },
];

const places =
  typeof locations !== 'undefined' && Array.isArray(locations) && locations.length
    ? locations
    : SAMPLE_LOCATIONS;

// ---------- 3. Clickable (tappable) markers ----------
// Built with textContent rather than an HTML string, so a name or review
// containing "<" can't break the page or inject code.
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

// Kept in an array so filters and search can show/hide markers later
const markers = places.map((loc) => {
  const marker = L.marker([loc.lat, loc.lng], { title: loc.name, alt: loc.name })
    .addTo(map)
    .bindPopup(buildPopup(loc), {
      maxWidth: Math.min(280, window.innerWidth - 60), // never wider than the phone
      autoPanPadding: [20, 20],
    });
  marker.location = loc;
  return marker;
});

// ---------- 4. "Find me" button ----------
// Shows where the user is relative to the places. Browsers only allow this
// on https:// or localhost, and the user has to say yes to the prompt.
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
