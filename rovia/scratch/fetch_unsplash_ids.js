const fs = require("fs");

async function fetchPage(url) {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      }
    });
    if (!res.ok) return "";
    return await res.text();
  } catch (err) {
    console.error(`Error fetching ${url}:`, err.message);
    return "";
  }
}

async function getLiveUnsplashIds() {
  const searchQueries = [
    "interior-design",
    "modern-home",
    "luxury-villa",
    "cozy-cabin",
    "beach-house",
    "resort-pool",
    "apartment-living-room",
    "scandinavian-interior"
  ];

  const foundIds = new Set();
  
  // We need 125 unique verified IDs
  console.log("Scraping Unsplash search pages for active photo IDs...");
  
  for (const query of searchQueries) {
    const url = `https://unsplash.com/s/photos/${query}`;
    const html = await fetchPage(url);
    if (!html) continue;

    // Search for images.unsplash.com/photo-XXX or /photos/XXX patterns in the HTML source
    // Unsplash photo URLs look like: /photos/some-slug-or-id-ID
    // And image source URLs look like: https://images.unsplash.com/photo-1234567890-abcdef?
    const imgUrlRegex = /images\.unsplash\.com\/photo-([a-zA-Z0-9\-]+)/g;
    let match;
    while ((match = imgUrlRegex.exec(html)) !== null) {
      const id = match[1];
      // Clean up ID - Unsplash photo IDs in image URLs are like "1616594039964-ae9021a400a0"
      if (id && id.length > 8 && id.includes("-")) {
        // Unsplash photo prefix is photo-
        foundIds.add("photo-" + id.split("?")[0]);
      }
    }

    console.log(`Query "${query}" processed. Total unique candidate IDs found so far: ${foundIds.size}`);
    if (foundIds.size >= 250) break; // Get a large pool to filter/validate
  }

  const candidateList = Array.from(foundIds);
  console.log(`Validating a subset of ${candidateList.length} candidate IDs...`);

  const verifiedIds = [];
  
  // Validate each ID using a HEAD request to ensure it returns 200
  for (let i = 0; i < candidateList.length; i++) {
    const photoId = candidateList[i];
    const testUrl = `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=10&q=10`;
    
    try {
      const res = await fetch(testUrl, { method: "HEAD" });
      if (res.ok) {
        verifiedIds.push(photoId);
        console.log(`[${verifiedIds.length}] Verified: ${photoId}`);
        if (verifiedIds.length === 150) {
          break;
        }
      } else {
        console.log(`❌ Invalid (Status ${res.status}): ${photoId}`);
      }
    } catch (err) {
      console.log(`❌ Failed request: ${photoId} (${err.message})`);
    }
  }

  console.log(`Verification complete. We have ${verifiedIds.length} verified live Unsplash photo IDs.`);
  
  if (verifiedIds.length >= 125) {
    fs.writeFileSync("scratch/verified_unsplash_ids.json", JSON.stringify(verifiedIds, null, 2));
    console.log("Successfully saved verified IDs to scratch/verified_unsplash_ids.json");
  } else {
    console.log("FAILED to collect 125 verified IDs. We need to scrape more pages.");
  }
}

getLiveUnsplashIds();
