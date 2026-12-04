import { calculateSafety } from './unsafe.js';
import { getTimePeriod, updateTimePeriod } from './time.js';

// map setup
const map = L.map('map', { zoomControl: false }).setView([42.3756, -72.5196], 16);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);
L.control.zoom({ position: 'bottomright' }).addTo(map);

// safe places: staffed 24/7. hours is '24/7' or { 0: [9, 17], ... } (day 0 = Sunday, 24h clock)
const SAFE_PLACES = [
  { id: 101, name: 'Amherst Police Department', category: 'Police', lat: 42.3755, lng: -72.5173, hours: '24/7' },
  { id: 102, name: 'Amherst Fire Department (Central Station)', category: 'Fire station', lat: 42.3767, lng: -72.5204, hours: '24/7' },
  { id: 103, name: 'UMass Police Department', category: 'Police', lat: 42.3979, lng: -72.5150, hours: '24/7' },
];

function isOpenNow(place) {
  if (place.hours === '24/7') return true;
  const now = new Date();
  const today = place.hours && place.hours[now.getDay()];
  const hour = now.getHours() + now.getMinutes() / 60;
  return !!today && hour >= today[0] && hour < today[1];
}

const places = [...(typeof locations !== 'undefined' ? locations : []), ...SAFE_PLACES];

// pins are divs so time.js can color them by safety
const pin = (safe) => L.divIcon({
  className: safe ? 'pin pin-safe' : 'pin',
  html: '<span></span>',
  iconSize: [26, 26],
  iconAnchor: [13, 31],
  popupAnchor: [0, -28],
});

const markers = places.map((loc) => {
  const marker = L.marker([loc.lat, loc.lng], { icon: pin(!!loc.hours) }).addTo(map);
  marker.getElement().dataset.locationId = loc.id;
  marker.location = loc;
  marker.bindPopup(() => popup(marker));
  return marker;
});
updateTimePeriod(); // color pins now that they exist

function popup(marker) {
  const loc = marker.location;
  const safety = calculateSafety(loc.id, getTimePeriod());
  const box = document.createElement('div');
  const line = (text, cls) => {
    const el = document.createElement('div');
    el.className = cls;
    el.textContent = text;
    box.append(el);
  };
  if (marker.note) line(marker.note, 'popup-note');
  line(loc.name, 'popup-name');
  line(loc.category, 'popup-category');
  if (loc.hours) line(isOpenNow(loc) ? 'Open now' : 'Closed now', 'popup-open');
  else line(safety.reviewCount ? `${getTimePeriod()}: ${safety.status} (${safety.reviewCount} reviews)` : 'No reviews yet', 'popup-safety');
  return box;
}

// I feel unsafe: zoom to the nearest safe place that's open right now
let youAreHere;
document.getElementById('unsafe-btn').addEventListener('click', () => {
  const open = markers.filter((m) => m.location.hours && isOpenNow(m.location));
  if (!open.length) return alert('No safe places are open right now. Call 911 if you are in danger.');

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const here = L.latLng(pos.coords.latitude, pos.coords.longitude);
      const nearest = open.reduce((a, b) =>
        here.distanceTo(a.getLatLng()) < here.distanceTo(b.getLatLng()) ? a : b
      );
      const mins = Math.max(1, Math.round(here.distanceTo(nearest.getLatLng()) / 80)); // ~80m per min

      if (youAreHere) youAreHere.remove();
      youAreHere = L.circleMarker(here, { radius: 8, color: '#fff', weight: 3, fillColor: '#e83e8c', fillOpacity: 1 }).addTo(map);
      map.fitBounds(L.latLngBounds(here, nearest.getLatLng()), { padding: [80, 80], maxZoom: 17, animate: false });

      nearest.note = `Nearest safe spot · about ${mins} min walk`;
      nearest.openPopup();
      nearest.once('popupclose', () => (nearest.note = null));
    },
    () => alert("Couldn't get your location. Allow location access and try again."),
    { enableHighAccuracy: true, timeout: 10000 }
  );
});
