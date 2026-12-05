let map = null;
let markersLayer = null;
let flightRouteLayer = null;
let planeMarker = null;
let animationId = null;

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

  setTimeout(() => {
    map.invalidateSize();
  }, 300);

  markersLayer = L.layerGroup().addTo(map);
  flightRouteLayer = L.layerGroup().addTo(map);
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

// Added this function to draw a line from current airport to destination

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

  const startPoint = [
    Number(start.latitude),
    Number(start.longitude)
  ];

  const endPoint = [
    Number(destination.latitude),
    Number(destination.longitude)
  ];

  L.polyline([startPoint, endPoint], {
    color: "blue",
    weight: 3
  }).addTo(flightRouteLayer);


  const planeIcon = L.divIcon({
    html: `<div id="flight-plane" style="
    font-size: 38px;
    line-height: 40px;
    transform: rotate(-90deg);
  ">✈</div>`,
    className: "",
    iconSize: [45, 45],
    iconAnchor: [22, 22]
  });

  const bounds = L.latLngBounds([startPoint, endPoint]);

  map.flyToBounds(bounds, {
    padding: [80, 80],
    duration: 1.5,
    maxZoom: 4
  });

  planeMarker = L.marker(startPoint, {
    icon: planeIcon
  }).addTo(map);

  const duration = 1600;
  const startTime = performance.now();

  function animatePlane(currentTime) {
    const progress = Math.min(
      (currentTime - startTime) / duration,
      1
    );

    const lat =
      startPoint[0] +
      (endPoint[0] - startPoint[0]) * progress;

    const lon =
      startPoint[1] +
      (endPoint[1] - startPoint[1]) * progress;

    if (!planeMarker) return;

    planeMarker.setLatLng([lat, lon]);

    const startPixel = map.latLngToLayerPoint(startPoint);
    const endPixel = map.latLngToLayerPoint(endPoint);

    const angle = Math.atan2(
      endPixel.y - startPixel.y,
      endPixel.x - startPixel.x
    ) * 180 / Math.PI;

    const planeElement = planeMarker.getElement();

    if (planeElement) {
      planeElement.firstElementChild.style.transform =
        `rotate(${angle}deg)`;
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

// end here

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
