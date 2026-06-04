const fs = require("fs");
const path = require("path");

const routePath = path.join(__dirname, "../app/api/seed/route.ts");
const content = fs.readFileSync(routePath, "utf-8");

// Extract photoId from destinations
const destPhotoRegex = /photoId:\s*"([^"]+)"/g;
const coverPhotos = [];
let match;
while ((match = destPhotoRegex.exec(content)) !== null) {
  coverPhotos.push(match[1]);
}

// Extract interiorImages array
const interiorImagesMatch = content.match(/const interiorImages = \[\s*([\s\S]*?)\s*\];/);
if (!interiorImagesMatch) {
  console.log("Could not find interiorImages array!");
  process.exit(1);
}

const interiorPhotos = interiorImagesMatch[1]
  .replace(/[\s\r\n'"]/g, "")
  .split(",")
  .filter(Boolean);

console.log(`Found ${coverPhotos.length} cover photos.`);
console.log(`Found ${interiorPhotos.length} interior photos.`);

// Check for duplicates within cover photos
const coverSet = new Set(coverPhotos);
if (coverSet.size !== coverPhotos.length) {
  console.log("WARNING: Duplicates found in cover photos!");
  const counts = {};
  coverPhotos.forEach(p => counts[p] = (counts[p] || 0) + 1);
  Object.keys(counts).forEach(p => {
    if (counts[p] > 1) console.log(`  Cover Dupe: ${p} (${counts[p]} times)`);
  });
} else {
  console.log("SUCCESS: All cover photos are unique.");
}

// Check for duplicates within interior photos
const interiorSet = new Set(interiorPhotos);
if (interiorSet.size !== interiorPhotos.length) {
  console.log("WARNING: Duplicates found in interior photos!");
  const counts = {};
  interiorPhotos.forEach(p => counts[p] = (counts[p] || 0) + 1);
  Object.keys(counts).forEach(p => {
    if (counts[p] > 1) console.log(`  Interior Dupe: ${p} (${counts[p]} times)`);
  });
} else {
  console.log("SUCCESS: All interior photos are unique.");
}

// Check for overlap between cover and interior photos
const overlap = coverPhotos.filter(p => interiorSet.has(p));
if (overlap.length > 0) {
  console.log(`WARNING: Overlap found between cover and interior photos (${overlap.length} items):`, overlap);
} else {
  console.log("SUCCESS: No overlap between cover and interior photos.");
}
