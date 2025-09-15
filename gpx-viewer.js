// centered on Metro Vancouver
const map = L.map("map", {
  center: [49.25, -123.1],
  zoom: 10,
  minZoom: 11,
  maxBounds: [
    [48.8, -123.7],
    [49.7, -122.2],
  ],
  maxBoundsViscosity: 1.0,
});
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

// Metro Vancouver bounds
const metroVancouverBounds = L.latLngBounds([49.0, -123.5], [49.5, -122.5]);

// drag and drop
const uploadArea = document.getElementById("upload-area");
const fileInput = document.getElementById("gpx-files");

uploadArea.addEventListener("click", () => fileInput.click());

uploadArea.addEventListener("dragover", (e) => {
  e.preventDefault();
  uploadArea.classList.add("dragover");
});

uploadArea.addEventListener("dragleave", () => {
  uploadArea.classList.remove("dragover");
});

uploadArea.addEventListener("drop", (e) => {
  e.preventDefault();
  uploadArea.classList.remove("dragover");
  handleFiles(e.dataTransfer.files);
});

// file input
fileInput.addEventListener("change", () => {
  handleFiles(fileInput.files);
});

let distance = 0;
let duration = 0;

function handleFiles(files) {
  Array.from(files).forEach((file) => {
    if (!file.name.endsWith(".gpx")) {
      console.warn(`non-GPX file: ${file.name}`);
      return;
    }
    const reader = new FileReader();
    reader.onload = function (e) {
      try {
        const parser = new DOMParser();
        const xml = parser.parseFromString(e.target.result, "application/xml");
        const geojson = toGeoJSON.gpx(xml);

        // draw file on map
        const layer = L.geoJSON(geojson, {
          style: {
            color: getRandomColor(),
            weight: 3,
            fill: false,
            lineCap: "round",
            lineJoin: "round",
          },
        });

        console.log(`Loaded GPX file: ${file.name}`);
        distance +=
          parseInt(xml.getElementsByTagName("distance")[0]?.textContent, 10) ||
          0;
        duration +=
          parseInt(xml.getElementsByTagName("duration")[0]?.textContent, 10) ||
          0;

        document.getElementById("distance").innerHTML = `Distance: ${(
          distance / 1000
        ).toFixed(2)} km`;

        document.getElementById("duration").innerHTML = `Duration: ${(
          duration / (60*60) / 1000
        ).toFixed(2)} hrs`;

        // only Metro Vancouver
        const layerBounds = layer.getBounds();
        if (layerBounds.isValid()) {
          const bounded = layerBounds.intersects(metroVancouverBounds);
          if (bounded) {
            layer.addTo(map);
          } else {
            console.warn(`GPX file out of bounds: ${file.name}`);
          }
        }
      } catch (err) {
        console.error(`Error parsing GPX file: ${file.name}`, err);
      }
    };
    reader.readAsText(file);
  });
}

function getRandomColor() {
  return (
    "#" +
    Math.floor(Math.random() * 0xdddddd)
      .toString(16)
      .padStart(6, "0")
  );
}
