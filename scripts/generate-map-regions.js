/**
 * Generates MAP_REGIONS from world-atlas TopoJSON (110m = fewer small islands).
 * Run: node scripts/generate-map-regions.js
 */
const fs = require("fs");
const path = require("path");
const topojson = require("topojson-client");
const { geoPath, geoEquirectangular, geoCentroid } = require("d3-geo");
const { COUNTRY_TO_REGION } = require("./country-to-region.js");

const REGION_ORDER = [
  "North America", "South America", "Europe", "West Africa", "East Africa",
  "Middle East", "South Asia", "Southeast Asia", "East Asia", "Oceania",
];
const WIDTH = 1000;
const HEIGHT = 500;

const topologyPath = path.join(
  __dirname,
  "../node_modules/world-atlas/countries-110m.json"
);
const topology = JSON.parse(fs.readFileSync(topologyPath, "utf8"));
const countries = topology.objects.countries;

const projection = geoEquirectangular().fitSize([WIDTH, HEIGHT], { type: "Sphere" });
const pathGenerator = geoPath().projection(projection);

const regionIds = {
  "North America": "north-america", "South America": "south-america", Europe: "europe",
  "West Africa": "west-africa", "East Africa": "east-africa", "Middle East": "middle-east",
  "South Asia": "south-asia", "Southeast Asia": "southeast-asia", "East Asia": "east-asia",
  Oceania: "oceania",
};

const results = [];

for (const label of REGION_ORDER) {
  const geometries = countries.geometries.filter(
    (g) => COUNTRY_TO_REGION[g.properties.name] === label
  );
  if (geometries.length === 0) {
    results.push({ id: regionIds[label], label, path: "", pinX: 0, pinY: 0 });
    continue;
  }
  const merged = topojson.merge(topology, geometries);
  const pathD = pathGenerator(merged) || "";
  const centroid = geoCentroid(merged);
  const [px, py] = projection(centroid);
  const pinX = Math.round(Math.max(0, Math.min(WIDTH, px)));
  const pinY = Math.round(Math.max(0, Math.min(HEIGHT, py)));
  results.push({ id: regionIds[label], label, path: pathD, pinX, pinY });
}

const outPath = path.join(__dirname, "../src/lib/map-regions.generated.json");
fs.writeFileSync(outPath, JSON.stringify(results, null, 2), "utf8");
console.log("Wrote", outPath);