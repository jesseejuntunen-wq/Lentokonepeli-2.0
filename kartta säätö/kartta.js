let map = null;
let markersLayer = null;
let flightRouteLayer = null;
let optionsLayer = null;
let planeMarker = null;
let animationId = null;

function initMap() {
  if (map || typeof L === "undefined") return;
  const bounds = L.latLngBounds([-85, -180], [85, 180]);
  map = L.map("map", {
    center: [20, 0],
    zoom: 2,
    minZoom: 1,
    zoomSnap: 0.1,
    maxBounds: bounds,
    maxBoundsViscosity: 1.0,
    dragging: false,
    scrollWheelZoom: false,
    doubleClickZoom: false,
    touchZoom: false,
    boxZoom: false,
    keyboard: false,
    zoomControl: false,
  });

  L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    {
      attribution: "Tiles &copy; Esri",
      noWrap: true,
    }
  ).addTo(map);

  setTimeout(() => {
    map.invalidateSize();
  }, 300);

  markersLayer = L.layerGroup().addTo(map);
  flightRouteLayer = L.layerGroup().addTo(map);
  optionsLayer = L.layerGroup().addTo(map);
}

function getLatLng(point) {
  if (!point) return null;
  const lat = Number(point.latitude_deg ?? point.latitude ?? point.lat);
  const lon = Number(point.longitude_deg ?? point.longitude ?? point.lon);
  if (Number.isNaN(lat) || Number.isNaN(lon)) return null;
  return [lat, lon];
}

function drawPoints(points) {
  initMap();
  if (!markersLayer) return;
  markersLayer.clearLayers();

  points.forEach((p) => {
    const coords = getLatLng(p);
    if (!coords) return;

    L.circleMarker(coords, { radius: 5 })
      .bindPopup(`${p.name ?? p.airport ?? ""} (${p.country_name ?? p.country ?? ""})`)
      .addTo(markersLayer);
  });
}

function drawTurnMarkers(currentLocation, destinations = []) {
  initMap();
  if (!map) return;

  if (!optionsLayer) {
    optionsLayer = L.layerGroup().addTo(map);
  }
  optionsLayer.clearLayers();

  const startLatLng = getLatLng(currentLocation);
  if (startLatLng) {
    L.circleMarker(startLatLng, {
      radius: 8,
      color: "#111827",
      weight: 2,
      fillColor: "#22c55e",
      fillOpacity: 0.95,
    })
      .bindTooltip("Nykyinen sijainti", { permanent: false })
      .addTo(optionsLayer);
  }

  destinations.forEach((dest, index) => {
    const destLatLng = getLatLng(dest);
    if (!destLatLng) return;

    const label = `${index + 1}`;
    const markerIcon = L.divIcon({
      className: "",
      html: `<div style="
        width: 24px;
        height: 24px;
        border-radius: 50%;
        background: #ef4444;
        color: #ffffff;
        border: 2px solid #ffffff;
        font-size: 12px;
        font-weight: 700;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(0,0,0,0.35);
      ">${label}</div>`,
      iconSize: [24, 24],
      iconAnchor: [12, 12],
    });

    L.marker(destLatLng, { icon: markerIcon })
      .bindPopup(`Destination ${label}: ${dest.airport ?? dest.name ?? ""}`)
      .addTo(optionsLayer);
  });
}

async function updateMapTurnMarkers(currentLocation, gameId) {
  if (!gameId) return;

  try {
    const res = await fetch("/api/choices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ game_id: gameId }),
    });

    if (!res.ok) {
      console.error("Virhe /api/choices-pyynnössä:", res.status);
      return;
    }

    const data = await res.json();
    const choices = Array.isArray(data.choices) ? data.choices : [];
    drawTurnMarkers(currentLocation, choices);
  } catch (err) {
    console.error("Kohteiden haku epäonnistui:", err);
  }
}

function resetFlightMap() {
  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  if (flightRouteLayer) {
    flightRouteLayer.clearLayers();
  }

  if (planeMarker) {
    map.removeLayer(planeMarker);
    planeMarker = null;
  }
}

function drawFlightRoute(start, destination) {
  initMap();

  if (!map || !start || !destination || !flightRouteLayer) return;

  if (animationId !== null) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }

  flightRouteLayer.clearLayers();
  if (planeMarker) {
    map.removeLayer(planeMarker);
    planeMarker = null;
  }

  const startPoint = getLatLng(start);
  const endPoint = getLatLng(destination);
  if (!startPoint || !endPoint) return;

  L.polyline([startPoint, endPoint], {
    color: "blue",
    weight: 3,
  }).addTo(flightRouteLayer);

  const planeIcon = L.divIcon({
    html: `<div id="flight-plane" style="
      font-size: 38px;
      line-height: 40px;
      transform: rotate(-90deg);
    ">✈</div>`,
    className: "",
    iconSize: [45, 45],
    iconAnchor: [22, 22],
  });

  const bounds = L.latLngBounds([startPoint, endPoint]);

  map.flyToBounds(bounds, {
    padding: [80, 80],
    duration: 1.5,
    maxZoom: 2.75,
  });

  planeMarker = L.marker(startPoint, {
    icon: planeIcon,
  }).addTo(map);

  const duration = 1600;
  const startTime = performance.now();

  function animatePlane(currentTime) {
    const progress = Math.min((currentTime - startTime) / duration, 1);

    const lat = startPoint[0] + (endPoint[0] - startPoint[0]) * progress;
    const lon = startPoint[1] + (endPoint[1] - startPoint[1]) * progress;

    if (!planeMarker) return;

    planeMarker.setLatLng([lat, lon]);

    const startPixel = map.latLngToLayerPoint(startPoint);
    const endPixel = map.latLngToLayerPoint(endPoint);

    const angle =
      (Math.atan2(endPixel.y - startPixel.y, endPixel.x - startPixel.x) * 180) /
      Math.PI;

    const planeElement = planeMarker.getElement();

    if (planeElement && planeElement.firstElementChild) {
      planeElement.firstElementChild.style.transform = `rotate(${angle}deg)`;
    }

    if (progress < 1) {
      animationId = requestAnimationFrame(animatePlane);
    } else {
      animationId = null;
    }
  }

  animationId = requestAnimationFrame(animatePlane);

  map.invalidateSize();
}

document.addEventListener("DOMContentLoaded", () => {
  initMap();

  const playBtn = document.getElementById("play");
  if (!playBtn) return;

  playBtn.addEventListener("click", async () => {
    initMap();
    if (map) {
      map.invalidateSize();
    }

    try {
      const continentSelect = document.getElementById("continent");
      const continent = continentSelect?.value || "EU";

      const res = await fetch("/api/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ continent }),
      });
      if (!res.ok) {
        console.error("Virhe /api/start-pyynnössä:", res.status);
        return;
      }
      const data = await res.json();
      const points = Array.isArray(data) ? data : (data.points ?? []);
      drawPoints(points);
      await updateMapTurnMarkers(
        {
          airport: data.airport,
          latitude: data.latitude,
          longitude: data.longitude,
        },
        data.game_id
      );
      const currentLocation = {
        airport: data.airport,
        latitude: data.latitude,
        longitude: data.longitude,
      };

      if (data.game_id) {
        await updateMapTurnMarkers(currentLocation, data.game_id);
      }
    } catch (err) {
      console.error("Fetch epäonnistui:", err);
    }
  });
});