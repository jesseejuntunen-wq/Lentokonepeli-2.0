let map = null;
let markersLayer = null;

function initMap() {
  if (map || typeof L === "undefined") return;
  const bounds = L.latLngBounds([-85, -180], [85, 180]);
  map = L.map("map", {
  center: [20, 0],
  zoom: 2,
  minZoom: 2.5,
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
  
  L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    attribution: "Tiles &copy; Esri",
    noWrap: true,
  }).addTo(map);
  markersLayer = L.layerGroup().addTo(map);
}

function drawPoints(points) {
  initMap();
  if (!markersLayer) return;
  markersLayer.clearLayers();

  points.forEach((p) => {
    const lat = Number(p.latitude_deg);
    const lon = Number(p.longitude_deg);
    if (Number.isNaN(lat) || Number.isNaN(lon)) return;

    L.circleMarker([lat, lon], { radius: 5 })
      .bindPopup(`${p.name ?? ""} (${p.country_name ?? ""})`)
      .addTo(markersLayer);
  });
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
      const res = await fetch("/api/start", { method: "POST" });
      if (!res.ok) {
        console.error("Virhe /api/start-pyynnössä:", res.status);
        return;
      }
      const data = await res.json();
      const points = Array.isArray(data) ? data : (data.points ?? []);
      drawPoints(points);
    } catch (err) {
      console.error("Fetch epäonnistui:", err);
    }
  });
});
