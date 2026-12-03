// I feel unsafe button: call 911, share location, nearest safe place
// uses map, places and markers from app.js

// TODO: add Amherst PD non-emergency number once we confirm it
const UNSAFE_CONTACTS = [
  { label: 'Call 911', number: '911', urgent: true },
  // { label: 'Amherst Police (non-emergency)', number: '413-XXX-XXXX' },
];

// categories that count as safe places (or safePlace: true in data.js)
const SAFE_CATEGORIES = ['police', 'hospital', 'fire station'];

(function setUpUnsafeButton() {
  const openBtn = document.getElementById('unsafe-btn');
  const panel = document.getElementById('unsafe-panel');
  if (!openBtn || !panel) return;

  const contactsBox = panel.querySelector('[data-unsafe-contacts]');
  const shareBtn = panel.querySelector('[data-unsafe-share]');
  const nearestBtn = panel.querySelector('[data-unsafe-nearest]');
  const closeBtn = panel.querySelector('[data-unsafe-close]');
  const status = panel.querySelector('[data-unsafe-status]');

  UNSAFE_CONTACTS.forEach((c) => {
    const a = document.createElement('a');
    a.href = 'tel:' + c.number.replace(/[^\d+]/g, '');
    a.className = 'unsafe-action' + (c.urgent ? ' unsafe-action--urgent' : '');
    a.textContent = c.label;
    contactsBox.append(a);
  });

  openBtn.addEventListener('click', () => {
    setStatus('');
    panel.showModal();
  });
  closeBtn.addEventListener('click', () => panel.close());
  // close when tapping outside
  panel.addEventListener('click', (e) => {
    if (e.target === panel) panel.close();
  });

  shareBtn.addEventListener('click', shareLocation);
  nearestBtn.addEventListener('click', showNearestSafePlace);

  async function shareLocation() {
    setStatus('Getting your location…');
    let pos;
    try {
      pos = await getPosition();
    } catch (err) {
      return setStatus(locationErrorText(err));
    }

    const { latitude: lat, longitude: lng } = pos.coords;
    const link = `https://www.google.com/maps/search/?api=1&query=${lat.toFixed(6)},${lng.toFixed(6)}`;
    const message = `I don't feel safe. This is where I am right now: ${link}`;

    // use the phone's share menu if there is one
    if (navigator.share) {
      try {
        await navigator.share({ title: 'My location', text: message });
        return setStatus('Location shared.');
      } catch (err) {
        if (err.name === 'AbortError') return setStatus('');
      }
    }
    // otherwise copy it / text it
    try {
      await navigator.clipboard.writeText(message);
      setStatus('Location copied — paste it to someone you trust.', smsLink(message));
    } catch {
      setStatus('Send this link to someone you trust:', smsLink(message), link);
    }
  }

  async function showNearestSafePlace() {
    const safePlaces = places.filter(
      (p) => p.safePlace === true || SAFE_CATEGORIES.includes(String(p.category).toLowerCase())
    );
    if (!safePlaces.length) return setStatus('No safe places are on the map yet.');

    setStatus('Getting your location…');
    let pos;
    try {
      pos = await getPosition();
    } catch (err) {
      return setStatus(locationErrorText(err));
    }

    const here = L.latLng(pos.coords.latitude, pos.coords.longitude);
    let nearest = null;
    let best = Infinity;
    safePlaces.forEach((p) => {
      const d = here.distanceTo([p.lat, p.lng]);
      if (d < best) {
        best = d;
        nearest = p;
      }
    });

    panel.close();
    map.flyToBounds(L.latLngBounds([here, [nearest.lat, nearest.lng]]), {
      padding: [60, 60],
      maxZoom: 17,
    });
    const marker = markers.find((m) => m.location === nearest);
    if (marker) map.once('moveend', () => marker.openPopup());

    const dir = `https://www.google.com/maps/dir/?api=1&origin=${here.lat},${here.lng}&destination=${nearest.lat},${nearest.lng}&travelmode=walking`;
    showNearestBanner(nearest.name, best, dir);
  }

  function getPosition() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) return reject({ code: 'unsupported' });
      navigator.geolocation.getCurrentPosition(resolve, reject, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 30000,
      });
    });
  }

  function locationErrorText(err) {
    if (err && err.code === 1) return 'Location is blocked. Allow location for this site in your browser settings.';
    if (err && err.code === 'unsupported') return "This browser can't share your location.";
    return "Couldn't get your location. Try again, or call 911 if you're in danger.";
  }

  function smsLink(message) {
    const a = document.createElement('a');
    a.href = 'sms:?&body=' + encodeURIComponent(message);
    a.textContent = 'Send as a text message';
    return a;
  }

  function setStatus(text, ...links) {
    status.textContent = text;
    links.forEach((l) => {
      if (typeof l === 'string') {
        const a = document.createElement('a');
        a.href = l;
        a.target = '_blank';
        a.rel = 'noopener';
        a.textContent = l;
        l = a;
      }
      status.append(document.createElement('br'), l);
    });
  }

  function showNearestBanner(name, meters, directionsUrl) {
    let banner = document.getElementById('unsafe-nearest');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'unsafe-nearest';
      banner.className = 'unsafe-nearest';
      banner.setAttribute('role', 'status');
      document.body.append(banner);
    }
    banner.replaceChildren();

    const text = document.createElement('span');
    const walkMin = Math.max(1, Math.round(meters / 80)); // ~80m per min
    text.textContent = `Nearest safe place: ${name} · about ${walkMin} min walk`;

    const go = document.createElement('a');
    go.href = directionsUrl;
    go.target = '_blank';
    go.rel = 'noopener';
    go.className = 'unsafe-nearest__go';
    go.textContent = 'Directions';

    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'unsafe-nearest__close';
    close.setAttribute('aria-label', 'Dismiss');
    close.textContent = '×';
    close.addEventListener('click', () => banner.remove());

    banner.append(text, go, close);
  }
})();
