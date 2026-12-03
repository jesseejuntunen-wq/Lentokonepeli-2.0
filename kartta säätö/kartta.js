let map = null;
let markersLayer = null;

function initMap() {
  if (map || typeof L === "undefined") return;
  map = L.map("map").setView([60.17, 24.94], 4);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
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